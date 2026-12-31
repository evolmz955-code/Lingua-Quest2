import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, BookOpen, Camera, CheckCircle2, Clock3, Headphones, Loader2, Mic, PenLine, RotateCcw, Sparkles, Square, Trophy, Users, Volume2, XCircle } from 'lucide-react';
import type { NewMistakeInput, UiLanguage } from '../types';
import { apiFetch } from '../utils/apiBase';
import { getCertificationExamSpec, getDeleQualification, type CertificationFamily, type CertificationLevel, type CertificationSection, type CertificationSectionSpec } from '../data/certificationExamSpecs';
import { getSpeakerPlaybackProfile, parseExamListeningScript } from '../utils/examAudioLogic';
import {
  buildCertificationExamMistakes,
  buildCertificationExamScopeKey,
  isChartOrDataPhotoPrompt,
  isExamPhotoTask,
  isGroupedMatchingBankForCertification,
  isMatchingOptionSelectedByAnotherItem,
  isPosterOrNoticePhotoPrompt,
  loadCertificationExamHistory,
  normalizeLoadedExamTasks,
  recordCertificationExamHistory,
  type CertificationEvalMistake,
} from '../utils/certificationExamValidation';
import { ExamLiveSpeakingPanel } from './ExamLiveSpeakingPanel';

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
  imagePromptEs?: string;
  items: ExamItem[];
  taskFormat: 'multiple-choice' | 'matching' | 'gap-fill';
  optionBankEs: string[];
  minWords: number;
  maxWords: number;
  followUpsEs: string[];
  preparationSeconds: number;
};

type GeneratedSection = { tasks: ExamTask[] };
type SectionResult = {
  key: CertificationSection;
  percent: number;
  points: number;
  maxPoints: number;
  feedbackFa?: string;
  taskFeedback?: string[];
  loggedMistakesCount?: number;
};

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
  onLogMistake?: (item: NewMistakeInput) => void;
  onLogMistakes?: (items: NewMistakeInput[]) => void;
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

