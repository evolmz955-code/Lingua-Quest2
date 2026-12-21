import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Edit3,
  Languages,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  Square,
  Trash2,
  User,
  Volume2,
  Wand2,
} from 'lucide-react';
import type {
  CefrLevel,
  ChatTurn,
  ConversationReviewReport,
  DialogueLine,
  GrammarLesson,
  NewMistakeInput,
  SavedAiConversation,
  SavedDialogue,
  UiLanguage,
} from '../types';
import {
  createWavRecorder,
  decodeAudioBlobToWav,
  fileToBase64,
  getPlaybackRate,
  normalizeClientErrorMessage,
  playAudioBase64,
  playDialogueTts,
  safeFetchJson,
  sanitizeBase64,
  setPlaybackRate,
  stopActiveAudio,
  subscribePlaybackRate,
  type WavMicRecorder,
} from '../utils/audioPlayer';
import { getUiStrings } from '../utils/i18n';
import { parseBulkDialogue, validateDialogueDraft } from '../utils/linguaLogic';
import {
  buildGrammarScenarioValue,
  buildSavedConversationAudioLines,
  computeAdaptiveScheduleStart,
  DEFAULT_LIVE_FEMALE_VOICE,
  extractGrammarLessonId,
  float32ToInt16PcmBuffer,
  formatGrammarScenarioPrompt,
  getStreamingTranslationPlan,
  int16PcmBufferToFloat32,
  mergeLiveTranscriptChunk,
  resampleTo16kFiltered,
  shouldInterruptModelTurnWithUserChunk,
  timeStretchPcmFloat32,
  type LivePauseMode,
} from '../utils/liveTranscriptLogic';
import { playSfx } from '../utils/soundEffects';
import {
  ClickableSpanishText,
  type TapWordHandler,
} from '../components/ClickableSpanishText';
import { AudioPauseBar, SpeakButton } from '../components/SpeakButton';
import { LiveCallModal } from '../components/LiveCallModal';
import { getApiWebSocketUrl } from '../utils/apiBase';
import dragonMascotImg from '../assets/images/character_velvet_dragon_1797662854447.jpg';

interface ConversationViewProps {
  uiLang: UiLanguage;
  grammarLessons?: GrammarLesson[];
  savedDialogues: SavedDialogue[];
  savedAiChats: SavedAiConversation[];
  onSaveDialogue: (dialogue: SavedDialogue) => void;
  onDeleteDialogue: (id: string) => void;
  onSaveAiChat: (chat: SavedAiConversation) => void;
  onDeleteAiChat: (id: string) => void;
  onLogMistakes?: (items: NewMistakeInput[]) => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

const SCENARIOS: Array<{ id: string; label: Record<UiLanguage, string> }> = [
  {
    id: 'free',
    label: {
      fa: '✨ مکالمه آزاد (درباره هر موضوعی که بخواهید)',
      en: '✨ Free Conversation (Any Topic)',
      es: '✨ Charla Libre (Cualquier tema)',
    },
  },
  {
    id: 'Café y tapas en Madrid (es-ES)',
    label: {
      fa: 'سفارش قهوه و غذا در کافه مادرید (es-ES)',
      en: 'Ordering coffee & tapas in Madrid (es-ES)',
      es: 'Pedir café y tapas en Madrid (es-ES)',
    },
  },
  {
    id: 'Charla cotidiana en España',
    label: {
      fa: 'آشنایی و گپ دوستانه روزمره در اسپانیا',
      en: 'Everyday friendly chat in Spain',
      es: 'Charla cotidiana en España',
    },
  },
  {
    id: 'Billetes de tren AVE y direcciones en España',
    label: {
      fa: 'پرسیدن آدرس و خرید بلیط قطار AVE',
      en: 'Directions & AVE train tickets in Spain',
      es: 'Direcciones y billetes del tren AVE',
    },
  },
  {
    id: 'Entrevista de trabajo en Madrid',
    label: {
      fa: 'مصاحبه کاری به زبان اسپانیایی',
      en: 'Job interview in Madrid Spanish',
      es: 'Entrevista de trabajo en España',
    },
  },
  {
    id: 'Visita a una farmacia en España',
    label: { fa: 'خرید دارو و صحبت با داروساز', en: 'At a pharmacy in Spain', es: 'En una farmacia en España' },
  },
  {
    id: 'Buscar piso y hablar con el casero',
    label: { fa: 'بازدید خانه و صحبت با صاحب‌خانه', en: 'Viewing a flat and talking to the landlord', es: 'Buscar piso y hablar con el casero' },
  },
  {
    id: 'Matrícula y admisión en una universidad española',
    label: { fa: 'ثبت‌نام و پرس‌وجو در دانشگاه اسپانیایی', en: 'Enrolling at a Spanish university', es: 'Matrícula y admisión en una universidad española' },
  },
  {
    id: 'Visita a un museo o una galería de arte',
    label: { fa: 'بازدید از موزه و گالری هنری', en: 'Visiting a museum or art gallery', es: 'Visita a un museo o una galería de arte' },
  },
  {
    id: 'Hacer planes con amigos para el fin de semana',
    label: { fa: 'برنامه‌ریزی برای آخر هفته با دوستان', en: 'Making weekend plans with friends', es: 'Hacer planes con amigos para el fin de semana' },
  },
  {
    id: 'Devolver una compra y reclamar en una tienda',
    label: { fa: 'پس دادن کالا و اعتراض به فروشگاه', en: 'Returning an item and making a complaint', es: 'Devolver una compra y reclamar en una tienda' },
  },
  {
    id: 'Facturar en el aeropuerto y resolver un problema de equipaje',
    label: { fa: 'چک‌این فرودگاه و حل مشکل بار', en: 'Airport check-in and a luggage problem', es: 'Facturar en el aeropuerto y resolver un problema de equipaje' },
  },
  {
    id: 'Registrarse en un hotel y pedir recomendaciones',
    label: { fa: 'ورود به هتل و پرسیدن پیشنهادهای محلی', en: 'Checking into a hotel and asking for recommendations', es: 'Registrarse en un hotel y pedir recomendaciones' },
  },
  {
    id: 'Una reunión de trabajo y organizar un proyecto',
    label: { fa: 'جلسه کاری و هماهنگی یک پروژه', en: 'A work meeting and organising a project', es: 'Una reunión de trabajo y organizar un proyecto' },
  },
  {
    id: 'Conocer a gente nueva en una fiesta',
    label: { fa: 'آشنایی با آدم‌های جدید در مهمانی', en: 'Meeting new people at a party', es: 'Conocer a gente nueva en una fiesta' },
  },
  {
    id: 'Pedir cita en el centro de salud',
    label: { fa: 'گرفتن وقت از مرکز درمانی', en: 'Booking an appointment at a health centre', es: 'Pedir cita en el centro de salud' },
  },
  {
    id: 'Hablar con un compañero de piso sobre la convivencia',
    label: { fa: 'صحبت با هم‌خانه درباره مسائل زندگی مشترک', en: 'Discussing flat-sharing with a roommate', es: 'Hablar con un compañero de piso sobre la convivencia' },
  }
];

function pcmFloat32ToAudioBuffer(
  ctx: AudioContext,
  rawFloat32: Float32Array<ArrayBuffer>,
  rate = 1
): AudioBuffer | null {
  try {
    if (rawFloat32.length === 0) return null;
    const safeRate = Math.min(1.5, Math.max(0.5, rate || 1));
    const float32 = timeStretchPcmFloat32(rawFloat32, 24000, safeRate);
    const buffer = ctx.createBuffer(1, float32.length, 24000);
    buffer.copyToChannel(float32, 0);
    return buffer;
  } catch {
    return null;
  }
}

function base64PcmToAudioBuffer(
  ctx: AudioContext,
  base64: string,
  rate = 1,
  applyFadeIn = false
): AudioBuffer | null {
  try {
    const clean = sanitizeBase64(base64);
    if (!clean) return null;
    const padded = clean.length % 4 === 0 ? clean : clean + '='.repeat(4 - (clean.length % 4));
    const binary = atob(padded);
    const evenLen = binary.length - (binary.length % 2);
    if (evenLen <= 0) return null;
    const bytes = new Uint8Array(evenLen);
    for (let i = 0; i < evenLen; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const rawFloat32 = int16PcmBufferToFloat32(bytes.buffer, applyFadeIn);
    return pcmFloat32ToAudioBuffer(ctx, rawFloat32, rate);
  } catch {
    return null;
  }
}

function mergeTranscriptText(existing: string, incoming: string): string {
  if (!existing) return incoming.trimStart();
  if (!incoming) return existing;
  const endsWithSpace = /\s$/.test(existing);
  const startsWithSpace = /^\s/.test(incoming);
  const startsWithPunct = /^[.,!?¿¡;:)\]]/.test(incoming);
  const needsSpace = !endsWithSpace && !startsWithSpace && !startsWithPunct;
  return `${existing}${needsSpace ? ' ' : ''}${incoming}`;
}

