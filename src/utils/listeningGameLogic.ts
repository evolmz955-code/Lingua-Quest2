import type { CefrLevel, NewMistakeInput } from '../types';
import { seededShuffle } from './linguaLogic';

export type ListeningExamFormat = 'DELE' | 'SIELE';
export type ListeningFormatFilter = 'MIXED' | ListeningExamFormat;
export type ListeningLevelFilter = 'ALL' | CefrLevel;
export type ListeningAudioFormat = 'dialogue' | 'monologue' | 'announcement' | 'interview';
export type ListeningSpanishVariety = 'es-ES' | 'es-MX' | 'es-AR';

export interface ListeningGameQuestion {
  id: string;
  questionFa: string;
  questionEs: string;
  options: string[];
  correctIndex: number;
  explanationFa: string;
  evidenceQuoteEs?: string;
}

export interface ListeningGameChallenge {
  id: string;
  examFormat: ListeningExamFormat;
  level: CefrLevel;
  taskNumber: number;
  audioFormat: ListeningAudioFormat;
  variety: ListeningSpanishVariety;
  topicKey: string;
  titleFa: string;
  titleEs: string;
  taskLabelFa: string;
  contextFa: string;
  scriptEs: string;
  transcriptFa: string;
  estimatedDurationSec: number;
  questions: ListeningGameQuestion[];
  sourceEngine: 'ai' | 'curated';
}

export interface ListeningHistoryState {
  seenIds: string[];
  seenTopics: string[];
  seenTitles?: string[];
}

export type ListeningGameStage = 'setup' | 'loading' | 'listening' | 'answering' | 'summary' | 'error';

export const LISTENING_HISTORY_STORAGE_KEY = 'lq_dele_siele_listening_history_v1';
const MAX_HISTORY_ENTRIES = 120;

export function normalizeListeningTopicBase(topicKey: string): string {
  return String(topicKey || '')
    .trim()
    .toLowerCase()
    .replace(/-\d{3,}$/, '');
}

export function getListeningFormatLabelFa(format: ListeningAudioFormat): string {
  switch (format) {
    case 'dialogue':
      return 'گفت‌وگوی دو نفره';
    case 'interview':
      return 'مصاحبه و گفت‌وگوی رادیویی';
    case 'announcement':
      return 'اعلان و پیام عمومی';
    case 'monologue':
    default:
      return 'گزارش و تک‌گویی شنیداری';
  }
}

export function getListeningVarietyLabelFa(variety: ListeningSpanishVariety): string {
  switch (variety) {
    case 'es-MX':
      return 'اسپانیایی مکزیک (es-MX)';
    case 'es-AR':
      return 'اسپانیایی آرژانتین (es-AR)';
    case 'es-ES':
    default:
      return 'اسپانیایی مادرید (es-ES)';
  }
}

export function estimateListeningDurationSec(scriptEs: string): number {
  const words = scriptEs
    .replace(/\[[^\]]+\]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(8, Math.min(95, Math.round(words * 0.48) + 2));
}

export const REQUIRED_LISTENING_PLAYS = 2;

export function canRevealListeningQuestions(params: {
  stage: ListeningGameStage;
  hasCompletedListening: boolean;
  playsUsed?: number;
}): boolean {
  if (params.stage === 'answering' || params.stage === 'summary') return true;
  if (typeof params.playsUsed === 'number') {
    return params.hasCompletedListening && params.playsUsed >= REQUIRED_LISTENING_PLAYS;
  }
  return params.hasCompletedListening;
}

export function loadListeningHistory(): ListeningHistoryState {
  if (typeof window === 'undefined') return { seenIds: [], seenTopics: [], seenTitles: [] };
  try {
    const raw = window.localStorage.getItem(LISTENING_HISTORY_STORAGE_KEY);
    if (!raw) return { seenIds: [], seenTopics: [], seenTitles: [] };
    const parsed = JSON.parse(raw) as Partial<ListeningHistoryState>;
    return {
      seenIds: Array.isArray(parsed.seenIds)
        ? parsed.seenIds.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(-MAX_HISTORY_ENTRIES)
        : [],
      seenTopics: Array.isArray(parsed.seenTopics)
        ? parsed.seenTopics.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(-MAX_HISTORY_ENTRIES)
        : [],
      seenTitles: Array.isArray(parsed.seenTitles)
        ? parsed.seenTitles.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(-MAX_HISTORY_ENTRIES)
        : [],
    };
  } catch {
    return { seenIds: [], seenTopics: [], seenTitles: [] };
  }
}