export const CertificationExamWorkspace: React.FC<CertificationExamWorkspaceProps> = ({
  uiLang,
  onEarnXp,
  onLogMistake,
  onLogMistakes,
}) => {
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
  const [audioLoadingTask, setAudioLoadingTask] = useState<number | null>(null);
  const [audioPlayingTask, setAudioPlayingTask] = useState<number | null>(null);
  const [audioReadyTasks, setAudioReadyTasks] = useState<Record<number, boolean>>({});
  const [audioWarmingTask, setAudioWarmingTask] = useState<number | null>(null);
  const [audioError, setAudioError] = useState('');
  const [audioTaskErrors, setAudioTaskErrors] = useState<Record<number, string>>({});
  const [recordingTask, setRecordingTask] = useState<number | null>(null);
  const [speechError, setSpeechError] = useState('');
  const [speakingPhotos, setSpeakingPhotos] = useState<
    Record<string, { dataUrl?: string; loading?: boolean; error?: string; isChart?: boolean; isSvg?: boolean }>
  >({});
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const attemptRef = useRef(0);
  const listeningAudioRef = useRef<HTMLAudioElement | null>(null);
  const listeningStopTokenRef = useRef(0);
  const preloadEpochRef = useRef(0);
  const listeningInFlightRef = useRef<Record<number, Promise<CachedListeningPayload>>>({});
  const listeningInFlightMetaRef = useRef<Record<number, { isPreload: boolean }>>({});
  const listeningCacheRef = useRef<Record<number, CachedListeningPayload>>({});
  const preloadAbortControllersRef = useRef<Map<AbortController, { taskNumber: number; isPreload: boolean }>>(new Map());
  const speakingPhotoEpochRef = useRef(0);
  const speakingPhotoControllersRef = useRef<Set<AbortController>>(new Set());

  type CachedListeningPayload = {
    audioBase64?: string;
    mimeType?: 'audio/wav' | 'audio/mpeg';
    blobUrl?: string;
    segments?: Array<{
      speaker: 'male' | 'female';
      speakerLabel?: string;
      speakerIndex?: number;
      voice?: string;
      fallbackEngine?: 'mp3';
      audioBase64: string;
      mimeType: 'audio/wav' | 'audio/mpeg';
      blobUrl?: string;
    }>;
  };

  const examSpec = useMemo(() => getCertificationExamSpec(family, level), [family, level]);
  const currentSectionSpec = examSpec.sections[sectionIndex];
  const currentSection = currentSectionSpec?.key;
  const isPersian = uiLang === 'fa';
  const overallPoints = results.reduce((sum, item) => sum + item.points, 0);
  const overallMax = results.reduce((sum, item) => sum + item.maxPoints, 0);
  const deleQualification = family === 'DELE' ? getDeleQualification(results) : null;
  const totalItems = (content?.tasks || []).reduce((sum, task) => sum + (task.items?.length || 0), 0);
  const answeredItems = Object.keys(answers).length;

  useEffect(() => {
    if (stage !== 'running') return;
    const timerId = window.setInterval(() => {
      setTimeLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [stage, sectionIndex]);

  const SILENT_WAV_DATA_URI =
    'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  const makeAudioBlobUrl = (base64: string, mimeType: 'audio/wav' | 'audio/mpeg'): string => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
  };

  const formatNetworkError = (err: unknown, fallbackFa: string, fallbackEn: string): string => {
    const raw = err instanceof Error ? err.message : String(err || '');
    const lower = raw.toLowerCase();
    if (
      lower.includes('load failed') ||
      lower.includes('failed to fetch') ||
      lower.includes('networkerror') ||
      lower.includes('network request failed')
    ) {
      return isPersian
        ? 'ارتباط با سرور قطع شد یا زمان پاسخ به پایان رسید؛ لطفاً دوباره تلاش کن.'
        : 'Connection to the server was interrupted or timed out. Please try again.';
    }
    if (err instanceof Error && err.name === 'AbortError') {
      return isPersian
        ? 'درخواست بیش از حد طول کشید؛ لطفاً دوباره تلاش کن.'
        : 'The request took too long. Please try again.';
    }
    return raw.trim() || (isPersian ? fallbackFa : fallbackEn);
  };

  const isTransientNetworkError = (err: unknown): boolean => {
    const raw = err instanceof Error ? err.message : String(err || '');
    const lower = raw.toLowerCase();
    return (
      lower.includes('load failed') ||
      lower.includes('failed to fetch') ||
      lower.includes('networkerror') ||
      lower.includes('network request failed')
    );
  };

  const abortSpeakingPhotos = () => {
    speakingPhotoEpochRef.current += 1;
    for (const controller of speakingPhotoControllersRef.current) {
      try { controller.abort(); } catch { /* ignore */ }
    }
    speakingPhotoControllersRef.current.clear();
  };

  const revokeListeningCache = () => {
    preloadEpochRef.current += 1;
    for (const controller of preloadAbortControllersRef.current.keys()) {
      try { controller.abort(); } catch { /* ignore */ }
    }
    preloadAbortControllersRef.current.clear();
    listeningInFlightRef.current = {};
    listeningInFlightMetaRef.current = {};
    const entries = Object.values(listeningCacheRef.current);
    for (const entry of entries) {
      if (entry.blobUrl?.startsWith('blob:')) URL.revokeObjectURL(entry.blobUrl);
      if (entry.segments) {
        for (const seg of entry.segments) {
          if (seg.blobUrl?.startsWith('blob:')) URL.revokeObjectURL(seg.blobUrl);
        }
      }
    }
    listeningCacheRef.current = {};
  };

  const abortCompetingPreloads = (priorityTaskNumber: number) => {
    preloadEpochRef.current += 1;
    for (const [controller, meta] of preloadAbortControllersRef.current.entries()) {
      if (meta.isPreload && meta.taskNumber !== priorityTaskNumber) {
        try { controller.abort(); } catch { /* ignore */ }
      }
    }
  };

  const stopListeningPlayback = () => {
    listeningStopTokenRef.current += 1;
    if (listeningAudioRef.current) {
      listeningAudioRef.current.pause();
      listeningAudioRef.current.currentTime = 0;
    }
    setAudioPlayingTask(null);
  };

  const ensureListeningTaskAudio = (
    task: ExamTask,
    options?: { allowRetry?: boolean; isPreload?: boolean }
  ): Promise<CachedListeningPayload> => {
    const cached = listeningCacheRef.current[task.taskNumber];
    if (cached) return Promise.resolve(cached);

    const existing = listeningInFlightRef.current[task.taskNumber];
    if (existing) return existing;

    const taskNumber = task.taskNumber;
    const allowRetry = options?.allowRetry !== false;
    const isPreload = Boolean(options?.isPreload);

    const request = (async (): Promise<CachedListeningPayload> => {
      let lastErr: Error | null = null;
      const maxAttempts = allowRetry ? 2 : 1;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 95000);
        preloadAbortControllersRef.current.set(controller, { taskNumber, isPreload });
        try {
          const res = await apiFetch('/api/certification-exam/audio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              script: task.stimulusEs,
              family,
              taskNumber,
            }),
          });
          const json = await res.json().catch(() => ({}));
          if (!res.ok || (!json?.audioBase64 && (!Array.isArray(json?.segments) || json.segments.length === 0))) {
            const err = new Error(
              json?.error || (isPersian ? 'تولید صدای طبیعی ناموفق بود.' : 'Natural audio generation failed.')
            ) as Error & { status?: number };
            err.status = res.status;
            throw err;
          }
          const mime: 'audio/wav' | 'audio/mpeg' = json.mimeType === 'audio/mpeg' ? 'audio/mpeg' : 'audio/wav';
          const payload: CachedListeningPayload = {
            audioBase64: json.audioBase64,
            mimeType: mime,
            blobUrl: json.audioBase64 ? makeAudioBlobUrl(json.audioBase64, mime) : undefined,
            segments: Array.isArray(json.segments)
              ? json.segments.map((seg: any) => {
                  const segMime: 'audio/wav' | 'audio/mpeg' =
                    seg.mimeType === 'audio/mpeg' ? 'audio/mpeg' : 'audio/wav';
                  return {
                    ...seg,
                    mimeType: segMime,
                    blobUrl: seg.audioBase64 ? makeAudioBlobUrl(seg.audioBase64, segMime) : undefined,
                  };
                })
              : undefined,
          };
          listeningCacheRef.current[taskNumber] = payload;
          setAudioReadyTasks((prev) => ({ ...prev, [taskNumber]: true }));
          setAudioTaskErrors((prev) => {
            if (!prev[taskNumber]) return prev;
            const next = { ...prev };
            delete next[taskNumber];
            return next;
          });
          return payload;
        } catch (err) {
          const isAbort = err instanceof Error && err.name === 'AbortError';
          const rawStatus = (err as { status?: number })?.status;
          const typed: Error & { status?: number; isNetwork?: boolean; isAbort?: boolean } = new Error(
            formatNetworkError(err, 'تولید صدای طبیعی ناموفق بود.', 'Natural audio generation failed.')
          );
          typed.status = rawStatus;
          typed.isNetwork = isTransientNetworkError(err);
          typed.isAbort = isAbort;
          lastErr = typed;
          // Never auto-retry quota/rate-limit (429), empty script (400), or aborted preloads
          if (typed.status === 429 || typed.status === 400 || isAbort || attempt === maxAttempts) {
            throw typed;
          }
          await new Promise((r) => window.setTimeout(r, typed.isNetwork ? 700 : 450));
        } finally {
          window.clearTimeout(timeoutId);
          preloadAbortControllersRef.current.delete(controller);
        }
      }
      throw lastErr || new Error(isPersian ? 'تولید صدای طبیعی ناموفق بود.' : 'Natural audio generation failed.');
    })();

    listeningInFlightRef.current[taskNumber] = request;
    listeningInFlightMetaRef.current[taskNumber] = { isPreload };
    const cleanupInFlight = () => {
      if (listeningInFlightRef.current[taskNumber] === request) {
        delete listeningInFlightRef.current[taskNumber];
        delete listeningInFlightMetaRef.current[taskNumber];
      }
    };
    // Avoid request.finally() which returns an unhandled rejecting promise on failure
    void request.then(cleanupInFlight, cleanupInFlight);
    return request;
  };

  const fetchSpeakingPhoto = async (
    task: ExamTask,
    epoch = speakingPhotoEpochRef.current,
    sectionKind: 'writing' | 'speaking' = currentSection === 'writing' ? 'writing' : 'speaking',
    attempt = 0
  ) => {
    const taskNumber = task.taskNumber;
    const photoKey = `${sectionKind}-${taskNumber}`;
    const scenePrompt = (task.imagePromptEs || task.stimulusEs || task.titleEs || '').trim();
    if (!scenePrompt) return;
    const combinedMeta = `${task.imagePromptEs || ''} ${task.titleEs || ''} ${task.titleFa || ''} ${task.instructionsFa || ''} ${task.stimulusEs || ''}`;
    const isChart = sectionKind === 'writing' && isChartOrDataPhotoPrompt(combinedMeta);

    setSpeakingPhotos((prev) => ({
      ...prev,
      [photoKey]: { loading: true, isChart },
    }));

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45000);
    speakingPhotoControllersRef.current.add(controller);
    try {
      const res = await apiFetch('/api/certification-exam/photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          scenePrompt,
          titleEs: task.titleEs,
          stimulusEs: task.stimulusEs || '',
          family,
          level,
          section: sectionKind,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.imageBase64) {
        throw new Error(
          json?.error ||
            (sectionKind === 'writing'
              ? isPersian
                ? 'ساخت تصویر بخش نوشتاری ناموفق بود.'
                : 'Failed to generate writing task photo.'
              : isPersian
                ? 'ساخت تصویر توصیف شفاهی ناموفق بود.'
                : 'Failed to generate speaking photo.')
        );
      }
      if (speakingPhotoEpochRef.current !== epoch) return;
      const mime = typeof json.mimeType === 'string' && json.mimeType.startsWith('image/') ? json.mimeType : 'image/jpeg';
      setSpeakingPhotos((prev) => ({
        ...prev,
        [photoKey]: {
          dataUrl: `data:${mime};base64,${json.imageBase64}`,
          loading: false,
          isChart,
          isSvg: mime === 'image/svg+xml',
        },
      }));
    } catch (err) {
      if (speakingPhotoEpochRef.current !== epoch || (err instanceof Error && err.name === 'AbortError')) return;
      if (attempt < 1) {
        await new Promise((r) => window.setTimeout(r, 700));
        if (speakingPhotoEpochRef.current === epoch) {
          await fetchSpeakingPhoto(task, epoch, sectionKind, attempt + 1);
        }
        return;
      }
      setSpeakingPhotos((prev) => ({
        ...prev,
        [photoKey]: {
          loading: false,
          isChart,
          error: formatNetworkError(
            err,
            sectionKind === 'writing'
              ? 'بارگذاری تصویر بخش نوشتاری ناموفق بود.'
              : 'بارگذاری تصویر بخش شفاهی ناموفق بود.',
            sectionKind === 'writing' ? 'Could not load writing task photo.' : 'Could not load speaking photo.'
          ),
        },
      }));
    } finally {
      window.clearTimeout(timeoutId);
      speakingPhotoControllersRef.current.delete(controller);
    }
  };

  useEffect(() => {
    if (stage !== 'running' || currentSection !== 'listening' || !content?.tasks?.length) {
      setAudioWarmingTask(null);
      return;
    }
    const epoch = ++preloadEpochRef.current;
    let cancelled = false;
    void (async () => {
      for (const task of content.tasks) {
        if (cancelled || preloadEpochRef.current !== epoch) break;
        if (!task.stimulusEs?.trim() || listeningCacheRef.current[task.taskNumber]) continue;
        setAudioWarmingTask(task.taskNumber);
        try {
          await ensureListeningTaskAudio(task, { allowRetry: false, isPreload: true });
        } catch (err) {
          const status = (err as { status?: number })?.status;
          // Stop background preloading cleanly if quota is temporarily full
          if (status === 429) break;
        }
        if (cancelled || preloadEpochRef.current !== epoch) break;
      }
      if (!cancelled && preloadEpochRef.current === epoch) {
        setAudioWarmingTask(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [stage, currentSection, content, family]);

  useEffect(() => {
    if (
      stage !== 'running' ||
      (currentSection !== 'speaking' && currentSection !== 'writing') ||
      !content?.tasks?.length
    ) {
      return;
    }
    const epoch = ++speakingPhotoEpochRef.current;
    for (const task of content.tasks) {
      if (isExamPhotoTask(task, family, level, currentSection)) {
        void fetchSpeakingPhoto(task, epoch, currentSection);
      }
    }
    return () => {
      abortSpeakingPhotos();
    };
  }, [stage, currentSection, content, family, level]);

  useEffect(() => () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
    stopListeningPlayback();
    revokeListeningCache();
    abortSpeakingPhotos();
  }, []);

  const loadSection = async (nextIndex: number) => {
    const nextSpec = examSpec.sections[nextIndex];
    if (!nextSpec) return;
    stopListeningPlayback();
    revokeListeningCache();
    abortSpeakingPhotos();
    setSpeakingPhotos({});
    setLoading(true);
    setError('');
    setAudioError('');
    setAudioTaskErrors({});
    setAudioReadyTasks({});
    setAudioWarmingTask(null);
    setAudioLoadingTask(null);
    setSpeechError('');
    setAnswers({});
    setResponses({});
    setAudioCounts({});
    setSectionFeedback('');
    const scopeKey = buildCertificationExamScopeKey(family, level, nextSpec.key);
    const prevCertHistory = loadCertificationExamHistory(scopeKey);
    const nextAttemptIndex = Math.max(attemptRef.current + 1, prevCertHistory.attempts + 1);
    attemptRef.current = nextAttemptIndex;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 65000);
    try {
      const res = await apiFetch('/api/certification-exam/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          family,
          level,
          section: nextSpec.key,
          attemptIndex: nextAttemptIndex,
          excludeTopics: prevCertHistory.topics.slice(-20),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'ساخت محتوای آزمون ناموفق بود.');
      const tasks = normalizeLoadedExamTasks(data?.tasks) as ExamTask[];
      if (tasks.length !== nextSpec.taskCount) {
        throw new Error('تعداد تکلیف‌های تولیدشده با ساختار رسمی این آزمون مطابقت ندارد. دوباره تلاش کن.');
      }
      if (nextSpec.key === 'reading' || nextSpec.key === 'listening') {
        const itemCount = tasks.reduce((sum, task) => sum + (Array.isArray(task.items) ? task.items.length : 0), 0);
        if (itemCount !== nextSpec.itemCount) {
          throw new Error('تعداد سؤال‌های تولیدشده کامل نیست. دوباره تلاش کن تا مجموعهٔ کامل ساخته شود.');
        }
      }
      recordCertificationExamHistory(scopeKey, tasks);
      setContent({ tasks });
      setSectionIndex(nextIndex);
      setTimeLeft(nextSpec.durationMinutes * 60);
      setStage('running');
    } catch (err) {
      setError(
        formatNetworkError(err, 'ارتباط با سرویس تولید آزمون برقرار نشد.', 'Could not reach the exam generator service.')
      );
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const startExam = async () => {
    setResults([]);
    setSectionIndex(0);
    await loadSection(0);
  };

  const getSharedAudioElement = (): HTMLAudioElement => {
    if (!listeningAudioRef.current) {
      listeningAudioRef.current = new Audio();
      listeningAudioRef.current.preload = 'auto';
    }
    return listeningAudioRef.current;
  };

  const playAudioUrlClip = async (
    src: string,
    stopToken: number,
    playbackOpts?: { rateMultiplier?: number; preservePitch?: boolean }
  ): Promise<boolean> => {
    if (listeningStopTokenRef.current !== stopToken) return false;
    const audio = getSharedAudioElement();
    const rate = playbackOpts?.rateMultiplier ?? 1;
    const preservePitch = playbackOpts?.preservePitch ?? true;
    const anyAudio = audio as HTMLAudioElement & {
      preservesPitch?: boolean;
      webkitPreservesPitch?: boolean;
      mozPreservesPitch?: boolean;
    };
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
    if ('preservesPitch' in anyAudio) anyAudio.preservesPitch = preservePitch;
    if ('webkitPreservesPitch' in anyAudio) anyAudio.webkitPreservesPitch = preservePitch;
    if ('mozPreservesPitch' in anyAudio) anyAudio.mozPreservesPitch = preservePitch;

    return await new Promise<boolean>((resolve, reject) => {
      if (listeningStopTokenRef.current !== stopToken) {
        resolve(false);
        return;
      }
      audio.onended = () => resolve(listeningStopTokenRef.current === stopToken);
      audio.onerror = () =>
        reject(new Error(isPersian ? 'پخش فایل صوتی ناموفق بود؛ دوباره امتحان کن.' : 'Audio playback failed. Try again.'));
      audio.src = src;
      void audio.play().catch((err) => {
        reject(err instanceof Error ? err : new Error(isPersian ? 'پخش فایل صوتی ناموفق بود.' : 'Audio playback failed.'));
      });
    });
  };

  const playListeningTask = async (task: ExamTask) => {
    if (audioPlayingTask === task.taskNumber) {
      stopListeningPlayback();
      return;
    }
    if (audioLoadingTask !== null) return;

    const count = audioCounts[task.taskNumber] || 0;
    if (count >= 2) {
      const msg = isPersian ? 'برای هر تکلیف حداکثر دو بار پخش در نظر گرفته شده است.' : 'Each audio task can be played twice.';
      setAudioError(msg);
      setAudioTaskErrors((prev) => ({ ...prev, [task.taskNumber]: msg }));
      return;
    }
    if (!task.stimulusEs?.trim()) {
      const msg = isPersian ? 'متن فایل شنیداری این تکلیف موجود نیست.' : 'This task has no listening script.';
      setAudioError(msg);
      setAudioTaskErrors((prev) => ({ ...prev, [task.taskNumber]: msg }));
      return;
    }

    stopListeningPlayback();
    setAudioError('');
    setAudioTaskErrors((prev) => {
      if (!prev[task.taskNumber]) return prev;
      const next = { ...prev };
      delete next[task.taskNumber];
      return next;
    });
    const stopToken = listeningStopTokenRef.current;

    abortCompetingPreloads(task.taskNumber);
    setAudioWarmingTask(null);
    const cachedNow = listeningCacheRef.current[task.taskNumber];
    if (!cachedNow) {
      setAudioLoadingTask(task.taskNumber);
      // Synchronously unlock the shared <audio> element inside the user gesture so delayed async
      // audio never fails with NotAllowedError on the first tap.
      try {
        const audio = getSharedAudioElement();
        audio.src = SILENT_WAV_DATA_URI;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (listeningStopTokenRef.current === stopToken && audio.src === SILENT_WAV_DATA_URI) {
              audio.pause();
            }
          }).catch(() => {});
        }
      } catch {
        // Ignore unlock quirk
      }
    }

    try {
      const wasPreloadInFlight = Boolean(listeningInFlightMetaRef.current[task.taskNumber]?.isPreload);
      let data: CachedListeningPayload;
      if (cachedNow) {
        data = cachedNow;
      } else if (wasPreloadInFlight) {
        try {
          data = await ensureListeningTaskAudio(task, { allowRetry: true, isPreload: false });
        } catch {
          // A single-attempt background preload failed transiently; run a dedicated user-initiated attempt
          data = await ensureListeningTaskAudio(task, { allowRetry: true, isPreload: false });
        }
      } else {
        data = await ensureListeningTaskAudio(task, { allowRetry: true, isPreload: false });
      }

      if (listeningStopTokenRef.current !== stopToken) return;
      setAudioLoadingTask(null);
      setAudioPlayingTask(task.taskNumber);
      setAudioCounts((previous) => ({ ...previous, [task.taskNumber]: count + 1 }));

      const mainSrc =
        data.blobUrl || (data.audioBase64 ? makeAudioBlobUrl(data.audioBase64, data.mimeType || 'audio/wav') : '');
      if (mainSrc) {
        data.blobUrl = mainSrc;
        await playAudioUrlClip(mainSrc, stopToken);
      } else if (data.segments && data.segments.length > 0) {
        const seenSpeakers = new Map<string, number>();
        let maleCount = 0;
        let femaleCount = 0;
        for (let idx = 0; idx < data.segments.length; idx++) {
          const seg = data.segments[idx];
          const segSrc =
            seg.blobUrl || makeAudioBlobUrl(seg.audioBase64, seg.mimeType === 'audio/mpeg' ? 'audio/mpeg' : 'audio/wav');
          seg.blobUrl = segSrc;
          const gender = seg.speaker === 'male' ? 'male' : 'female';
          const spKey = (seg.speakerLabel || seg.voice || `${gender}_${seg.speakerIndex ?? 0}`).toLowerCase();
          if (!seenSpeakers.has(spKey)) {
            seenSpeakers.set(spKey, gender === 'male' ? maleCount++ : femaleCount++);
          }
          const isMp3Fallback = seg.mimeType === 'audio/mpeg' || seg.fallbackEngine === 'mp3';
          const profile = getSpeakerPlaybackProfile({
            engine: isMp3Fallback ? 'mp3' : 'studio',
            gender,
            sameGenderRank: seenSpeakers.get(spKey) ?? 0,
            speakerIndex: seg.speakerIndex ?? idx,
          });
          const ok = await playAudioUrlClip(segSrc, stopToken, {
            rateMultiplier: profile.rateMultiplier,
            preservePitch: profile.preservePitch,
          });
          if (!ok || listeningStopTokenRef.current !== stopToken) break;
          if (idx + 1 < data.segments.length) {
            await new Promise((r) => window.setTimeout(r, 420));
          }
        }
      }
    } catch (err) {
      if (listeningStopTokenRef.current !== stopToken) return;
      const msg = formatNetworkError(err, 'تولید صدای طبیعی ناموفق بود.', 'Natural audio generation failed.');
      setAudioError(msg);
      setAudioTaskErrors((prev) => ({ ...prev, [task.taskNumber]: msg }));
    } finally {
      setAudioLoadingTask((curr) => (curr === task.taskNumber ? null : curr));
      if (listeningStopTokenRef.current === stopToken) {
        setAudioPlayingTask((curr) => (curr === task.taskNumber ? null : curr));
      }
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
      let evaluationMistakes: CertificationEvalMistake[] = [];
      if (currentSection === 'reading' || currentSection === 'listening') {
        let correct = 0;
        let total = 0;
        (content.tasks || []).forEach((task) => (task.items || []).forEach((item, index) => {
          total += 1;
          if (answers[task.taskNumber + '-' + index] === item.correctIndex) correct += 1;
        }));
        percent = total ? (correct / total) * 100 : 0;
        feedbackFa = 'پاسخ درست: ' + correct + ' از ' + total + '. پاسخ‌های غلط نمرهٔ منفی ندارند.';
      } else {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 45000);
        try {
          const res = await apiFetch('/api/certification-exam/evaluate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              family,
              level,
              section: currentSection,
              tasks: (content.tasks || []).map((task) => ({
                titleFa: task.titleFa,
                instructionsFa: task.instructionsFa,
                stimulusEs: task.stimulusEs,
                imagePromptEs: task.imagePromptEs || '',
                followUpsEs: task.followUpsEs || [],
                response: responses[task.taskNumber] || '',
                minWords: task.minWords,
                maxWords: task.maxWords,
              })),
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data?.error || 'ارزیابی پاسخ‌های تشریحی ناموفق بود.');
          percent = Math.max(0, Math.min(100, Number(data.score) || 0));
          feedbackFa = String(data.feedbackFa || '');
          if (Array.isArray(data.mistakes)) {
            evaluationMistakes = data.mistakes as CertificationEvalMistake[];
          }
          setSectionFeedback(feedbackFa);
        } finally {
          window.clearTimeout(timeoutId);
        }
      }

      const mistakeInputs = buildCertificationExamMistakes({
        family,
        level,
        section: currentSection,
        tasks: content.tasks,
        answers,
        evaluationMistakes,
      });
      if (mistakeInputs.length > 0) {
        if (onLogMistakes) {
          onLogMistakes(mistakeInputs);
        } else if (onLogMistake) {
          mistakeInputs.forEach((m) => onLogMistake(m));
        }
      }

      const points = Math.round((percent / 100) * currentSectionSpec.scoreMax * 10) / 10;
      const result: SectionResult = {
        key: currentSection,
        percent: Math.round(percent),
        points,
        maxPoints: currentSectionSpec.scoreMax,
        feedbackFa,
        loggedMistakesCount: mistakeInputs.length,
      };
      setResults((previous) => [...previous.filter((item) => item.key !== currentSection), result]);
      stopListeningPlayback();
      if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch { /* ignore */ }
      }
      setRecordingTask(null);
      setStage('review');
    } catch (err) {
      setError(formatNetworkError(err, 'ثبت پاسخ‌ها ناموفق بود.', 'Could not submit your answers. Please try again.'));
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
    const optionBank = Array.isArray(task.optionBankEs) ? task.optionBankEs : [];
    const useGroupedBank = isGroupedMatchingBankForCertification({
      family,
      section: currentSection,
      taskNumber: task.taskNumber,
      taskFormat: task.taskFormat,
      optionBankSize: optionBank.length,
    }) && (item.optionGroup === 1 || item.optionGroup === 2);
  const options = useGroupedBank
    ? optionBank.slice((Number(item.optionGroup) - 1) * 5, Number(item.optionGroup) * 5)
    : task.taskFormat === 'matching' && optionBank.length ? optionBank : (Array.isArray(item.options) ? item.options : []);
    const selected = answers[key];
    const requireUniqueBankSelection =
      family === 'SIELE' &&
      currentSection === 'listening' &&
      [1, 3, 6].includes(task.taskNumber) &&
      task.taskFormat === 'matching' &&
      [15, 11, 12].includes(optionBank.length);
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
              disabled={
                stage !== 'running' ||
                (requireUniqueBankSelection &&
                  isMatchingOptionSelectedByAnotherItem(answers, task.taskNumber, itemIndex, optionIndex))
              }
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
      {task.taskFormat === 'matching' && Array.isArray(task.optionBankEs) && task.optionBankEs.length > 0 && (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/60 dark:bg-indigo-950/25 p-3 space-y-2">
          <p className="text-[11px] font-bold text-indigo-900 dark:text-indigo-100">{isPersian ? 'بانک گزینه‌ها؛ ممکن است بعضی گزینه‌ها استفاده نشوند.' : 'Option bank; some options may remain unused.'}</p>
          {isGroupedMatchingBankForCertification({
            family,
            section: currentSection,
            taskNumber: task.taskNumber,
            taskFormat: task.taskFormat,
            optionBankSize: task.optionBankEs.length,
          }) ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" dir="ltr">
              {[0, 1].map((group) => (
                <div key={group} className="space-y-1.5">
                  <p className="text-[10px] font-bold text-indigo-800 dark:text-indigo-200">{isPersian ? 'متن ' + (group + 1) : 'Text ' + (group + 1)}</p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {(task.optionBankEs || []).slice(group * 5, group * 5 + 5).map((option, index) => <div key={index} className="rounded-lg bg-white/80 dark:bg-[#21183A] px-2.5 py-2 text-xs font-medium text-indigo-950 dark:text-indigo-100"><span className="font-bold me-1">{String.fromCharCode(65 + index)}.</span>{option}</div>)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5" dir="ltr">
              {(task.optionBankEs || []).map((option, index) => <div key={index} className="rounded-lg bg-white/80 dark:bg-[#21183A] px-2.5 py-2 text-xs font-medium text-indigo-950 dark:text-indigo-100"><span className="font-bold me-1">{String.fromCharCode(65 + index)}.</span>{option}</div>)}
            </div>
          )}
        </div>
      )}
      {task.stimulusEs && currentSection !== 'listening' && (
        <div dir="ltr" className="rounded-xl bg-purple-50 dark:bg-[#21183A] border border-purple-100 dark:border-purple-900/60 p-3 font-es text-sm leading-7 text-purple-950 dark:text-purple-50 whitespace-pre-wrap">
          {task.stimulusEs}
        </div>
      )}
      {currentSection === 'listening' && (() => {
        const audioMeta = parseExamListeningScript(task.stimulusEs, family, task.taskNumber);
        const isThisLoading = audioLoadingTask === task.taskNumber;
        const isThisPlaying = audioPlayingTask === task.taskNumber;
        const playCount = audioCounts[task.taskNumber] || 0;
        const speakerLabelText =
          audioMeta.speakerCount >= 3
            ? isPersian
              ? `${audioMeta.speakerCount} گوینده متفاوت`
              : `${audioMeta.speakerCount} distinct voices`
            : audioMeta.speakerCount === 2
              ? isPersian
                ? 'مکالمه با ۲ صدای متفاوت'
                : '2-speaker dialogue'
              : isPersian
                ? 'گوینده طبیعی'
                : 'Natural voice';
        const isThisReady = Boolean(audioReadyTasks[task.taskNumber]);
        const isThisWarming = audioWarmingTask === task.taskNumber && !isThisReady && !isThisLoading;
        const thisTaskError = audioTaskErrors[task.taskNumber];
        return (
          <div className="space-y-1.5">
            <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 px-3.5 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
                {audioMeta.speakerCount >= 2 ? (
                  <Users className="h-4 w-4 shrink-0" />
                ) : (
                  <Headphones className="h-4 w-4 shrink-0" />
                )}
                <span>{isPersian ? 'فایل صوتی آزمون' : 'Listening audio'}</span>
                <span className="text-[11px] font-medium text-amber-800/85 dark:text-amber-300/90">
                  · {speakerLabelText}
                </span>
                <span className="text-[10px] opacity-75 tabular-nums">({playCount}/2)</span>
                {isThisReady && !isThisPlaying && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    {isPersian ? 'آماده' : 'Ready'}
                  </span>
                )}
                {isThisWarming && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-700 dark:text-amber-300">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    {isPersian ? 'در حال آماده‌سازی...' : 'Preparing...'}
                  </span>
                )}
              </div>
              <button
                type="button"
                disabled={isThisLoading || (!isThisPlaying && playCount >= 2) || (audioLoadingTask !== null && !isThisLoading)}
                onClick={() => void playListeningTask(task)}
                className={`min-h-[40px] rounded-lg px-3.5 inline-flex items-center gap-2 text-xs font-bold text-white transition-colors disabled:opacity-45 ${
                  isThisPlaying
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                {isThisLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{isPersian ? 'در حال ساخت صدا...' : 'Generating...'}</span>
                  </>
                ) : isThisPlaying ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>{isPersian ? 'توقف' : 'Stop'}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    <span>{isPersian ? 'پخش' : 'Play'}</span>
                  </>
                )}
              </button>
            </div>
            {thisTaskError && (
              <p className="text-[11px] font-medium text-red-600 dark:text-red-300 px-1">
                {thisTaskError}
              </p>
            )}
          </div>
        );
      })()}
    </div>
  );

  const renderTaskPhotoCard = (task: ExamTask, sectionKind: 'writing' | 'speaking') => {
    const photoKey = `${sectionKind}-${task.taskNumber}`;
    const photoState = speakingPhotos[photoKey];
    const combinedMeta = `${task.imagePromptEs || ''} ${task.titleEs || ''} ${task.titleFa || ''} ${task.instructionsFa || ''} ${task.stimulusEs || ''}`;
    const isChart =
      Boolean(photoState?.isChart) ||
      (sectionKind === 'writing' && isChartOrDataPhotoPrompt(combinedMeta));
    const isPoster =
      !isChart &&
      sectionKind === 'writing' &&
      (isPosterOrNoticePhotoPrompt(combinedMeta) || Boolean(photoState?.isSvg));
    const isContainSvg = isChart || isPoster || Boolean(photoState?.isSvg);
    const isDiptych = sectionKind === 'speaking' && family === 'SIELE' && task.taskNumber === 2;
    return (
      <div
        data-testid={`exam-photo-card-${sectionKind}-${task.taskNumber}`}
        className="rounded-2xl overflow-hidden border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-[#120D24]"
      >
        <div className="px-3.5 py-2 border-b border-purple-200/80 dark:border-purple-800/80 flex items-center justify-between gap-2 text-xs font-bold text-purple-900 dark:text-purple-100">
          <span className="inline-flex items-center gap-1.5">
            <Camera className="h-3.5 w-3.5 text-purple-600 dark:text-amber-300" />
            {sectionKind === 'writing'
              ? isChart
                ? isPersian
                  ? 'نمودار مرجع تکلیف نوشتاری'
                  : 'Writing task reference chart'
                : isPoster
                  ? isPersian
                    ? 'اطلاعیه / پوستر مرجع تکلیف نوشتاری'
                    : 'Writing task reference notice'
                  : isPersian
                    ? 'تصویر مرجع تکلیف نوشتاری'
                    : 'Writing task reference photo'
              : isPersian
                ? 'تصویر رسمی توصیف شفاهی'
                : 'Official speaking photo'}
          </span>
          {photoState?.error && (
            <button
              type="button"
              onClick={() => void fetchSpeakingPhoto(task, speakingPhotoEpochRef.current, sectionKind)}
              className="text-[11px] font-bold text-purple-700 dark:text-amber-300 hover:underline inline-flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              {isPersian ? 'تلاش دوباره' : 'Retry'}
            </button>
          )}
        </div>
        <div
          className={
            'relative aspect-video w-full flex items-center justify-center ' +
            (isContainSvg ? 'bg-white' : 'bg-purple-100/70 dark:bg-[#1A1333]')
          }
        >
          {photoState?.dataUrl ? (
            <img
              src={photoState.dataUrl}
              alt={task.titleEs || task.titleFa}
              referrerPolicy="no-referrer"
              className={'w-full h-full ' + (isContainSvg || isDiptych ? 'object-contain' : 'object-cover')}
              onError={() => {
                setSpeakingPhotos((prev) => ({
                  ...prev,
                  [photoKey]: {
                    loading: false,
                    isChart,
                    error: isPersian
                      ? 'نمایش تصویر با خطا مواجه شد؛ روی «تلاش دوباره» بزن.'
                      : 'Failed to display image. Please retry.',
                  },
                }));
              }}
            />
          ) : photoState?.error ? (
            <div className="px-4 text-center space-y-2">
              <p className="text-xs text-red-600 dark:text-red-300">{photoState.error}</p>
            </div>
          ) : (
            <div className="px-4 text-center inline-flex items-center gap-2 text-xs font-semibold text-purple-800 dark:text-purple-200">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>
                {sectionKind === 'writing'
                  ? isPersian
                    ? isChart
                      ? 'در حال آماده‌سازی نمودار مرجع...'
                      : isPoster
                        ? 'در حال آماده‌سازی اطلاعیه مرجع...'
                        : 'در حال ساخت تصویر مرجع برای پاسخ نوشتاری...'
                    : isChart
                      ? 'Preparing reference chart...'
                      : isPoster
                        ? 'Preparing reference notice...'
                        : 'Generating reference photo for writing...'
                  : isPersian
                    ? 'در حال ساخت تصویر صحنه برای توصیف شفاهی...'
                    : 'Generating scene photo for description...'}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const showTaskContent = (task: ExamTask) => (
    <article key={task.taskNumber} className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1D1635] p-4 space-y-4">
      {taskHeading(task)}
      {currentSection === 'reading' || currentSection === 'listening'
        ? <div className="space-y-3">{(task.items || []).map((item, itemIndex) => answerItem(task, item, itemIndex))}</div>
        : currentSection === 'writing'
          ? (
            <div className="space-y-3">
              {isExamPhotoTask(task, family, level, 'writing') && renderTaskPhotoCard(task, 'writing')}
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
          : (() => {
            const isPhotoTask = isExamPhotoTask(task, family, level, 'speaking');
            const promptForExaminer = [
              task.stimulusEs || task.instructionsFa,
              isPhotoTask && task.imagePromptEs
                ? `[Escena visible en la fotografía del candidato]: ${task.imagePromptEs}`
                : '',
            ]
              .filter(Boolean)
              .join('\n\n');
            return (
              <div className="space-y-3">
                {isPhotoTask && renderTaskPhotoCard(task, 'speaking')}
                {Array.isArray(task.followUpsEs) && task.followUpsEs.length > 0 && (
                  <ul className="list-disc ps-5 space-y-1 text-sm font-es text-purple-900 dark:text-purple-100" dir="ltr">
                    {task.followUpsEs.map((prompt, index) => <li key={index}>{prompt}</li>)}
                  </ul>
                )}
                <ExamLiveSpeakingPanel
                  uiLang={uiLang}
                  family={family}
                  level={level}
                  taskNumber={task.taskNumber}
                  taskTitle={task.titleEs || task.titleFa}
                  taskPrompt={promptForExaminer}
                  followUpsEs={task.followUpsEs}
                  disabled={loading || stage !== 'running'}
                  onCandidateTranscript={(transcript) =>
                    setResponses((previous) => ({ ...previous, [task.taskNumber]: transcript }))
                  }
                />
                <div className="flex items-center justify-between gap-2 pt-1">
                  <p className="text-[11px] text-slate-500 dark:text-purple-300">{isPersian ? 'یا از میکروفون ساده / تایپ دستی برای ثبت پاسخ استفاده کن.' : 'Or use simple microphone dictation / typing below.'}</p>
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
            );
          })()}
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
                <p className="text-[10px] text-slate-500 dark:text-purple-300 tabular-nums">
                  <span dir="ltr">{section.durationMinMinutes ? section.durationMinMinutes + '–' : ''}{section.durationMinutes}</span>{' '}
                  {isPersian ? 'دقیقه' : 'min'} · {section.taskCount} {isPersian ? 'تکلیف' : 'tasks'}
                </p>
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
          <div className="space-y-4">{(content.tasks || []).map(showTaskContent)}</div>
          {error && <p className="rounded-xl bg-red-50 dark:bg-red-950/30 p-2.5 text-xs text-red-700 dark:text-red-200">{error}</p>}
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
          {(currentResult.loggedMistakesCount || 0) > 0 && (
            <p className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/25 px-3 py-2 text-xs font-bold text-amber-800 dark:text-amber-200">
              {isPersian
                ? `${currentResult.loggedMistakesCount} اشتباه با جواب درست و توضیح در بخش «اشکالات» ثبت شد.`
                : `${currentResult.loggedMistakesCount} mistake(s) saved to your Mistakes notebook with explanations.`}
            </p>
          )}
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
