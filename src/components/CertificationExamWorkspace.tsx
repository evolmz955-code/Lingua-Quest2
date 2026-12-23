import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, BookOpen, CheckCircle2, Clock3, Headphones, Loader2, Mic, PenLine, RotateCcw, Sparkles, Trophy, Volume2, XCircle } from 'lucide-react';
import type { UiLanguage } from '../types';
import { apiFetch } from '../utils/apiBase';
import { getCertificationExamSpec, getDeleQualification, type CertificationFamily, type CertificationLevel, type CertificationSection, type CertificationSectionSpec } from '../data/certificationExamSpecs';

type ExamItem = {
  promptFa: string;
  promptEs: string;
  options: string[];
  correctIndex: number;
  explanationFa: string;
  optionGroup?: number;
};

type ExamTask = {
  taskNumber: number;
  titleFa: string;
  titleEs: string;
  instructionsFa: string;
  stimulusEs: string;
  items: ExamItem[];
  taskFormat: 'multiple-choice' | 'matching' | 'gap-fill';
  optionBankEs: string[];
  minWords: number;
  maxWords: number;
  followUpsEs: string[];
  preparationSeconds: number;
};

type GeneratedSection = { tasks: ExamTask[] };
type SectionResult = { key: CertificationSection; percent: number; points: number; maxPoints: number; feedbackFa?: string; taskFeedback?: string[] };

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: any) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: any) => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

interface CertificationExamWorkspaceProps {
  uiLang: UiLanguage;
  onEarnXp: (xp: number) => void;
}

const SECTION_ICONS = {
  reading: BookOpen,
  listening: Headphones,
  writing: PenLine,
  speaking: Mic,
};

const SECTION_ORDER: CertificationSection[] = ['reading', 'listening', 'writing', 'speaking'];

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
}