export function saveListeningHistory(history: ListeningHistoryState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      LISTENING_HISTORY_STORAGE_KEY,
      JSON.stringify({
        seenIds: history.seenIds.slice(-MAX_HISTORY_ENTRIES),
        seenTopics: history.seenTopics.slice(-MAX_HISTORY_ENTRIES),
        seenTitles: (history.seenTitles || []).slice(-MAX_HISTORY_ENTRIES),
      })
    );
  } catch {
    // ignore storage quota errors
  }
}

export function recordListeningHistory(
  history: ListeningHistoryState,
  challenge: Pick<ListeningGameChallenge, 'id' | 'topicKey'> & Partial<Pick<ListeningGameChallenge, 'titleEs'>>
): ListeningHistoryState {
  const nextIds = [...history.seenIds.filter((id) => id !== challenge.id), challenge.id].slice(-MAX_HISTORY_ENTRIES);
  const cleanTopic = challenge.topicKey.trim().toLowerCase();
  const nextTopics = cleanTopic
    ? [...history.seenTopics.filter((t) => t !== cleanTopic), cleanTopic].slice(-MAX_HISTORY_ENTRIES)
    : history.seenTopics;
  const cleanTitle = typeof challenge.titleEs === 'string' ? challenge.titleEs.trim() : '';
  const prevTitles = history.seenTitles || [];
  const nextTitles = cleanTitle
    ? [...prevTitles.filter((t) => t.toLowerCase() !== cleanTitle.toLowerCase()), cleanTitle].slice(-MAX_HISTORY_ENTRIES)
    : prevTitles;
  return {
    seenIds: nextIds,
    seenTopics: nextTopics,
    seenTitles: nextTitles,
  };
}

export function shuffleQuestionOptions(
  question: ListeningGameQuestion,
  seed: number
): ListeningGameQuestion {
  const rawOptions = Array.isArray(question.options) ? question.options : [];
  const originalCorrectOption =
    Number.isInteger(question.correctIndex) && question.correctIndex >= 0
      ? rawOptions[question.correctIndex]
      : undefined;
  const correctText =
    typeof originalCorrectOption === 'string' ? originalCorrectOption.trim() : '';
  const validOptions = Array.from(
    new Set(
      rawOptions
        .filter((option): option is string => typeof option === 'string')
        .map((option) => option.trim())
        .filter(Boolean)
    )
  );
  const safeCorrectIdx = correctText ? validOptions.indexOf(correctText) : -1;
  // Never silently turn a malformed question into one whose first option is marked correct.
  if (validOptions.length < 2 || safeCorrectIdx < 0) return question;

  const indexed = validOptions.map((text, idx) => ({
    text,
    isCorrect: idx === safeCorrectIdx,
  }));
  const shuffled = seededShuffle(indexed, seed);
  const newCorrectIdx = shuffled.findIndex((item) => item.isCorrect);

  return {
    ...question,
    options: shuffled.map((item) => item.text),
    correctIndex: newCorrectIdx >= 0 ? newCorrectIdx : 0,
  };
}

