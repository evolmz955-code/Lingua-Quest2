import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, BookOpen, Check, CheckCircle2, Eye, EyeOff, Loader2, Pause, Play, RotateCcw, Sparkles, Square, Trash2, Volume2, X, XCircle } from 'lucide-react';
import type { CefrLevel, GrammarLesson, NewMistakeInput, UiLanguage } from '../types';
import { getUiStrings } from '../utils/i18n';
import { playSfx } from '../utils/soundEffects';
import {
  type AudioPlaybackState,
  normalizeClientErrorMessage,
  pauseActiveAudio,
  playPersianTts,
  resumeActiveAudio,
  safeFetchJson,
  stopActiveAudio,
  subscribeAudioState,
} from '../utils/audioPlayer';
import { buildAiDeepExplainNarrationFa } from '../utils/grammarAudio';
import {
  ClickableSpanishText,
  type TapWordHandler,
} from '../components/ClickableSpanishText';
import { AudioPauseBar, SpeakButton } from '../components/SpeakButton';
import { PdfImportCard } from '../components/PdfImportCard';
import { normalizeComparableText, normalizeSpanishEntry } from '../utils/contentDedup';
import { INITIAL_GRAMMAR_LESSONS } from '../data/curriculum';
import { GRAMMAR_DEEP_DIVE } from '../data/grammarDeepDive';
import { EXTENDED_GRAMMAR_DEEP_DIVE, EXTENDED_GRAMMAR_LESSONS } from '../data/grammarExtended';
import { FOUNDATION_GRAMMAR_DEEP_DIVE, FOUNDATION_GRAMMAR_LESSONS } from '../data/grammarFoundations';
import { GRAMMAR_IRREGULAR_VERBS } from '../data/grammarIrregularVerbs';
import otterMascotImg from '../assets/images/character_grammar_otter_1797662854587.jpg';

interface DeepExplainResult {
  overviewFa: string;
  keyPointsFa: Array<{ title: string; detail: string }>;
  persianTrapsFa: Array<{ wrongEs: string; rightEs: string; whyFa: string }>;
  extraExamples: Array<{ es: string; fa: string; noteFa: string }>;
  memoryTrickFa: string;
}

const DEEP_EXPLAIN_CACHE_KEY = 'lq_grammar_deep_ai_v1';

function loadDeepExplainCache(): Record<string, DeepExplainResult> {
  try {
    const raw = window.localStorage.getItem(DEEP_EXPLAIN_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, DeepExplainResult>) : {};
  } catch {
    return {};
  }
}