function wordCount(value: string): number {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

function sectionLabel(key: CertificationSection, uiLang: UiLanguage): string {
  const fa: Record<CertificationSection, string> = {
    reading: 'درک مطلب',
    listening: 'درک شنیداری',
    writing: 'بیان و تعامل نوشتاری',
    speaking: 'بیان و تعامل شفاهی',
  };
  const en: Record<CertificationSection, string> = {
    reading: 'Reading comprehension',
    listening: 'Listening comprehension',
    writing: 'Written expression and interaction',
    speaking: 'Oral expression and interaction',
  };
  return uiLang === 'fa' ? fa[key] : en[key];
}

export const CertificationExamWorkspace: React.FC<CertificationExamWorkspaceProps> = ({ uiLang, onEarnXp }) => {
  const [family, setFamily] = useState<CertificationFamily>('DELE');
  const [level, setLevel] = useState<CertificationLevel>('A2');
  const [stage, setStage] = useState<'intro' | 'running' | 'review' | 'complete'>('intro');
  const [sectionIndex, setSectionIndex] = useState(0);
  const [content, setContent] = useState<GeneratedSection | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [results, setResults] = useState<SectionResult[]>([]);
  const [sectionFeedback, setSectionFeedback] = useState('');
  const [audioCounts, setAudioCounts] = useState<Record<number, number>>({});
  const [audioError, setAudioError] = useState('');
  const [recordingTask, setRecordingTask] = useState<number | null>(null);
  const [speechError, setSpeechError] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const attemptRef = useRef(0);
  const listeningAudioRef = useRef<HTMLAudioElement | null>(null);

  const examSpec = useMemo(() => getCertificationExamSpec(family, level), [family, level]);
  const currentSectionSpec = examSpec.sections[sectionIndex];
  const currentSection = currentSectionSpec?.key;
  const isPersian = uiLang === 'fa';
  const overallPoints = results.reduce((sum, item) => sum + item.points, 0);
  const overallMax = results.reduce((sum, item) => sum + item.maxPoints, 0);
  const deleQualification = family === 'DELE' ? getDeleQualification(results) : null;
  const totalItems = content?.tasks.reduce((sum, task) => sum + task.items.length, 0) || 0;
  const answeredItems = Object.keys(answers).length;

  useEffect(() => {
    if (stage !== 'running') return;
    const timerId = window.setInterval(() => {
      setTimeLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [stage, sectionIndex]);

  useEffect(() => () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
    if (listeningAudioRef.current) { listeningAudioRef.current.pause(); listeningAudioRef.current.src = ''; listeningAudioRef.current = null; }
  }, []);

  const loadSection = async (nextIndex: number) => {
    const nextSpec = examSpec.sections[nextIndex];
    if (!nextSpec) return;
    setLoading(true);
    setError('');
    setAudioError('');
    setSpeechError('');
    setAnswers({});
    setResponses({});
    setAudioCounts({});
    setSectionFeedback('');
    try {
      const res = await apiFetch('/api/certification-exam/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          family,
          level,
          section: nextSpec.key,
          attemptIndex: ++attemptRef.current,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'ساخت محتوای آزمون ناموفق بود.');
      const tasks = Array.isArray(data?.tasks) ? data.tasks as ExamTask[] : [];
      if (tasks.length !== nextSpec.taskCount) {
        throw new Error('تعداد تکلیف‌های تولیدشده با ساختار رسمی این آزمون مطابقت ندارد. دوباره تلاش کن.');
      }
      if (nextSpec.key === 'reading' || nextSpec.key === 'listening') {
        const itemCount = tasks.reduce((sum, task) => sum + (Array.isArray(task.items) ? task.items.length : 0), 0);
        if (itemCount !== nextSpec.itemCount) {
          throw new Error('تعداد سؤال‌های تولیدشده کامل نیست. دوباره تلاش کن تا مجموعهٔ کامل ساخته شود.');
        }
      }
      setContent({ tasks });
      setSectionIndex(nextIndex);
      setTimeLeft(nextSpec.durationMinutes * 60);
      setStage('running');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ارتباط با سرویس تولید آزمون برقرار نشد.');
    } finally {
      setLoading(false);
    }
  };

  const startExam = async () => {
    setResults([]);
    setSectionIndex(0);
    attemptRef.current = Math.floor(Date.now() / 1000);
    await loadSection(0);
  };

  const playListeningTask = async (task: ExamTask) => {
    const count = audioCounts[task.taskNumber] || 0;
    if (count >= 2) {
      setAudioError(isPersian ? 'برای هر تکلیف حداکثر دو بار پخش در نظر گرفته شده است.' : 'Each audio task can be played twice.');
      return;
    }
    if (!task.stimulusEs?.trim()) {
      setAudioError(isPersian ? 'متن فایل شنیداری این تکلیف موجود نیست.' : 'This task has no listening script.');
      return;
    }
    setAudioError('');
    try {
      // Use the app's natural Spanish TTS service (Gemini / Castilian neural MP3)
      // instead of the device's robotic browser speechSynthesis voice.
      const res = await apiFetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: task.stimulusEs,
          voiceName: 'Aoede',
          style: 'Natural, conversational native woman from Madrid. Authentic Peninsular Spanish pronunciation, realistic pauses and expressive intonation. Read the listening passage exactly as written; do not add words.',
          preferStudio: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.audioBase64) throw new Error(data?.error || 'Natural audio generation failed.');
      const mimeType = data.mimeType === 'audio/mpeg' ? 'audio/mpeg' : 'audio/wav';
      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blobUrl = URL.createObjectURL(new Blob([bytes], { type: mimeType }));
      if (listeningAudioRef.current) {
        listeningAudioRef.current.pause();
        if (listeningAudioRef.current.src.startsWith('blob:')) URL.revokeObjectURL(listeningAudioRef.current.src);
      }
      const audio = new Audio(blobUrl);
      listeningAudioRef.current = audio;
      audio.onended = () => {
        URL.revokeObjectURL(blobUrl);
        if (listeningAudioRef.current === audio) listeningAudioRef.current = null;
      };
      audio.onerror = () => {
        URL.revokeObjectURL(blobUrl);
        setAudioError(isPersian ? 'پخش فایل صوتی ناموفق بود؛ دوباره امتحان کن.' : 'Audio playback failed. Try again.');
      };
      await audio.play();
      setAudioCounts((previous) => ({ ...previous, [task.taskNumber]: count + 1 }));
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : (isPersian ? 'تولید صدای طبیعی ناموفق بود.' : 'Natural audio generation failed.'));
    }
  };

  const startSpeechInput = (taskNumber: number) => {
    if (recordingTask === taskNumber) {
      recognitionRef.current?.stop();
      setRecordingTask(null);
      return;
    }
    const speechWindow = window as SpeechRecognitionWindow;
    const SpeechCtor = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!SpeechCtor) {
      setSpeechError(isPersian ? 'تشخیص گفتار در این مرورگر پشتیبانی نمی‌شود؛ پاسخ را تایپ کن.' : 'Speech recognition is unavailable; type your response instead.');
      return;
    }
    try {
      recognitionRef.current?.stop();
      const recognition = new SpeechCtor();
      recognition.lang = 'es-ES';
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0]?.transcript || '';
        }
        setResponses((previous) => ({ ...previous, [taskNumber]: transcript.trim() }));
      };
      recognition.onerror = () => {
        setSpeechError(isPersian ? 'دریافت گفتار متوقف شد. می‌توانی متن پاسخ را دستی وارد کنی.' : 'Speech input stopped. You can enter the transcript manually.');
        setRecordingTask(null);
      };
      recognition.onend = () => setRecordingTask(null);
      recognitionRef.current = recognition;
      recognition.start();
      setRecordingTask(taskNumber);
      setSpeechError('');
    } catch {
      setSpeechError(isPersian ? 'شروع ضبط گفتار ممکن نشد؛ پاسخ را تایپ کن.' : 'Could not start speech input. Type your answer instead.');
    }
  };

  const finishSection = async () => {
    if (!content || !currentSectionSpec || !currentSection) return;
    setLoading(true);
    setError('');
    try {
      let percent = 0;
      let feedbackFa = '';
      if (currentSection === 'reading' || currentSection === 'listening') {
        let correct = 0;
        let total = 0;
        content.tasks.forEach((task) => task.items.forEach((item, index) => {
          total += 1;
          if (answers[task.taskNumber + '-' + index] === item.correctIndex) correct += 1;
        }));
        percent = total ? (correct / total) * 100 : 0;
        feedbackFa = 'پاسخ درست: ' + correct + ' از ' + total + '. پاسخ‌های غلط نمرهٔ منفی ندارند.';
      } else {
        const res = await apiFetch('/api/certification-exam/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            family,
            level,
            section: currentSection,
            tasks: content.tasks.map((task) => ({
              titleFa: task.titleFa,
              instructionsFa: task.instructionsFa,
              stimulusEs: task.stimulusEs,
              response: responses[task.taskNumber] || '',
              minWords: task.minWords,
              maxWords: task.maxWords,
            })),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'ارزیابی پاسخ‌های تشریحی ناموفق بود.');
        percent = Math.max(0, Math.min(100, Number(data.score) || 0));
        feedbackFa = String(data.feedbackFa || '');
        setSectionFeedback(feedbackFa);
      }
      const points = Math.round((percent / 100) * currentSectionSpec.scoreMax * 10) / 10;
      const result: SectionResult = {
        key: currentSection,
        percent: Math.round(percent),
        points,
        maxPoints: currentSectionSpec.scoreMax,
        feedbackFa,
      };
      setResults((previous) => [...previous.filter((item) => item.key !== currentSection), result]);
      if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch { /* ignore */ }
      }
      setRecordingTask(null);
      setStage('review');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت پاسخ‌ها ناموفق بود.');
    } finally {
      setLoading(false);
    }
  };

  const moveOn = async () => {
    if (sectionIndex + 1 >= examSpec.sections.length) {
      setStage('complete');
      onEarnXp(family === 'SIELE' ? 180 : 150);
      return;
    }
    await loadSection(sectionIndex + 1);
  };

  const currentResult = results.find((result) => result.key === currentSection);
  const openSections = currentSection === 'writing' || currentSection === 'speaking';

  const sectionIcons = (key: CertificationSection) => {
    const Icon = SECTION_ICONS[key];
    return <Icon className="h-4 w-4" />;
  };

  const answerItem = (task: ExamTask, item: ExamItem, itemIndex: number) => {
    const key = task.taskNumber + '-' + itemIndex;
    const useGroupedBank = task.taskFormat === 'matching' && task.optionBankEs?.length === 10 && (item.optionGroup === 1 || item.optionGroup === 2);
  const options = useGroupedBank
    ? task.optionBankEs.slice((Number(item.optionGroup) - 1) * 5, Number(item.optionGroup) * 5)
    : task.taskFormat === 'matching' && task.optionBankEs?.length ? task.optionBankEs : item.options;
    const selected = answers[key];
    return (
      <div key={key} className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-white/80 dark:bg-[#18122E] p-3.5 space-y-3">
        <p className="text-sm font-semibold text-purple-950 dark:text-white">
          <span className="text-purple-500 me-1.5 tabular-nums">{key.replace('-', '.')}.</span>
          {item.promptFa}
        </p>
        {item.promptEs && <p dir="ltr" className="font-es text-sm text-purple-900 dark:text-purple-100">{item.promptEs}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" dir="ltr">
          {options.map((option, optionIndex) => (
            <button
              key={optionIndex}
              type="button"
              disabled={stage !== 'running'}
              onClick={() => setAnswers((previous) => ({ ...previous, [key]: optionIndex }))}
              className={'min-h-[44px] rounded-xl border px-3 py-2 text-left text-sm font-medium transition-colors ' +
                (selected === optionIndex ? 'bg-purple-700 text-white border-purple-700' : 'bg-purple-50/60 dark:bg-[#21183A] text-purple-950 dark:text-white border-purple-200 dark:border-purple-800 hover:border-purple-500')}
            >
              {String.fromCharCode(65 + optionIndex)}. {option}
            </button>
          ))}
        </div>
      </div>
    );
  };

  const taskHeading = (task: ExamTask) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h4 className="text-sm font-extrabold text-purple-950 dark:text-white">
          {isPersian ? 'تکلیف ' : 'Task '}{task.taskNumber}: {task.titleFa}
        </h4>
        <span className="text-[10px] font-semibold text-slate-500 dark:text-purple-300" dir="ltr">{task.titleEs}</span>
      </div>
      <p className="text-xs leading-relaxed text-slate-600 dark:text-purple-200">{task.instructionsFa}</p>
      {task.taskFormat === 'matching' && task.optionBankEs?.length > 0 && (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/60 dark:bg-indigo-950/25 p-3 space-y-2">
          <p className="text-[11px] font-bold text-indigo-900 dark:text-indigo-100">{isPersian ? 'بانک گزینه‌ها؛ ممکن است بعضی گزینه‌ها استفاده نشوند.' : 'Option bank; some options may remain unused.'}</p>
          {task.optionBankEs.length === 10 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" dir="ltr">
              {[0, 1].map((group) => (
                <div key={group} className="space-y-1.5">
                  <p className="text-[10px] font-bold text-indigo-800 dark:text-indigo-200">{isPersian ? 'متن ' + (group + 1) : 'Text ' + (group + 1)}</p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {task.optionBankEs.slice(group * 5, group * 5 + 5).map((option, index) => <div key={index} className="rounded-lg bg-white/80 dark:bg-[#21183A] px-2.5 py-2 text-xs font-medium text-indigo-950 dark:text-indigo-100"><span className="font-bold me-1">{String.fromCharCode(65 + index)}.</span>{option}</div>)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5" dir="ltr">
              {task.optionBankEs.map((option, index) => <div key={index} className="rounded-lg bg-white/80 dark:bg-[#21183A] px-2.5 py-2 text-xs font-medium text-indigo-950 dark:text-indigo-100"><span className="font-bold me-1">{String.fromCharCode(65 + index)}.</span>{option}</div>)}
            </div>
          )}
        </div>
      )}
      {task.stimulusEs && currentSection !== 'listening' && (
        <div dir="ltr" className="rounded-xl bg-purple-50 dark:bg-[#21183A] border border-purple-100 dark:border-purple-900/60 p-3 font-es text-sm leading-7 text-purple-950 dark:text-purple-50 whitespace-pre-wrap">
          {task.stimulusEs}
        </div>
      )}
      {currentSection === 'listening' && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 px-3 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
            <Headphones className="h-4 w-4 shrink-0" />
            {isPersian ? 'فایل صوتی آزمون' : 'Listening audio'}
            <span className="text-[10px] opacity-75 tabular-nums">({audioCounts[task.taskNumber] || 0}/2)</span>
          </div>
          <button type="button" disabled={(audioCounts[task.taskNumber] || 0) >= 2} onClick={() => playListeningTask(task)} className="min-h-[40px] rounded-lg bg-amber-600 text-white px-3 inline-flex items-center gap-2 text-xs font-bold disabled:opacity-40">
            <Volume2 className="h-4 w-4" /> {isPersian ? 'پخش' : 'Play'}
          </button>
        </div>
      )}
    </div>
  );

  const showTaskContent = (task: ExamTask) => (
    <article key={task.taskNumber} className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1D1635] p-4 space-y-4">
      {taskHeading(task)}
      {currentSection === 'reading' || currentSection === 'listening'
        ? <div className="space-y-3">{task.items.map((item, itemIndex) => answerItem(task, item, itemIndex))}</div>
        : currentSection === 'writing'
          ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-purple-300">
                <span>{isPersian ? 'تعداد کلمات پیشنهادی' : 'Suggested word count'}</span>
                <span className="tabular-nums">{wordCount(responses[task.taskNumber] || '')} / {task.maxWords || 0}</span>
              </div>
              <textarea
                value={responses[task.taskNumber] || ''}
                onChange={(event) => setResponses((previous) => ({ ...previous, [task.taskNumber]: event.target.value }))}
                rows={7}
                placeholder={isPersian ? 'پاسخ خود را به اسپانیایی بنویس...' : 'Write your answer in Spanish...'}
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#120D24] p-3 font-es text-sm leading-7 text-purple-950 dark:text-white"
                dir="ltr"
              />
              <p className="text-[10px] text-slate-500 dark:text-purple-300">{isPersian ? 'راهنمای حجم متن: ' : 'Suggested length: '}{task.minWords}–{task.maxWords} {isPersian ? 'کلمه' : 'words'}</p>
            </div>
          )
          : (
            <div className="space-y-2">
              {task.followUpsEs?.length > 0 && (
                <ul className="list-disc ps-5 space-y-1 text-sm font-es text-purple-900 dark:text-purple-100" dir="ltr">
                  {task.followUpsEs.map((prompt, index) => <li key={index}>{prompt}</li>)}
                </ul>
              )}
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] text-slate-500 dark:text-purple-300">{isPersian ? 'پاسخ را شفاهی بده؛ در صورت امکان از دکمهٔ میکروفون برای ثبت متن گفتار استفاده کن.' : 'Answer aloud; use the microphone to transcribe your response when supported.'}</p>
                <button type="button" onClick={() => startSpeechInput(task.taskNumber)} className={'min-h-[38px] rounded-lg px-3 inline-flex items-center gap-1.5 text-xs font-bold ' + (recordingTask === task.taskNumber ? 'bg-red-600 text-white' : 'bg-purple-700 text-white')}>
                  <Mic className="h-3.5 w-3.5" /> {recordingTask === task.taskNumber ? (isPersian ? 'توقف' : 'Stop') : (isPersian ? 'میکروفون' : 'Mic')}
                </button>
              </div>
              <textarea
                value={responses[task.taskNumber] || ''}
                onChange={(event) => setResponses((previous) => ({ ...previous, [task.taskNumber]: event.target.value }))}
                rows={5}
                placeholder={isPersian ? 'متن گفتارت اینجا ثبت می‌شود؛ می‌توانی دستی هم بنویسی...' : 'Speech transcript appears here; you can also type it...'}
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#120D24] p-3 font-es text-sm leading-7 text-purple-950 dark:text-white"
                dir="ltr"
              />
            </div>
          )}
    </article>
  );

  const resultRows = examSpec.sections.map((section) => {
    const result = results.find((item) => item.key === section.key);
    return { section, result };
  });

  return (
    <section className="rounded-[28px] border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5">
      {stage === 'intro' && (
        <>
          <div className="flex items-start gap-3">
            <div className="h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-br from-amber-100 to-purple-100 dark:from-amber-900/40 dark:to-purple-900/50 flex items-center justify-center">
              <Award className="h-6 w-6 text-purple-800 dark:text-amber-300" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-purple-950 dark:text-white">{isPersian ? 'آزمون‌های شبیه‌سازی‌شدهٔ DELE و SIELE' : 'DELE & SIELE mock exams'}</h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-purple-200">{isPersian ? 'آزمون چهارمهارتی با تکلیف‌های تازه، زمان‌بندی و کارنامهٔ جداگانه برای هر مهارت.' : 'Fresh four-skill practice tasks, section timers, and a separate score report for each skill.'}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(['DELE', 'SIELE'] as const).map((value) => (
              <button key={value} type="button" onClick={() => { setFamily(value); if (value === 'DELE' && level === 'C1') setLevel('B2'); }} className={'min-h-[56px] rounded-xl border-2 text-sm font-extrabold ' + (family === value ? 'border-purple-700 bg-purple-50 text-purple-900 dark:bg-purple-950/40 dark:text-white' : 'border-purple-200 dark:border-purple-800 text-slate-600 dark:text-purple-200')}>
                {value}
                <span className="block text-[10px] font-medium mt-0.5">{value === 'DELE' ? (isPersian ? 'سطح‌محور' : 'Level-based') : (isPersian ? 'چندسطحی' : 'Multilevel')}</span>
              </button>
            ))}
          </div>

          {family === 'DELE' ? (
            <div className="space-y-2">
              <p className="text-xs font-bold text-purple-950 dark:text-purple-100">{isPersian ? 'سطح آزمون DELE را انتخاب کن' : 'Choose DELE level'}</p>
              <div className="grid grid-cols-4 gap-2">
                {(['A1', 'A2', 'B1', 'B2'] as const).map((value) => (
                  <button key={value} type="button" onClick={() => setLevel(value)} className={'min-h-[42px] rounded-xl border text-sm font-extrabold ' + (level === value ? 'bg-purple-700 border-purple-700 text-white' : 'bg-purple-50 dark:bg-[#21183A] border-purple-200 dark:border-purple-800 text-purple-900 dark:text-white')}>{value}</button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-bold text-purple-950 dark:text-purple-100">{isPersian ? 'سطح تمرینی SIELE را انتخاب کن' : 'Choose SIELE practice level'}</p>
              <div className="grid grid-cols-5 gap-2">
                {(['A1', 'A2', 'B1', 'B2', 'C1'] as const).map((value) => (
                  <button key={value} type="button" onClick={() => setLevel(value)} className={'min-h-[42px] rounded-xl border text-sm font-extrabold ' + (level === value ? 'bg-purple-700 border-purple-700 text-white' : 'bg-purple-50 dark:bg-[#21183A] border-purple-200 dark:border-purple-800 text-purple-900 dark:text-white')}>{value}</button>
                ))}
              </div>
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/60 dark:bg-indigo-950/25 p-3 text-xs leading-relaxed text-indigo-900 dark:text-indigo-100">
                {isPersian ? 'ساختار آزمون همچنان SIELE Global است؛ این انتخاب فقط دشواری سؤال‌ها را برای تمرین در سطح انتخابی تنظیم می‌کند و سطح رسمی صادر نمی‌کند.' : 'The exam keeps the SIELE Global structure; this setting adjusts practice question difficulty only and does not issue an official level.'}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {examSpec.sections.map((section) => {
              const Icon = SECTION_ICONS[section.key];
              return <div key={section.key} className="rounded-xl bg-purple-50/70 dark:bg-[#21183A] p-3 space-y-1">
                <Icon className="h-4 w-4 text-purple-700 dark:text-amber-300" />
                <p className="text-[11px] font-bold text-purple-950 dark:text-white">{sectionLabel(section.key, uiLang)}</p>
                <p className="text-[10px] text-slate-500 dark:text-purple-300 tabular-nums">{section.durationMinutes} min · {section.taskCount} {isPersian ? 'تکلیف' : 'tasks'}</p>
                <p className="text-[10px] text-slate-500 dark:text-purple-300 tabular-nums">{section.itemCount} {isPersian ? 'سؤال/تکلیف' : 'items/tasks'}</p>
              </div>;
            })}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-purple-300 leading-relaxed">{isPersian ? 'این ابزار برای تمرین و شبیه‌سازی آموزشی است، نه آزمون رسمی یا مدرک معتبر. متن‌های آزمون هر بار تازه تولید می‌شوند. ارزیابی نوشتار و گفتار، تخمینی است؛ متن گفتار، تلفظ واقعی را نمی‌سنجد.' : 'This is an educational mock exam, not an official test or certificate. Tasks are freshly generated. Writing and speaking scores are practice estimates; a speech transcript cannot measure pronunciation.'}</p>

          {error && <p className="rounded-xl bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-200">{error}</p>}
          <button type="button" disabled={loading} onClick={() => void startExam()} className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white inline-flex items-center justify-center gap-2 font-bold text-sm disabled:opacity-60">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? (isPersian ? 'در حال ساخت آزمون جدید...' : 'Generating a fresh exam...') : (isPersian ? 'شروع آزمون کامل' : 'Start full mock exam')}
          </button>
        </>
      )}

      {stage === 'running' && currentSectionSpec && content && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[10px] font-bold tracking-wide text-purple-600 dark:text-amber-300">{family} {level} · {sectionIndex + 1}/4</p>
              <h3 className="text-lg font-extrabold text-purple-950 dark:text-white">{sectionLabel(currentSection!, uiLang)}</h3>
              <p className="text-[11px] text-slate-500 dark:text-purple-300">{currentSectionSpec.durationMinutes} {isPersian ? 'دقیقه' : 'minutes'} · {currentSectionSpec.taskCount} {isPersian ? 'تکلیف' : 'tasks'} · {currentSectionSpec.itemCount} {isPersian ? 'سؤال/تکلیف' : 'items/tasks'}</p>
            </div>
            <div className={'rounded-xl border px-4 py-2 flex items-center gap-2 tabular-nums ' + (timeLeft <= 60 ? 'border-red-300 bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-200' : 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-[#21183A] text-purple-900 dark:text-purple-100')}>
              <Clock3 className="h-4 w-4" />
              <span className="text-xl font-black">{formatTime(timeLeft)}</span>
            </div>
          </div>
          <div className="h-1.5 rounded-full bg-purple-100 dark:bg-[#2B2045] overflow-hidden">
            <div className="h-full bg-gradient-to-r from-purple-600 to-amber-400" style={{ width: (100 * (1 - timeLeft / (currentSectionSpec.durationMinutes * 60))) + '%' }} />
          </div>
          {currentSectionSpec.preparationMinutes && currentSection === 'speaking' && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/50 p-3 text-xs text-amber-900 dark:text-amber-100">
              {isPersian ? 'زمان آماده‌سازی رسمی: ' : 'Official preparation time: '}{currentSectionSpec.preparationMinutes} {isPersian ? 'دقیقه؛ قبل از شروع پاسخ‌ها برای یادداشت‌برداری استفاده کن.' : 'minutes. Use it to prepare notes before speaking.'}
            </div>
          )}
          {error && <p className="rounded-xl bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-200">{error}</p>}
          {audioError && <p className="text-xs text-amber-700 dark:text-amber-200">{audioError}</p>}
          {speechError && <p className="text-xs text-amber-700 dark:text-amber-200">{speechError}</p>}
          <div className="space-y-4">{content.tasks.map(showTaskContent)}</div>
          <div className="flex items-center justify-between gap-3 flex-wrap border-t border-purple-100 dark:border-purple-900/60 pt-4">
            <span className="text-[11px] text-slate-500 dark:text-purple-300 tabular-nums">{isPersian ? 'پاسخ‌های ثبت‌شده' : 'Answered'}: {openSections ? Object.values(responses).filter((value) => value.trim()).length + ' / ' + currentSectionSpec.taskCount : answeredItems + ' / ' + totalItems}</span>
            <button type="button" disabled={loading} onClick={() => void finishSection()} className="min-h-[44px] rounded-xl bg-purple-700 hover:bg-purple-800 px-5 text-white inline-flex items-center gap-2 text-sm font-bold disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              {loading ? (isPersian ? 'در حال ارزیابی...' : 'Scoring...') : (isPersian ? 'پایان این بخش و ثبت پاسخ‌ها' : 'Submit section')}
            </button>
          </div>
          {timeLeft === 0 && <p className="text-xs font-bold text-red-600 dark:text-red-300">{isPersian ? 'زمان این بخش به پایان رسیده است؛ پاسخ‌ها را ثبت کن.' : 'Time is up. Submit your answers.'}</p>}
        </>
      )}

      {stage === 'review' && currentSectionSpec && currentResult && (
        <div className="text-center space-y-4 py-4">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-emerald-100 to-purple-100 dark:from-emerald-950/40 dark:to-purple-950/50 flex items-center justify-center">
            <Trophy className="h-8 w-8 text-amber-600 dark:text-amber-300" />
          </div>
          <h3 className="text-lg font-extrabold text-purple-950 dark:text-white">{sectionLabel(currentSection!, uiLang)} · {isPersian ? 'نتیجه' : 'Result'}</h3>
          <p className="text-3xl font-black text-purple-800 dark:text-amber-300 tabular-nums">{currentResult.points} / {currentResult.maxPoints}</p>
          <p className="text-sm font-bold text-slate-600 dark:text-purple-200">{currentResult.percent}%</p>
          {currentResult.feedbackFa && <p className="rounded-xl bg-purple-50 dark:bg-[#21183A] p-3 text-xs leading-relaxed text-slate-700 dark:text-purple-100">{currentResult.feedbackFa}</p>}
          {error && <p className="text-xs text-red-600 dark:text-red-300">{error}</p>}
          <button type="button" disabled={loading} onClick={() => void moveOn()} className="min-h-[46px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-6 inline-flex items-center gap-2 font-bold text-sm disabled:opacity-50">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Award className="h-4 w-4" />}
            {sectionIndex + 1 === examSpec.sections.length ? (isPersian ? 'مشاهدهٔ کارنامهٔ نهایی' : 'View final report') : (isPersian ? 'رفتن به مهارت بعدی' : 'Continue to next skill')}
          </button>
        </div>
      )}

      {stage === 'complete' && (
        <div className="space-y-5">
          <div className="text-center space-y-2">
            <Trophy className="h-12 w-12 mx-auto text-amber-500" />
            <h3 className="text-xl font-extrabold text-purple-950 dark:text-white">{isPersian ? 'کارنامهٔ آزمون' : 'Exam report'}</h3>
            <p className="text-xs text-slate-500 dark:text-purple-300">{family} {level}</p>
            <p className="text-3xl font-black text-purple-800 dark:text-amber-300 tabular-nums">{overallPoints} / {overallMax}</p>
            <p className="text-[11px] text-slate-500 dark:text-purple-300">{isPersian ? 'نمرهٔ تمرینی تقریبی؛ جایگزین نتیجهٔ رسمی مؤسسهٔ آزمون نیست.' : 'Approximate practice score; not an official exam result.'}</p>
          </div>
          <div className="space-y-2">
            {resultRows.map(({ section, result }) => (
              <div key={section.key} className="rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/60 dark:bg-[#21183A] p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-purple-950 dark:text-white">{sectionIcons(section.key)} {sectionLabel(section.key, uiLang)}</div>
                <div className="text-sm font-extrabold tabular-nums text-purple-800 dark:text-amber-300">{result ? result.points : 0} / {section.scoreMax}</div>
              </div>
            ))}
          </div>
          {family === 'SIELE' && <p className="rounded-xl bg-indigo-50 dark:bg-indigo-950/30 p-3 text-xs text-indigo-900 dark:text-indigo-100">{isPersian ? 'SIELE رسمی برای هر مهارت تا ۲۵۰ امتیاز و در مجموع تا ۱۰۰۰ امتیاز گزارش می‌کند. آزمون تمرینی حاضر معادل‌سازی رسمی سطح را صادر نمی‌کند.' : 'Official SIELE reports up to 250 points per skill and 1,000 overall. This mock does not issue an official CEFR equivalence.'}</p>}
          {family === 'DELE' && deleQualification && (
            <div className="rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/60 dark:bg-[#21183A] p-3 space-y-2">
              <p className="text-xs font-extrabold text-purple-950 dark:text-white">{isPersian ? 'بررسی معیار قبولی DELE' : 'DELE qualification groups'}</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-white/80 dark:bg-[#18122E] p-2">
                  <p className="text-slate-500 dark:text-purple-300">{isPersian ? 'گروه ۱ · خواندن + نوشتن' : 'Group 1 · Reading + Writing'}</p>
                  <p className="font-black text-purple-900 dark:text-amber-300 tabular-nums">{deleQualification.group1.toFixed(1)} / 50</p>
                  <p className="text-[10px] text-slate-500 dark:text-purple-300">{isPersian ? 'حداقل ۳۰' : 'Minimum 30'}</p>
                </div>
                <div className="rounded-lg bg-white/80 dark:bg-[#18122E] p-2">
                  <p className="text-slate-500 dark:text-purple-300">{isPersian ? 'گروه ۲ · شنیدن + گفتن' : 'Group 2 · Listening + Speaking'}</p>
                  <p className="font-black text-purple-900 dark:text-amber-300 tabular-nums">{deleQualification.group2.toFixed(1)} / 50</p>
                  <p className="text-[10px] text-slate-500 dark:text-purple-300">{isPersian ? 'حداقل ۳۰' : 'Minimum 30'}</p>
                </div>
              </div>
              <p className={'text-sm font-extrabold ' + (deleQualification.passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300')}>
                {deleQualification.passed ? (isPersian ? 'نتیجهٔ شبیه‌سازی: معیار امتیازیِ قبولی را گذراندی.' : 'Mock result: both group thresholds reached.') : (isPersian ? 'نتیجهٔ شبیه‌سازی: حداقل امتیاز هر دو گروه کسب نشده است.' : 'Mock result: one or both group thresholds were not reached.')}
              </p>
              <p className="text-[10px] leading-relaxed text-slate-500 dark:text-purple-300">{isPersian ? 'این برآورد آموزشی است؛ مخصوصاً نمرهٔ گفتاری از روی متن پیاده‌شده، و نمرهٔ نوشتاری با هوش مصنوعی محاسبه شده و تأیید رسمی DELE نیست.' : 'Practice estimate only; writing and transcript-based speaking scores are not official DELE marks.'}</p>
            </div>
          )}
          <button type="button" onClick={() => { setStage('intro'); setContent(null); setResults([]); setError(''); }} className="w-full min-h-[46px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white inline-flex items-center justify-center gap-2 font-bold text-sm">
            <RotateCcw className="h-4 w-4" /> {isPersian ? 'آزمون تازه با سؤال‌های جدید' : 'New exam with fresh questions'}
          </button>
        </div>
      )}
    </section>
  );
};