export function normalizeAndValidateListeningChallenge(
  raw: unknown,
  fallbackMeta: {
    examFormat?: ListeningExamFormat;
    level?: CefrLevel;
    sourceEngine?: 'ai' | 'curated';
    seed?: number;
  } = {}
): ListeningGameChallenge {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const examFormat: ListeningExamFormat =
    obj.examFormat === 'SIELE'
      ? 'SIELE'
      : obj.examFormat === 'DELE'
        ? 'DELE'
        : fallbackMeta.examFormat || 'DELE';

  const rawLevel = String(obj.level || fallbackMeta.level || 'A2').toUpperCase();
  const level: CefrLevel = (['A1', 'A2', 'B1', 'B2'] as const).includes(rawLevel as CefrLevel)
    ? (rawLevel as CefrLevel)
    : 'A2';

  const scriptEs = typeof obj.scriptEs === 'string' ? obj.scriptEs.trim() : '';
  if (scriptEs.length < 40) {
    throw new Error('متن فایل شنیداری تولیدشده کوتاه یا نامعتبر است.');
  }

  const rawQuestions = Array.isArray(obj.questions) ? obj.questions : [];
  const validQuestions: ListeningGameQuestion[] = [];
  const baseSeed = Number.isFinite(fallbackMeta.seed) ? Number(fallbackMeta.seed) : Date.now() % 100000;

  rawQuestions.forEach((qRaw, idx) => {
    if (!qRaw || typeof qRaw !== 'object') return;
    const q = qRaw as Record<string, unknown>;
    const questionFa = typeof q.questionFa === 'string' ? q.questionFa.trim() : '';
    const questionEs = typeof q.questionEs === 'string' ? q.questionEs.trim() : '';
    const explanationFa = typeof q.explanationFa === 'string' ? q.explanationFa.trim() : '';
    const rawOpts = Array.isArray(q.options) ? q.options : [];
    const rawCorrect = Number.isInteger(q.correctIndex) ? Number(q.correctIndex) : -1;
    const originalCorrectOption =
      rawCorrect >= 0 && typeof rawOpts[rawCorrect] === 'string'
        ? String(rawOpts[rawCorrect]).trim()
        : '';
    const options = Array.from(
      new Set(
        rawOpts
          .filter((o): o is string => typeof o === 'string')
          .map((o) => o.trim())
          .filter((o) => o.length > 0)
      )
    ).slice(0, 4);
    const safeCorrectIndex = originalCorrectOption ? options.indexOf(originalCorrectOption) : -1;

    // Drop malformed questions rather than assigning a potentially incorrect answer.
    if ((!questionFa && !questionEs) || options.length < 3 || safeCorrectIndex < 0) return;

    const prepared = shuffleQuestionOptions(
      {
        id: typeof q.id === 'string' && q.id.trim() ? q.id.trim() : `lq-q-${idx + 1}`,
        questionFa: questionFa || questionEs,
        questionEs: questionEs || questionFa,
        options,
        correctIndex: safeCorrectIndex,
        explanationFa: explanationFa || 'پاسخ صحیح مستقیماً از جزئیات فایل شنیداری استخراج می‌شود.',
        evidenceQuoteEs: typeof q.evidenceQuoteEs === 'string' ? q.evidenceQuoteEs.trim() : undefined,
      },
      baseSeed + idx * 31 + 17
    );
    validQuestions.push(prepared);
  });

  if (validQuestions.length < 3) {
    throw new Error('تعداد سؤالات معتبر شنیداری کافی نیست.');
  }

  const audioFormatRaw = String(obj.audioFormat || '');
  const audioFormat: ListeningAudioFormat = (['dialogue', 'monologue', 'announcement', 'interview'] as const).includes(
    audioFormatRaw as ListeningAudioFormat
  )
    ? (audioFormatRaw as ListeningAudioFormat)
    : scriptEs.includes(':')
      ? 'dialogue'
      : 'monologue';

  const varietyRaw = String(obj.variety || '');
  const variety: ListeningSpanishVariety = (['es-ES', 'es-MX', 'es-AR'] as const).includes(
    varietyRaw as ListeningSpanishVariety
  )
    ? (varietyRaw as ListeningSpanishVariety)
    : 'es-ES';

  const titleEs = typeof obj.titleEs === 'string' && obj.titleEs.trim() ? obj.titleEs.trim() : 'Comprensión auditiva';
  const titleFa = typeof obj.titleFa === 'string' && obj.titleFa.trim() ? obj.titleFa.trim() : 'چالش درک شنیداری';
  const topicKey =
    typeof obj.topicKey === 'string' && obj.topicKey.trim()
      ? obj.topicKey.trim().toLowerCase()
      : titleEs.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48) || `topic-${baseSeed}`;

  const taskNumber =
    Number.isFinite(Number(obj.taskNumber)) && Number(obj.taskNumber) >= 1
      ? Math.min(6, Math.max(1, Math.round(Number(obj.taskNumber))))
      : 1;

  return {
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `lst-${examFormat.toLowerCase()}-${level.toLowerCase()}-${baseSeed}`,
    examFormat,
    level,
    taskNumber,
    audioFormat,
    variety,
    topicKey,
    titleFa,
    titleEs,
    taskLabelFa:
      typeof obj.taskLabelFa === 'string' && obj.taskLabelFa.trim()
        ? obj.taskLabelFa.trim()
        : `${examFormat} ${level} · تکلیف ${taskNumber} (${getListeningFormatLabelFa(audioFormat)})`,
    contextFa:
      typeof obj.contextFa === 'string' && obj.contextFa.trim()
        ? obj.contextFa.trim()
        : 'فایل صوتی را دو بار با دقت گوش دهید؛ سؤالات اسپانیایی پس از پایان نوبت دوم نمایان می‌شوند.',
    scriptEs,
    transcriptFa:
      typeof obj.transcriptFa === 'string' && obj.transcriptFa.trim()
        ? obj.transcriptFa.trim()
        : '',
    estimatedDurationSec:
      Number.isFinite(Number(obj.estimatedDurationSec)) && Number(obj.estimatedDurationSec) >= 6
        ? Math.round(Number(obj.estimatedDurationSec))
        : estimateListeningDurationSec(scriptEs),
    questions: validQuestions.slice(0, 5),
    sourceEngine: fallbackMeta.sourceEngine || (obj.sourceEngine === 'ai' ? 'ai' : 'curated'),
  };
}