function saveDeepExplainCache(cache: Record<string, DeepExplainResult>): void {
  try {
    window.localStorage.setItem(DEEP_EXPLAIN_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage quota errors
  }
}

interface PersianReadButtonProps {
  activeKey: string;
  getText: () => string;
  idleLabel: string;
  loadingLabel: string;
  pauseLabel: string;
  resumeLabel: string;
  stopLabel: string;
  onError: (msg: string) => void;
  testId?: string;
  variant?: 'primary' | 'subtle';
}

const PersianReadButton: React.FC<PersianReadButtonProps> = ({
  activeKey,
  getText,
  idleLabel,
  loadingLabel,
  pauseLabel,
  resumeLabel,
  stopLabel,
  onError,
  testId,
  variant = 'subtle',
}) => {
  const [loading, setLoading] = useState(false);
  const [audioState, setAudioState] = useState<AudioPlaybackState>({ status: 'idle' });
  const requestTokenRef = useRef(0);

  useEffect(() => {
    return subscribeAudioState(setAudioState);
  }, []);

  useEffect(() => {
    requestTokenRef.current += 1;
    setLoading(false);
  }, [activeKey]);

  const isThisActive = audioState.status !== 'idle' && audioState.activeKey === activeKey;
  const isPlaying = isThisActive && audioState.status === 'playing';
  const isPaused = isThisActive && audioState.status === 'paused';

  const handleClick = async () => {
    if (loading) return;
    playSfx('pop');
    if (isPlaying) {
      pauseActiveAudio();
      return;
    }
    if (isPaused) {
      resumeActiveAudio();
      return;
    }
    const text = getText().trim();
    if (!text) return;
    const token = ++requestTokenRef.current;
    setLoading(true);
    await playPersianTts({
      text,
      activeKey,
      onError,
    });
    if (requestTokenRef.current === token) {
      setLoading(false);
    }
  };

  const baseTone = isPlaying
    ? 'bg-amber-600 hover:bg-amber-700 border-amber-600 text-white'
    : isPaused
      ? 'bg-purple-700 hover:bg-purple-800 border-purple-700 text-white'
      : variant === 'primary'
        ? 'bg-purple-700 hover:bg-purple-800 border-purple-700 text-white'
        : 'bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/70 dark:hover:bg-purple-900/70 border-purple-300/90 dark:border-purple-700/80 text-purple-900 dark:text-amber-200';

  return (
    <div className="inline-flex items-center gap-1.5 max-w-full">
      <button
        type="button"
        data-testid={testId}
        disabled={loading}
        onClick={() => void handleClick()}
        className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 sm:px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap ${baseTone}`}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
        ) : isPlaying ? (
          <Pause className="h-4 w-4 shrink-0" />
        ) : isPaused ? (
          <Play className="h-4 w-4 shrink-0" />
        ) : (
          <Volume2 className="h-4 w-4 shrink-0" />
        )}
        <span>
          {loading ? loadingLabel : isPlaying ? pauseLabel : isPaused ? resumeLabel : idleLabel}
        </span>
      </button>
      {isThisActive && (
        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            stopActiveAudio();
          }}
          aria-label={stopLabel}
          className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 hover:bg-red-100 shrink-0"
        >
          <Square className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

interface GrammarViewProps {
  uiLang: UiLanguage;
  lessons: GrammarLesson[];
  completedLessons: string[];
  hiddenCount: number;
  onCompleteLesson: (lessonId: string) => void;
  onToggleLessonLearned: (lessonId: string) => void;
  onAddGrammarLesson: (lesson: GrammarLesson) => void;
  onDeleteLesson: (id: string) => void;
  onRestoreDefaults: () => void;
  onLogMistake?: (item: NewMistakeInput) => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

export const GrammarView: React.FC<GrammarViewProps> = ({
  uiLang,
  lessons,
  completedLessons,
  hiddenCount,
  onCompleteLesson,
  onToggleLessonLearned,
  onAddGrammarLesson,
  onDeleteLesson,
  onRestoreDefaults,
  onLogMistake,
  onTapWord,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [selectedId, setSelectedId] = useState<string>(lessons[0]?.id || '');
  const [lessonOpen, setLessonOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [revealedPractice, setRevealedPractice] = useState<Record<string, boolean>>({});
  const [hedgehogHop, setHedgehogHop] = useState(false);
  const [deepCache, setDeepCache] = useState<Record<string, DeepExplainResult>>(() => loadDeepExplainCache());
  const [hiddenDeepIds, setHiddenDeepIds] = useState<Record<string, boolean>>({});
  const [deepLoadingId, setDeepLoadingId] = useState<string | null>(null);
  const [deepError, setDeepError] = useState<string | null>(null);

  const filteredLessons = useMemo(() => {
    const selected = levelFilter === 'ALL'
      ? lessons
      : lessons.filter((lesson) => lesson.level === levelFilter);
    const levelOrder: Record<CefrLevel, number> = { A1: 0, A2: 1, B1: 2, B2: 3 };
    return [...selected].sort((a, b) => levelOrder[a.level] - levelOrder[b.level]);
  }, [lessons, levelFilter]);

  const activeLesson =
    filteredLessons.find((l) => l.id === selectedId) || filteredLessons[0] || lessons[0];
  const activeDeepDive = activeLesson
    ? GRAMMAR_DEEP_DIVE[activeLesson.id] || EXTENDED_GRAMMAR_DEEP_DIVE[activeLesson.id] || FOUNDATION_GRAMMAR_DEEP_DIVE[activeLesson.id]
    : undefined;
  const activeIrregularGuide = activeLesson
    ? GRAMMAR_IRREGULAR_VERBS[activeLesson.id]
    : undefined;
  const lessonExamples = activeLesson
    ? [...activeLesson.examples, ...(activeDeepDive?.examples || [])].filter(
        (example, index, all) =>
          all.findIndex((candidate) => candidate.es.trim() === example.es.trim()) === index
      )
    : [];

  useEffect(() => {
    setQuizAnswers({});
    setRevealedPractice({});
    setDeepError(null);
    stopActiveAudio();
  }, [activeLesson?.id]);

  const activeAiDeep = activeLesson ? deepCache[activeLesson.id] : undefined;
  const isAiDeepHidden = Boolean(activeLesson && hiddenDeepIds[activeLesson.id]);

  const handleRequestDeepExplain = async () => {
    if (!activeLesson || deepLoadingId) return;
    playSfx('pop');
    setDeepLoadingId(activeLesson.id);
    setDeepError(null);
    try {
      const result = await safeFetchJson<DeepExplainResult>(
        '/api/grammar/deep-explain',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            titleFa: activeLesson.titleFa,
            titleEs: activeLesson.titleEs,
            level: activeLesson.level,
            summaryFa: activeLesson.summaryFa,
            explanationFa: activeLesson.explanationFa,
          }),
        },
        uiLang === 'fa' ? 'خطا در تولید توضیح تکمیلی گرامر' : 'Could not load deeper explanation'
      );
      setDeepCache((prev) => {
        const next = { ...prev, [activeLesson.id]: result };
        saveDeepExplainCache(next);
        return next;
      });
      setHiddenDeepIds((prev) => ({ ...prev, [activeLesson.id]: false }));
      playSfx('correct');
    } catch (err) {
      playSfx('wrong');
      setDeepError(
        normalizeClientErrorMessage(
          err,
          uiLang === 'fa'
            ? 'دریافت توضیح تکمیلی انجام نشد؛ دوباره تلاش کن.'
            : 'Could not load extended explanation.'
        )
      );
    } finally {
      setDeepLoadingId(null);
    }
  };

  useEffect(() => {
    if (!lessonOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLesson();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lessonOpen]);

  const closeLesson = () => {
    stopActiveAudio();
    setLessonOpen(false);
  };

  const handleSelectLesson = (id: string) => {
    playSfx('pop');
    setSelectedId(id);
    setQuizAnswers({});
    setLessonOpen(true);
  };

  return (
    <div className="space-y-3.5">
      <section className="rounded-3xl border border-purple-300/80 dark:border-purple-700/60 bg-gradient-to-br from-[#FDFBFF] via-[#F7F0FF] to-[#FFF7E8] dark:from-[#16102D] dark:via-[#1E143D] dark:to-[#291746] p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setHedgehogHop(true);
                setTimeout(() => setHedgehogHop(false), 500);
              }}
              aria-label={uiLang === 'fa' ? 'سمور کیمیاگر' : 'Scholar Otter'}
              className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/90 dark:border-amber-400/60 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/50 cursor-pointer transition-transform hover:scale-105"
            >
              <img
                src={otterMascotImg}
                alt={uiLang === 'fa' ? 'سمور کیمیاگر' : 'Scholar Otter'}
                referrerPolicy="no-referrer"
                className={`h-full w-full rounded-xl object-cover ${
                  hedgehogHop ? 'animate-mascot-hop' : 'animate-mascot-float'
                }`}
              />
              <Sparkles className="h-4 w-4 text-amber-500 absolute -top-1.5 -right-1.5 animate-sparkle pointer-events-none" />
            </button>

            <div className="space-y-1 min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug [text-wrap:balance]">
                {t.sections.grammarTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                {t.sections.grammarSub}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 w-full lg:w-auto lg:flex lg:flex-row lg:items-center shrink-0">
            <div
              dir="ltr"
              className="min-h-[40px] flex items-center justify-center text-xs font-bold text-amber-800 dark:text-amber-300 tabular-nums bg-white/90 dark:bg-purple-950/80 border border-amber-300/80 dark:border-amber-600/50 rounded-xl px-3 sm:px-3.5 py-2 text-center shadow-2xs whitespace-nowrap"
            >
              {completedLessons.length}/{lessons.length}
            </div>
            <div className="min-w-0 lg:flex-initial">
              <PdfImportCard
                targetModule="grammar"
                uiLang={uiLang}
                flat={true}
                onImported={(payload) => {
                  const data = payload as Partial<GrammarLesson> | null;
                  if (!data || typeof data.titleFa !== 'string' || !data.titleFa.trim()) {
                    onAudioError(uiLang === 'fa' ? 'از فایل درس گرامری قابل‌استفاده‌ای استخراج نشد.' : 'No usable grammar lesson was extracted.');
                    return;
                  }

                  const cleanRules = (Array.isArray(data.rules) ? data.rules : [])
                    .filter((rule) => rule && typeof rule.formulaEs === 'string' && typeof rule.meaningFa === 'string')
                    .map((rule) => ({
                      label: typeof rule.label === 'string' && rule.label.trim() ? rule.label.trim() : 'الگوی گرامری',
                      formulaEs: rule.formulaEs.trim(),
                      meaningFa: rule.meaningFa.trim(),
                    }));
                  const cleanExamples = (Array.isArray(data.examples) ? data.examples : [])
                    .filter((example) => example && typeof example.es === 'string' && example.es.trim())
                    .map((example) => ({
                      es: example.es.trim(),
                      fa: typeof example.fa === 'string' ? example.fa.trim() : '',
                      noteFa: typeof example.noteFa === 'string' ? example.noteFa.trim() : '',
                    }));
                  const cleanQuiz = (Array.isArray(data.quiz) ? data.quiz : [])
                    .filter((question) => question && typeof question.promptEs === 'string' && Array.isArray(question.options) && question.options.length >= 2)
                    .map((question) => ({
                      questionFa: typeof question.questionFa === 'string' ? question.questionFa : 'کدام گزینه درست است؟',
                      promptEs: question.promptEs,
                      options: question.options.filter((option): option is string => typeof option === 'string' && option.trim().length > 0),
                      correctIndex: Math.max(0, Math.min(question.options.length - 1, Number(question.correctIndex) || 0)),
                      explanationFa: typeof question.explanationFa === 'string' ? question.explanationFa : '',
                    }));

                  const rawLevel = data.level;
                  const lessonLevel = (['A1', 'A2', 'B1', 'B2'].includes(rawLevel || '') ? rawLevel : 'A2') as CefrLevel;
                  const newLesson: GrammarLesson = {
                    id: `custom-gr-${Date.now()}`,
                    level: lessonLevel,
                    titleFa: data.titleFa.trim(),
                    titleEs: typeof data.titleEs === 'string' && data.titleEs.trim() ? data.titleEs.trim() : data.titleFa.trim(),
                    summaryFa: typeof data.summaryFa === 'string' && data.summaryFa.trim() ? data.summaryFa.trim() : data.titleFa.trim(),
                    explanationFa: typeof data.explanationFa === 'string' ? data.explanationFa.trim() : '',
                    rules: cleanRules,
                    examples: cleanExamples,
                    quiz: cleanQuiz,
                    isCustom: true,
                  };
                  const knownLessons = [
                    ...lessons,
                    ...INITIAL_GRAMMAR_LESSONS,
                    ...EXTENDED_GRAMMAR_LESSONS,
                    ...FOUNDATION_GRAMMAR_LESSONS,
                  ];
                  const duplicate = knownLessons.some((lesson) =>
                    normalizeSpanishEntry(lesson.titleEs) === normalizeSpanishEntry(newLesson.titleEs) ||
                    normalizeComparableText(lesson.titleFa) === normalizeComparableText(newLesson.titleFa)
                  );
                  if (duplicate) {
                    throw new Error('این درس گرامر قبلاً در برنامه ذخیره شده است؛ نسخه تکراری اضافه نشد.');
                  }
                  onAddGrammarLesson(newLesson);
                  setSelectedId(newLesson.id);
                  setLessonOpen(true);
                  setQuizAnswers({});
                }}
              />
            </div>
            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={onRestoreDefaults}
                className="col-span-2 lg:col-span-1 min-h-[40px] w-full lg:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-300 dark:border-purple-700 bg-white/95 dark:bg-[#1E1638] px-3 py-2 text-xs font-semibold text-purple-800 dark:text-amber-300 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{uiLang === 'fa' ? `بازیابی (${hiddenCount})` : `Restore (${hiddenCount})`}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-[1.45fr_1fr_1fr_1fr_1fr] sm:inline-grid sm:grid-cols-[auto_repeat(4,minmax(44px,1fr))] gap-1 p-0.5 rounded-xl bg-purple-100/80 dark:bg-[#221942] w-full sm:w-auto">
        {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => {
              playSfx('pop');
              setLevelFilter(lvl);
            }}
            className={`min-h-[30px] w-full px-2 sm:px-3 py-0.5 rounded-lg text-[11px] font-semibold transition-colors flex items-center justify-center text-center whitespace-nowrap ${
              levelFilter === lvl
                ? 'bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 shadow-xs'
                : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
            }`}
          >
            {lvl === 'ALL' ? t.common.allLevels : lvl}
          </button>
        ))}
      </div>

      {uiLang === 'fa' && (
        <section className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-gradient-to-r from-purple-50/90 via-white to-amber-50/80 dark:from-[#21183B] dark:via-[#19132E] dark:to-[#2A2038] px-3.5 py-3.5 space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-300" />
            <h2 className="text-xs font-extrabold text-purple-950 dark:text-white">مسیر پیشنهادی تا B2</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="rounded-xl bg-white/80 dark:bg-[#17112E]/70 border border-purple-100 dark:border-purple-900/60 p-2.5">
              <p className="text-[11px] font-bold text-purple-800 dark:text-purple-200">۱. A1–A2 · پایه</p>
              <p className="text-[10px] leading-5 text-slate-600 dark:text-purple-200/75">افعال اصلی، جمله‌سازی، ضمیرها و گذشتهٔ پایه را محکم کن.</p>
            </div>
            <div className="rounded-xl bg-white/80 dark:bg-[#17112E]/70 border border-purple-100 dark:border-purple-900/60 p-2.5">
              <p className="text-[11px] font-bold text-purple-800 dark:text-purple-200">۲. B1 · پل ورود</p>
              <p className="text-[10px] leading-5 text-slate-600 dark:text-purple-200/75">زمان‌های گذشته، آینده، ساختارهای فعلی و جمله‌های موصولی را مسلط شو.</p>
            </div>
            <div className="rounded-xl bg-white/80 dark:bg-[#17112E]/70 border border-purple-100 dark:border-purple-900/60 p-2.5">
              <p className="text-[11px] font-bold text-purple-800 dark:text-purple-200">۳. B2 · تسلط پیشرفته</p>
              <p className="text-[10px] leading-5 text-slate-600 dark:text-purple-200/75">زمان‌های Subjuntivo، شرطی‌ها، نقل‌قول غیرمستقیم، مجهول و پیونددهنده‌های استدلالی.</p>
            </div>
          </div>
          <p className="text-[10px] leading-5 text-slate-600 dark:text-purple-200/75">
            روش هر درس: توضیح را کامل بخوان یا گوش بده، مثال‌ها و خطاهای رایج را مقایسه کن، تمرین را بدون دیدن پاسخ حل کن و در پایان آزمون کوتاه را بزن. لازم نیست تا وقتی یک درس را نفهمیده‌ای سراغ درس بعدی بروی.
          </p>
        </section>
      )}

      <div className="space-y-2.5">
<aside className="lg:col-span-4 space-y-2.5">
          {filteredLessons.map((lesson) => {
            const active = activeLesson?.id === lesson.id;
            const done = completedLessons.includes(lesson.id);
            return (
              <div
                key={lesson.id}
                className={`w-full rounded-2xl border p-3.5 transition-colors flex items-start justify-between gap-2 ${
                  active
                    ? 'border-purple-600 bg-purple-100/70 dark:bg-purple-950/60 dark:border-amber-400/70'
                    : 'border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] hover:border-purple-400'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectLesson(lesson.id)}
                  className={`flex-1 min-w-0 space-y-1 ${
                    t.dir === 'rtl' ? 'text-right' : 'text-left'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-purple-300/80">
                    <span>
                      {lesson.level}
                      {lesson.isCustom ? ' · PDF' : ''}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-purple-700 dark:text-amber-300 font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                  <h2 className="text-sm font-bold text-purple-950 dark:text-white">
                    {lesson.titleFa}
                  </h2>
                  <p dir="ltr" className="font-es text-xs text-slate-500 dark:text-purple-300/80 text-start">
                    {lesson.titleEs}
                  </p>
                  <p className="text-[11px] leading-5 text-slate-600 dark:text-purple-200/75 line-clamp-2">
                    {lesson.summaryFa}
                  </p>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleLessonLearned(lesson.id)}
                    aria-pressed={done}
                    aria-label={done ? `لغو تیک یادگیری ${lesson.titleFa}` : `تیک یادگیری ${lesson.titleFa}`}
                    className={`min-h-[34px] min-w-[34px] px-2 inline-flex items-center justify-center gap-1 rounded-xl text-[11px] font-bold border transition-colors ${
                      done
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                        : 'bg-white dark:bg-[#1E1638] border-emerald-300 dark:border-emerald-700/70 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">
                      {done
                        ? uiLang === 'fa'
                          ? 'یاد گرفتم'
                          : 'Learned'
                        : uiLang === 'fa'
                          ? 'تیک'
                          : 'Mark'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteLesson(lesson.id)}
                    aria-label={`حذف ${lesson.titleFa}`}
                    className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </aside>
</div>

      {lessonOpen && activeLesson && (
  <div className="fixed inset-0 z-[70] bg-slate-950/65 sm:p-4 flex items-stretch justify-center">
    <section
      role="dialog"
      aria-modal="true"
      aria-label={activeLesson.titleFa}
      className="w-full h-full max-w-5xl sm:rounded-3xl overflow-hidden bg-white dark:bg-[#17112E] border border-purple-200/80 dark:border-purple-800/70 shadow-2xl flex flex-col"
    >
      <header className="shrink-0 px-3.5 pt-[calc(0.875rem+env(safe-area-inset-top))] pb-3.5 sm:p-5 border-b border-purple-200/80 dark:border-purple-800/70 bg-gradient-to-l from-purple-50/95 via-white to-amber-50/70 dark:from-[#211542] dark:via-[#17112E] dark:to-[#241838]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-purple-300/80">
              <span>{activeLesson.level}</span>
              <span>·</span>
              <span>{completedLessons.includes(activeLesson.id) ? (uiLang === 'fa' ? 'تکمیل‌شده' : 'Completed') : (uiLang === 'fa' ? 'درس در حال یادگیری' : 'Lesson in progress')}</span>
            </div>
            <div className="flex items-baseline gap-1.5 sm:gap-2 min-w-0">
              <h2
                title={activeLesson.titleFa}
                className="text-sm sm:text-xl font-extrabold text-purple-950 dark:text-white leading-snug whitespace-nowrap truncate min-w-0"
              >
                {activeLesson.titleFa}
              </h2>
              <span aria-hidden="true" className="text-purple-300 dark:text-purple-700 shrink-0 text-xs">
                ·
              </span>
              <p
                dir="ltr"
                title={activeLesson.titleEs}
                className="font-es text-xs sm:text-sm text-purple-700 dark:text-amber-300 whitespace-nowrap truncate min-w-0 shrink"
              >
                {activeLesson.titleEs}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={closeLesson}
              aria-label={uiLang === 'fa' ? 'بستن درس' : 'Close lesson'}
              className="h-8 w-8 rounded-lg border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#1E1638] inline-flex items-center justify-center text-purple-800 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <PersianReadButton
            activeKey={`grammar-fa::${activeLesson.id}`}
            getText={() =>
              [
                activeLesson.explanationFa,
                ...(activeDeepDive?.sections || []).map((section) => `${section.title}. ${section.body}`),
              ].join('. ')
            }
            idleLabel={uiLang === 'fa' ? 'شنیدن توضیح فارسی درس' : 'Listen to Persian explanation'}
            loadingLabel={uiLang === 'fa' ? 'در حال آماده کردن صدا...' : 'Loading audio...'}
            pauseLabel={uiLang === 'fa' ? 'توقف موقت' : 'Pause'}
            resumeLabel={uiLang === 'fa' ? 'ادامه پخش' : 'Resume'}
            stopLabel={uiLang === 'fa' ? 'قطع کامل صدا' : 'Stop audio'}
            onError={onAudioError}
            testId="grammar-intro-fa-tts-btn"
            variant="primary"
          />
          <AudioPauseBar uiLang={uiLang} compact />
          <span className="order-last md:order-none w-full md:w-auto text-[11px] text-slate-500 dark:text-purple-300/75">
            {uiLang === 'fa' ? 'اول مفهوم را یاد بگیر، بعد مثال‌ها و تمرین‌ها را انجام بده.' : 'Understand the concept first, then study examples and practise.'}
          </span>
          <div className="ms-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleLessonLearned(activeLesson.id)}
              aria-pressed={completedLessons.includes(activeLesson.id)}
              className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-xs font-bold border transition-colors ${
                completedLessons.includes(activeLesson.id)
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                  : 'bg-white dark:bg-[#1E1638] border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
              }`}
            >
              {completedLessons.includes(activeLesson.id) ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <Check className="h-4 w-4 shrink-0" />
              )}
              <span>
                {completedLessons.includes(activeLesson.id)
                  ? uiLang === 'fa'
                    ? 'یاد گرفتم ✓'
                    : 'Learned ✓'
                  : uiLang === 'fa'
                    ? 'تیک یادگیری'
                    : 'Mark Learned'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                closeLesson();
                onDeleteLesson(activeLesson.id);
              }}
              aria-label={`حذف درس ${activeLesson.titleFa}`}
              title={uiLang === 'fa' ? 'حذف درس' : 'Delete lesson'}
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-purple-200 dark:border-purple-800 bg-white/85 dark:bg-[#1E1638] text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors shrink-0"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto overscroll-contain px-3.5 pt-3.5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6">
        <div className="max-w-4xl mx-auto space-y-5">

            <div className="space-y-2 pb-4 border-b border-purple-200/70 dark:border-purple-800/60">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="text-xs font-semibold text-purple-700 dark:text-amber-300">
                  {activeLesson.level} ·{' '}
                  <ClickableSpanishText
                    text={activeLesson.titleEs}
                    onTapWord={onTapWord}
                    sourceLabel={activeLesson.titleFa}
                  />
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/90 leading-7">
                {activeLesson.explanationFa}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={deepLoadingId === activeLesson.id}
                  onClick={() => void handleRequestDeepExplain()}
                  className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-amber-300/90 dark:border-amber-600/70 bg-gradient-to-l from-amber-50 via-white to-purple-50 dark:from-amber-950/35 dark:via-[#1E1638] dark:to-purple-950/40 hover:border-purple-500 px-3.5 py-2 text-xs font-bold text-purple-950 dark:text-amber-200 shadow-2xs disabled:opacity-60 transition-colors"
                >
                  {deepLoadingId === activeLesson.id ? (
                    <Loader2 className="h-4 w-4 animate-spin text-purple-700 dark:text-amber-300" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-300" />
                  )}
                  <span>
                    {deepLoadingId === activeLesson.id
                      ? uiLang === 'fa'
                        ? 'در حال نوشتن توضیح کامل‌تر...'
                        : 'Generating deeper guide...'
                      : activeAiDeep
                        ? uiLang === 'fa'
                          ? 'تازه‌سازی توضیح کامل‌تر'
                          : 'Refresh extended explanation'
                        : uiLang === 'fa'
                          ? 'توضیح کامل‌تر و مثال‌های بیشتر'
                          : 'Deeper explanation & examples'}
                  </span>
                </button>
                {activeAiDeep && (
                  <>
                    <button
                      type="button"
                      data-testid="grammar-deep-toggle-btn"
                      onClick={() => {
                        playSfx('pop');
                        if (!isAiDeepHidden) stopActiveAudio();
                        setHiddenDeepIds((prev) => ({
                          ...prev,
                          [activeLesson.id]: !prev[activeLesson.id],
                        }));
                      }}
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-purple-300/90 dark:border-purple-700 bg-white/90 dark:bg-[#1E1638] hover:bg-purple-50 dark:hover:bg-purple-950/60 px-3 py-2 text-xs font-semibold text-purple-900 dark:text-purple-100 transition-colors"
                    >
                      {isAiDeepHidden ? (
                        <Eye className="h-4 w-4 shrink-0" />
                      ) : (
                        <EyeOff className="h-4 w-4 shrink-0" />
                      )}
                      <span>
                        {isAiDeepHidden
                          ? uiLang === 'fa'
                            ? 'نمایش توضیح کامل‌تر'
                            : 'Show extended guide'
                          : uiLang === 'fa'
                            ? 'پنهان کردن توضیح کامل‌تر'
                            : 'Hide extended guide'}
                      </span>
                    </button>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{uiLang === 'fa' ? 'توضیح تکمیلی ذخیره شد' : 'Saved offline'}</span>
                    </span>
                  </>
                )}
              </div>
              {deepError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/35 px-3 py-2 text-xs font-medium text-rose-800 dark:text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{deepError}</span>
                </div>
              )}
            </div>

            {activeAiDeep && !isAiDeepHidden && (
              <div
                data-testid="grammar-deep-card"
                className="rounded-2xl border border-purple-300/80 dark:border-purple-700/70 bg-gradient-to-br from-purple-50/90 via-white to-amber-50/75 dark:from-[#211542] dark:via-[#17112E] dark:to-[#241838] p-4 sm:p-5 space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-extrabold text-purple-950 dark:text-white flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-300 shrink-0" />
                      <span>{uiLang === 'fa' ? 'توضیح عمیق و کاربردی معلم' : 'Extended Teacher Guide'}</span>
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      {buildAiDeepExplainNarrationFa(activeAiDeep) && (
                        <PersianReadButton
                          activeKey={`grammar-deep-fa::${activeLesson.id}`}
                          getText={() => buildAiDeepExplainNarrationFa(activeAiDeep)}
                          idleLabel={uiLang === 'fa' ? 'شنیدن توضیح کامل‌تر به فارسی' : 'Listen to extended guide in Persian'}
                          loadingLabel={uiLang === 'fa' ? 'در حال آماده کردن صدا...' : 'Loading audio...'}
                          pauseLabel={uiLang === 'fa' ? 'توقف موقت' : 'Pause'}
                          resumeLabel={uiLang === 'fa' ? 'ادامه پخش' : 'Resume'}
                          stopLabel={uiLang === 'fa' ? 'قطع کامل صدا' : 'Stop audio'}
                          onError={onAudioError}
                          testId="grammar-deep-fa-tts-btn"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('pop');
                          stopActiveAudio();
                          setHiddenDeepIds((prev) => ({ ...prev, [activeLesson.id]: true }));
                        }}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-700 bg-white/85 dark:bg-[#17112E] hover:bg-purple-50 dark:hover:bg-purple-950/60 px-3 py-1.5 text-xs font-semibold text-purple-800 dark:text-purple-200 transition-colors"
                      >
                        <EyeOff className="h-3.5 w-3.5 shrink-0" />
                        <span>{uiLang === 'fa' ? 'پنهان کردن' : 'Hide'}</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm leading-7 text-slate-700 dark:text-purple-100 whitespace-pre-line">
                    {activeAiDeep.overviewFa}
                  </p>
                </div>

                {Array.isArray(activeAiDeep.keyPointsFa) && activeAiDeep.keyPointsFa.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {activeAiDeep.keyPointsFa.map((pt, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-purple-200/70 dark:border-purple-800/60 bg-white/90 dark:bg-[#17112E] p-3.5 space-y-1"
                      >
                        <h4 className="text-xs sm:text-sm font-bold text-purple-900 dark:text-amber-300">
                          {idx + 1}. {pt.title}
                        </h4>
                        <p className="text-xs leading-6 text-slate-700 dark:text-purple-100/90">
                          {pt.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {Array.isArray(activeAiDeep.persianTrapsFa) && activeAiDeep.persianTrapsFa.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs sm:text-sm font-bold text-purple-950 dark:text-white">
                      {uiLang === 'fa' ? 'تله‌های رایج فارسی‌زبان‌ها' : 'Common Traps for Persian Speakers'}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {activeAiDeep.persianTrapsFa.map((trap, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-rose-200/80 dark:border-rose-900/70 bg-white/85 dark:bg-[#17112E] p-3 space-y-1.5"
                        >
                          <p dir="ltr" className="font-es text-xs text-rose-700 dark:text-rose-300 line-through">
                            {trap.wrongEs}
                          </p>
                          <p dir="ltr" className="font-es text-sm font-bold text-emerald-700 dark:text-emerald-300">
                            {trap.rightEs}
                          </p>
                          <p className="text-xs leading-6 text-slate-600 dark:text-purple-200/85">
                            {trap.whyFa}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {Array.isArray(activeAiDeep.extraExamples) && activeAiDeep.extraExamples.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs sm:text-sm font-bold text-purple-950 dark:text-white">
                      {uiLang === 'fa' ? 'مثال‌های روزمره اسپانیا (es-ES)' : 'Extra Spain Spanish Examples'}
                    </h4>
                    <div className="space-y-2">
                      {activeAiDeep.extraExamples.map((ex, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-purple-200/70 dark:border-purple-800/60 bg-white/90 dark:bg-[#17112E] p-3 space-y-1"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p dir="ltr" className="font-es text-sm font-bold text-purple-950 dark:text-white text-start">
                              <ClickableSpanishText
                                text={ex.es}
                                onTapWord={onTapWord}
                                sourceLabel={activeLesson.titleFa}
                              />
                            </p>
                            <SpeakButton text={ex.es} compact onError={onAudioError} />
                          </div>
                          <p className="text-xs font-semibold text-purple-700 dark:text-amber-300">{ex.fa}</p>
                          {ex.noteFa && (
                            <p className="text-[11px] leading-5 text-slate-600 dark:text-purple-200/80">{ex.noteFa}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeAiDeep.memoryTrickFa && (
                  <div className="rounded-xl border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/90 dark:bg-amber-950/30 p-3.5">
                    <p className="text-[11px] font-bold text-amber-800 dark:text-amber-300 mb-1">
                      {uiLang === 'fa' ? 'رمز یادآوری سریع' : 'Memory Shortcut'}
                    </p>
                    <p className="text-xs sm:text-sm leading-6 text-amber-950 dark:text-amber-100">
                      {activeAiDeep.memoryTrickFa}
                    </p>
                  </div>
                )}
              </div>
            )}


            {activeDeepDive && (
              <div className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/20 p-4 sm:p-5 space-y-4">
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                    {uiLang === 'fa' ? 'آموزش کامل و مرحله‌به‌مرحله' : uiLang === 'es' ? 'Explicación completa' : 'Full step-by-step lesson'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-purple-200/80">
                    {uiLang === 'fa' ? 'مفهوم، ساختار، تفاوت‌ها و نکته‌های مهم را به‌ترتیب بخوان؛ بعد تمرین‌ها را بدون دیدن جواب حل کن.' : 'Study the concept, structure and common contrasts, then solve the exercises before revealing the answers.'}
                  </p>
                </div>
                {activeDeepDive.sections.map((section, index) => (
                  <div key={index} className="rounded-xl bg-white/80 dark:bg-[#17112E] border border-purple-100 dark:border-purple-900/70 p-3.5 space-y-2">
                    <h4 className="text-xs sm:text-sm font-bold text-purple-800 dark:text-amber-300">{index + 1}. {section.title}</h4>
                    <p className="text-xs sm:text-sm leading-7 text-slate-700 dark:text-purple-100/90 whitespace-pre-line">{section.body}</p>
                    {section.pattern && (
                      <p dir="ltr" className="font-es text-sm font-bold text-purple-900 dark:text-amber-200 bg-purple-50 dark:bg-purple-950/50 rounded-lg p-2">{section.pattern}</p>
                    )}
                  </div>
                ))}
                {activeDeepDive.commonMistakes.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs sm:text-sm font-bold text-purple-950 dark:text-white">
                      {uiLang === 'fa' ? 'اشتباه‌های رایج و اصلاح آن‌ها' : 'Common mistakes and corrections'}
                    </h4>
                    {activeDeepDive.commonMistakes.map((mistake, index) => (
                      <div key={index} className="rounded-xl border border-rose-200 dark:border-rose-900/70 bg-white/70 dark:bg-[#17112E] p-3 space-y-1.5">
                        <p dir="ltr" className="font-es text-xs text-rose-700 dark:text-rose-300 line-through">{mistake.wrong}</p>
                        <p dir="ltr" className="font-es text-sm font-bold text-emerald-700 dark:text-emerald-300">{mistake.correct}</p>
                        <p className="text-xs leading-6 text-slate-600 dark:text-purple-200/80">{mistake.why}</p>
                      </div>
                    ))}
                  </div>
                )}
                {activeDeepDive.practice.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs sm:text-sm font-bold text-purple-950 dark:text-white">
                      {uiLang === 'fa' ? 'تمرین تشریحی؛ اول خودت جواب بده' : 'Open practice — answer before revealing'}
                    </h4>
                    {activeDeepDive.practice.map((item, index) => {
                      const practiceKey = activeLesson.id + ':' + index;
                      const revealed = Boolean(revealedPractice[practiceKey]);
                      return (
                        <div key={practiceKey} className="rounded-xl border border-purple-200 dark:border-purple-800 bg-white/80 dark:bg-[#17112E] p-3.5 space-y-2">
                          <p className="text-xs font-semibold text-slate-700 dark:text-purple-100">{index + 1}. {item.question}</p>
                          {item.prompt && <p dir="ltr" className="font-es text-sm font-bold text-purple-800 dark:text-amber-200">{item.prompt}</p>}
                          <button
                            type="button"
                            onClick={() => setRevealedPractice((current) => ({ ...current, [practiceKey]: !current[practiceKey] }))}
                            className="min-h-[34px] rounded-lg border border-purple-300 dark:border-purple-700 px-3 py-1.5 text-[11px] font-semibold text-purple-800 dark:text-amber-200"
                          >
                            {revealed ? (uiLang === 'fa' ? 'پنهان کردن پاسخ' : 'Hide answer') : (uiLang === 'fa' ? 'نمایش پاسخ و دلیل' : 'Reveal answer and explanation')}
                          </button>
                          {revealed && (
                            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-3 space-y-1.5">
                              <p dir="ltr" className="font-es text-sm font-bold text-emerald-800 dark:text-emerald-200">{item.answer}</p>
                              <p className="text-xs text-emerald-900 dark:text-emerald-100">{item.translation}</p>
                              <p className="text-xs leading-6 text-slate-600 dark:text-purple-200/80">{item.explanation}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeIrregularGuide && (
              <div
                data-testid="grammar-irregular-verbs"
                className="rounded-2xl border border-rose-200/85 dark:border-rose-900/60 bg-gradient-to-br from-rose-50/55 via-white to-purple-50/50 dark:from-[#26142A]/80 dark:via-[#17112E] dark:to-[#1E1638] p-4 sm:p-5 space-y-4"
              >
                <div className="space-y-1.5">
                  <h3 className="text-sm sm:text-base font-extrabold text-purple-950 dark:text-white flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-300 shrink-0" />
                    <span>{activeIrregularGuide.titleFa}</span>
                  </h3>
                  <p
                    dir="rtl"
                    className="text-xs sm:text-sm leading-7 text-slate-700 dark:text-purple-100/90 [unicode-bidi:plaintext]"
                  >
                    {activeIrregularGuide.introFa}
                  </p>
                </div>

                <div className="space-y-3">
                  {activeIrregularGuide.groups.map((group, gIdx) => (
                    <div
                      key={gIdx}
                      className="rounded-xl border border-purple-200/75 dark:border-purple-800/65 bg-white/90 dark:bg-[#140E27] p-3.5 space-y-2.5 min-w-0"
                    >
                      <div className="space-y-1">
                        <h4 className="text-xs sm:text-sm font-bold text-purple-900 dark:text-amber-300">
                          {group.titleFa}
                        </h4>
                        <p
                          dir="rtl"
                          className="text-[11px] sm:text-xs leading-6 text-slate-600 dark:text-purple-200/80 [unicode-bidi:plaintext]"
                        >
                          {group.ruleFa}
                        </p>
                        {group.ruleEs && (
                          <p
                            dir="ltr"
                            className="inline-block rounded-md bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60 px-2 py-0.5 font-es text-xs font-bold text-purple-900 dark:text-amber-200"
                          >
                            {group.ruleEs}
                          </p>
                        )}
                      </div>

                      <div className="divide-y divide-purple-100 dark:divide-purple-900/60 rounded-lg border border-purple-100 dark:border-purple-900/60 overflow-hidden">
                        {group.entries.map((entry, eIdx) => {
                          const showSpeak =
                            entry.formsEs.length <= 68 &&
                            !entry.formsEs.includes('...') &&
                            !entry.formsEs.includes('→') &&
                            !entry.formsEs.endsWith('-');
                          return (
                            <div
                              key={`${entry.infinitive}-${eIdx}`}
                              className="p-2.5 sm:p-3 bg-purple-50/25 dark:bg-[#1A1332]/70 space-y-1 min-w-0"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                                <span
                                  dir="ltr"
                                  className="font-es text-xs sm:text-sm font-extrabold text-rose-700 dark:text-rose-300"
                                >
                                  {entry.infinitive}
                                </span>
                                <span className="text-[11px] font-semibold text-slate-600 dark:text-purple-200/85">
                                  {entry.meaningFa}
                                </span>
                              </div>
                              <div className="flex items-start justify-between gap-2 min-w-0">
                                <p
                                  dir="ltr"
                                  className="font-es text-xs sm:text-sm font-bold text-purple-950 dark:text-white leading-relaxed break-words flex-1 min-w-0 text-start"
                                >
                                  {entry.formsEs}
                                </p>
                                {showSpeak && (
                                  <SpeakButton text={entry.formsEs} compact onError={onAudioError} />
                                )}
                              </div>
                              {entry.noteFa && (
                                <p
                                  dir="rtl"
                                  className="text-[11px] leading-5 text-slate-600 dark:text-purple-200/80 [unicode-bidi:plaintext]"
                                >
                                  {entry.noteFa}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              <h3 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                {uiLang === 'fa' ? 'الگوهای کلیدی' : uiLang === 'es' ? 'Reglas clave' : 'Key Patterns'}
              </h3>
              <div className="divide-y divide-purple-200/70 dark:divide-purple-800/60 rounded-2xl border border-purple-200/80 dark:border-purple-800/60 overflow-hidden">
                {activeLesson.rules.map((r, i) => (
                  <div
                    key={i}
                    className="p-3.5 bg-purple-50/40 dark:bg-[#1E1638]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        {r.label}
                      </span>
                      <p dir="ltr" className="font-es text-sm sm:text-base font-bold text-purple-950 dark:text-white text-start">
                        <ClickableSpanishText
                          text={r.formulaEs}
                          onTapWord={onTapWord}
                          sourceLabel={activeLesson.titleFa}
                        />
                      </p>
                      <p className="text-xs text-slate-600 dark:text-purple-200/80">
                        {r.meaningFa}
                      </p>
                    </div>
                    <SpeakButton text={r.formulaEs} compact onError={onAudioError} />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                {uiLang === 'fa'
                  ? 'مثال‌های کاربردی با صدا و ترجمه'
                  : uiLang === 'es'
                    ? 'Ejemplos con audio de España'
                    : 'Examples with Spain Audio'}
              </h3>
              <div className="space-y-2.5">
                {lessonExamples.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p dir="ltr" className="font-es text-sm sm:text-base font-semibold text-purple-950 dark:text-white text-start">
                        <ClickableSpanishText
                          text={ex.es}
                          onTapWord={onTapWord}
                          sourceLabel={activeLesson.titleFa}
                        />
                      </p>
                      <SpeakButton text={ex.es} compact onError={onAudioError} />
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-purple-700 dark:text-amber-300">
                      {ex.fa}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-purple-300/80">{ex.noteFa}</p>
                  </div>
                ))}
              </div>
            </div>

            {activeLesson.quiz.length > 0 && (
              <div className="space-y-3.5 pt-4 border-t border-purple-200/70 dark:border-purple-800/60">
                <h3 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                  {uiLang === 'fa'
                    ? 'تمرین سریع این درس'
                    : uiLang === 'es'
                      ? 'Práctica rápida'
                      : 'Lesson Quick Check'}
                </h3>
                {activeLesson.quiz.map((q, qIdx) => {
                  const chosen = quizAnswers[qIdx];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={qIdx}
                      className="rounded-2xl bg-purple-50/50 dark:bg-[#1E1638] border border-purple-200/80 dark:border-purple-800/60 p-4 space-y-2.5"
                    >
                      <p className="text-xs sm:text-sm font-semibold text-purple-950 dark:text-white">
                        {q.questionFa}
                      </p>
                      <p dir="ltr" className="font-es text-sm sm:text-base font-bold text-purple-700 dark:text-amber-300 text-start">
                        <ClickableSpanishText
                          text={q.promptEs}
                          onTapWord={onTapWord}
                          sourceLabel={activeLesson.titleFa}
                        />
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isCorrect = optIdx === q.correctIndex;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={answered}
                              onClick={() => {
                                const next = { ...quizAnswers, [qIdx]: optIdx };
                                setQuizAnswers(next);
                                playSfx(isCorrect ? 'correct' : 'wrong');
                                if (!isCorrect && onLogMistake) {
                                  onLogMistake({
                                    wrongText: opt,
                                    correctedText: q.options[q.correctIndex] || opt,
                                    category: 'grammar',
                                    sourceLabel: activeLesson.titleFa,
                                    promptContext: q.promptEs || q.questionFa,
                                    explanationFa: q.explanationFa || activeLesson.summaryFa || '',
                                    level: activeLesson.level,
                                  });
                                }
                                if (Object.keys(next).length >= activeLesson.quiz.length) {
                                  onCompleteLesson(activeLesson.id);
                                }
                              }}
                              className={`min-h-[42px] rounded-xl border px-3 py-1.5 font-es text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-colors ${
                                !answered
                                  ? 'bg-white dark:bg-[#17112E] border-purple-200 dark:border-purple-800 hover:border-purple-600'
                                  : isCorrect
                                    ? 'bg-gradient-to-r from-purple-100 to-amber-50 dark:from-purple-950/70 dark:to-amber-950/40 border-purple-600 text-purple-950 dark:text-amber-200'
                                    : isSelected
                                      ? 'bg-red-50 dark:bg-red-950/60 border-red-500 text-red-800 dark:text-red-200'
                                      : 'bg-white dark:bg-[#17112E] border-purple-200 dark:border-purple-900 opacity-60'
                              }`}
                            >
                              <span>{opt}</span>
                              {answered && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                              {answered && isSelected && !isCorrect && (
                                <XCircle className="h-4 w-4 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <p className="text-xs text-slate-600 dark:text-purple-200/90">
                          {q.explanationFa}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          
        </div>
      </div>
    </section>
  </div>
)}
    </div>
  );
};
