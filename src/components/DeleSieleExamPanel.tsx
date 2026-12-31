import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Headphones,
  Loader2,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { NewMistakeInput, UiLanguage } from '../types';
import { apiFetch } from '../utils/apiBase';
import {
  createWavRecorder,
  decodeAudioBlobToWav,
  fileToBase64,
  normalizeClientErrorMessage,
  safeFetchJson,
  type WavMicRecorder,
} from '../utils/audioPlayer';
import { playSfx } from '../utils/soundEffects';
import {
  calculateDeleSieleFinalReport,
  evaluateSpeakingOfflineFallback,
  type DeleSieleExamBundle,
  type DeleSieleFinalReport,
  type DeleSieleSpeakingEvaluation,
} from '../utils/deleSieleExamLogic';
import { ClickableSpanishText, type TapWordHandler } from './ClickableSpanishText';
import { SpeakButton } from './SpeakButton';

interface DeleSieleExamPanelProps {
  uiLang: UiLanguage;
  bundle: DeleSieleExamBundle;
  onEarnXp: (xp: number) => void;
  onLogMistake?: (item: NewMistakeInput) => void;
  onLogMistakes?: (items: NewMistakeInput[]) => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
  onNewExam: () => void;
  onCloseExam: () => void;
}

const EXAM_FORMAT_SUBTITLE_FA: Record<'DELE' | 'SIELE', string> = {
  DELE: 'استاندارد رسمی Instituto Cervantes · قبولی APTO از ۶۰/۱۰۰',
  SIELE: 'استاندارد رسمی دیجیتال SIELE · مقیاس پیوسته ۰ تا ۱۰۰۰',
};