export function pickUnseenOfflineListeningChallenge(params: {
  bank: ListeningGameChallenge[];
  formatFilter: ListeningFormatFilter;
  levelFilter: ListeningLevelFilter;
  history: ListeningHistoryState;
  seed?: number;
}): ListeningGameChallenge | null {
  const { bank, formatFilter, levelFilter, history } = params;
  const seed = Number.isFinite(params.seed) ? Number(params.seed) : Date.now();
  const matching = bank.filter((item) => {
    const matchesFormat = formatFilter === 'MIXED' || item.examFormat === formatFilter;
    const matchesLevel = levelFilter === 'ALL' || item.level === levelFilter;
    return matchesFormat && matchesLevel;
  });
  if (matching.length === 0) return null;

  const seenIdSet = new Set(history.seenIds);
  const seenTopicSet = new Set(history.seenTopics.map((t) => normalizeListeningTopicBase(t)));
  const unseenStrict = matching.filter(
    (item) => !seenIdSet.has(item.id) && !seenTopicSet.has(normalizeListeningTopicBase(item.topicKey))
  );
  const unseenById = unseenStrict.length > 0 ? unseenStrict : matching.filter((item) => !seenIdSet.has(item.id));
  if (unseenById.length === 0) return null;

  const picked = seededShuffle(unseenById, seed)[0];
  return {
    ...picked,
    questions: picked.questions.map((q, idx) => shuffleQuestionOptions(q, seed + idx * 19 + 7)),
  };
}

export function selectNextUnseenListeningChallenge(params: {
  bank: ListeningGameChallenge[];
  formatFilter: ListeningFormatFilter;
  levelFilter: ListeningLevelFilter;
  history: ListeningHistoryState;
  seed?: number;
}): ListeningGameChallenge {
  const { bank, formatFilter, levelFilter, history } = params;
  const seed = Number.isFinite(params.seed) ? Number(params.seed) : Date.now();

  let pool = bank.filter((item) => {
    const matchesFormat = formatFilter === 'MIXED' || item.examFormat === formatFilter;
    const matchesLevel = levelFilter === 'ALL' || item.level === levelFilter;
    return matchesFormat && matchesLevel;
  });

  if (pool.length === 0) {
    pool = bank.filter((item) => formatFilter === 'MIXED' || item.examFormat === formatFilter);
  }
  if (pool.length === 0) {
    pool = [...bank];
  }

  const seenIdSet = new Set(history.seenIds);
  const seenTopicSet = new Set(history.seenTopics.map((t) => t.toLowerCase()));

  // First priority: never-seen ID AND never-seen topic
  let candidates = pool.filter(
    (item) => !seenIdSet.has(item.id) && !seenTopicSet.has(item.topicKey.toLowerCase())
  );

  // Second priority: never-seen ID (even if a related topic was seen earlier)
  if (candidates.length === 0) {
    candidates = pool.filter((item) => !seenIdSet.has(item.id));
  }

  // Third priority: all matching items were seen — pick the least-recently seen item (not the last played!)
  if (candidates.length === 0) {
    const lastId = history.seenIds[history.seenIds.length - 1];
    const notLast = pool.filter((item) => item.id !== lastId);
    const rankedPool = (notLast.length > 0 ? notLast : pool).slice().sort((a, b) => {
      const idxA = history.seenIds.lastIndexOf(a.id);
      const idxB = history.seenIds.lastIndexOf(b.id);
      return idxA - idxB;
    });
    candidates = rankedPool.slice(0, Math.max(1, Math.ceil(rankedPool.length / 2)));
  }

  const picked = seededShuffle(candidates, seed)[0] || pool[0];
  return {
    ...picked,
    questions: picked.questions.map((q, idx) => shuffleQuestionOptions(q, seed + idx * 19 + 7)),
  };
}