export const ConversationView: React.FC<ConversationViewProps> = ({
  uiLang,
  grammarLessons = [],
  savedDialogues,
  savedAiChats,
  onSaveDialogue,
  onDeleteDialogue,
  onSaveAiChat,
  onDeleteAiChat,
  onLogMistakes,
  onTapWord,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);
  const [part, setPart] = useState<'ai' | 'custom'>('ai');
  const [dragonHop, setDragonHop] = useState(false);

  // Part 1: AI Tutor state
  const [scenario, setScenario] = useState(SCENARIOS[0].id);
  const [freeTopic, setFreeTopic] = useState('');
  const [level, setLevel] = useState<CefrLevel>('A2');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [userInput, setUserInput] = useState('');
  const [sendingTurn, setSendingTurn] = useState(false);
  const [translatingTurnId, setTranslatingTurnId] = useState<string | null>(null);
  const [autoSpeakReply, setAutoSpeakReply] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [reviewReport, setReviewReport] = useState<ConversationReviewReport | null>(null);
  const [aiChatTitle, setAiChatTitle] = useState('');
  const [selectedSavedChat, setSelectedSavedChat] = useState<SavedAiConversation | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [aiSaveMessage, setAiSaveMessage] = useState<string | null>(null);
  const chatRequestSequenceRef = useRef(0);
  const isUnmountedRef = useRef(false);

  // Live WebSocket voice state
  const [liveCallOpen, setLiveCallOpen] = useState(false);
  const [liveActive, setLiveActive] = useState(false);
  const [liveReconnecting, setLiveReconnecting] = useState(false);
  const [liveModelSpeaking, setLiveModelSpeaking] = useState(false);
  const liveModelSpeakingRef = useRef(false);
  const [liveMuted, setLiveMuted] = useState(false);
  const liveMutedRef = useRef(false);
  const [liveElapsedSec, setLiveElapsedSec] = useState(0);
  const [liveDraftText, setLiveDraftText] = useState('');
  const [liveStatus, setLiveStatus] = useState<string>('');
  const [liveVoice, setLiveVoice] = useState<string>(DEFAULT_LIVE_FEMALE_VOICE);
  const liveVoiceRef = useRef<string>(DEFAULT_LIVE_FEMALE_VOICE);
  const [livePauseMode, setLivePauseMode] = useState<LivePauseMode>(() => {
    try {
      const saved = window.localStorage.getItem('lq_live_pause_mode');
      if (saved === 'patient' || saved === 'extra' || saved === 'normal') return saved;
    } catch {
      // ignore storage errors
    }
    return 'normal';
  });
  const livePauseModeRef = useRef<LivePauseMode>(livePauseMode);
  const [simultaneousTranslate, setSimultaneousTranslate] = useState(true);
  const simultaneousTranslateRef = useRef(true);
  const [livePlaybackRate, setLivePlaybackRate] = useState<number>(() => getPlaybackRate());
  const playbackRateRef = useRef<number>(getPlaybackRate());
  const wsRef = useRef<WebSocket | null>(null);
  const wsPingIntervalRef = useRef<number | null>(null);
  const userEndedCallRef = useRef(false);
  const liveReconnectAttemptsRef = useRef(0);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const micSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const activeAudioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextPlayTimeRef = useRef<number>(0);
  const liveUnderrunCountRef = useRef<number>(0);
  const liveSpeakingIdleTimerRef = useRef<number | null>(null);
  const liveTurnIdsRef = useRef<{ user: string | null; model: string | null }>({
    user: null,
    model: null,
  });
  const sealedTurnIdsRef = useRef<Set<string>>(new Set());
  const liveTurnTextsRef = useRef<Record<string, string>>({});
  const liveTranslateTimersRef = useRef<Record<string, number>>({});
  const liveTranslateSeqRef = useRef<Record<string, number>>({});
  const lastTranslatedLenRef = useRef<Record<string, number>>({});
  const turnsSnapshotRef = useRef<ChatTurn[]>(turns);
  turnsSnapshotRef.current = turns;
  const liveTranscriptScrollRef = useRef<HTMLDivElement | null>(null);
  const liveTranscriptEndRef = useRef<HTMLDivElement | null>(null);
  const [playingSavedChatId, setPlayingSavedChatId] = useState<string | null>(null);
  const [playingSavedDialogueId, setPlayingSavedDialogueId] = useState<string | null>(null);

  // Voice note turn recorder (cross-platform 16kHz WAV)
  const [recordingTurn, setRecordingTurn] = useState(false);
  const wavRecRef = useRef<WavMicRecorder | null>(null);

  // Part 2: Custom 2-voice dialogue builder state (Paste-first!)
  const [dlgTitle, setDlgTitle] = useState('گفت‌وگوی جدید در مادرید');
  const [bulkPasteText, setBulkPasteText] = useState('');
  const [translatingAll, setTranslatingAll] = useState(false);
  const [showManualEditor, setShowManualEditor] = useState(false);
  const [dlgLines, setDlgLines] = useState<DialogueLine[]>([
    {
      id: 'c-1',
      speaker: 'male',
      textEs: 'Hola Lucía, ¿habéis visitado ya el Museo del Prado?',
      textFa: 'سلام لوسیا، آیا موزه پرادو را دیده‌اید؟',
    },
    {
      id: 'c-2',
      speaker: 'female',
      textEs: 'Todavía no, pero me encantaría ir este sábado contigo.',
      textFa: 'هنوز نه، ولی خیلی دوست دارم این شنبه با تو بروم.',
    },
  ]);
  const [playingDialogue, setPlayingDialogue] = useState(false);
  const [translatingIdx, setTranslatingIdx] = useState<string | null>(null);
  const [dlgMessage, setDlgMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const selectedGrammarId = extractGrammarLessonId(scenario);
  const selectedGrammarLesson = selectedGrammarId
    ? grammarLessons.find((g) => g.id === selectedGrammarId) || null
    : null;
  const grammarFocusPrompt = selectedGrammarLesson
    ? formatGrammarScenarioPrompt(selectedGrammarLesson)
    : undefined;

  const effectiveScenario =
    scenario === 'free'
      ? freeTopic.trim()
        ? `گفت‌وگوی آزاد (Free Conversation) درباره: ${freeTopic.trim()}`
        : 'گفت‌وگوی آزاد (Free Conversation on any topic)'
      : selectedGrammarLesson
        ? `${selectedGrammarLesson.titleEs} — ${selectedGrammarLesson.titleFa}`
        : scenario;

  const clearTurnTranslateTimer = (turnId: string) => {
    const existing = liveTranslateTimersRef.current[turnId];
    if (existing !== undefined) {
      window.clearTimeout(existing);
      delete liveTranslateTimersRef.current[turnId];
    }
  };

  const clearAllTranslateTimers = () => {
    Object.values(liveTranslateTimersRef.current).forEach((timerId) => {
      window.clearTimeout(timerId);
    });
    liveTranslateTimersRef.current = {};
  };

  const translateTurnToFa = async (
    turnId: string,
    spanishText: string,
    manual = false,
    streamPreview = false,
    retryOnFail = true
  ) => {
    const cleanEs = spanishText.trim();
    if (!cleanEs) return;
    const mySeq = (liveTranslateSeqRef.current[turnId] || 0) + 1;
    liveTranslateSeqRef.current[turnId] = mySeq;
    if (manual) setTranslatingTurnId(turnId);
    try {
      const data = await safeFetchJson<{ translation?: string }>(
        '/api/translate',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: cleanEs, targetLang: 'fa', streamPreview }),
        },
        'خطا در ترجمه جمله'
      );
      if (isUnmountedRef.current) return;
      if (data.translation && liveTranslateSeqRef.current[turnId] === mySeq) {
        lastTranslatedLenRef.current[turnId] = cleanEs.length;
        setTurns((prev) =>
          prev.map((turn) =>
            turn.id === turnId ? { ...turn, textFa: data.translation!.trim() } : turn
          )
        );
      } else if (retryOnFail && !streamPreview && liveTranslateSeqRef.current[turnId] === mySeq) {
        window.setTimeout(() => {
          if (!isUnmountedRef.current && liveTranslateSeqRef.current[turnId] === mySeq) {
            void translateTurnToFa(turnId, cleanEs, manual, false, false);
          }
        }, 450);
      }
    } catch (err) {
      if (isUnmountedRef.current) return;
      if (manual) {
        setChatError(normalizeClientErrorMessage(err, 'ترجمه فارسی در دسترس نشد.'));
      } else if (retryOnFail && !streamPreview && liveTranslateSeqRef.current[turnId] === mySeq) {
        // Retry once with full translation fallback so captions never silently stay blank
        window.setTimeout(() => {
          if (!isUnmountedRef.current && liveTranslateSeqRef.current[turnId] === mySeq) {
            void translateTurnToFa(turnId, cleanEs, false, false, false);
          }
        }, 650);
      }
    } finally {
      if (manual && !isUnmountedRef.current) setTranslatingTurnId(null);
    }
  };

  const scheduleStreamingTranslation = (
    role: 'user' | 'model',
    turnId: string,
    fullText: string,
    isSealed = false
  ) => {
    const clean = fullText.trim();
    const plan = getStreamingTranslationPlan({
      role,
      textEs: clean,
      lastTranslatedLen: lastTranslatedLenRef.current[turnId] || 0,
      simultaneousEnabled: simultaneousTranslateRef.current,
      isSealed,
    });
    if (!plan.shouldTranslate) return;

    if (plan.delayMs === 0) {
      clearTurnTranslateTimer(turnId);
      void translateTurnToFa(turnId, clean, false, role === 'model' && !isSealed, isSealed);
      return;
    }

    // Per-turn throttle: each turn (user vs model) keeps its own independent timer so
    // Sofía speaking never cancels a pending user translation and vice versa.
    if (liveTranslateTimersRef.current[turnId] !== undefined) {
      return;
    }

    liveTranslateTimersRef.current[turnId] = window.setTimeout(() => {
      delete liveTranslateTimersRef.current[turnId];
      const latestText = (liveTurnTextsRef.current[turnId] || clean).trim();
      if (latestText) {
        void translateTurnToFa(
          turnId,
          latestText,
          false,
          role === 'model' && !isSealed,
          isSealed
        );
      }
    }, plan.delayMs);
  };

  const sealAndTranslateActiveTurn = (role: 'user' | 'model'): string | null => {
    const turnId = liveTurnIdsRef.current[role];
    if (!turnId) return null;
    clearTurnTranslateTimer(turnId);
    sealedTurnIdsRef.current.add(turnId);
    liveTurnIdsRef.current[role] = null;
    const accumulated = (liveTurnTextsRef.current[turnId] || '').trim();
    if (accumulated) {
      scheduleStreamingTranslation(role, turnId, accumulated, true);
    }
    return turnId;
  };

  const flushUntranslatedLiveTurns = (skipTurnIds?: Set<string>) => {
    if (!simultaneousTranslateRef.current || isUnmountedRef.current) return;
    for (const turn of turnsSnapshotRef.current) {
      if (!turn.id.startsWith('live-')) continue;
      if (skipTurnIds?.has(turn.id)) continue;
      const text = (liveTurnTextsRef.current[turn.id] || turn.textEs || '').trim();
      if (!text) continue;
      const lastLen = lastTranslatedLenRef.current[turn.id] || 0;
      if (!turn.textFa || lastLen < text.length) {
        void translateTurnToFa(turn.id, text, false, false, false);
      }
    }
  };

  const appendLiveChunk = (role: 'user' | 'model', chunk: string) => {
    const hasLexical = /[\p{L}\p{N}]/u.test(chunk);
    if (role === 'user' && !hasLexical) {
      return;
    }

    if (role === 'user' && liveTurnIdsRef.current.model) {
      if (shouldInterruptModelTurnWithUserChunk(chunk, liveModelSpeakingRef.current)) {
        sealAndTranslateActiveTurn('model');
      } else {
        return;
      }
    } else if (role === 'model' && liveTurnIdsRef.current.user) {
      sealAndTranslateActiveTurn('user');
    }

    const existingId = liveTurnIdsRef.current[role];
    if (existingId && !sealedTurnIdsRef.current.has(existingId)) {
      const prevText = liveTurnTextsRef.current[existingId] || '';
      const merged = mergeLiveTranscriptChunk(prevText, chunk);
      liveTurnTextsRef.current[existingId] = merged;
      setTurns((prev) =>
        prev.map((turn) => (turn.id === existingId ? { ...turn, textEs: merged } : turn))
      );
      scheduleStreamingTranslation(role, existingId, merged, false);
      return;
    }

    const newId = `live-${role}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    liveTurnIdsRef.current[role] = newId;
    const initial = chunk.trimStart();
    liveTurnTextsRef.current[newId] = initial;
    setTurns((prev) => [
      ...prev,
      {
        id: newId,
        role,
        textEs: initial,
      },
    ]);
    scheduleStreamingTranslation(role, newId, initial, false);
  };

  const handleResetChat = (_nextScenario?: string) => {
    // Invalidate any reply that is still in flight so it cannot appear in the new chat.
    chatRequestSequenceRef.current += 1;
    setSendingTurn(false);
    setUserInput('');
    stopActiveAudio();
    playSfx('pop');
    setReviewReport(null);
    setChatError(null);
    setAiSaveMessage(null);
    liveTurnIdsRef.current = { user: null, model: null };
    setTurns([]);
  };

  const sendTurnMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sendingTurn) return;
    const requestSequence = ++chatRequestSequenceRef.current;
    playSfx('pop');
    setChatError(null);
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      textEs: trimmed,
    };
    const priorHistory = turns
      .filter((turn) => turn.textEs.trim().length > 0)
      .map((turn) => ({ role: turn.role, text: turn.textEs }));
    setTurns((prev) => [...prev, userTurn]);
    setUserInput('');
    setSendingTurn(true);

    try {
      const data = await safeFetchJson<{
        replyEs?: string;
        replyFa?: string;
        quickTipFa?: string;
        audioBase64?: string;
        audioMimeType?: string;
      }>(
        '/api/chat-tutor',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            history: priorHistory,
            userMessage: trimmed,
            scenario: effectiveScenario,
            level,
            includeVoice: autoSpeakReply,
            grammarFocus: grammarFocusPrompt,
          }),
        },
        'خطا در پاسخ مربی هوشمند'
      );

      if (requestSequence !== chatRequestSequenceRef.current) return;

      const modelTurn: ChatTurn = {
        id: `m-${Date.now()}`,
        role: 'model',
        textEs: data.replyEs || '¡Claro! Cuéntame un poco más.',
        textFa: data.replyFa || '',
        quickTipFa: data.quickTipFa || '',
      };
      setTurns((prev) => [...prev, modelTurn]);

      if (data.audioBase64) {
        try {
          playAudioBase64(data.audioBase64, data.audioMimeType || 'audio/wav', undefined, {
            activeText: modelTurn.textEs,
            activeKey: `Aoede::${modelTurn.textEs}`,
          });
        } catch {
          // Non-fatal if browser blocks autoplay
        }
      }
    } catch (err) {
      if (requestSequence !== chatRequestSequenceRef.current) return;
      playSfx('wrong');
      setChatError(normalizeClientErrorMessage(err, 'خطا در ارتباط با مربی هوشمند'));
    } finally {
      if (requestSequence === chatRequestSequenceRef.current) {
        setSendingTurn(false);
      }
    }
  };

  const handleEndAndReview = async (turnsOverride?: ChatTurn[]) => {
    const sourceTurns = Array.isArray(turnsOverride) ? turnsOverride : turnsSnapshotRef.current;
    const validTurns = sourceTurns.filter((turn) => turn.textEs.trim().length > 0);
    const userMessages = validTurns.filter((turn) => turn.role === 'user');
    if (userMessages.length === 0) {
      playSfx('wrong');
      setChatError(
        uiLang === 'fa'
          ? 'ابتدا حداقل یک جمله در مکالمه بنویسید یا بگویید تا ایرادهایتان بررسی شود.'
          : 'Send at least one message first to analyze your Spanish.'
      );
      return;
    }
    setReviewing(true);
    setChatError(null);
    try {
      const data = await safeFetchJson<ConversationReviewReport>(
        '/api/chat-review',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            history: validTurns.map((turn) => ({
              role: turn.role,
              text: turn.textEs.trim(),
            })),
            scenario: effectiveScenario,
            level,
            grammarFocus: grammarFocusPrompt,
          }),
        },
        'خطا در تحلیل ایرادهای مکالمه'
      );

      const parsedMistakes = Array.isArray(data.mistakes) ? data.mistakes : [];
      playSfx('fanfare');
      setReviewReport({
        overallScore: typeof data.overallScore === 'number' ? data.overallScore : 82,
        summaryFa: data.summaryFa || '',
        strengthsFa: Array.isArray(data.strengthsFa) ? data.strengthsFa : [],
        mistakes: parsedMistakes,
        suggestedVocab: Array.isArray(data.suggestedVocab) ? data.suggestedVocab : [],
      });
      if (onLogMistakes && parsedMistakes.length > 0) {
        onLogMistakes(
          parsedMistakes
            .filter((m) => m && (m.original?.trim() || m.corrected?.trim()))
            .map((m) => ({
              wrongText: (m.original || '').trim(),
              correctedText: (m.corrected || '').trim(),
              category: 'conversation' as const,
              sourceLabel: effectiveScenario || 'مکالمه و تماس',
              explanationFa: (m.explanationFa || '').trim(),
              ruleTipFa: (m.ruleTipFa || '').trim() || undefined,
              level,
            }))
        );
      }
    } catch (err) {
      playSfx('wrong');
      setChatError(normalizeClientErrorMessage(err, 'خطا در دریافت گزارش ایرادها'));
    } finally {
      setReviewing(false);
    }
  };

  const handleSaveAiConversation = () => {
    const validTurns = turns.filter((turn) => turn.textEs.trim().length > 0);
    if (validTurns.length === 0) return;

    const scenarioObj = SCENARIOS.find((s) => s.id === scenario);
    const rawLabel = scenario === 'free' && freeTopic.trim()
      ? freeTopic.trim()
      : (scenarioObj?.label[uiLang] || effectiveScenario).replace(/^✨\s*/, '');

    const customTitle = aiChatTitle.trim();
    const title = customTitle || (rawLabel.length > 48 ? `${rawLabel.slice(0, 48)}...` : rawLabel);
    const saved: SavedAiConversation = {
      id: `ai-chat-${Date.now()}`,
      title,
      scenario,
      level,
      createdAt: new Date().toISOString().slice(0, 10),
      turns: validTurns,
      reviewReport,
    };
    onSaveAiChat(saved);
    setAiChatTitle('');
    setAiSaveMessage(
      uiLang === 'fa'
        ? `مکالمه «${title}» ذخیره شد.`
        : uiLang === 'es'
          ? `Conversación «${title}» guardada.`
          : `Saved "${title}".`
    );
  };

  const startLiveVoiceSession = async (opts?: {
    preserveTurns?: boolean;
    voiceOverride?: string;
    pauseModeOverride?: LivePauseMode;
  }) => {
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }
    const preserveTurns = Boolean(opts?.preserveTurns);
    const selectedVoice = opts?.voiceOverride || liveVoiceRef.current || DEFAULT_LIVE_FEMALE_VOICE;
    const selectedPauseMode = opts?.pauseModeOverride || livePauseModeRef.current || 'normal';
    userEndedCallRef.current = false;
    setChatError(null);
    setLiveReconnecting(preserveTurns);
    setLiveStatus(uiLang === 'fa' ? 'در حال اتصال به استودیوی صوتی...' : 'Connecting...');
    if (!preserveTurns) {
      setTurns((prev) => prev.filter((turn) => !turn.id.startsWith('live-')));
      setLiveElapsedSec(0);
      liveReconnectAttemptsRef.current = 0;
    }
    liveUnderrunCountRef.current = 0;
    if (liveSpeakingIdleTimerRef.current !== null) {
      window.clearTimeout(liveSpeakingIdleTimerRef.current);
      liveSpeakingIdleTimerRef.current = null;
    }
    setLiveMuted(false);
    liveMutedRef.current = false;
    setLiveCallOpen(true);
    liveTurnIdsRef.current = { user: null, model: null };

    try {
      const socketUrl = new URL(getApiWebSocketUrl('/ws/live-tutor'));
      socketUrl.searchParams.set('level', level);
      socketUrl.searchParams.set('scenario', effectiveScenario);
      socketUrl.searchParams.set('voice', selectedVoice);
      socketUrl.searchParams.set('pauseMode', selectedPauseMode);
      if (grammarFocusPrompt) {
        socketUrl.searchParams.set('grammarFocus', grammarFocusPrompt);
      }
      if (preserveTurns) {
        const recentContext = turnsSnapshotRef.current
          .filter((t) => t.id.startsWith('live-') && t.textEs.trim())
          .slice(-4)
          .map((t) => `${t.role === 'user' ? 'Learner' : 'Sofía'}: ${t.textEs.trim()}`)
          .join(' | ');
        if (recentContext) {
          socketUrl.searchParams.set('resumeContext', recentContext.slice(0, 580));
        }
      }

      const stream =
        streamRef.current ||
        (await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            channelCount: 1,
            sampleRate: { ideal: 16000 },
          },
        }));
      streamRef.current = stream;

      const ws = new WebSocket(socketUrl.toString());
      ws.binaryType = 'arraybuffer';
      wsRef.current = ws;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

      let inputCtx = inputCtxRef.current;
      if (!inputCtx || inputCtx.state === 'closed') {
        try {
          inputCtx = new AudioCtx({ sampleRate: 16000 });
        } catch {
          inputCtx = new AudioCtx();
        }
      }
      let outputCtx = outputCtxRef.current;
      if (!outputCtx || outputCtx.state === 'closed') {
        try {
          outputCtx = new AudioCtx({ sampleRate: 24000, latencyHint: 'playback' });
        } catch {
          try {
            outputCtx = new AudioCtx({ sampleRate: 24000 });
          } catch {
            outputCtx = new AudioCtx();
          }
        }
      }
      if (inputCtx.state === 'suspended') await inputCtx.resume().catch(() => {});
      if (outputCtx.state === 'suspended') await outputCtx.resume().catch(() => {});

      inputCtx.onstatechange = () => {
        if (inputCtx && inputCtx.state === 'suspended' && !userEndedCallRef.current && wsRef.current) {
          void inputCtx.resume().catch(() => {});
        }
      };
      outputCtx.onstatechange = () => {
        if (outputCtx && outputCtx.state === 'suspended' && !userEndedCallRef.current && wsRef.current) {
          void outputCtx.resume().catch(() => {});
        }
      };

      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextPlayTimeRef.current = 0;

      const attachMicPipeline = () => {
        if (!processorRef.current && inputCtx && streamRef.current) {
          const source = inputCtx.createMediaStreamSource(streamRef.current);
          const bufferSize = inputCtx.sampleRate > 24000 ? 4096 : 2048;
          const processor = inputCtx.createScriptProcessor(bufferSize, 1, 1);
          const muteGain = inputCtx.createGain();
          muteGain.gain.value = 0;
          source.connect(processor);
          processor.connect(muteGain);
          muteGain.connect(inputCtx.destination);
          micSourceRef.current = source;
          processorRef.current = processor;
          processor.onaudioprocess = (e) => {
            const sock = wsRef.current;
            if (
              sock &&
              sock.readyState === WebSocket.OPEN &&
              !liveMutedRef.current &&
              sock.bufferedAmount < 64 * 1024
            ) {
              const rawPcm = e.inputBuffer.getChannelData(0);
              const resampled = resampleTo16kFiltered(rawPcm, inputCtx!.sampleRate);
              const pcmBuffer = float32ToInt16PcmBuffer(resampled);
              sock.send(pcmBuffer);
            }
          };
        }
      };

      if (wsPingIntervalRef.current !== null) {
        window.clearInterval(wsPingIntervalRef.current);
      }
      wsPingIntervalRef.current = window.setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          try {
            ws.send(JSON.stringify({ type: 'ping' }));
          } catch {
            // ignore
          }
        }
      }, 15000);

      const scheduleTutorAudioChunk = (
        activeOut: AudioContext,
        makeBuffer: (applyFadeIn: boolean) => AudioBuffer | null
      ) => {
        const sched = computeAdaptiveScheduleStart(
          activeOut.currentTime,
          nextPlayTimeRef.current,
          liveModelSpeakingRef.current || activeAudioSourcesRef.current.size > 0,
          liveUnderrunCountRef.current
        );
        if (sched.didUnderrun) {
          liveUnderrunCountRef.current = Math.min(4, liveUnderrunCountRef.current + 1);
        }
        const buf = makeBuffer(sched.needsFadeIn);
        if (!buf) return;
        if (liveSpeakingIdleTimerRef.current !== null) {
          window.clearTimeout(liveSpeakingIdleTimerRef.current);
          liveSpeakingIdleTimerRef.current = null;
        }
        const src = activeOut.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = 1;
        src.connect(activeOut.destination);
        activeAudioSourcesRef.current.add(src);
        if (!liveModelSpeakingRef.current) {
          liveModelSpeakingRef.current = true;
          setLiveModelSpeaking(true);
        }
        src.onended = () => {
          activeAudioSourcesRef.current.delete(src);
          if (activeAudioSourcesRef.current.size === 0) {
            if (liveSpeakingIdleTimerRef.current !== null) {
              window.clearTimeout(liveSpeakingIdleTimerRef.current);
            }
            // Wait briefly before clearing speaking state so micro-gaps between packets never flicker UI
            liveSpeakingIdleTimerRef.current = window.setTimeout(() => {
              liveSpeakingIdleTimerRef.current = null;
              if (activeAudioSourcesRef.current.size === 0) {
                liveModelSpeakingRef.current = false;
                setLiveModelSpeaking(false);
              }
            }, 240);
          }
        };
        src.start(sched.startAt);
        nextPlayTimeRef.current = sched.startAt + buf.duration;
      };

      ws.onmessage = (event) => {
        try {
          if (event.data instanceof ArrayBuffer && outputCtxRef.current) {
            const activeOut = outputCtxRef.current;
            const rate = Math.min(1.5, Math.max(0.5, playbackRateRef.current || 1));
            const rawBuf = event.data;
            scheduleTutorAudioChunk(activeOut, (applyFadeIn) =>
              pcmFloat32ToAudioBuffer(activeOut, int16PcmBufferToFloat32(rawBuf, applyFadeIn), rate)
            );
            return;
          }
          const msg = JSON.parse(event.data);
          if (msg.type === 'pong' || msg.type === 'heartbeat') {
            return;
          }
          if (msg.type === 'ready' || msg.type === 'resumed') {
            if (msg.type === 'ready' && !preserveTurns) {
              playSfx('correct');
            }
            liveReconnectAttemptsRef.current = 0;
            liveUnderrunCountRef.current = 0;
            setLiveReconnecting(false);
            setLiveActive(true);
            setLiveStatus(
              uiLang === 'fa'
                ? 'تماس برقرار شد — به اسپانیایی صحبت کنید'
                : 'Connected — speak in Spanish'
            );
            attachMicPipeline();
          } else if (msg.type === 'reconnecting') {
            setLiveReconnecting(true);
            setLiveStatus(uiLang === 'fa' ? 'در حال بازیابی خودکار ارتباط...' : 'Reconnecting...');
          } else if (msg.type === 'audio' && msg.data && outputCtxRef.current) {
            const activeOut = outputCtxRef.current;
            const rate = Math.min(1.5, Math.max(0.5, playbackRateRef.current || 1));
            scheduleTutorAudioChunk(activeOut, (applyFadeIn) =>
              base64PcmToAudioBuffer(activeOut, msg.data, rate, applyFadeIn)
            );
          } else if (msg.type === 'inputTranscript' && msg.text) {
            appendLiveChunk('user', msg.text);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            appendLiveChunk('model', msg.text);
          } else if (msg.type === 'interrupted') {
            if (liveSpeakingIdleTimerRef.current !== null) {
              window.clearTimeout(liveSpeakingIdleTimerRef.current);
              liveSpeakingIdleTimerRef.current = null;
            }
            activeAudioSourcesRef.current.forEach((node) => {
              try {
                node.stop();
                node.disconnect();
              } catch {
                // ignore already stopped
              }
            });
            activeAudioSourcesRef.current.clear();
            liveModelSpeakingRef.current = false;
            setLiveModelSpeaking(false);
            liveUnderrunCountRef.current = 0;
            nextPlayTimeRef.current = 0;
            sealAndTranslateActiveTurn('model');
            sealAndTranslateActiveTurn('user');
          } else if (msg.type === 'turnComplete') {
            liveUnderrunCountRef.current = 0;
            sealAndTranslateActiveTurn('user');
            sealAndTranslateActiveTurn('model');
          } else if (msg.type === 'error') {
            setChatError(msg.message || 'خطا در مکالمه زنده');
            stopLiveVoiceSession(false, true);
          }
        } catch {
          // Ignore malformed WS message
        }
      };

      ws.onerror = () => {
        // Wait for onclose to decide whether auto-reconnect should run
      };

      ws.onclose = () => {
        if (wsRef.current !== ws) return;
        wsRef.current = null;
        if (wsPingIntervalRef.current !== null) {
          window.clearInterval(wsPingIntervalRef.current);
          wsPingIntervalRef.current = null;
        }
        const canAutoRecover =
          !userEndedCallRef.current &&
          liveReconnectAttemptsRef.current < 6;

        if (canAutoRecover) {
          const attempt = liveReconnectAttemptsRef.current + 1;
          liveReconnectAttemptsRef.current = attempt;
          setLiveActive(false);
          setLiveReconnecting(true);
          setLiveStatus(uiLang === 'fa' ? 'در حال برقراری مجدد اتصال...' : 'Reconnecting call...');
          window.setTimeout(() => {
            if (!userEndedCallRef.current) {
              void startLiveVoiceSession({ preserveTurns: true, voiceOverride: selectedVoice });
            }
          }, Math.min(2400, 500 * attempt));
          return;
        }

        if (!userEndedCallRef.current) {
          setChatError('اتصال مکالمه زنده قطع شد. می‌توانید دوباره متصل شوید.');
          stopLiveVoiceSession(false, true);
        }
      };
    } catch (err) {
      setChatError(normalizeClientErrorMessage(err, 'دسترسی به میکروفون در مرورگر مجاز نیست.'));
      stopLiveVoiceSession(false, true);
    }
  };

  const handleChangeLiveVoice = (nextVoice: string) => {
    liveVoiceRef.current = nextVoice;
    setLiveVoice(nextVoice);
    playSfx('pop');
    if (liveActive || liveReconnecting || wsRef.current) {
      userEndedCallRef.current = true;
      const oldSock = wsRef.current;
      wsRef.current = null;
      try {
        oldSock?.close(1000, 'switch-voice');
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        void startLiveVoiceSession({
          preserveTurns: true,
          voiceOverride: nextVoice,
          pauseModeOverride: livePauseModeRef.current,
        });
      }, 150);
    }
  };

  const handleChangeLivePauseMode = (nextMode: LivePauseMode) => {
    livePauseModeRef.current = nextMode;
    setLivePauseMode(nextMode);
    try {
      window.localStorage.setItem('lq_live_pause_mode', nextMode);
    } catch {
      // ignore storage errors
    }
    playSfx('pop');
    if (liveActive || liveReconnecting || wsRef.current) {
      userEndedCallRef.current = true;
      const oldSock = wsRef.current;
      wsRef.current = null;
      try {
        oldSock?.close(1000, 'switch-pause-mode');
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        void startLiveVoiceSession({
          preserveTurns: true,
          voiceOverride: liveVoiceRef.current,
          pauseModeOverride: nextMode,
        });
      }, 150);
    }
  };

  const handleToggleSimultaneousTranslate = () => {
    const next = !simultaneousTranslate;
    simultaneousTranslateRef.current = next;
    setSimultaneousTranslate(next);
    playSfx('pop');
  };

  const toggleLiveMute = () => {
    const next = !liveMuted;
    liveMutedRef.current = next;
    setLiveMuted(next);
    streamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = !next;
    });
    playSfx('pop');
  };

  const handleSendLiveText = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = liveDraftText.trim();
    if (!clean || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    playSfx('pop');
    const userTurnId = `live-user-${Date.now()}`;
    liveTurnTextsRef.current[userTurnId] = clean;
    sealedTurnIdsRef.current.add(userTurnId);
    setTurns((prev) => [
      ...prev,
      {
        id: userTurnId,
        role: 'user',
        textEs: clean,
      },
    ]);
    wsRef.current.send(JSON.stringify({ type: 'text', text: clean }));
    setLiveDraftText('');
    if (simultaneousTranslateRef.current) {
      void translateTurnToFa(userTurnId, clean, false, false, true);
    }
  };

  const stopLiveVoiceSession = (
    closeDialog = true,
    fromUnexpectedDrop = false,
    autoReviewOnEnd = false
  ) => {
    userEndedCallRef.current = !fromUnexpectedDrop;
    clearAllTranslateTimers();
    const unmounted = isUnmountedRef.current;
    if (!unmounted) {
      const justSealed = new Set<string>();
      const sealedModelId = sealAndTranslateActiveTurn('model');
      if (sealedModelId) justSealed.add(sealedModelId);
      const sealedUserId = sealAndTranslateActiveTurn('user');
      if (sealedUserId) justSealed.add(sealedUserId);
      flushUntranslatedLiveTurns(justSealed);
    }
    const capturedTurns = turnsSnapshotRef.current.map((turn) => ({
      ...turn,
      textEs: (liveTurnTextsRef.current[turn.id] || turn.textEs || '').trim(),
    }));
    const hasUserSpeech = capturedTurns.some(
      (turn) => turn.role === 'user' && turn.textEs.length > 0
    );
    if (wsPingIntervalRef.current !== null) {
      window.clearInterval(wsPingIntervalRef.current);
      wsPingIntervalRef.current = null;
    }
    if (liveSpeakingIdleTimerRef.current !== null) {
      window.clearTimeout(liveSpeakingIdleTimerRef.current);
      liveSpeakingIdleTimerRef.current = null;
    }
    liveUnderrunCountRef.current = 0;
    liveMutedRef.current = false;
    liveModelSpeakingRef.current = false;
    if (!unmounted) {
      setLiveModelSpeaking(false);
      setLiveReconnecting(false);
      setLiveActive(false);
      setLiveCallOpen(!closeDialog);
      setLiveMuted(false);
      setLiveDraftText('');
      setLiveStatus(
        closeDialog
          ? ''
          : uiLang === 'fa'
            ? 'اتصال قطع شده است؛ برای ادامه دوباره وصل شوید.'
            : 'Connection ended; reconnect to continue.'
      );
    }
    liveTurnIdsRef.current = { user: null, model: null };
    const socket = wsRef.current;
    wsRef.current = null;
    try {
      socket?.close(1000, 'user-ended');
    } catch {
      // ignore
    }
    activeAudioSourcesRef.current.forEach((node) => {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // ignore
      }
    });
    activeAudioSourcesRef.current.clear();
    nextPlayTimeRef.current = 0;
    try {
      if (processorRef.current) {
        processorRef.current.onaudioprocess = null;
        processorRef.current.disconnect();
      }
      micSourceRef.current?.disconnect();
    } catch {
      // ignore
    }
    processorRef.current = null;
    micSourceRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    void inputCtxRef.current?.close().catch(() => {});
    void outputCtxRef.current?.close().catch(() => {});
    inputCtxRef.current = null;
    outputCtxRef.current = null;
    if (!unmounted && autoReviewOnEnd && closeDialog && hasUserSpeech) {
      window.setTimeout(() => {
        if (!isUnmountedRef.current) {
          void handleEndAndReview(capturedTurns);
        }
      }, 150);
    }
  };

  useEffect(() => {
    return subscribePlaybackRate((rate) => {
      playbackRateRef.current = rate;
      setLivePlaybackRate(rate);
    });
  }, []);

  useEffect(() => {
    if (!liveActive) return;
    const timer = window.setInterval(() => {
      setLiveElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [liveActive]);

  useEffect(() => {
    if (!liveCallOpen) return;
    const container = liveTranscriptScrollRef.current;
    if (!container) {
      liveTranscriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      return;
    }
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    if (distanceFromBottom < 140) {
      liveTranscriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [liveCallOpen, turns.length]);

  useEffect(() => {
    isUnmountedRef.current = false;
    return () => {
      isUnmountedRef.current = true;
      chatRequestSequenceRef.current += 1;
      stopLiveVoiceSession();
      wavRecRef.current?.cancel();
      wavRecRef.current = null;
    };
  }, []);

  const handlePlaySavedChat = async (chat: SavedAiConversation) => {
    if (playingSavedChatId === chat.id) {
      stopActiveAudio();
      setPlayingSavedChatId(null);
      return;
    }
    const lines = buildSavedConversationAudioLines(chat.turns);
    if (lines.length === 0) {
      onAudioError('متنی برای پخش در این مکالمه وجود ندارد.');
      return;
    }
    playSfx('pop');
    setPlayingSavedDialogueId(null);
    setPlayingSavedChatId(chat.id);
    const result = await playDialogueTts({
      lines,
      maleVoice: 'Puck',
      femaleVoice: 'Aoede',
      activeKey: `saved-ai-${chat.id}`,
      onEnded: () => setPlayingSavedChatId(null),
    });
    if (!result.ok) {
      setPlayingSavedChatId(null);
      onAudioError(result.error || 'پخش صوتی مکالمه ذخیره‌شده انجام نشد.');
    }
  };

  const handlePlaySavedDialogue = async (dialogue: SavedDialogue) => {
    if (playingSavedDialogueId === dialogue.id) {
      stopActiveAudio();
      setPlayingSavedDialogueId(null);
      return;
    }
    const lines = dialogue.lines
      .filter((l) => l.textEs.trim())
      .map((l) => ({ speaker: l.speaker, text: l.textEs }));
    if (lines.length === 0) {
      onAudioError('متنی برای پخش وجود ندارد.');
      return;
    }
    playSfx('pop');
    setPlayingSavedChatId(null);
    setPlayingSavedDialogueId(dialogue.id);
    const result = await playDialogueTts({
      lines,
      maleVoice: 'Puck',
      femaleVoice: 'Kore',
      activeKey: `saved-dlg-${dialogue.id}`,
      onEnded: () => setPlayingSavedDialogueId(null),
    });
    if (!result.ok) {
      setPlayingSavedDialogueId(null);
      onAudioError(result.error || 'خطا در پخش مکالمه ذخیره‌شده');
    }
  };

  const toggleVoiceNoteTurn = async () => {
    if (recordingTurn) {
      const rec = wavRecRef.current;
      wavRecRef.current = null;
      setRecordingTurn(false);
      if (!rec) return;
      setSendingTurn(true);
      try {
        let recordedBlob = await rec.stop();
        let cleanMime = (recordedBlob.type || '').split(';')[0].trim().toLowerCase();
        if (cleanMime && cleanMime !== 'audio/wav') {
          const decoded = await decodeAudioBlobToWav(recordedBlob);
          if (decoded) {
            recordedBlob = decoded;
            cleanMime = 'audio/wav';
          }
        }
        const recExt = cleanMime.includes('mp4')
          ? 'mp4'
          : cleanMime.includes('ogg')
            ? 'ogg'
            : cleanMime.includes('webm')
              ? 'webm'
              : 'wav';
        const audioBase64 = await fileToBase64(recordedBlob);
        const trData = await safeFetchJson<{ transcript?: string; error?: string }>(
          '/api/transcribe',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64,
              mimeType: cleanMime || 'audio/wav',
              fileName: `voice-note.${recExt}`,
              translateToPersian: false,
            }),
          },
          'صدای شما تشخیص داده نشد.'
        );
        if (!trData.transcript) {
          throw new Error(trData.error || 'صدای شما تشخیص داده نشد.');
        }
        setSendingTurn(false);
        await sendTurnMessage(trData.transcript);
      } catch (err) {
        setSendingTurn(false);
        setChatError(normalizeClientErrorMessage(err, 'خطا در تبدیل صدای شما'));
      }
      return;
    }

    setChatError(null);
    try {
      const rec = await createWavRecorder();
      wavRecRef.current = rec;
      setRecordingTurn(true);
    } catch (err) {
      setChatError(normalizeClientErrorMessage(err, 'امکان دسترسی به میکروفون وجود ندارد.'));
    }
  };

  const handleAddLine = () => {
    playSfx('pop');
    const lastSpeaker = dlgLines[dlgLines.length - 1]?.speaker || 'female';
    setDlgLines((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        speaker: lastSpeaker === 'male' ? 'female' : 'male',
        textEs: '',
        textFa: '',
      },
    ]);
  };

  const handleAutoTranslateLine = async (lineId: string, textEs: string) => {
    if (!textEs.trim()) return;
    setTranslatingIdx(lineId);
    try {
      const data = await safeFetchJson<{ translation?: string }>(
        '/api/translate',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: textEs, targetLang: 'fa' }),
        },
        'خطا در ترجمه خط'
      );
      if (data.translation) {
        playSfx('correct');
        setDlgLines((prev) =>
          prev.map((l) => (l.id === lineId ? { ...l, textFa: data.translation! } : l))
        );
      }
    } catch (err) {
      setDlgMessage({
        type: 'err',
        text: normalizeClientErrorMessage(err, 'خطا در ترجمه خط'),
      });
    } finally {
      setTranslatingIdx(null);
    }
  };

  const handlePlayTwoVoices = async () => {
    const check = validateDialogueDraft(dlgTitle, dlgLines);
    if (!check.valid) {
      playSfx('wrong');
      setDlgMessage({ type: 'err', text: check.errorFa || 'مکالمه کامل نیست.' });
      return;
    }
    playSfx('pop');
    setPlayingDialogue(true);
    setDlgMessage(null);
    const result = await playDialogueTts({
      lines: dlgLines
        .filter((l) => l.textEs.trim())
        .map((l) => ({ speaker: l.speaker, text: l.textEs })),
      activeKey: `dlg-${dlgTitle}`,
      onEnded: () => setPlayingDialogue(false),
    });
    if (!result.ok) {
      setPlayingDialogue(false);
      setDlgMessage({ type: 'err', text: result.error || 'خطا در پخش مکالمه' });
    }
  };

  const translateLinesAutomatically = async (linesToTranslate: DialogueLine[]) => {
    const nonEmpty = linesToTranslate.filter((l) => l.textEs.trim().length > 0);
    if (nonEmpty.length === 0) return;
    setTranslatingAll(true);
    try {
      const data = await safeFetchJson<{ translations?: string[] }>(
        '/api/translate-batch',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lines: nonEmpty.map((l) => l.textEs) }),
        },
        'خطا در ترجمه گروهی'
      );
      if (Array.isArray(data.translations)) {
        let trCursor = 0;
        setDlgLines((prev) =>
          prev.map((line) => {
            if (!line.textEs.trim()) return line;
            const fa = data.translations?.[trCursor++] || line.textFa;
            return { ...line, textFa: fa };
          })
        );
      }
    } catch (err) {
      setDlgMessage({
        type: 'err',
        text: normalizeClientErrorMessage(err, 'خطا در ترجمه گروهی'),
      });
    } finally {
      setTranslatingAll(false);
    }
  };

  const handleApplyBulkPaste = async (withAutoTranslate = true) => {
    const parsed = parseBulkDialogue(bulkPasteText);
    if (parsed.length === 0) {
      playSfx('wrong');
      setDlgMessage({
        type: 'err',
        text:
          uiLang === 'fa'
            ? 'لطفاً متن کامل مکالمه را در کادر بالا وارد کنید.'
            : 'Please paste your full conversation above.',
      });
      return;
    }
    playSfx('correct');
    setDlgLines(parsed);
    setBulkPasteText('');
    setDlgMessage({
      type: 'ok',
      text:
        uiLang === 'fa'
          ? `${parsed.length} جمله به‌صورت خودکار بین کارلوس (مرد) و لوسیا (زن) تقسیم شد!`
          : `Split ${parsed.length} turns automatically between Carlos & Lucía!`,
    });
    if (withAutoTranslate) {
      await translateLinesAutomatically(parsed);
    }
  };

  const handleSaveCurrentDialogue = () => {
    const check = validateDialogueDraft(dlgTitle, dlgLines);
    if (!check.valid) {
      playSfx('wrong');
      setDlgMessage({ type: 'err', text: check.errorFa || 'عنوان یا متن وارد نشده است.' });
      return;
    }
    const item: SavedDialogue = {
      id: `dlg-${Date.now()}`,
      title: dlgTitle.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      lines: dlgLines.filter((l) => l.textEs.trim()),
    };
    onSaveDialogue(item);
    setDlgMessage({ type: 'ok', text: `مکالمه «${item.title}» ذخیره شد.` });
  };

  if (selectedSavedChat) {
    const saved = selectedSavedChat;
    const isPlayingThisChat = playingSavedChatId === saved.id;
    return (
      <div className="min-h-[70vh] space-y-4 rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-gradient-to-br from-[#FDFBFF] via-[#F7F0FF] to-[#FFF7E8] dark:from-[#16102D] dark:via-[#1E143D] dark:to-[#291746] p-4 sm:p-6">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-200/70 dark:border-purple-800/60 pb-4">
          <div className="min-w-0">
            <p className="text-xs text-purple-600 dark:text-amber-300">{uiLang === 'fa' ? 'آرشیو مکالمه' : 'Saved conversation'}</p>
            <h1 className="mt-1 text-xl font-bold text-purple-950 dark:text-white break-words">{saved.title}</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-purple-300/80">{saved.level} · {saved.turns.length} {uiLang === 'fa' ? 'پیام' : 'turns'} · {saved.createdAt}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handlePlaySavedChat(saved)}
              className={`min-h-[42px] inline-flex items-center gap-2 rounded-xl px-4 text-sm font-semibold shadow-xs ${
                isPlayingThisChat
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-purple-700 hover:bg-purple-800 text-white'
              }`}
            >
              {isPlayingThisChat ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>
                {isPlayingThisChat
                  ? uiLang === 'fa'
                    ? 'توقف پخش مکالمه'
                    : 'Stop Audio'
                  : uiLang === 'fa'
                    ? 'پخش کل مکالمه'
                    : 'Play Full Chat'}
              </span>
            </button>
            <AudioPauseBar uiLang={uiLang} showWhenIdle compact />
            <button
              type="button"
              onClick={() => {
                if (isPlayingThisChat) {
                  stopActiveAudio();
                  setPlayingSavedChatId(null);
                }
                setSelectedSavedChat(null);
              }}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-purple-200 dark:border-purple-700 bg-white/80 dark:bg-[#17112E] px-4 text-sm font-semibold text-purple-800 dark:text-amber-300"
            >
              <ArrowRight className={`h-4 w-4 ${t.dir === 'rtl' ? '' : 'rotate-180'}`} />
              {uiLang === 'fa' ? 'بازگشت به فهرست' : 'Back to list'}
            </button>
          </div>
        </header>
        <section className="space-y-3">
          <h2 className="text-base font-bold text-purple-950 dark:text-white">{uiLang === 'fa' ? 'متن کامل مکالمه' : 'Full conversation'}</h2>
          {saved.turns.map((turn, index) => (
            <div key={turn.id || index} className={turn.role === 'user' ? 'flex justify-start' : 'flex justify-end'}>
              <div className={'max-w-[95%] sm:max-w-[82%] rounded-2xl border p-3.5 space-y-2 ' + (turn.role === 'user' ? 'bg-purple-100/80 dark:bg-purple-900/40 border-purple-200 dark:border-purple-700' : 'bg-white/90 dark:bg-[#17112E] border-amber-200 dark:border-amber-800/70')}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-bold text-purple-700 dark:text-amber-300">{turn.role === 'user' ? (uiLang === 'fa' ? 'شما' : 'You') : 'Sofía'}</p>
                  <SpeakButton
                    text={turn.textEs}
                    voiceName={turn.role === 'model' ? 'Aoede' : 'Puck'}
                    compact
                    onError={onAudioError}
                  />
                </div>
                <p dir="ltr" className="font-es text-sm leading-7 text-purple-950 dark:text-white"><ClickableSpanishText text={turn.textEs} onTapWord={onTapWord} sourceLabel={saved.title} /></p>
                {turn.textFa && <p className="border-t border-purple-200/70 dark:border-purple-800/60 pt-2 text-xs leading-6 text-slate-700 dark:text-purple-100">{turn.textFa}</p>}
                {turn.quickTipFa && <p className="text-[11px] text-slate-500 dark:text-purple-300/80">{turn.quickTipFa}</p>}
              </div>
            </div>
          ))}
        </section>
        {saved.reviewReport && (
          <section className="space-y-3 border-t border-purple-200/70 dark:border-purple-800/60 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-purple-950 dark:text-white">{uiLang === 'fa' ? 'گزارش تحلیل و اصلاح اشتباه‌ها' : 'Conversation review'}</h2>
              <span className="rounded-xl bg-amber-100 dark:bg-amber-950/60 px-3 py-1.5 text-sm font-bold text-amber-800 dark:text-amber-300">{saved.reviewReport.overallScore ?? 90}/100</span>
            </div>
            <p className="text-sm leading-7 text-slate-700 dark:text-purple-100">{saved.reviewReport.summaryFa}</p>
            {(saved.reviewReport.strengthsFa?.length ?? 0) > 0 && <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-3 text-sm leading-7 text-emerald-900 dark:text-emerald-200"><p className="font-bold">{uiLang === 'fa' ? 'نقاط قوت' : 'Strengths'}</p><ul className="list-disc pr-5">{saved.reviewReport.strengthsFa.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
            {(saved.reviewReport.mistakes?.length ?? 0) > 0 ? saved.reviewReport.mistakes.map((mistake, i) => (
              <article key={i} className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-white/80 dark:bg-[#17112E] p-3.5 space-y-2">
                <p dir="ltr" className="font-es text-sm text-red-700 dark:text-red-300 line-through">{mistake.original}</p>
                <p dir="ltr" className="font-es text-sm font-bold text-purple-800 dark:text-amber-300">{mistake.corrected}</p>
                <p className="text-sm leading-7 text-slate-700 dark:text-purple-100">{mistake.explanationFa}</p>
                {mistake.ruleTipFa && <p className="text-xs text-slate-500 dark:text-purple-300/80">{mistake.ruleTipFa}</p>}
              </article>
            )) : <p className="rounded-xl bg-purple-50 dark:bg-purple-950/40 p-3 text-sm text-purple-900 dark:text-amber-200">{uiLang === 'fa' ? 'برای این مکالمه خطای مهمی ثبت نشده است.' : 'No significant errors were recorded.'}</p>}
            {(saved.reviewReport.suggestedVocab?.length ?? 0) > 0 && <div className="rounded-xl border border-amber-200 dark:border-amber-800 p-3 space-y-2"><h3 className="text-sm font-bold text-purple-950 dark:text-white">{uiLang === 'fa' ? 'واژگان پیشنهادی' : 'Suggested vocabulary'}</h3>{saved.reviewReport.suggestedVocab.map((item, i) => <p key={i} dir="ltr" className="text-sm font-es text-purple-900 dark:text-amber-200">{item.es}<span dir="rtl" className="mr-2 font-sans text-slate-600 dark:text-purple-200">— {item.fa}</span></p>)}</div>}
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <section className="rounded-3xl border border-purple-300/80 dark:border-purple-700/60 bg-gradient-to-br from-[#FDFBFF] via-[#F7F0FF] to-[#FFF7E8] dark:from-[#16102D] dark:via-[#1E143D] dark:to-[#291746] p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setDragonHop(true);
                setTimeout(() => setDragonHop(false), 500);
              }}
              aria-label={uiLang === 'fa' ? 'اژدهای خوش‌صحبت' : 'Storyteller Dragon'}
              className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/90 dark:border-amber-400/60 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/50 cursor-pointer transition-transform hover:scale-105"
            >
              <img
                src={dragonMascotImg}
                alt={uiLang === 'fa' ? 'اژدهای خوش‌صحبت' : 'Storyteller Dragon'}
                referrerPolicy="no-referrer"
                className={`h-full w-full rounded-xl object-cover ${
                  dragonHop ? 'animate-mascot-hop' : 'animate-mascot-float'
                }`}
              />
              <Sparkles className="h-4 w-4 text-amber-500 absolute -top-1.5 -right-1.5 animate-sparkle pointer-events-none" />
            </button>

            <div className="space-y-1 min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug [text-wrap:balance]">
                {t.sections.conversationTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                {t.sections.conversationSub}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-purple-100/80 dark:bg-[#221942] w-full">
        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            setPart('ai');
          }}
          className={`min-h-[38px] w-full px-2 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center text-center whitespace-nowrap ${
            part === 'ai'
              ? 'bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 shadow-xs'
              : 'text-slate-700 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
          }`}
        >
          <span className="truncate">{t.tabs.conversation.ai}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            setPart('custom');
          }}
          className={`min-h-[38px] w-full px-2 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center text-center whitespace-nowrap ${
            part === 'custom'
              ? 'bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 shadow-xs'
              : 'text-slate-700 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
          }`}
        >
          <span className="truncate">{t.tabs.conversation.custom}</span>
        </button>
      </div>

      {part === 'ai' ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="flex flex-wrap items-end gap-3 flex-1">
                <div className="min-w-[210px] flex-1 sm:flex-initial">
                  <label className="block text-[11px] text-slate-500 dark:text-purple-300/80 mb-1">
                    {uiLang === 'fa'
                      ? 'حالت و موضوع مکالمه'
                      : uiLang === 'es'
                        ? 'Modo / Escenario'
                        : 'Mode / Scenario'}
                  </label>
                  <select
                    value={scenario}
                    onChange={(e) => {
                      const next = e.target.value;
                      setScenario(next);
                      const nextGrammarId = extractGrammarLessonId(next);
                      if (nextGrammarId) {
                        const found = grammarLessons.find((g) => g.id === nextGrammarId);
                        if (found) setLevel(found.level);
                      }
                      handleResetChat(next);
                    }}
                    className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3 text-xs sm:text-sm text-purple-950 dark:text-white"
                  >
                    <optgroup
                      label={
                        uiLang === 'fa'
                          ? 'مکالمات و موقعیت‌های واقعی'
                          : uiLang === 'es'
                            ? 'Escenarios reales'
                            : 'Real-life scenarios'
                      }
                    >
                      {SCENARIOS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label[uiLang]}
                        </option>
                      ))}
                    </optgroup>
                    {grammarLessons.length > 0 && (
                      <optgroup
                        label={
                          uiLang === 'fa'
                            ? 'تمرین گرامرها در مکالمه'
                            : uiLang === 'es'
                              ? 'Practicar gramática'
                              : 'Practice Grammar'
                        }
                      >
                        {grammarLessons.map((lesson) => (
                          <option key={lesson.id} value={buildGrammarScenarioValue(lesson.id)}>
                            {`[${lesson.level}] ${
                              uiLang === 'fa'
                                ? `${lesson.titleFa} — ${lesson.titleEs}`
                                : lesson.titleEs
                            }`}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                {selectedGrammarLesson && (
                  <div className="w-full rounded-xl border border-purple-200/80 dark:border-purple-800/70 bg-purple-50/70 dark:bg-purple-950/35 px-3 py-2 text-[11px] sm:text-xs text-purple-900 dark:text-purple-100 leading-relaxed">
                    <span className="font-bold">
                      {uiLang === 'fa' ? 'تمرین گرامر: ' : 'Grammar focus: '}
                    </span>
                    <span dir="ltr" className="font-es font-semibold">
                      {selectedGrammarLesson.titleEs}
                    </span>
                    {selectedGrammarLesson.summaryFa ? ` — ${selectedGrammarLesson.summaryFa}` : ''}
                  </div>
                )}

                {scenario === 'free' && (
                  <div className="min-w-[200px] flex-1">
                    <label className="block text-[11px] text-slate-500 dark:text-purple-300/80 mb-1">
                      {uiLang === 'fa'
                        ? 'موضوع دلخواه (اختیاری — یا آزاد صحبت کنید)'
                        : uiLang === 'es'
                          ? 'Tema libre (opcional)'
                          : 'Free topic (optional)'}
                    </label>
                    <input
                      type="text"
                      value={freeTopic}
                      onChange={(e) => setFreeTopic(e.target.value)}
                      placeholder={
                        uiLang === 'fa'
                          ? 'مثلاً: سفر به بارسلونا، فیلم، فوتبال، زندگی روزمره...'
                          : 'e.g. travel, cinema, daily life...'
                      }
                      className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3 text-xs sm:text-sm text-purple-950 dark:text-white"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-purple-300/80 mb-1">
                    CEFR
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value as CefrLevel)}
                    className="min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3 text-xs sm:text-sm text-purple-950 dark:text-white"
                  >
                    <option value="A1">A1</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[minmax(180px,1fr)_auto] items-end gap-2">
                <label className="min-w-0 space-y-1">
                  <span className="block text-[11px] font-medium text-slate-500 dark:text-purple-300/80">{uiLang === 'fa' ? 'نام دلخواه مکالمه' : 'Conversation title'}</span>
                  <input type="text" value={aiChatTitle} onChange={(e) => setAiChatTitle(e.target.value)} maxLength={70} placeholder={uiLang === 'fa' ? 'مثلاً: مکالمه در کافه مادرید' : 'e.g. At a café in Madrid'} className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1E1638] px-3 text-xs sm:text-sm text-purple-950 dark:text-white placeholder:text-slate-400" />
                </label>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleEndAndReview()}
                  disabled={reviewing}
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
                >
                  {reviewing ? (
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                  ) : (
                    <ClipboardCheck className="h-4 w-4 shrink-0" />
                  )}
                  <span className="sm:hidden">
                    {uiLang === 'fa'
                      ? 'گزارش ایرادها'
                      : uiLang === 'es'
                        ? 'Analizar'
                        : 'Review'}
                  </span>
                  <span className="hidden sm:inline">
                    {uiLang === 'fa'
                      ? 'پایان و گزارش ایرادها'
                      : uiLang === 'es'
                        ? 'Analizar errores'
                        : 'Review Mistakes'}
                  </span>
                </button>

                {!liveActive ? (
                  <button
                    type="button"
                    onClick={() => void startLiveVoiceSession()}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shadow-xs"
                  >
                    <Radio className="h-4 w-4 shrink-0" />
                    <span className="sm:hidden">
                      {uiLang === 'fa'
                        ? 'تماس صوتی زنده'
                        : uiLang === 'es'
                          ? 'Llamada viva'
                          : 'Live Call'}
                    </span>
                    <span className="hidden sm:inline">
                      {uiLang === 'fa'
                        ? 'تماس صوتی زنده (مادرید)'
                        : uiLang === 'es'
                          ? 'Llamada en vivo (Madrid)'
                          : 'Live Voice Call (Spain)'}
                    </span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    {!liveCallOpen && (
                      <button
                        type="button"
                        onClick={() => setLiveCallOpen(true)}
                        className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-3 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
                      >
                        <Radio className="h-4 w-4 shrink-0" />
                        <span>{uiLang === 'fa' ? 'صفحه تماس' : 'Call Screen'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => stopLiveVoiceSession(true, false, true)}
                      className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
                    >
                      <Square className="h-4 w-4 shrink-0" />
                      <span className="truncate">{uiLang === 'fa' ? 'قطع تماس' : 'End Call'}</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleResetChat()}
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 px-3 py-2 text-xs font-semibold text-purple-800 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-purple-900/40 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{uiLang === 'fa' ? 'مکالمه جدید' : 'New Chat'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveAiConversation}
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-700 to-amber-600 hover:opacity-95 text-white px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shadow-xs"
                >
                  <Save className="h-4 w-4 shrink-0" />
                  <span className="truncate">{uiLang === 'fa' ? 'ذخیره مکالمه' : 'Save Chat'}</span>
                </button>
                </div>
              </div>
            </div>
          </div>

          {liveStatus && (
            <div className="rounded-xl bg-gradient-to-r from-purple-50 to-amber-50 dark:from-purple-950/60 dark:to-amber-950/40 border border-purple-300 dark:border-amber-600/50 px-4 py-2.5 text-xs sm:text-sm font-medium text-purple-900 dark:text-amber-200">
              {liveStatus}
            </div>
          )}

          {aiSaveMessage && (
            <div className="rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-300 dark:border-amber-600/50 px-4 py-2.5 flex items-center gap-2 text-xs sm:text-sm font-medium text-purple-900 dark:text-amber-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-purple-700 dark:text-amber-300" />
              <span>{aiSaveMessage}</span>
            </div>
          )}

          {chatError && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-4 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-red-800 dark:text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{chatError}</span>
            </div>
          )}

          <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-200/70 dark:border-purple-800/60 pb-3">
              <span className="text-xs sm:text-sm font-bold text-purple-950 dark:text-white">
                {uiLang === 'fa'
                  ? 'گفت‌وگو با سوفیا از مادرید (لهجه اسپانیا es-ES)'
                  : 'Chat with Sofía from Madrid (es-ES)'}
              </span>
              <div className="flex items-center gap-3 flex-wrap">
                <AudioPauseBar uiLang={uiLang} showWhenIdle compact />
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-purple-300/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSpeakReply}
                    onChange={(e) => setAutoSpeakReply(e.target.checked)}
                    className="rounded border-purple-300 accent-purple-700"
                  />
                  <span>{uiLang === 'fa' ? 'پخش خودکار صدا' : 'Auto voice'}</span>
                </label>
              </div>
            </div>

            <div className="space-y-3 max-h-[360px] overflow-y-auto pl-1">
              {turns.map((turn) => (
                <div
                  key={turn.id}
                  className={`flex flex-col ${
                    turn.role === 'user' ? 'items-start' : 'items-end'
                  }`}
                >
                  <div
                    className={`max-w-[90%] sm:max-w-[78%] rounded-2xl p-3.5 space-y-1.5 ${
                      turn.role === 'user'
                        ? 'bg-gradient-to-r from-purple-700 to-violet-600 text-white'
                        : 'bg-purple-50/80 dark:bg-[#1E1638] text-purple-950 dark:text-purple-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p dir="ltr" className="font-es text-sm font-medium leading-relaxed">
                        <ClickableSpanishText
                          text={turn.textEs}
                          onTapWord={onTapWord}
                          inverted={turn.role === 'user'}
                          sourceLabel={t.sections.conversationTitle}
                        />
                      </p>
                      {turn.role === 'model' && (
                        <SpeakButton text={turn.textEs} compact onError={onAudioError} />
                      )}
                    </div>
                    {turn.textFa ? (
                      <p
                        className={`text-xs pt-1.5 border-t ${
                          turn.role === 'user'
                            ? 'text-purple-100 border-white/25'
                            : 'text-slate-600 dark:text-purple-200/85 border-purple-200/70 dark:border-purple-800'
                        }`}
                      >
                        {turn.textFa}
                      </p>
                    ) : (
                      <div className="pt-1 flex justify-end">
                        <button
                          type="button"
                          disabled={translatingTurnId === turn.id}
                          onClick={() => void translateTurnToFa(turn.id, turn.textEs, true)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
                            turn.role === 'user'
                              ? 'bg-white/15 hover:bg-white/25 text-amber-200'
                              : 'bg-purple-100/80 hover:bg-purple-200/80 dark:bg-purple-900/50 text-purple-800 dark:text-amber-300'
                          }`}
                        >
                          {translatingTurnId === turn.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Languages className="h-3 w-3" />
                          )}
                          <span>{uiLang === 'fa' ? 'ترجمه فارسی' : 'Translate'}</span>
                        </button>
                      </div>
                    )}
                    {turn.quickTipFa && (
                      <p className="text-[11px] text-amber-700 dark:text-amber-300">
                        {turn.quickTipFa}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendTurnMessage(userInput);
              }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-3 border-t border-purple-200/70 dark:border-purple-800/60"
            >
              <input
                type="text"
                dir="ltr"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Quiero un café con leche..."
                aria-label="Spanish chat message"
                className="flex-1 min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-4 text-sm font-es text-slate-900 dark:text-white"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleVoiceNoteTurn}
                  aria-label="Voice note"
                  className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                    recordingTurn
                      ? 'bg-red-600 text-white'
                      : 'bg-purple-50 dark:bg-[#1E1638] text-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-800'
                  }`}
                >
                  {recordingTurn ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  <span>
                    {uiLang === 'fa' ? (recordingTurn ? 'ارسال صدا' : 'میکروفون') : 'Mic'}
                  </span>
                </button>
                <button
                  type="submit"
                  disabled={sendingTurn || !userInput.trim()}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white px-5 text-xs sm:text-sm font-semibold"
                >
                  {sendingTurn ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>{t.common.send}</span>
                </button>
              </div>
            </form>
          </div>

          {reviewReport && (
            <section className="rounded-3xl border border-amber-300 dark:border-amber-700/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-purple-950 dark:text-white">
                    {uiLang === 'fa' ? 'گزارش نهایی ایرادها و نقاط قوت' : 'Mistake Review'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/90">
                    {reviewReport.summaryFa}
                  </p>
                </div>
                <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-4 py-2 text-center">
                  <div className="text-lg font-bold text-amber-800 dark:text-amber-300 tabular-nums">
                    {reviewReport.overallScore} / 100
                  </div>
                </div>
              </div>

              {reviewReport.mistakes.length === 0 ? (
                <div className="rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 p-4 flex items-center gap-2 text-xs sm:text-sm text-purple-900 dark:text-amber-200">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-purple-700 dark:text-amber-300" />
                  <span>
                    {uiLang === 'fa'
                      ? 'عالی بود! در جملات این مکالمه خطای مهمی دیده نشد.'
                      : 'Great job! No significant mistakes found.'}
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  {reviewReport.mistakes.map((m, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/50 dark:bg-[#1E1638] p-3.5 space-y-1.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <p dir="ltr" className="font-es text-xs text-red-700 dark:text-red-300 line-through">
                            <ClickableSpanishText
                              text={m.original}
                              onTapWord={onTapWord}
                              sourceLabel={t.sections.conversationTitle}
                            />
                          </p>
                          <p dir="ltr" className="font-es text-sm font-bold text-purple-800 dark:text-amber-300">
                            <ClickableSpanishText
                              text={m.corrected}
                              onTapWord={onTapWord}
                              sourceLabel={t.sections.conversationTitle}
                            />
                          </p>
                        </div>
                        <SpeakButton
                          text={m.corrected}
                          label={t.common.pronounce}
                          compact
                          onError={onAudioError}
                        />
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-purple-100">
                        {m.explanationFa}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-purple-300/80">{m.ruleTipFa}</p>
                    </div>
                  ))}
                </div>
              )}

              {reviewReport.suggestedVocab.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {reviewReport.suggestedVocab.map((sv, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => onTapWord(sv.es, '', t.sections.conversationTitle)}
                      className="min-h-[38px] inline-flex items-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-[#1E1638] px-3 py-1.5 text-xs font-medium hover:border-purple-500"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-purple-600 dark:text-amber-300" />
                      <span className="font-es font-bold">{sv.es}</span>
                      <span className="text-slate-500 dark:text-purple-300/80">· {sv.fa}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          <section className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                {uiLang === 'fa'
                  ? `مکالمه‌های ذخیره‌شده با AI (${savedAiChats.length})`
                  : `Saved AI Chats (${savedAiChats.length})`}
              </h2>
              {savedAiChats.length > 0 && <AudioPauseBar uiLang={uiLang} showWhenIdle compact />}
            </div>
            {savedAiChats.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-purple-300/80">
                {uiLang === 'fa'
                  ? 'با زدن دکمه «ذخیره مکالمه»، گفت‌وگوهای خود با سوفیا را اینجا نگه دارید و هر زمان ادامه دهید.'
                  : 'Use "Save Chat" above to store and reload conversations with Sofía.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {savedAiChats.map((chat) => {
                  const isPlaying = playingSavedChatId === chat.id;
                  return (
                    <div
                      key={chat.id}
                      className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/40 dark:bg-[#1E1638] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => { playSfx('pop'); setSelectedSavedChat(chat); }}
                          className="min-w-0 flex-1 text-start rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                          aria-label={uiLang === 'fa' ? `باز کردن مکالمه ${chat.title}` : `Open conversation ${chat.title}`}
                        >
                          <h3 className="text-sm font-bold text-purple-950 dark:text-white truncate">
                            {chat.title}
                          </h3>
                          <p className="text-[11px] text-slate-500 dark:text-purple-300/80 tabular-nums">
                            {chat.level} · {chat.turns.length} {uiLang === 'fa' ? 'پیام' : 'turns'} · {chat.createdAt}
                          </p>
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${chat.title}`}
                          onClick={() => onDeleteAiChat(chat.id)}
                          className="min-h-[38px] min-w-[38px] shrink-0 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handlePlaySavedChat(chat)}
                          className={`min-h-[40px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
                            isPlaying
                              ? 'bg-red-600 hover:bg-red-700 text-white'
                              : 'bg-purple-700 hover:bg-purple-800 text-white'
                          }`}
                        >
                          {isPlaying ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                          <span>
                            {isPlaying
                              ? uiLang === 'fa'
                                ? 'توقف صدا'
                                : 'Stop'
                              : uiLang === 'fa'
                                ? 'پخش مکالمه'
                                : 'Play Audio'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { playSfx('pop'); setSelectedSavedChat(chat); }}
                          className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#17112E] px-3 text-xs font-semibold text-purple-800 dark:text-amber-300"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>{uiLang === 'fa' ? 'مشاهده متن' : 'Open'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5">
            {/* Primary Paste-First Full Conversation Card */}
            <div className="rounded-2xl border border-purple-300/80 dark:border-purple-700/70 bg-gradient-to-br from-purple-50/90 via-white to-amber-50/50 dark:from-[#211542] dark:via-[#1B1336] dark:to-[#241A36] p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Wand2 className="h-4.5 w-4.5 text-purple-700 dark:text-amber-300" />
                  <h2 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                    {uiLang === 'fa'
                      ? 'کل مکالمه را یکجا وارد کنید (تقسیم خودکار بین کارلوس و لوسیا)'
                      : uiLang === 'es'
                        ? 'Pega todo el diálogo a la vez (Carlos y Lucía)'
                        : 'Paste Entire Conversation at Once (Auto-Split)'}
                  </h2>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-purple-200/85 leading-relaxed">
                {uiLang === 'fa'
                  ? 'نیازی به افزودن خط به خط نیست! کل متن مکالمه اسپانیایی خود را (با نام گوینده، در خط‌های جدا یا حتی یک پاراگراف پشت‌سرهم) این پایین بگذارید تا برنامه خودش بین صدای مرد (Carlos) و زن (Lucía) تقسیم و ترجمه کند.'
                  : 'Paste your full Spanish dialogue at once—with or without speaker names—and it splits automatically between Carlos and Lucía.'}
              </p>

              <textarea
                rows={5}
                dir="ltr"
                value={bulkPasteText}
                onChange={(e) => setBulkPasteText(e.target.value)}
                placeholder={`Carlos: ¡Hola Lucía! ¿Qué tal el fin de semana?\nLucía: ¡Fenomenal! Fuimos a Toledo en tren.\nCarlos: ¡Qué guay! ¿Me recomiendas ir?`}
                aria-label="Bulk dialogue paste"
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#140E29] p-3.5 text-xs sm:text-sm font-es text-purple-950 dark:text-white placeholder:text-slate-400"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleApplyBulkPaste(true)}
                  disabled={!bulkPasteText.trim() || translatingAll}
                  className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white px-4 py-2 text-xs sm:text-sm font-semibold shadow-xs"
                >
                  {translatingAll ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  <span>
                    {uiLang === 'fa'
                      ? 'تقسیم خودکار و ترجمه فارسی مکالمه'
                      : uiLang === 'es'
                        ? 'Dividir y traducir automáticamente'
                        : 'Auto-Split & Translate'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => void translateLinesAutomatically(dlgLines)}
                  disabled={translatingAll || dlgLines.every((l) => !l.textEs.trim())}
                  className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  <Languages className="h-4 w-4" />
                  <span>
                    {uiLang === 'fa' ? 'به‌روزرسانی ترجمه کل مکالمه' : 'Translate All Lines'}
                  </span>
                </button>
              </div>
            </div>

            {/* Title + Play + Pause + Save + Manual Editor Controls */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-600 dark:text-purple-300/80 mb-1">
                  {uiLang === 'fa' ? 'عنوان مکالمه برای ذخیره' : 'Dialogue Title'}
                </label>
                <input
                  type="text"
                  value={dlgTitle}
                  onChange={(e) => setDlgTitle(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3.5 text-sm font-semibold text-purple-950 dark:text-white"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayTwoVoices}
                  disabled={playingDialogue}
                  className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
                >
                  {playingDialogue ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                  <span>
                    {uiLang === 'fa' ? 'پخش دوصدا (اسپانیا)' : 'Play 2 Voices (es-ES)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveCurrentDialogue}
                  className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-700 to-amber-600 hover:opacity-95 text-white px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
                >
                  <Save className="h-4 w-4" />
                  <span>{t.common.save}</span>
                </button>

                <AudioPauseBar uiLang={uiLang} showWhenIdle />

                <button
                  type="button"
                  onClick={() => setShowManualEditor((s) => !s)}
                  aria-expanded={showManualEditor}
                  className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 px-3 py-2 text-xs font-semibold text-purple-800 dark:text-amber-300 hover:bg-purple-50 dark:hover:bg-[#1E1638] whitespace-nowrap"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>
                    {uiLang === 'fa' ? 'ویرایش دستی خط‌ها' : 'Manual Line Editor'}
                  </span>
                  {showManualEditor ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            {dlgMessage && (
              <div
                className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium ${
                  dlgMessage.type === 'ok'
                    ? 'bg-purple-50 text-purple-900 border border-purple-300 dark:bg-purple-950/60 dark:text-amber-200 dark:border-amber-600/50'
                    : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/50 dark:text-red-200'
                }`}
              >
                {dlgMessage.text}
              </div>
            )}

            {/* Optional Collapsible Line-by-Line Editor */}
            {showManualEditor && (
              <div className="pt-3 border-t border-purple-200/70 dark:border-purple-800/60 space-y-3.5">
                {dlgLines.map((line, index) => (
                  <div
                    key={line.id}
                    className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/40 dark:bg-[#1E1638] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-500 tabular-nums">
                          #{index + 1}
                        </span>
                        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#17112E] border border-purple-200 dark:border-purple-800">
                          <button
                            type="button"
                            onClick={() =>
                              setDlgLines((prev) =>
                                prev.map((l) => (l.id === line.id ? { ...l, speaker: 'male' } : l))
                              )
                            }
                            className={`min-h-[32px] inline-flex items-center gap-1 rounded-lg px-2.5 text-xs font-semibold ${
                              line.speaker === 'male'
                                ? 'bg-purple-700 text-white'
                                : 'text-slate-600 dark:text-purple-200/80'
                            }`}
                          >
                            <User className="h-3.5 w-3.5" />
                            <span>Carlos</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDlgLines((prev) =>
                                prev.map((l) => (l.id === line.id ? { ...l, speaker: 'female' } : l))
                              )
                            }
                            className={`min-h-[32px] inline-flex items-center gap-1 rounded-lg px-2.5 text-xs font-semibold ${
                              line.speaker === 'female'
                                ? 'bg-amber-600 text-white'
                                : 'text-slate-600 dark:text-purple-200/80'
                            }`}
                          >
                            <User className="h-3.5 w-3.5" />
                            <span>Lucía</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleAutoTranslateLine(line.id, line.textEs)}
                          disabled={translatingIdx === line.id || !line.textEs.trim()}
                          className="min-h-[34px] rounded-lg border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs font-medium text-purple-700 dark:text-amber-300"
                        >
                          {translatingIdx === line.id
                            ? '...'
                            : uiLang === 'fa'
                              ? 'ترجمه فارسی'
                              : 'Translate'}
                        </button>
                        {dlgLines.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Remove line ${index + 1}`}
                            onClick={() =>
                              setDlgLines((prev) => prev.filter((l) => l.id !== line.id))
                            }
                            className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <input
                      type="text"
                      dir="ltr"
                      value={line.textEs}
                      onChange={(e) =>
                        setDlgLines((prev) =>
                          prev.map((l) => (l.id === line.id ? { ...l, textEs: e.target.value } : l))
                        )
                      }
                      placeholder="Español de España..."
                      className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3.5 text-sm font-es text-purple-950 dark:text-white"
                    />

                    <input
                      type="text"
                      value={line.textFa}
                      onChange={(e) =>
                        setDlgLines((prev) =>
                          prev.map((l) => (l.id === line.id ? { ...l, textFa: e.target.value } : l))
                        )
                      }
                      placeholder={
                        uiLang === 'fa'
                          ? 'ترجمه زیر خط مکالمه...'
                          : uiLang === 'es'
                            ? 'Traducción debajo de la línea...'
                            : 'Translation under line...'
                      }
                      className="w-full min-h-[38px] rounded-xl border border-purple-200/70 dark:border-purple-800/70 bg-white/80 dark:bg-[#17112E]/80 px-3.5 text-xs text-slate-700 dark:text-purple-200"
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddLine}
                  className="min-h-[42px] w-full rounded-xl border border-dashed border-purple-300 dark:border-purple-700 py-2 text-xs sm:text-sm font-semibold text-purple-900 dark:text-purple-200 hover:border-purple-500 inline-flex items-center justify-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>{uiLang === 'fa' ? 'افزودن خط جدید' : 'Add line'}</span>
                </button>
              </div>
            )}

            {/* Ready Two-Voice Script Preview (with quick speaker swap + Persian subtitles underneath) */}
            <div className="space-y-2.5">
              {dlgLines
                .filter((l) => l.textEs.trim())
                .map((l) => (
                  <div
                    key={`pv-${l.id}`}
                    className={`rounded-2xl border p-3.5 flex items-start justify-between gap-3 ${
                      l.speaker === 'male'
                        ? 'border-purple-200/90 dark:border-purple-800/70 bg-purple-50/70 dark:bg-[#1E1638]'
                        : 'border-amber-200/90 dark:border-amber-800/60 bg-amber-50/50 dark:bg-[#231B38]'
                    }`}
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setDlgLines((prev) =>
                              prev.map((item) =>
                                item.id === l.id
                                  ? { ...item, speaker: item.speaker === 'male' ? 'female' : 'male' }
                                  : item
                              )
                            )
                          }
                          title={uiLang === 'fa' ? 'تغییر گوینده بین مرد و زن' : 'Switch speaker'}
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                            l.speaker === 'male'
                              ? 'bg-purple-700 text-white'
                              : 'bg-amber-600 text-white'
                          }`}
                        >
                          <User className="h-3 w-3" />
                          <span>
                            {l.speaker === 'male' ? 'Carlos (مرد)' : 'Lucía (زن)'}
                          </span>
                        </button>
                      </div>
                      <p dir="ltr" className="font-es text-sm font-semibold text-purple-950 dark:text-white">
                        <ClickableSpanishText
                          text={l.textEs}
                          onTapWord={onTapWord}
                          sourceLabel={dlgTitle}
                        />
                      </p>
                      {l.textFa && (
                        <p className="text-xs text-slate-600 dark:text-purple-200/85 pt-1 border-t border-purple-200/60 dark:border-purple-800/60">
                          {l.textFa}
                        </p>
                      )}
                    </div>
                    <SpeakButton
                      text={l.textEs}
                      voiceName={l.speaker === 'male' ? 'Puck' : 'Kore'}
                      compact
                      onError={onAudioError}
                    />
                  </div>
                ))}
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-5 space-y-3.5">
            <h2 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
              {uiLang === 'fa'
                ? `مکالمه‌های ذخیره‌شده (${savedDialogues.length})`
                : `Saved (${savedDialogues.length})`}
            </h2>
            {savedDialogues.map((d) => (
              <div
                key={d.id}
                className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/40 dark:bg-[#1E1638] p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-purple-950 dark:text-white">{d.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-purple-300/80 tabular-nums">
                      {d.lines.length} · {d.createdAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${d.title}`}
                    onClick={() => onDeleteDialogue(d.id)}
                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void handlePlaySavedDialogue(d)}
                    className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold ${
                      playingSavedDialogueId === d.id
                        ? 'bg-red-600 text-white'
                        : 'bg-purple-700 hover:bg-purple-800 text-white'
                    }`}
                  >
                    {playingSavedDialogueId === d.id ? (
                      <Square className="h-3.5 w-3.5" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {playingSavedDialogueId === d.id
                        ? uiLang === 'fa'
                          ? 'توقف'
                          : 'Stop'
                        : uiLang === 'fa'
                          ? 'پخش صدا'
                          : 'Play'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('pop');
                      setDlgTitle(d.title);
                      setDlgLines(d.lines);
                    }}
                    className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-white dark:bg-[#17112E] border border-purple-200 dark:border-purple-800 text-xs font-semibold text-purple-700 dark:text-amber-300"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{uiLang === 'fa' ? 'بارگذاری' : 'Load'}</span>
                  </button>
                </div>
              </div>
            ))}
          </aside>
        </div>
      )}
      {liveCallOpen && (
        <LiveCallModal
          uiLang={uiLang}
          dir={t.dir}
          level={level}
          scenarioLabel={effectiveScenario}
          liveActive={liveActive}
          liveReconnecting={liveReconnecting}
          liveModelSpeaking={liveModelSpeaking}
          liveMuted={liveMuted}
          liveElapsedSec={liveElapsedSec}
          liveStatus={liveStatus}
          livePlaybackRate={livePlaybackRate}
          liveVoice={liveVoice}
          livePauseMode={livePauseMode}
          simultaneousTranslate={simultaneousTranslate}
          liveDraftText={liveDraftText}
          chatError={chatError}
          turns={turns}
          sendLabel={t.common.send}
          transcriptScrollRef={liveTranscriptScrollRef}
          transcriptEndRef={liveTranscriptEndRef}
          onChangePlaybackRate={(rate) => setPlaybackRate(rate)}
          onChangeVoice={handleChangeLiveVoice}
          onChangePauseMode={handleChangeLivePauseMode}
          onToggleSimultaneousTranslate={handleToggleSimultaneousTranslate}
          onToggleMute={toggleLiveMute}
          onChangeDraftText={setLiveDraftText}
          onSendLiveText={handleSendLiveText}
          onRetryConnect={() => void startLiveVoiceSession({ preserveTurns: true })}
          onEndCall={() => stopLiveVoiceSession(true, false, true)}
          onTranslateTurn={(turnId, textEs) => void translateTurnToFa(turnId, textEs, true, false)}
          onTapWord={onTapWord}
          onAudioError={onAudioError}
        />
      )}
    </div>
  );
};