export const DeleSieleExamPanel: React.FC<DeleSieleExamPanelProps> = ({
  uiLang,
  bundle,
  onEarnXp,
  onLogMistake,
  onLogMistakes,
  onTapWord,
  onAudioError,
  onNewExam,
  onCloseExam,
}) => {
  const [phase, setPhase] = useState<'written' | 'speaking' | 'report'>('written');
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showPassageTranslation, setShowPassageTranslation] = useState(false);
  const [passageCollapsed, setPassageCollapsed] = useState(false);

  // Speaking section states
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [speakingEvalLoading, setSpeakingEvalLoading] = useState(false);
  const [speakingError, setSpeakingError] = useState<string | null>(null);
  const [speakingEval, setSpeakingEval] = useState<DeleSieleSpeakingEvaluation | null>(null);
  const [finalReport, setFinalReport] = useState<DeleSieleFinalReport | null>(null);

  const wavRecRef = useRef<WavMicRecorder | null>(null);
  const recordTimerRef = useRef<number | null>(null);

  // Reset internal runner state whenever a new exam bundle starts
  useEffect(() => {
    setPhase('written');
    setQIndex(0);
    setAnswers({});
    setSelectedOption(null);
    setShowPassageTranslation(false);
    setPassageCollapsed(false);
    setSpokenText('');
    setSpeakingEval(null);
    setFinalReport(null);
    setSpeakingError(null);
    setRecordSeconds(0);
  }, [bundle.id]);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      wavRecRef.current?.cancel();
      wavRecRef.current = null;
    };
  }, []);

  const currentQ = bundle.writtenDeck[qIndex];
  const isListeningQuestion = currentQ?.sectionTag === 'listening' || currentQ?.kind === 'listening';
  const isReadingQuestion = currentQ?.sectionTag === 'reading';

  const activeReadingPassage = useMemo(() => {
    if (!currentQ || !isReadingQuestion) return null;
    return (
      bundle.readingSections.find((sec) =>
        sec.questions.some((q) => q.id === currentQ.id)
      ) || bundle.readingSections[0] || null
    );
  }, [currentQ, isReadingQuestion, bundle.readingSections]);

  const handleSelectAnswer = (optIdx: number) => {
    if (!currentQ || selectedOption !== null) return;
    setSelectedOption(optIdx);
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }));

    if (optIdx === currentQ.correctIndex) {
      playSfx('correct');
    } else {
      playSfx('wrong');
      if (onLogMistake) {
        onLogMistake({
          wrongText: currentQ.options[optIdx] || '',
          correctedText: currentQ.options[currentQ.correctIndex] || currentQ.speakText || '',
          category:
            currentQ.kind === 'grammar'
              ? 'grammar'
              : currentQ.kind === 'verb'
                ? 'verb'
                : currentQ.sectionTag === 'reading'
                  ? 'reading'
                  : 'vocab',
          sourceLabel: `امتحان رسمی ${bundle.examFormat}`,
          promptContext: currentQ.promptEs || currentQ.promptFa,
          explanationFa: currentQ.explanationFa || currentQ.translationFa || '',
          level: bundle.levels[bundle.levels.length - 1],
        });
      }
    }
  };

  const handleAdvanceWritten = () => {
    playSfx('pop');
    if (qIndex + 1 < bundle.writtenDeck.length) {
      setQIndex((i) => i + 1);
      setSelectedOption(null);
      setShowPassageTranslation(false);
    } else {
      setPhase('speaking');
    }
  };

  const startSpeakingRecording = async () => {
    if (recording || transcribing) return;
    setSpeakingError(null);
    try {
      const rec = await createWavRecorder();
      wavRecRef.current = rec;
      setRecordSeconds(0);
      setRecording(true);
      playSfx('pop');
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      setRecording(false);
      setSpeakingError(
        normalizeClientErrorMessage(
          err,
          'دسترسی به میکروفون در دسترس نیست؛ می‌توانید پاسخ اسپانیایی خود را پایین تایپ کنید.'
        )
      );
    }
  };

  const stopSpeakingRecording = async () => {
    if (!recording) return;
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    setRecording(false);
    const rec = wavRecRef.current;
    wavRecRef.current = null;
    if (!rec) return;

    setTranscribing(true);
    setSpeakingError(null);
    try {
      let blob = await rec.stop();
      let cleanMime = (blob.type || '').split(';')[0].trim() || 'audio/wav';
      if (cleanMime !== 'audio/wav') {
        const wavConverted = await decodeAudioBlobToWav(blob);
        if (wavConverted) {
          blob = wavConverted;
          cleanMime = 'audio/wav';
        }
      }
      const audioBase64 = await fileToBase64(blob);
      const result = await safeFetchJson<{ transcript?: string }>(
        '/api/transcribe',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64,
            mimeType: cleanMime,
            translateToPersian: false,
          }),
        },
        'صدای ضبط‌شده قابل تبدیل به متن نبود؛ لطفاً مستقیم تایپ کنید.'
      );
      const cleanTranscript = (result.transcript || '').trim();
      if (!cleanTranscript) {
        setSpeakingError('متنی از صدا تشخیص داده نشد؛ می‌توانید دوباره ضبط کنید یا پاسخ را تایپ کنید.');
      } else {
        playSfx('correct');
        setSpokenText((prev) => (prev.trim() ? `${prev.trim()} ${cleanTranscript}` : cleanTranscript));
      }
    } catch (err) {
      playSfx('wrong');
      setSpeakingError(
        normalizeClientErrorMessage(
          err,
          'تبدیل صدا به متن ناموفق بود؛ پاسخ اسپانیایی را مستقیماً در کادر پایین بنویسید.'
        )
      );
    } finally {
      setTranscribing(false);
    }
  };

  const handleEvaluateSpeakingAndFinish = async () => {
    const cleanText = spokenText.trim();
    if (cleanText.length < 4 || speakingEvalLoading) return;

    setSpeakingEvalLoading(true);
    setSpeakingError(null);

    let evaluation: DeleSieleSpeakingEvaluation | null = null;
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 9500);
      try {
        const res = await apiFetch('/api/exam/evaluate-speaking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            examFormat: bundle.examFormat,
            responseEs: cleanText,
            taskPromptEs: bundle.speakingTask.promptEs,
            taskTitleFa: bundle.speakingTask.titleFa,
            level: bundle.speakingTask.level,
            bulletPointsFa: bundle.speakingTask.bulletPointsFa,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { evaluation?: DeleSieleSpeakingEvaluation };
          if (data?.evaluation && typeof data.evaluation.scoreOutOf25 === 'number') {
            evaluation = data.evaluation;
          }
        }
      } finally {
        window.clearTimeout(timeoutId);
      }
    } catch {
      // Fall back to deterministic offline CEFR evaluator below
    }

    if (!evaluation) {
      evaluation = evaluateSpeakingOfflineFallback({
        responseEs: cleanText,
        task: bundle.speakingTask,
      });
    }

    const report = calculateDeleSieleFinalReport({
      examFormat: bundle.examFormat,
      writtenDeck: bundle.writtenDeck,
      answers,
      speakingEval: evaluation,
      levels: bundle.levels,
    });

    if (onLogMistakes && evaluation.mistakes.length > 0) {
      onLogMistakes(
        evaluation.mistakes.map((m) => ({
          wrongText: m.wrong,
          correctedText: m.corrected,
          category: 'conversation',
          sourceLabel: `اسپیکینگ ${bundle.examFormat} ${bundle.speakingTask.level}`,
          promptContext: bundle.speakingTask.titleFa,
          explanationFa: m.explanationFa,
          level: bundle.speakingTask.level,
        }))
      );
    }

    onEarnXp(report.xpEarned);
    playSfx(report.apto ? 'fanfare' : 'correct');
    setSpeakingEval(evaluation);
    setFinalReport(report);
    setSpeakingEvalLoading(false);
    setPhase('report');
  };

  const stepIndex =
    phase === 'report'
      ? 3
      : phase === 'speaking'
        ? 2
        : isListeningQuestion
          ? 1
          : 0;

  return (
    <div className="space-y-4">
      {/* Exam Header & Official DELE/SIELE Section Progress */}
      <div className="rounded-3xl border border-amber-300/80 dark:border-amber-600/50 bg-gradient-to-br from-[#FFFDF7] via-[#F7F1FF] to-[#EFE5FF] dark:from-[#1A1235] dark:via-[#1F143D] dark:to-[#130C27] p-4 sm:p-5 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-purple-950 dark:text-amber-200">
            <Award className="h-4 w-4 text-amber-600 dark:text-amber-300 shrink-0" />
            <span>
              {uiLang === 'fa'
                ? `امتحان رسمی ${bundle.examFormat}`
                : `Official ${bundle.examFormat} Exam`}
            </span>
            <span dir="ltr" className="text-purple-700 dark:text-purple-200">
              · {bundle.levels.join(' + ')}
            </span>
            <span className="text-slate-600 dark:text-purple-300/85 hidden sm:inline">
              · {EXAM_FORMAT_SUBTITLE_FA[bundle.examFormat]}
            </span>
          </div>
          <span className="text-xs font-bold tabular-nums text-slate-600 dark:text-purple-200/85">
            {phase === 'written'
              ? `${qIndex + 1} / ${bundle.writtenDeck.length}`
              : phase === 'speaking'
                ? uiLang === 'fa'
                  ? 'مرحله اسپیکینگ'
                  : 'Speaking Part'
                : uiLang === 'fa'
                  ? 'کارنامه نهایی'
                  : 'Final Report'}
          </span>
        </div>

        {/* 3 Official DELE/SIELE Parts Indicator */}
        <div className="grid grid-cols-3 gap-2 text-[11px] font-bold">
          {[
            {
              icon: <BookOpen className="h-3.5 w-3.5 shrink-0" />,
              label: uiLang === 'fa' ? '۱. درک مطلب و دستور' : '1. Reading & Use',
            },
            {
              icon: <Headphones className="h-3.5 w-3.5 shrink-0" />,
              label: uiLang === 'fa' ? '۲. درک شنیداری' : '2. Listening',
            },
            {
              icon: <Mic className="h-3.5 w-3.5 shrink-0" />,
              label: uiLang === 'fa' ? '۳. اسپیکینگ (Speaking)' : '3. Speaking',
            },
          ].map((part, idx) => {
            const isCurrent = stepIndex === idx;
            const isDone = stepIndex > idx;
            return (
              <div
                key={part.label}
                className={`rounded-xl border px-2.5 py-2 flex items-center justify-center gap-1.5 text-center transition-colors ${
                  isCurrent
                    ? 'border-purple-600 bg-purple-700 text-white'
                    : isDone
                      ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                      : 'border-purple-200/80 dark:border-purple-800/60 bg-white/75 dark:bg-[#140E28] text-slate-500 dark:text-purple-300/70'
                }`}
              >
                {part.icon}
                <span className="truncate">{part.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* PHASE 1 & 2: READING, USO DE LA LENGUA & LISTENING */}
      {phase === 'written' && currentQ && (
        <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5">
          {activeReadingPassage && (
            <div className="rounded-2xl border border-amber-300/80 dark:border-amber-700/50 bg-amber-50/55 dark:bg-[#1E1638] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                    {activeReadingPassage.titleFa}
                  </p>
                  <h3 dir="ltr" className="font-es text-sm font-extrabold text-purple-950 dark:text-white truncate">
                    {activeReadingPassage.titleEs}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <SpeakButton text={activeReadingPassage.passageEs} compact onError={onAudioError} />
                  <button
                    type="button"
                    onClick={() => setPassageCollapsed((v) => !v)}
                    aria-label={passageCollapsed ? 'Expand passage' : 'Collapse passage'}
                    className="min-h-[34px] min-w-[34px] rounded-xl border border-amber-300/80 dark:border-purple-700 bg-white/80 dark:bg-[#140E28] flex items-center justify-center text-purple-900 dark:text-purple-100"
                  >
                    {passageCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {!passageCollapsed && (
                <>
                  <p dir="ltr" className="font-es text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-purple-100 text-left">
                    <ClickableSpanishText
                      text={activeReadingPassage.passageEs}
                      onTapWord={onTapWord}
                      sourceLabel={`امتحان ${bundle.examFormat}`}
                    />
                  </p>
                  {selectedOption !== null && (
                    <div className="pt-1 flex flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowPassageTranslation((v) => !v)}
                        className="self-start text-[11px] font-bold text-purple-700 dark:text-amber-300 hover:underline"
                      >
                        {showPassageTranslation ? 'پنهان کردن ترجمه متن' : 'نمایش ترجمه متن'}
                      </button>
                      {showPassageTranslation && (
                        <p className="text-xs text-slate-600 dark:text-purple-200/85 leading-relaxed">
                          {activeReadingPassage.translationFa}
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Question Box */}
          <div className="space-y-3">
            <p className="text-xs sm:text-sm font-bold text-purple-800 dark:text-amber-300">
              {currentQ.promptFa}
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-purple-50/60 dark:bg-[#1E1638] p-4 border border-purple-200/80 dark:border-purple-800/70">
              <div className="space-y-1">
                {isListeningQuestion ? (
                  <div
                    dir={selectedOption !== null ? 'ltr' : undefined}
                    className={`flex items-center gap-2 text-purple-900 dark:text-white font-semibold text-sm sm:text-base ${
                      selectedOption !== null ? 'font-es text-left' : ''
                    }`}
                  >
                    <Headphones className="h-5 w-5 text-purple-700 dark:text-amber-300 shrink-0" />
                    <span>
                      {selectedOption !== null
                        ? currentQ.speakText
                        : uiLang === 'fa'
                          ? 'فایل صوتی اسپانیایی را پخش کنید و معنی/پاسخ درست را برگزینید'
                          : 'Listen to the Spanish prompt and choose the answer'}
                    </span>
                  </div>
                ) : (
                  <p dir="ltr" className="font-es text-base sm:text-lg font-bold text-purple-950 dark:text-white">
                    <ClickableSpanishText
                      text={currentQ.promptEs}
                      onTapWord={onTapWord}
                      sourceLabel="امتحان پایان سطح"
                    />
                  </p>
                )}
              </div>
              <SpeakButton
                text={currentQ.speakText}
                label={uiLang === 'fa' ? 'شنیدن (es-ES)' : 'Listen'}
                onError={onAudioError}
              />
            </div>
          </div>

          {/* 4 Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQ.correctIndex;
              const answered = selectedOption !== null;
              return (
                <button
                  key={`${currentQ.id}-${idx}`}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectAnswer(idx)}
                  className={`min-h-[48px] rounded-2xl border px-4 py-2.5 text-sm font-semibold flex items-center justify-between gap-3 transition-colors text-start ${
                    !answered
                      ? 'border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1C1436] hover:border-purple-600 text-purple-950 dark:text-purple-50'
                      : isCorrect
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/45 text-emerald-900 dark:text-emerald-200'
                        : isSelected
                          ? 'border-red-500 bg-red-50 dark:bg-red-950/45 text-red-900 dark:text-red-200'
                          : 'border-purple-200/60 dark:border-purple-900 opacity-55 text-slate-500'
                  }`}
                >
                  <span>{opt}</span>
                  {answered && isCorrect && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-300 shrink-0" />
                  )}
                  {answered && isSelected && !isCorrect && (
                    <XCircle className="h-4 w-4 text-red-600 dark:text-red-300 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="rounded-2xl bg-purple-50/70 dark:bg-[#1E1638] border border-purple-200 dark:border-purple-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-slate-700 dark:text-purple-100 leading-relaxed">
                {currentQ.explanationFa}
              </p>
              <button
                type="button"
                onClick={handleAdvanceWritten}
                className="min-h-[42px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 py-2 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0"
              >
                {qIndex + 1 < bundle.writtenDeck.length
                  ? uiLang === 'fa'
                    ? 'سؤال بعدی'
                    : 'Next Question'
                  : uiLang === 'fa'
                    ? 'ورود به بخش اسپیکینگ'
                    : 'Go to Speaking Test'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* PHASE 3: SPEAKING TEST (Expresión e interacción orales) */}
      {phase === 'speaking' && (
        <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                {bundle.speakingTask.taskTypeLabelFa} · {bundle.speakingTask.level}
              </p>
              <h3 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white">
                {bundle.speakingTask.titleFa}
              </h3>
            </div>
            <SpeakButton
              text={bundle.speakingTask.promptEs}
              label={uiLang === 'fa' ? 'پخش دستور آزمون‌گیر' : 'Examiner Audio'}
              onError={onAudioError}
            />
          </div>

          <div className="rounded-2xl bg-purple-50/75 dark:bg-[#1E1638] border border-purple-200 dark:border-purple-800 p-4 space-y-3">
            <p dir="ltr" className="font-es text-sm sm:text-base font-bold text-purple-950 dark:text-white text-left leading-relaxed">
              <ClickableSpanishText
                text={bundle.speakingTask.promptEs}
                onTapWord={onTapWord}
                sourceLabel="آزمون اسپیکینگ"
              />
            </p>
            <p className="text-xs text-slate-700 dark:text-purple-200/90 leading-relaxed">
              {bundle.speakingTask.promptFa}
            </p>
            <div className="space-y-1 pt-1">
              <p className="text-[11px] font-bold text-purple-800 dark:text-amber-300">
                {uiLang === 'fa' ? 'نکات کلیدی برای پوشش در صحبت شما:' : 'Key points to cover:'}
              </p>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-purple-200/85 list-disc list-inside">
                {bundle.speakingTask.bulletPointsFa.map((bp) => (
                  <li key={bp}>{bp}</li>
                ))}
              </ul>
            </div>

            {bundle.speakingTask.usefulPhrasesEs.length > 0 && (
              <div dir="ltr" className="pt-1 flex flex-wrap items-center gap-1.5">
                {bundle.speakingTask.usefulPhrasesEs.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => {
                      playSfx('pop');
                      setSpokenText((prev) =>
                        prev.trim() ? `${prev.trim()} ${phrase.replace(/\.\.\.$/, '')} ` : `${phrase.replace(/\.\.\.$/, '')} `
                      );
                    }}
                    className="rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#140E28] px-2.5 py-1 font-es text-[11px] font-semibold text-purple-900 dark:text-purple-100 hover:border-purple-500"
                  >
                    + {phrase}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Microphone Recording Controls + Live Editable Spanish Transcript */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {!recording ? (
                <button
                  type="button"
                  disabled={transcribing || speakingEvalLoading}
                  onClick={() => void startSpeakingRecording()}
                  className="min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-fuchsia-700 hover:opacity-95 disabled:opacity-60 text-white px-4 py-2 text-xs sm:text-sm font-bold shadow-xs"
                >
                  {transcribing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                  <span>
                    {transcribing
                      ? uiLang === 'fa'
                        ? 'در حال تبدیل صدا به متن اسپانیایی...'
                        : 'Transcribing speech...'
                      : uiLang === 'fa'
                        ? 'شروع ضبط صدای اسپانیایی (میکروفون)'
                        : 'Record Spoken Response'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void stopSpeakingRecording()}
                  className="min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-xs sm:text-sm font-bold animate-pulse"
                >
                  <Square className="h-4 w-4 fill-current" />
                  <span className="tabular-nums">
                    {uiLang === 'fa'
                      ? `توقف ضبط (${recordSeconds} ثانیه)`
                      : `Stop Recording (${recordSeconds}s)`}
                  </span>
                </button>
              )}

              <span className="text-[11px] text-slate-500 dark:text-purple-300/80">
                {uiLang === 'fa'
                  ? `پیشنهاد استاندارد: حداقل ${bundle.speakingTask.minWordsHint} کلمه اسپانیایی`
                  : `Target: ~${bundle.speakingTask.minWordsHint}+ Spanish words`}
              </span>
            </div>

            {speakingError && (
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200">
                {speakingError}
              </div>
            )}

            <textarea
              dir="ltr"
              rows={4}
              value={spokenText}
              disabled={speakingEvalLoading}
              onChange={(e) => setSpokenText(e.target.value)}
              placeholder="Habla con el micrófono o escribe aquí tu respuesta en español..."
              aria-label={uiLang === 'fa' ? 'متن پاسخ اسپیکینگ اسپانیایی' : 'Spanish speaking response'}
              className="w-full rounded-2xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#120D24] p-3.5 font-es text-sm text-purple-950 dark:text-white focus:outline-2 focus:outline-purple-600"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-purple-300/80 tabular-nums">
                {spokenText.trim() ? spokenText.trim().split(/\s+/).length : 0}{' '}
                {uiLang === 'fa' ? 'کلمه' : 'words'}
              </span>

              <button
                type="button"
                disabled={spokenText.trim().length < 4 || recording || transcribing || speakingEvalLoading}
                onClick={() => void handleEvaluateSpeakingAndFinish()}
                className="min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-700 via-violet-600 to-amber-600 hover:opacity-95 disabled:opacity-50 text-white px-5 py-2 text-xs sm:text-sm font-bold shadow-sm"
              >
                {speakingEvalLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>
                  {speakingEvalLoading
                    ? uiLang === 'fa'
                      ? `ارزیابی دقیق ${bundle.examFormat}...`
                      : `Grading ${bundle.examFormat} Speaking...`
                    : uiLang === 'fa'
                      ? `ارزیابی اسپیکینگ و کارنامه ${bundle.examFormat}`
                      : `Submit Speaking & Get ${bundle.examFormat} Report`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PHASE 4: OFFICIAL DELE OR SIELE SCORE REPORT */}
      {phase === 'report' && finalReport && speakingEval && (
        <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-5 sm:p-7 space-y-6">
          <div className="text-center space-y-3">
            <Trophy className="h-11 w-11 text-amber-500 mx-auto" />
            <div className="space-y-1">
              {finalReport.examFormat === 'SIELE' ? (
                <>
                  <p className="text-xs font-extrabold text-sky-700 dark:text-sky-300">
                    {uiLang === 'fa'
                      ? `گزارش تمرینی SIELE · سطح برآوردشده: ${finalReport.estimatedBand}`
                      : `SIELE Practice Report · Estimated band: ${finalReport.estimatedBand}`}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-purple-950 dark:text-white tabular-nums">
                    {finalReport.sieleTotalOutOf1000} / 1000
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-purple-200/85">
                    {uiLang === 'fa'
                      ? `آزمون SIELE مردودی ندارد؛ نمره هر مهارت از ۲۵۰ محاسبه می‌شود · پاداش: +${finalReport.xpEarned} XP`
                      : `SIELE has no fail mark; scaled out of 250 per skill · +${finalReport.xpEarned} XP`}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
                    {finalReport.apto
                      ? (uiLang === 'fa' ? 'برآورد تمرینی: APTO' : 'Practice estimate: APTO')
                      : (uiLang === 'fa' ? 'برآورد تمرینی: NO APTO · نیازمند تمرین بیشتر' : 'Practice estimate: NO APTO · More practice recommended')}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-purple-950 dark:text-white tabular-nums">
                    {finalReport.totalOutOf100} / 100
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-purple-200/85">
                    {uiLang === 'fa'
                      ? `برآورد سطح عملکرد: ${finalReport.estimatedBand} · پاداش: +${finalReport.xpEarned} XP`
                      : `Estimated band: ${finalReport.estimatedBand} · +${finalReport.xpEarned} XP`}
                  </p>
                </>
              )}
            </div>

            {finalReport.examFormat === 'SIELE' ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 text-center">
                <div className="rounded-2xl bg-sky-50/75 dark:bg-sky-950/35 p-3 border border-sky-200/80 dark:border-sky-800/60">
                  <p className="text-[11px] text-slate-500 dark:text-sky-300/80">درک مطلب (CL)</p>
                  <p className="text-sm font-extrabold text-purple-950 dark:text-white tabular-nums">
                    {finalReport.sieleReadingOutOf250} / 250
                  </p>
                </div>
                <div className="rounded-2xl bg-sky-50/75 dark:bg-sky-950/35 p-3 border border-sky-200/80 dark:border-sky-800/60">
                  <p className="text-[11px] text-slate-500 dark:text-sky-300/80">شنیداری (CA)</p>
                  <p className="text-sm font-extrabold text-purple-950 dark:text-white tabular-nums">
                    {finalReport.sieleListeningOutOf250} / 250
                  </p>
                </div>
                <div className="rounded-2xl bg-sky-50/75 dark:bg-sky-950/35 p-3 border border-sky-200/80 dark:border-sky-800/60">
                  <p className="text-[11px] text-slate-500 dark:text-sky-300/80">بخش کتبی (درست)</p>
                  <p className="text-sm font-extrabold text-purple-950 dark:text-white tabular-nums">
                    {finalReport.readingUseCorrect + finalReport.listeningCorrect} / {finalReport.readingUseTotal + finalReport.listeningTotal}
                  </p>
                </div>
                <div className="rounded-2xl bg-amber-50/80 dark:bg-amber-950/35 p-3 border border-amber-300/80 dark:border-amber-700/50">
                  <p className="text-[11px] text-amber-800 dark:text-amber-300">اسپیکینگ (EIO)</p>
                  <p className="text-sm font-extrabold text-amber-900 dark:text-amber-200 tabular-nums">
                    {finalReport.sieleSpeakingOutOf250} / 250
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 text-center">
                <div className="rounded-2xl bg-purple-50/70 dark:bg-[#1E1638] p-3 border border-purple-200/70 dark:border-purple-800/60">
                  <p className="text-[11px] text-slate-500 dark:text-purple-300/80">درک مطلب و دستور</p>
                  <p className="text-sm font-extrabold text-purple-950 dark:text-white tabular-nums">
                    {finalReport.readingUseCorrect} / {finalReport.readingUseTotal}
                  </p>
                </div>
                <div className="rounded-2xl bg-purple-50/70 dark:bg-[#1E1638] p-3 border border-purple-200/70 dark:border-purple-800/60">
                  <p className="text-[11px] text-slate-500 dark:text-purple-300/80">درک شنیداری</p>
                  <p className="text-sm font-extrabold text-purple-950 dark:text-white tabular-nums">
                    {finalReport.listeningCorrect} / {finalReport.listeningTotal}
                  </p>
                </div>
                <div className="rounded-2xl bg-purple-50/70 dark:bg-[#1E1638] p-3 border border-purple-200/70 dark:border-purple-800/60">
                  <p className="text-[11px] text-slate-500 dark:text-purple-300/80">بخش کتبی (/۵۰)</p>
                  <p className="text-sm font-extrabold text-purple-950 dark:text-white tabular-nums">
                    {finalReport.writtenOutOf50} / 50
                  </p>
                </div>
                <div className="rounded-2xl bg-amber-50/80 dark:bg-amber-950/35 p-3 border border-amber-300/80 dark:border-amber-700/50">
                  <p className="text-[11px] text-amber-800 dark:text-amber-300">اسپیکینگ (/۲۵)</p>
                  <p className="text-sm font-extrabold text-amber-900 dark:text-amber-200 tabular-nums">
                    {finalReport.speakingOutOf25} / 25
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Speaking Detailed Assessment */}
          <div className="rounded-2xl border border-purple-200/80 dark:border-purple-800/70 bg-purple-50/50 dark:bg-[#1E1638] p-4 space-y-3">
            <h4 className="text-sm font-extrabold text-purple-950 dark:text-white">
              {uiLang === 'fa'
                ? `تحلیل آزمون‌گیر ${bundle.examFormat} برای اسپیکینگ`
                : `${bundle.examFormat} Speaking Assessment`}
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-purple-100 leading-relaxed">
              {speakingEval.overallFeedbackFa}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular-nums">
              {[
                { label: 'روانی کلام', val: speakingEval.fluencyScore },
                { label: 'دقت گرامری', val: speakingEval.grammarScore },
                { label: 'دایره واژگان', val: speakingEval.vocabularyScore },
                { label: 'پوشش تسک', val: speakingEval.taskCompletionScore },
              ].map((m) => (
                <div key={m.label} className="rounded-xl bg-white/80 dark:bg-[#140E28] p-2.5 text-center border border-purple-200/60 dark:border-purple-800/50">
                  <div className="text-[11px] text-slate-500 dark:text-purple-300/80">{m.label}</div>
                  <div className="font-extrabold text-purple-950 dark:text-white">{m.val} / 25</div>
                </div>
              ))}
            </div>

            {speakingEval.improvedResponseEs && (
              <div className="rounded-xl bg-white dark:bg-[#140E28] border border-emerald-300/70 dark:border-emerald-700/60 p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    {uiLang === 'fa' ? 'پاسخ نمونه طبیعی اسپانیایی (es-ES):' : 'Improved Castilian Model Answer:'}
                  </span>
                  <SpeakButton text={speakingEval.improvedResponseEs} compact onError={onAudioError} />
                </div>
                <p dir="ltr" className="font-es text-xs sm:text-sm font-semibold text-purple-950 dark:text-white text-left">
                  <ClickableSpanishText
                    text={speakingEval.improvedResponseEs}
                    onTapWord={onTapWord}
                    sourceLabel="نمونه اسپیکینگ"
                  />
                </p>
                <p className="text-xs text-slate-600 dark:text-purple-200/85">
                  {speakingEval.improvedResponseFa}
                </p>
              </div>
            )}

            {speakingEval.mistakes.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                  {uiLang === 'fa' ? 'ایرادهای ثبت‌شده در دفتر اشتباهات:' : 'Mistakes Logged:'}
                </p>
                {speakingEval.mistakes.map((mk, idx) => (
                  <div key={idx} className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/25 p-2.5 text-xs space-y-1">
                    <div dir="ltr" className="text-left font-es">
                      <span className="text-rose-700 dark:text-rose-300 line-through me-2">{mk.wrong}</span>
                      <span className="text-emerald-700 dark:text-emerald-300 font-bold">→ {mk.corrected}</span>
                    </div>
                    <p className="text-slate-700 dark:text-purple-200">{mk.explanationFa}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onNewExam}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 py-2 text-xs sm:text-sm font-bold"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{uiLang === 'fa' ? 'امتحان جدید با سؤالات تازه' : 'New Fresh Exam'}</span>
            </button>
            <button
              type="button"
              onClick={onCloseExam}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 px-5 py-2 text-xs sm:text-sm font-semibold text-purple-900 dark:text-purple-100"
            >
              {uiLang === 'fa' ? 'بازگشت به لیست بازی‌ها' : 'Back to Games'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