export function buildListeningMistakesFromRound(params: {
  challenge: ListeningGameChallenge;
  selectedAnswers: Record<string, number>;
}): NewMistakeInput[] {
  const mistakes: NewMistakeInput[] = [];
  for (const q of params.challenge.questions) {
    const chosenIdx = params.selectedAnswers[q.id];
    if (typeof chosenIdx !== 'number' || chosenIdx === q.correctIndex) continue;
    const chosenText = q.options[chosenIdx] || 'پاسخ ثبت‌نشده';
    const correctText = q.options[q.correctIndex] || '';
    mistakes.push({
      wrongText: chosenText,
      correctedText: correctText,
      category: 'other',
      sourceLabel: `بازی شنیداری ${params.challenge.examFormat} ${params.challenge.level}`,
      promptContext: q.questionEs || q.questionFa,
      explanationFa: `${q.explanationFa}${q.evidenceQuoteEs ? ` («${q.evidenceQuoteEs}»)` : ''}`,
      ruleTipFa: q.evidenceQuoteEs ? `جمله کلیدی در فایل صوتی: «${q.evidenceQuoteEs}»` : undefined,
      level: params.challenge.level,
    });
  }
  return mistakes;
}

export interface SavedListeningEntry {
  challenge: ListeningGameChallenge;
  savedAt: number;
  hasOfflineAudio?: boolean;
  lastScore?: { correct: number; total: number };
}

export const SAVED_LISTENING_STORAGE_KEY = 'lq_saved_listening_tracks_v1';
const MAX_SAVED_LISTENING_ENTRIES = 60;

export function loadSavedListeningTracks(): SavedListeningEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_LISTENING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is SavedListeningEntry =>
          Boolean(
            entry &&
              typeof entry === 'object' &&
              entry.challenge &&
              typeof entry.challenge.id === 'string' &&
              entry.challenge.id.trim().length > 0 &&
              typeof entry.challenge.scriptEs === 'string' &&
              Array.isArray(entry.challenge.questions)
          )
      )
      .sort((a, b) => (Number(b.savedAt) || 0) - (Number(a.savedAt) || 0))
      .slice(0, MAX_SAVED_LISTENING_ENTRIES);
  } catch {
    return [];
  }
}

export function saveSavedListeningTracks(entries: SavedListeningEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      SAVED_LISTENING_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_SAVED_LISTENING_ENTRIES))
    );
  } catch {
    // ignore storage quota errors
  }
}

export function isListeningTrackSaved(entries: SavedListeningEntry[], trackId: string): boolean {
  return entries.some((entry) => entry.challenge.id === trackId);
}

export function toggleSavedListeningTrack(
  entries: SavedListeningEntry[],
  challenge: ListeningGameChallenge,
  options: { now?: number; hasOfflineAudio?: boolean } = {}
): { entries: SavedListeningEntry[]; saved: boolean } {
  const exists = entries.some((entry) => entry.challenge.id === challenge.id);
  if (exists) {
    return {
      entries: entries.filter((entry) => entry.challenge.id !== challenge.id),
      saved: false,
    };
  }
  const nextEntry: SavedListeningEntry = {
    challenge,
    savedAt: options.now ?? Date.now(),
    hasOfflineAudio: Boolean(options.hasOfflineAudio),
  };
  return {
    entries: [nextEntry, ...entries].slice(0, MAX_SAVED_LISTENING_ENTRIES),
    saved: true,
  };
}

export function updateSavedListeningMeta(
  entries: SavedListeningEntry[],
  trackId: string,
  patch: Partial<Pick<SavedListeningEntry, 'hasOfflineAudio' | 'lastScore'>>
): SavedListeningEntry[] {
  return entries.map((entry) =>
    entry.challenge.id === trackId ? { ...entry, ...patch } : entry
  );
}

export function buildListeningDownloadFilename(
  challenge: Pick<ListeningGameChallenge, 'examFormat' | 'level' | 'titleEs' | 'id'>,
  ext: 'wav' | 'mp3'
): string {
  const safeSlug = (challenge.titleEs || challenge.id || 'audio')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'listening';
  return `${challenge.examFormat.toLowerCase()}-${challenge.level.toLowerCase()}-${safeSlug}.${ext}`;
}

function readAscii(view: DataView, offset: number, length: number): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += String.fromCharCode(view.getUint8(offset + i));
  }
  return out;
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

export function concatPcmWavBuffers(buffers: ArrayBuffer[]): Uint8Array | null {
  if (buffers.length === 0) return null;
  if (buffers.length === 1) return new Uint8Array(buffers[0]);

  let sampleRate = 24000;
  let numChannels = 1;
  let bitsPerSample = 16;
  const pcmChunks: Uint8Array[] = [];

  for (let idx = 0; idx < buffers.length; idx++) {
    const buf = buffers[idx];
    if (buf.byteLength < 44) continue;
    const view = new DataView(buf);
    if (readAscii(view, 0, 4) !== 'RIFF' || readAscii(view, 8, 4) !== 'WAVE') {
      continue;
    }

    let offset = 12;
    let dataOffset = -1;
    let dataSize = 0;
    while (offset + 8 <= buf.byteLength) {
      const chunkId = readAscii(view, offset, 4);
      const chunkSize = view.getUint32(offset + 4, true);
      const bodyStart = offset + 8;
      if (chunkId === 'fmt ' && chunkSize >= 16 && bodyStart + 16 <= buf.byteLength) {
        const channels = view.getUint16(bodyStart + 2, true);
        const rate = view.getUint32(bodyStart + 4, true);
        const bits = view.getUint16(bodyStart + 14, true);
        if (idx === 0) {
          numChannels = channels || 1;
          sampleRate = rate || 24000;
          bitsPerSample = bits || 16;
        } else if (channels !== numChannels || rate !== sampleRate || bits !== bitsPerSample) {
          return null;
        }
      } else if (chunkId === 'data') {
        dataOffset = bodyStart;
        dataSize = Math.min(chunkSize, buf.byteLength - bodyStart);
        break;
      }
      offset = bodyStart + chunkSize + (chunkSize % 2);
    }

    if (dataOffset >= 0 && dataSize > 0) {
      pcmChunks.push(new Uint8Array(buf, dataOffset, dataSize));
    }
  }

  if (pcmChunks.length === 0) return null;

  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  // 0.35s natural silence gap between speaker turns
  const silenceBytes = Math.max(0, Math.round(sampleRate * 0.35)) * blockAlign;
  const totalPcmBytes =
    pcmChunks.reduce((sum, chunk) => sum + chunk.byteLength, 0) +
    silenceBytes * Math.max(0, pcmChunks.length - 1);

  const out = new Uint8Array(44 + totalPcmBytes);
  const outView = new DataView(out.buffer);
  writeAscii(outView, 0, 'RIFF');
  outView.setUint32(4, 36 + totalPcmBytes, true);
  writeAscii(outView, 8, 'WAVE');
  writeAscii(outView, 12, 'fmt ');
  outView.setUint32(16, 16, true);
  outView.setUint16(20, 1, true); // PCM
  outView.setUint16(22, numChannels, true);
  outView.setUint32(24, sampleRate, true);
  outView.setUint32(28, byteRate, true);
  outView.setUint16(32, blockAlign, true);
  outView.setUint16(34, bitsPerSample, true);
  writeAscii(outView, 36, 'data');
  outView.setUint32(40, totalPcmBytes, true);

  let writePos = 44;
  pcmChunks.forEach((chunk, i) => {
    out.set(chunk, writePos);
    writePos += chunk.byteLength;
    if (i < pcmChunks.length - 1) {
      writePos += silenceBytes; // Uint8Array is zero-initialized
    }
  });

  return out;
}

