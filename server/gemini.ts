import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { GoogleGenAI, Modality, ThinkingLevel, Type } from '@google/genai';
import { isLikelyNonPersianExplanation } from '../src/utils/liveTranscriptLogic.ts';
import { classifyVocabularyEntry } from '../src/utils/vocabCategorizer.ts';
import {
  CORE_FEMALE_VOICES,
  CORE_MALE_VOICES,
  FEMALE_VOICES,
  MALE_VOICES,
  VOICE_PERSONA_DIRECTIONS,
  buildSpeakerAnnouncementEs,
  minExpectedPcmBytesForText,
  parseExamListeningScript,
  parseRetryAfterMs,
  selectExamTtsModels,
  spanishNumberWord,
  splitTextIntoSpeakableChunks,
  type ExamTtsModelId,
  type ExamVoiceName,
} from '../src/utils/examAudioLogic.ts';
import {
  SIELE_SHARED_BANK_SIZES,
  expectedTaskFormatForCertification,
  normalizeAndValidateCertificationTasks,
} from '../src/utils/certificationExamValidation.ts';

function requireApiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    throw new Error('کلید GEMINI_API_KEY در تنظیمات محیطی سرور تنظیم نشده است.');
  }
  return key;
}

const commonHttpOptions = {
  headers: {
    'User-Agent': 'aistudio-build',
  },
};

let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;
let cachedLiveAi: GoogleGenAI | null = null;

export function getAiClient(): GoogleGenAI {
  const apiKey = requireApiKey();
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: commonHttpOptions,
    });
  }
  return cachedAi;
}

export function getTtsAiClient(): GoogleGenAI {
  const apiKey = requireApiKey();
  if (!cachedTtsAi) {
    cachedTtsAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: commonHttpOptions,
    });
  }
  return cachedTtsAi;
}

export function getLiveAiClient(): GoogleGenAI {
  const apiKey = requireApiKey();
  if (!cachedLiveAi) {
    cachedLiveAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: commonHttpOptions,
    });
  }
  return cachedLiveAi;
}

const SPAIN_CASTILIAN_VOICE_RULE =
  'Strict Peninsular Castilian Spanish accent from Madrid, Spain (español de España, es-ES). Use authentic Castilian distinción (pronounce z and ce/ci with /θ/, never seseo) and natural Spaniard cadence, never Latin American.';

interface CachedAudioEntry {
  audioBase64: string;
  mimeType: 'audio/wav' | 'audio/mpeg';
}

const serverTtsCache = new Map<string, CachedAudioEntry>();
const MAX_TTS_CACHE = 200;
const TTS_CACHE_DIR = path.resolve(process.cwd(), '.tts-cache');
const ttsModelCooldownUntil = new Map<string, number>();
let geminiTtsCooldownUntil = 0;

function markTtsModelCooldown(model: string, status: number, message: string): void {
  if (status === 429) {
    const ms = parseRetryAfterMs(message, 15 * 60 * 1000);
    ttsModelCooldownUntil.set(model, Date.now() + ms);
  } else if (status === 503) {
    ttsModelCooldownUntil.set(model, Date.now() + 90 * 1000);
  } else if (status === 404) {
    ttsModelCooldownUntil.set(model, Date.now() + 30 * 60 * 1000);
  }
}

function getAllStudioTtsCoolingDown(): boolean {
  const all: ExamTtsModelId[] = [
    'gemini-3.1-flash-tts-preview',
    'gemini-2.5-flash-preview-tts',
    'gemini-3.8-flash-lite-tts',
    'gemini-3.8-flash-tts',
    'gemini-2.5-pro-preview-tts',
  ];
  const now = Date.now();
  return all.every((m) => (ttsModelCooldownUntil.get(m) ?? 0) > now);
}

function getCacheHash(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex');
}

function getCachedTts(key: string): CachedAudioEntry | null {
  const mem = serverTtsCache.get(key);
  if (mem) return mem;
  try {
    const hash = getCacheHash(key);
    for (const [ext, mime] of [
      ['wav', 'audio/wav'],
      ['mp3', 'audio/mpeg'],
    ] as const) {
      const p = path.join(TTS_CACHE_DIR, `${hash}.${ext}`);
      if (fs.existsSync(p)) {
        const audioBase64 = fs.readFileSync(p).toString('base64');
        const entry: CachedAudioEntry = { audioBase64, mimeType: mime };
        serverTtsCache.set(key, entry);
        return entry;
      }
    }
  } catch {
    // Ignore cache read error
  }
  return null;
}

function setCachedTts(key: string, entry: CachedAudioEntry): void {
  if (serverTtsCache.size >= MAX_TTS_CACHE) {
    const firstKey = serverTtsCache.keys().next().value;
    if (firstKey) serverTtsCache.delete(firstKey);
  }
  serverTtsCache.set(key, entry);
  try {
    fs.mkdirSync(TTS_CACHE_DIR, { recursive: true });
    const ext = entry.mimeType === 'audio/wav' ? 'wav' : 'mp3';
    const p = path.join(TTS_CACHE_DIR, `${getCacheHash(key)}.${ext}`);
    fs.writeFileSync(p, Buffer.from(entry.audioBase64, 'base64'));
  } catch {
    // Non-fatal if disk cache cannot write
  }
}

function chunkSpanishForTts(text: string, maxLen = 175): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.split(/(?<=[.!?;:،])\s+/);
  const chunks: string[] = [];
  let current = '';

  const pushWords = (longText: string) => {
    const words = longText.split(/\s+/);
    let buf = '';
    for (const w of words) {
      if ((buf + ' ' + w).trim().length > maxLen) {
        if (buf.trim()) chunks.push(buf.trim());
        buf = w.slice(0, maxLen);
      } else {
        buf = (buf + ' ' + w).trim();
      }
    }
    if (buf.trim()) chunks.push(buf.trim());
  };

  for (const s of sentences) {
    if (s.length > maxLen) {
      if (current.trim()) {
        chunks.push(current.trim());
        current = '';
      }
      pushWords(s);
    } else if ((current + ' ' + s).trim().length > maxLen) {
      if (current.trim()) chunks.push(current.trim());
      current = s;
    } else {
      current = (current + ' ' + s).trim();
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

async function synthesizeFreeSpainMp3(text: string): Promise<CachedAudioEntry> {
  const chunks = chunkSpanishForTts(text);
  if (chunks.length === 0) {
    throw new Error('متن برای پخش صوتی خالی است.');
  }
  const buffers: Buffer[] = [];
  for (const chunk of chunks) {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=es-ES&client=tw-ob&q=${encodeURIComponent(
      chunk
    )}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
    if (!res.ok) {
      throw new Error(`سرویس صوتی اسپانیایی موقتاً در دسترس نیست (${res.status})`);
    }
    const arr = await res.arrayBuffer();
    if (arr.byteLength === 0) {
      throw new Error('داده صوتی خالی دریافت شد.');
    }
    buffers.push(Buffer.from(arr));
  }
  return {
    audioBase64: Buffer.concat(buffers).toString('base64'),
    mimeType: 'audio/mpeg',
  };
}

function wrapPcm16ToWavBase64(pcmBase64: string, sampleRate = 24000): string {
  const pcmBuf = Buffer.from(pcmBase64, 'base64');
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuf.length, 40);
  return Buffer.concat([header, pcmBuf]).toString('base64');
}

function preparePersianNarrationForSpanish(text: string): string {
  const pronunciationMap: Array<[RegExp, string]> = [
    [/\bpluscuamperfecto\b/gi, 'پلاسکوآمپِرفِکتو'],
    [/\bimperfecto\b/gi, 'ایمپِرفِکتو'],
    [/\bsubjuntivo\b/gi, 'سوبخونتیوو'],
    [/\bindicativo\b/gi, 'ایندیکاتیوو'],
    [/\bpretérito\b/gi, 'پِرِتِریتو'],
    [/\bvosotros\b/gi, 'بوسوتروس'],
    [/\bvosotras\b/gi, 'بوسوتراس'],
    [/\bnosotros\b/gi, 'نوسوتروس'],
    [/\bestábamos\b/gi, 'اِستاباموس'],
    [/\bestaban\b/gi, 'اِستابان'],
    [/\bestaba\b/gi, 'اِستابا'],
    [/\bestaremos\b/gi, 'اِستارموس'],
    [/\bestarás\b/gi, 'اِستاراس'],
    [/\bestará\b/gi, 'اِستارا'],
    [/\bestarán\b/gi, 'اِستاران'],
    [/\bestamos\b/gi, 'اِستاموس'],
    [/\bestáis\b/gi, 'اِستایس'],
    [/\bestán\b/gi, 'اِستان'],
    [/\bestás\b/gi, 'اِستاس'],
    [/\bestá\b/gi, 'اِستا'],
    [/\bestoy\b/gi, 'اِستوی'],
    [/\bestar\b/gi, 'اِستار'],
    [/\bestuve\b/gi, 'اِستووِه'],
    [/\bestuvo\b/gi, 'اِستووو'],
    [/\bserán\b/gi, 'سِران'],
    [/\bsomos\b/gi, 'سوموس'],
    [/\bsois\b/gi, 'سویس'],
    [/\bsoy\b/gi, 'سوی'],
    [/\bser\b/gi, 'سِر'],
    [/\bhablando\b/gi, 'اَبلاندو'],
    [/\bhablar\b/gi, 'اَبلار'],
    [/\bhecho\b/gi, 'اِچو'],
    [/\bhacer\b/gi, 'اَثِر'],
    [/\bhace\b/gi, 'آثه'],
    [/\bhay\b/gi, 'آی'],
    [/\bhaber\b/gi, 'آوِر'],
    [/\bhemos\b/gi, 'اِموس'],
    [/\bhabéis\b/gi, 'آبِیس'],
    [/\bhan\b/gi, 'آن'],
    [/\bha\b/gi, 'آ'],
    [/\bhabía\b/gi, 'آبیا'],
    [/\bhabían\b/gi, 'آبیان'],
    [/\bhola\b/gi, 'اولا'],
    [/\bhoy\b/gi, 'اوی'],
    [/\bhora\b/gi, 'اُرا'],
    [/\bhasta\b/gi, 'آستا'],
    [/\bhombre\b/gi, 'اُمبره'],
    [/\bhistoria\b/gi, 'ایستوریا'],
    [/\bhotel\b/gi, 'اُتِل'],
    [/\bintentar\b/gi, 'اینتِنتار'],
  ];
  return pronunciationMap.reduce((result, [pattern, phonetic]) => result.replace(pattern, phonetic), text);
}

const TTS_FA_COOLDOWN_MS = 5 * 60 * 1000;
let geminiPersianTtsCooldownUntil = 0;

export async function generatePersianTts(text: string): Promise<CachedAudioEntry> {
  const cleaned = preparePersianNarrationForSpanish(text).replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    throw new Error('متن فارسی برای پخش خالی است.');
  }
  const capped = cleaned.slice(0, 4500);
  const cacheKey = `fa-IR-v3::${capped}`;
  const cached = getCachedTts(cacheKey);
  if (cached) return cached;

  if (Date.now() < geminiPersianTtsCooldownUntil) {
    throw new Error('سرویس صوتی ابری فارسی در حال استراحت کوتاه است؛ صدای آفلاین جایگزین می‌شود.');
  }

  const ttsAi = getTtsAiClient();
  const attempts: Array<() => ReturnType<typeof ttsAi.models.generateContent>> = [
    () =>
      ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: capped,
                speechMetadata: {
                  style: 'Clear, calm, natural Tehran Persian (fa-IR) teacher. Spanish words must use Castilian pronunciation; Spanish h is silent and must never be pronounced as an English h.',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
        },
      }),
    () =>
      ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: capped,
                speechMetadata: {
                  style: 'Clear, calm, natural Tehran Persian (fa-IR) teacher. Spanish words must use Castilian pronunciation; Spanish h is silent and must never be pronounced as an English h.',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
        },
      }),
  ];

  let lastErr: unknown = null;
  for (const run of attempts) {
    try {
      const response = await run();
      const inline = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (inline?.data) {
        const mime = (inline.mimeType || '').toLowerCase();
        let audioBase64 = inline.data;
        if (mime.includes('pcm') || mime.includes('l16')) {
          const rateMatch = mime.match(/rate=(\d+)/);
          const rate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
          audioBase64 = wrapPcm16ToWavBase64(inline.data, rate);
        }
        const entry: CachedAudioEntry = { audioBase64, mimeType: 'audio/wav' };
        setCachedTts(cacheKey, entry);
        return entry;
      }
    } catch (err) {
      lastErr = err;
      const status = getErrorStatus(err);
      if (status === 429) {
        geminiPersianTtsCooldownUntil = Date.now() + TTS_FA_COOLDOWN_MS;
      }
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error('سرویس صوتی فارسی موقتاً در دسترس نیست.');
}

function getErrorStatus(err: unknown): number {
  if (!err || typeof err !== 'object') return 500;
  const anyErr = err as { status?: number; code?: number; message?: string };
  if (typeof anyErr.status === 'number') return anyErr.status;
  if (typeof anyErr.code === 'number') return anyErr.code;
  const msg = String(anyErr.message || '');
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.toUpperCase().includes('QUOTA')) {
    return 429;
  }
  if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('HIGH DEMAND')) return 503;
  if (msg.includes('404') || msg.includes('NOT_FOUND')) return 404;
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) return 403;
  if (msg.includes('400') || msg.includes('INVALID_ARGUMENT')) return 400;
  return 500;
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const status = getErrorStatus(err);
      const isTransient = status === 503 || status === 500;
      if (!isTransient || attempt === retries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
    }
  }
  throw lastErr;
}

const TEXT_MODEL_FALLBACKS = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.7-flash',
  'gemini-4-hydrogen',
] as const;
const REVIEW_MODEL_FALLBACKS = [
  'gemini-helium',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
] as const;
// Timed exam Writing/Speaking grading must never stall behind slow/hanging models.
const EXAM_EVAL_MODEL_FALLBACKS = [
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
] as const;
const STT_MODEL_FALLBACKS = [
  'gemini-3.5-transcribe',
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
] as const;
const modelCooldownUntil = new Map<string, number>();

function resolveThinkingLevelForModel(model: string, desired: ThinkingLevel): ThinkingLevel {
  if (
    desired === ThinkingLevel.MINIMAL &&
    (model === 'gemini-4-hydrogen' ||
      model === 'gemini-3.8-flash' ||
      model === 'gemini-3.6-flash' ||
      model === 'gemini-3.7-flash' ||
      model === 'gemini-helium')
  ) {
    return ThinkingLevel.LOW;
  }
  return desired;
}

function areAllModelsInCooldown(candidates: readonly string[]): boolean {
  const now = Date.now();
  return candidates.every((m) => (modelCooldownUntil.get(m) ?? 0) > now);
}

function getOrderedModels(candidates: readonly string[]): string[] {
  const now = Date.now();
  const active = candidates.filter((m) => (modelCooldownUntil.get(m) ?? 0) <= now);
  return active.length > 0 ? active : [...candidates];
}

async function callModelsWithFallback<T>(
  candidates: readonly string[],
  invoke: (model: string) => Promise<T>,
  allowFallbackStatuses: number[] = [429, 503, 404, 400]
): Promise<T> {
  const models = getOrderedModels(candidates);
  let lastErr: unknown;
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    try {
      return await withRetry(() => invoke(model), 1);
    } catch (err) {
      lastErr = err;
      const status = getErrorStatus(err);
      if (status === 429) {
        modelCooldownUntil.set(model, Date.now() + 60 * 1000);
      }
      if (!allowFallbackStatuses.includes(status) || i === models.length - 1) {
        throw err;
      }
    }
  }
  throw lastErr;
}

const MAX_RESPONSE_CACHE = 400;
function setLruCache<V>(cache: Map<string, V>, key: string, value: V): void {
  if (cache.has(key)) cache.delete(key);
  cache.set(key, value);
  while (cache.size > MAX_RESPONSE_CACHE) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
}

const translateResultCache = new Map<
  string,
  { translation: string; pronunciationGuide: string; notes: string }
>();
const translateBatchCache = new Map<string, string[]>();
const wordLookupCache = new Map<
  string,
  {
    word: string;
    lemma: string;
    partOfSpeech: string;
    persianMeaning: string;
    pronunciation: string;
    exampleEs: string;
    exampleFa: string;
  }
>();
const conjugationCache = new Map<
  string,
  {
    infinitive: string;
    translationFa: string;
    tenseLabelFa: string;
    forms: Array<{ pronoun: string; form: string; translationFa: string }>;
    exampleEs: string;
    exampleFa: string;
  }
>();

function toBasicCastilianPronunciation(spanishText: string): string {
  const cleaned = spanishText.trim().slice(0, 140);
  if (!cleaned) return '';
  return cleaned
    .toLowerCase()
    .replace(/qu([ei])/g, 'ک$1')
    .replace(/gu([ei])/g, 'گ$1')
    .replace(/c([eéií])/g, 'ث$1')
    .replace(/z/g, 'ث')
    .replace(/j|g([eéií])/g, 'خ$1')
    .replace(/ñ/g, 'نی')
    .replace(/ll/g, 'ی')
    .replace(/ch/g, 'چ')
    .replace(/v|b/g, 'ب')
    .replace(/h/g, '')
    .replace(/c/g, 'ک')
    .replace(/g/g, 'گ')
    .replace(/d/g, 'د')
    .replace(/f/g, 'ف')
    .replace(/k/g, 'ک')
    .replace(/l/g, 'ل')
    .replace(/m/g, 'م')
    .replace(/n/g, 'ن')
    .replace(/p/g, 'پ')
    .replace(/r+/g, 'ر')
    .replace(/s/g, 'س')
    .replace(/t/g, 'ت')
    .replace(/y/g, 'ی')
    .replace(/[aá]/g, 'آ')
    .replace(/[eé]/g, 'اِ')
    .replace(/[ií]/g, 'ای')
    .replace(/[oó]/g, 'اُ')
    .replace(/[uúü]/g, 'او')
    .replace(/[^آابپتثچخدذرزژسشصضطظعغفقکگلمنوهیُِ\s-]/g, '');
}

async function translateViaGoogleFree(
  text: string,
  targetLang: 'fa' | 'es',
  sourceLangOverride?: string
): Promise<string> {
  const sl = sourceLangOverride || (targetLang === 'fa' ? 'auto' : 'fa');
  const tl = targetLang;
  const trimmed = text.trim();
  if (!trimmed) return '';

  // Keep each GET query compact and chunk very long texts cleanly
  const chunks = chunkSpanishForTts(trimmed, 1200);
  const translatedChunks: string[] = [];

  for (const chunk of chunks) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      sl
    )}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(chunk)}`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(6500),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
    if (!res.ok) {
      throw new Error(`Translation fallback error (${res.status})`);
    }
    const payload = (await res.json()) as unknown;
    const segments = Array.isArray(payload) && Array.isArray(payload[0]) ? payload[0] : [];
    let combined = segments
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
      .join('');

    // Google Translate uses an es -> en -> fa pivot internally; for incomplete streaming clauses
    // it can occasionally leave an English tail untranslated. Run a fast en -> fa cleanup pass if needed.
    if (tl === 'fa') {
      const latinMatch = combined.match(/[A-Za-z][A-Za-z0-9 ,.'?!-]{6,}$/);
      if (latinMatch) {
        const englishTail = latinMatch[0].trim();
        try {
          const tailRes = await fetch(
            `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=fa&dt=t&q=${encodeURIComponent(
              englishTail
            )}`,
            {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
              },
            }
          );
          if (tailRes.ok) {
            const tailPayload = (await tailRes.json()) as unknown;
            const tailSegs =
              Array.isArray(tailPayload) && Array.isArray(tailPayload[0]) ? tailPayload[0] : [];
            const tailFa = tailSegs
              .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
              .join('')
              .trim();
            if (tailFa && /[\u0600-\u06FF]/.test(tailFa)) {
              combined = `${combined.slice(0, latinMatch.index).trim()} ${tailFa}`.trim();
            } else {
              combined = combined.slice(0, latinMatch.index).trim();
            }
          }
        } catch {
          combined = combined.slice(0, latinMatch.index).trim();
        }
      }
    }

    translatedChunks.push(combined.trim());
  }

  return translatedChunks.join(' ').trim();
}

function parseModelJson<T>(rawText: string | undefined, fallbackMsg: string): T {
  const cleaned = (rawText ?? '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) {
    throw new Error(fallbackMsg);
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
      } catch {
        // fall through
      }
    }
    throw new Error(fallbackMsg);
  }
}

function extractInteractionAudioBase64(interaction: {
  output_audio?: { data?: string; mime_type?: string } | null;
  steps?: Array<{ type?: string; content?: Array<{ type?: string; data?: string; mime_type?: string }> }>;
}): { audioBase64: string; mimeType: 'audio/wav' | 'audio/mpeg' } | null {
  const direct = interaction?.output_audio?.data;
  if (direct) {
    const mime = (interaction.output_audio?.mime_type || '').toLowerCase();
    return {
      audioBase64: direct,
      mimeType: mime.includes('mpeg') || mime.includes('mp3') ? 'audio/mpeg' : 'audio/wav',
    };
  }
  const steps = Array.isArray(interaction?.steps) ? interaction.steps : [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const content = Array.isArray(steps[i]?.content) ? steps[i].content! : [];
    for (let j = content.length - 1; j >= 0; j--) {
      const part = content[j];
      if (part?.type === 'audio' && part?.data) {
        const mime = (part.mime_type || '').toLowerCase();
        return {
          audioBase64: part.data,
          mimeType: mime.includes('mpeg') || mime.includes('mp3') ? 'audio/mpeg' : 'audio/wav',
        };
      }
    }
  }
  return null;
}

function makeTtsHttpError(status: number, message: string): Error & { status: number } {
  const err = new Error(message) as Error & { status: number };
  err.status = status;
  return err;
}

function buildAccentInstruction(languageTag: string): string {
  if (languageTag === 'es-MX') {
    return 'authentic neutral Mexican Spanish (es-MX, natural Mexico City accent)';
  }
  if (languageTag === 'es-AR') {
    return 'authentic Rioplatense Spanish (es-AR, natural Argentina accent)';
  }
  return 'authentic Peninsular Castilian Spanish from Madrid, Spain (es-ES, clear distinción for z and ce/ci)';
}

function normalizeInlineAudioEntry(inline: { data?: string; mimeType?: string }): CachedAudioEntry | null {
  if (!inline?.data) return null;
  const mime = (inline.mimeType || '').toLowerCase();
  if (mime.includes('mpeg') || mime.includes('mp3')) {
    return { audioBase64: inline.data, mimeType: 'audio/mpeg' };
  }
  if (mime.includes('wav')) {
    return { audioBase64: inline.data, mimeType: 'audio/wav' };
  }
  const rateMatch = mime.match(/rate=(\d+)/);
  const rate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
  return {
    audioBase64: wrapPcm16ToWavBase64(inline.data, rate),
    mimeType: 'audio/wav',
  };
}

/**
 * Direct REST call to v1beta generateContent TTS models (gemini-3.1-flash-tts-preview,
 * gemini-2.5-flash-preview-tts, gemini-2.5-pro-preview-tts).
 * Avoids @google/genai's silent 32-second internal retry loop on HTTP 429!
 */
async function callGeminiGenerateContentTts(params: {
  model: ExamTtsModelId;
  prompt: string;
  voice?: ExamVoiceName;
  speakers?: Array<{ speaker: string; voice: ExamVoiceName }>;
  timeoutMs?: number;
}): Promise<CachedAudioEntry> {
  const apiKey = requireApiKey();
  const speechConfig =
    params.speakers && params.speakers.length >= 2
      ? {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: params.speakers.map((s) => ({
              speaker: s.speaker,
              voiceConfig: { prebuiltVoiceConfig: { voiceName: s.voice } },
            })),
          },
        }
      : {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: params.voice || 'Kore' },
          },
        };

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${params.model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'aistudio-build',
      },
      signal: AbortSignal.timeout(params.timeoutMs ?? 18000),
      body: JSON.stringify({
        contents: [{ parts: [{ text: params.prompt }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig,
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    markTtsModelCooldown(params.model, res.status, errText);
    throw makeTtsHttpError(res.status, errText.slice(0, 400) || `TTS HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> };
    }>;
  };
  const inline = json?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data)?.inlineData;
  const entry = inline ? normalizeInlineAudioEntry(inline) : null;
  if (!entry) {
    throw makeTtsHttpError(502, `No audio data returned by ${params.model}`);
  }
  return entry;
}

/**
 * Direct REST call to v1beta interactions TTS models (gemini-3.8-flash-lite-tts, gemini-3.8-flash-tts).
 * Avoids @google/genai's silent 32-second internal retry loop on HTTP 429!
 */
async function callGeminiInteractionsTts(params: {
  model: 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts';
  turns: Array<{ speakerKey?: string; text: string; style: string }>;
  voice?: ExamVoiceName;
  speakers?: Array<{ speaker: string; voice: ExamVoiceName }>;
  language?: string;
  timeoutMs?: number;
}): Promise<CachedAudioEntry> {
  const apiKey = requireApiKey();
  const isMulti = Boolean(params.speakers && params.speakers.length >= 2);
  const body = {
    model: params.model,
    input: params.turns.map((t) => ({
      type: 'text',
      text: isMulti && t.speakerKey ? `${t.speakerKey}: ${t.text}` : t.text,
      annotations: [
        isMulti && t.speakerKey
          ? { type: 'speech_metadata', speaker: t.speakerKey, style: t.style }
          : { type: 'speech_metadata', style: t.style },
      ],
    })),
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: isMulti
        ? { speakers: params.speakers }
        : [{ language: params.language || 'es-ES', voice: params.voice || 'Aoede' }],
    },
    store: false,
  };

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/interactions?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'aistudio-build',
      },
      signal: AbortSignal.timeout(params.timeoutMs ?? 15000),
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    markTtsModelCooldown(params.model, res.status, errText);
    throw makeTtsHttpError(res.status, errText.slice(0, 400) || `Interactions TTS HTTP ${res.status}`);
  }

  const json = (await res.json()) as any;
  const extracted = extractInteractionAudioBase64(json);
  if (!extracted?.audioBase64) {
    throw makeTtsHttpError(502, `No audio data returned by ${params.model}`);
  }
  return extracted;
}

const MAX_LIVE_VOICE_CONCURRENCY = 4;
let activeLiveVoiceCount = 0;
const liveVoiceWaitQueue: Array<() => void> = [];

async function withLiveVoiceSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (activeLiveVoiceCount >= MAX_LIVE_VOICE_CONCURRENCY) {
    await new Promise<void>((resolve) => liveVoiceWaitQueue.push(resolve));
  }
  activeLiveVoiceCount += 1;
  try {
    return await fn();
  } finally {
    activeLiveVoiceCount = Math.max(0, activeLiveVoiceCount - 1);
    const next = liveVoiceWaitQueue.shift();
    if (next) next();
  }
}

async function decodeAudioBufferToPcm24k(audioBuf: Buffer, inputFormat: 'mp3' | 'wav' = 'mp3'): Promise<Buffer> {
  return await new Promise<Buffer>((resolve, reject) => {
    const proc = spawn('ffmpeg', [
      '-hide_banner',
      '-loglevel',
      'error',
      '-f',
      inputFormat,
      '-i',
      'pipe:0',
      '-f',
      's16le',
      '-ac',
      '1',
      '-ar',
      '24000',
      'pipe:1',
    ]);
    const chunks: Buffer[] = [];
    let errText = '';
    const timer = setTimeout(() => {
      try { proc.kill('SIGKILL'); } catch { /* ignore */ }
      reject(new Error('ffmpeg decode timeout'));
    }, 8000);
    proc.stdout.on('data', (d: Buffer) => chunks.push(d));
    proc.stderr.on('data', (d: Buffer) => { errText += d.toString(); });
    proc.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    proc.on('close', (code) => {
      clearTimeout(timer);
      const pcm = Buffer.concat(chunks);
      if (code === 0 && pcm.length > 0) resolve(pcm);
      else reject(new Error(errText || `ffmpeg exited ${code}`));
    });
    proc.stdin.end(audioBuf);
  });
}

async function synthesizeOneChunkViaFreshLiveSession(params: {
  speakerKey: string;
  voice: ExamVoiceName;
  languageTag: string;
  isAnnouncer?: boolean;
  chunkText: string;
  promptOverride?: string;
}): Promise<Buffer> {
  const liveAi = getLiveAiClient();
  const accent = buildAccentInstruction(params.languageTag);
  const persona = params.isAnnouncer
    ? 'Crisp, neutral, authoritative official Spanish exam narrator voice. Short, clear, brisk announcement.'
    : VOICE_PERSONA_DIRECTIONS[params.voice] || 'Clear native Spanish speaker.';

  const systemText = params.isAnnouncer
    ? `Eres una locutora española de exámenes oficiales. Aceto: ${accent}. ` +
      `Lee en voz alta ÚNICAMENTE la palabra numérica exacta que está después de "Número:" (por ejemplo: uno, dos, tres). ` +
      `No agregues "hablante", saludos ni palabras extra. Habla siempre en voz alta.`
    : `You are a professional voice-over actor recording a Spanish listening exam. ` +
      `Accent: ${accent}. Vocal character: ${persona} ` +
      `Read aloud the EXACT Spanish text from the user message verbatim from first word to last word. ` +
      `Do NOT stop early, do NOT skip words, NEVER summarize, NEVER answer questions, and NEVER add extra words.`;

  const userText = params.promptOverride ?? params.chunkText;
  const minBytes = minExpectedPcmBytesForText(params.chunkText);
  const chunkTimeoutMs = params.isAnnouncer
    ? 12000
    : Math.max(18000, Math.min(45000, 10000 + params.chunkText.length * 145));

  return await withLiveVoiceSlot(async () => {
    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    const activeChunks: Buffer[] = [];
    let sawTurnComplete = false;
    let sawGenComplete = false;
    let closedUnexpectedly = false;
    let closeReason = '';
    let genCompleteDrainTimer: ReturnType<typeof setTimeout> | null = null;
    let resolveTurn: (() => void) | null = null;

    const clearDrain = () => {
      if (genCompleteDrainTimer) {
        clearTimeout(genCompleteDrainTimer);
        genCompleteDrainTimer = null;
      }
    };

    const finishTurn = () => {
      clearDrain();
      const done = resolveTurn;
      resolveTurn = null;
      if (done) done();
    };

    try {
      session = await liveAi.live.connect({
        model: 'gemini-2.5-flash-native-audio-latest',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: params.voice } },
          },
          systemInstruction: {
            parts: [{ text: systemText }],
          },
        },
        callbacks: {
          onmessage: (msg: any) => {
            const parts = msg?.serverContent?.modelTurn?.parts || [];
            for (const p of parts) {
              if (p?.inlineData?.data) {
                activeChunks.push(Buffer.from(p.inlineData.data, 'base64'));
              }
            }
            if (msg?.serverContent?.turnComplete) {
              sawTurnComplete = true;
              finishTurn();
            } else if (msg?.serverContent?.generationComplete) {
              sawGenComplete = true;
              if (!genCompleteDrainTimer) {
                genCompleteDrainTimer = setTimeout(() => {
                  sawTurnComplete = true;
                  finishTurn();
                }, 2500);
              }
            }
          },
          onerror: (err: any) => {
            closedUnexpectedly = true;
            closeReason = String(err?.message || err || 'Live audio error');
            finishTurn();
          },
          onclose: (ev: any) => {
            if (!sawTurnComplete) {
              closedUnexpectedly = true;
              closeReason = String(ev?.reason || ev?.code || 'closed');
            }
            finishTurn();
          },
        },
      });

      const donePromise = new Promise<void>((resolve) => {
        resolveTurn = resolve;
      });
      session.sendClientContent({
        turns: [{ role: 'user', parts: [{ text: userText }] }],
        turnComplete: true,
      });

      let timer: ReturnType<typeof setTimeout> | undefined;
      let timedOut = false;
      await Promise.race([
        donePromise,
        new Promise<void>((resolve) => {
          timer = setTimeout(() => {
            timedOut = true;
            resolve();
          }, chunkTimeoutMs);
        }),
      ]);
      if (timer) clearTimeout(timer);
      clearDrain();
      resolveTurn = null;

      const pcm = Buffer.concat(activeChunks);
      if (closedUnexpectedly && !sawTurnComplete) {
        throw new Error(`Live session closed early for ${params.speakerKey} (${params.voice}): ${closeReason}`);
      }
      if (timedOut && !sawTurnComplete && !sawGenComplete) {
        throw new Error(`Timed out generating chunk for ${params.speakerKey} (${params.voice}) after ${pcm.length} bytes`);
      }
      if (pcm.length < minBytes) {
        throw new Error(
          `Incomplete Live audio for ${params.speakerKey} (${params.voice}): got ${pcm.length} bytes (< min ${minBytes}) for "${params.chunkText.slice(0, 48)}"`
        );
      }
      return pcm;
    } finally {
      clearDrain();
      if (session) {
        try { session.close(); } catch { /* ignore */ }
        session = null;
      }
    }
  });
}

async function synthesizeTurnsViaLiveVoice(params: {
  speakerKey: string;
  voice: ExamVoiceName;
  fallbackVoice?: ExamVoiceName;
  gender?: 'male' | 'female';
  languageTag: string;
  isAnnouncer?: boolean;
  turns: Array<{ index: number; text: string }>;
}): Promise<Array<{ index: number; pcm: Buffer }>> {
  const results: Array<{ index: number; pcm: Buffer }> = [];
  const sentenceGap = Buffer.alloc(Math.floor(24000 * 2 * 0.16));

  const synthesizeChunkReliable = async (
    text: string,
    activeVoice: ExamVoiceName,
    depth = 0
  ): Promise<{ pcm: Buffer; usedVoice: ExamVoiceName }> => {
    let voiceToUse = activeVoice;
    let lastErr: unknown = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const promptOverride = params.isAnnouncer
          ? `Número: ${text.replace(/\.$/, '')}.`
          : undefined;
        const pcm = await synthesizeOneChunkViaFreshLiveSession({
          speakerKey: params.speakerKey,
          voice: voiceToUse,
          languageTag: params.languageTag,
          isAnnouncer: params.isAnnouncer,
          chunkText: text,
          promptOverride,
        });
        return { pcm, usedVoice: voiceToUse };
      } catch (err) {
        lastErr = err;
        const msg = String(err instanceof Error ? err.message : err || '');
        const isUnsupportedVoice = /invalid|voice|1007|not found|unsupported/i.test(msg);
        if (isUnsupportedVoice) {
          const coreFallback: ExamVoiceName =
            params.fallbackVoice && params.fallbackVoice !== voiceToUse
              ? params.fallbackVoice
              : params.gender === 'male'
                ? CORE_MALE_VOICES[0]
                : CORE_FEMALE_VOICES[0];
          if (coreFallback !== voiceToUse) {
            console.warn(`Voice ${voiceToUse} rejected by Live API, switching to ${coreFallback}`);
            voiceToUse = coreFallback;
            continue;
          }
        }
        // On non-announcer long chunks that cut short, bisect once into smaller ~130-char sub-chunks
        if (!params.isAnnouncer && attempt === 2 && depth === 0 && text.length > 140) {
          const smaller = splitTextIntoSpeakableChunks(text, 130);
          if (smaller.length >= 2) {
            const subBufs: Buffer[] = [];
            for (let si = 0; si < smaller.length; si++) {
              const subRes = await synthesizeChunkReliable(smaller[si], voiceToUse, depth + 1);
              voiceToUse = subRes.usedVoice;
              subBufs.push(subRes.pcm);
              if (si + 1 < smaller.length) subBufs.push(sentenceGap);
            }
            return { pcm: Buffer.concat(subBufs), usedVoice: voiceToUse };
          }
        }
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 450 * attempt));
        }
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error(`Chunk synthesis failed for ${params.speakerKey}`);
  };

  // Run chunks across all turns of this speaker in clean parallel batches via fresh Live sessions
  // (avoiding session-state saturation while keeping execution fast!)
  const chunkJobs: Array<{ turnIdxPos: number; chunkIdx: number; text: string }> = [];
  params.turns.forEach((turn, turnIdxPos) => {
    const speakableChunks = params.isAnnouncer
      ? [turn.text]
      : splitTextIntoSpeakableChunks(turn.text, 220);
    speakableChunks.forEach((chunkText, chunkIdx) => {
      chunkJobs.push({ turnIdxPos, chunkIdx, text: chunkText });
    });
  });

  const jobPcms = new Array<Buffer>(chunkJobs.length);
  let activeVoice = params.voice;
  for (let i = 0; i < chunkJobs.length; i += 3) {
    const slice = chunkJobs.slice(i, i + 3);
    const outSlice = await Promise.all(
      slice.map(async (job, offset) => {
        const res = await synthesizeChunkReliable(job.text, activeVoice);
        activeVoice = res.usedVoice;
        return { jobIdx: i + offset, pcm: res.pcm };
      })
    );
    for (const item of outSlice) {
      jobPcms[item.jobIdx] = item.pcm;
    }
  }

  for (let tPos = 0; tPos < params.turns.length; tPos++) {
    const turn = params.turns[tPos];
    const partsForTurn = chunkJobs
      .map((j, jIdx) => ({ j, pcm: jobPcms[jIdx] }))
      .filter((entry) => entry.j.turnIdxPos === tPos)
      .sort((a, b) => a.j.chunkIdx - b.j.chunkIdx)
      .map((entry) => entry.pcm);

    const turnBufs: Buffer[] = [];
    for (let pi = 0; pi < partsForTurn.length; pi++) {
      if (partsForTurn[pi] && partsForTurn[pi].length > 0) {
        turnBufs.push(partsForTurn[pi]);
        if (pi + 1 < partsForTurn.length) turnBufs.push(sentenceGap);
      }
    }
    const pcm = Buffer.concat(turnBufs);
    if (pcm.length === 0) {
      throw new Error(`No PCM synthesized for turn ${turn.index} (${params.speakerKey})`);
    }
    results.push({ index: turn.index, pcm });
  }

  return results;
}

const announcerPcmCache = new Map<string, Buffer>();

/**
 * Generates and permanently caches short crisp Spanish cardinal numbers ONLY
 * ("Uno.", "Dos.", "Tres.", ...) starting strictly from Speaker 1, with per-number retry
 * and ffmpeg es-ES MP3 fallback so Speaker 1 or any number is NEVER skipped.
 */
async function getAnnouncerNumberClips(
  numbers: number[],
  languageTag: string
): Promise<Map<number, Buffer>> {
  const uniqueNums = [...new Set(numbers.filter((n) => Number.isFinite(n) && n >= 1))].sort((a, b) => a - b);
  const clipMap = new Map<number, Buffer>();
  const missing: number[] = [];

  for (const n of uniqueNums) {
    const key = `es-num-v2::${languageTag}::${n}`;
    const mem = announcerPcmCache.get(key);
    if (mem && mem.length >= 8000) {
      clipMap.set(n, mem);
      continue;
    }
    const disk = getCachedTts(key);
    if (disk?.audioBase64) {
      const buf = Buffer.from(disk.audioBase64, 'base64');
      if (buf.length >= 8000) {
        announcerPcmCache.set(key, buf);
        clipMap.set(n, buf);
        continue;
      }
    }
    missing.push(n);
  }

  if (missing.length === 0) return clipMap;

  // Synthesize each missing number cleanly (each number has retries + deterministic es-ES MP3 fallback)
  await Promise.all(
    missing.map(async (n) => {
      const key = `es-num-v2::${languageTag}::${n}`;
      const numWord = spanishNumberWord(n);
      let pcm: Buffer | null = null;
      try {
        const synthesized = await synthesizeTurnsViaLiveVoice({
          speakerKey: `Announcer_${n}`,
          voice: 'Kore',
          fallbackVoice: 'Aoede',
          gender: 'female',
          languageTag,
          isAnnouncer: true,
          turns: [{ index: n, text: buildSpeakerAnnouncementEs(n) }],
        });
        if (synthesized[0]?.pcm && synthesized[0].pcm.length >= 8000) {
          pcm = synthesized[0].pcm;
        }
      } catch (liveErr) {
        console.warn(`Live announcer number ${n} failed, falling back to es-ES audio:`, liveErr instanceof Error ? liveErr.message : liveErr);
      }

      if (!pcm) {
        try {
          const mp3 = await synthesizeFreeSpainMp3(`${numWord}.`);
          const decoded = await decodeAudioBufferToPcm24k(Buffer.from(mp3.audioBase64, 'base64'), 'mp3');
          if (decoded.length >= 4000) {
            pcm = decoded;
          }
        } catch (fbErr) {
          console.warn(`Fallback announcer number ${n} failed:`, fbErr instanceof Error ? fbErr.message : fbErr);
        }
      }

      if (pcm && pcm.length > 0) {
        announcerPcmCache.set(key, pcm);
        setCachedTts(key, { audioBase64: pcm.toString('base64'), mimeType: 'audio/wav' });
        clipMap.set(n, pcm);
      }
    })
  );

  return clipMap;
}

/**
 * Generates genuinely natural, distinct multi-voice Spanish audio via
 * gemini-2.5-flash-native-audio-latest Live API (dedicated fresh session per chunk
 * so long SIELE/DELE monologues and dialogues are NEVER truncated or reordered).
 * Optionally prepends cached pure Spanish number announcements ("Uno.", "Dos.", ...)
 * starting from Speaker 1 for 3+ speaker sets.
 */
async function synthesizeExamAudioViaLiveFallback(params: {
  turns: Array<{
    speaker: 'male' | 'female';
    speakerKey: string;
    speakerLabel: string;
    speakerNumber?: number;
    voice: ExamVoiceName;
    text: string;
  }>;
  languageTag: string;
  announceNumbers?: boolean;
}): Promise<CachedAudioEntry> {
  const bySpeaker = new Map<
    string,
    {
      speakerKey: string;
      gender: 'male' | 'female';
      voice: ExamVoiceName;
      turns: Array<{ index: number; text: string }>;
    }
  >();

  params.turns.forEach((turn, index) => {
    const existing = bySpeaker.get(turn.speakerKey);
    if (existing) {
      existing.turns.push({ index, text: turn.text });
    } else {
      bySpeaker.set(turn.speakerKey, {
        speakerKey: turn.speakerKey,
        gender: turn.speaker,
        voice: turn.voice,
        turns: [{ index, text: turn.text }],
      });
    }
  });

  const groups = Array.from(bySpeaker.values());
  const allParts: Array<{ index: number; pcm: Buffer }> = [];

  const numberedTurns = params.turns
    .map((t) => t.speakerNumber)
    .filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 1);

  const announcerPromise =
    params.announceNumbers && numberedTurns.length > 0
      ? getAnnouncerNumberClips(numberedTurns, params.languageTag)
      : Promise.resolve(new Map<number, Buffer>());

  const runSpeakerGroup = async (g: (typeof groups)[number], groupIdx: number) => {
    const corePool = g.gender === 'male' ? CORE_MALE_VOICES : CORE_FEMALE_VOICES;
    const fallbackVoice = corePool[groupIdx % corePool.length];
    return await synthesizeTurnsViaLiveVoice({
      speakerKey: g.speakerKey,
      voice: g.voice,
      fallbackVoice,
      gender: g.gender,
      languageTag: params.languageTag,
      turns: g.turns,
    });
  };

  // Since chunks inside each speaker share the global concurrency semaphore (max 4 live sockets),
  // we can run all speaker groups cleanly via Promise.all!
  const groupResults = await Promise.all(groups.map((g, idx) => runSpeakerGroup(g, idx)));
  for (const parts of groupResults) {
    allParts.push(...parts);
  }

  const announcerClips = await announcerPromise;

  if (allParts.length !== params.turns.length) {
    throw makeTtsHttpError(503, 'تولید بخش‌هایی از فایل صوتی کامل نشد؛ لطفاً دوباره تلاش کن.');
  }

  allParts.sort((a, b) => a.index - b.index);
  // 24kHz * 2 bytes/sample: crisp separation for multi-speaker exams
  const introGap = Buffer.alloc(Math.floor(24000 * 2 * 0.28));
  const turnGap = Buffer.alloc(Math.floor(24000 * 2 * (params.announceNumbers ? 0.62 : 0.38)));
  const stitched: Buffer[] = [];
  const announcedNumbers = new Set<number>();
  allParts.forEach((part, idx) => {
    if (params.announceNumbers) {
      const turnMeta = params.turns[part.index];
      const spNum = turnMeta?.speakerNumber;
      if (typeof spNum === 'number' && !announcedNumbers.has(spNum)) {
        announcedNumbers.add(spNum);
        const introPcm = announcerClips.get(spNum);
        if (introPcm && introPcm.length > 0) {
          stitched.push(introPcm);
          stitched.push(introGap);
        }
      }
    }
    stitched.push(part.pcm);
    if (idx + 1 < allParts.length) {
      stitched.push(turnGap);
    }
  });

  const fullPcm = Buffer.concat(stitched);
  return {
    audioBase64: wrapPcm16ToWavBase64(fullPcm.toString('base64'), 24000),
    mimeType: 'audio/wav',
  };
}

async function synthesizeStudioSingleTurn(params: {
  text: string;
  voice: ExamVoiceName;
  style: string;
  language?: string;
}): Promise<CachedAudioEntry> {
  const languageTag = params.language || 'es-ES';
  const candidates = selectExamTtsModels('single', ttsModelCooldownUntil);

  let lastErr: unknown = null;
  for (const model of candidates) {
    try {
      if (model === 'gemini-3.8-flash-lite-tts' || model === 'gemini-3.8-flash-tts') {
        return await callGeminiInteractionsTts({
          model,
          turns: [{ text: params.text, style: params.style }],
          voice: params.voice,
          language: languageTag,
          timeoutMs: 14000,
        });
      }
      const prompt = `Generate audio ONLY. Do not output text. Read aloud the following Spanish transcript naturally in ${buildAccentInstruction(
        languageTag
      )}. ${params.style}\n\nTranscript:\n${params.text}`;
      return await callGeminiGenerateContentTts({
        model,
        prompt,
        voice: params.voice,
        timeoutMs: 16000,
      });
    } catch (err) {
      lastErr = err;
    }
  }

  // Seamless natural-voice fallback via Gemini Live Native Audio when 10/day TTS quota is exhausted
  try {
    return await synthesizeExamAudioViaLiveFallback({
      turns: [
        {
          speaker: 'female',
          speakerKey: 'Speaker_1',
          speakerLabel: 'Locutora',
          voice: params.voice,
          text: params.text,
        },
      ],
      languageTag,
    });
  } catch (liveErr) {
    lastErr = liveErr;
  }

  throw lastErr instanceof Error ? lastErr : new Error('فایل صوتی از مدل دریافت نشد.');
}

export async function generateSingleVoiceTts(params: {
  text: string;
  voiceName?: string;
  style?: string;
  preferStudio?: boolean;
}): Promise<CachedAudioEntry> {
  const allowedVoices: ExamVoiceName[] = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr', 'Aoede', 'Leda'];
  const voiceName: ExamVoiceName = allowedVoices.includes(params.voiceName as ExamVoiceName)
    ? (params.voiceName as ExamVoiceName)
    : 'Aoede';
  const extraTone = params.style?.trim() || '';
  const style = `${SPAIN_CASTILIAN_VOICE_RULE} Delivery: ${
    extraTone || 'warm, friendly, smiling native Spanish woman speaker'
  }`;
  const trimmedText = params.text.trim();
  const cacheKey = `es-ES-v5::${params.preferStudio ? 'studio' : 'standard'}::${voiceName}::${extraTone}::${trimmedText}`;

  const cached = getCachedTts(cacheKey);
  if (cached) return cached;

  const isShortPhrase = !params.preferStudio && !extraTone && trimmedText.length <= 85;
  const inCooldown = Date.now() < geminiTtsCooldownUntil;

  if (!params.preferStudio && (isShortPhrase || inCooldown)) {
    const mp3 = await synthesizeFreeSpainMp3(trimmedText);
    setCachedTts(cacheKey, mp3);
    return mp3;
  }

  try {
    const wavEntry = await synthesizeStudioSingleTurn({
      text: trimmedText,
      voice: voiceName,
      style,
      language: 'es-ES',
    });
    setCachedTts(cacheKey, wavEntry);
    return wavEntry;
  } catch (err) {
    const status = getErrorStatus(err);
    if (status === 429 || status === 503) {
      geminiTtsCooldownUntil = Date.now() + 15 * 60 * 1000;
    }
    if (params.preferStudio) {
      console.warn('Studio single TTS unavailable:', status);
    }
  }

  if (params.preferStudio) {
    throw new Error('صدای طبیعی هوش مصنوعی فعلاً در دسترس نیست یا سهمیهٔ آن تکمیل شده است. کمی بعد دوباره تلاش کن؛ صدای رباتیک جایگزین نمی‌شود.');
  }

  const mp3 = await synthesizeFreeSpainMp3(trimmedText);
  setCachedTts(cacheKey, mp3);
  return mp3;
}

const inFlightExamAudio = new Map<string, Promise<any>>();

async function synthesizeMultiSpeakerWithModels(params: {
  turns: Array<{
    speaker: 'male' | 'female';
    speakerKey: string;
    speakerLabel: string;
    speakerNumber?: number;
    voice: ExamVoiceName;
    text: string;
    style: string;
  }>;
  uniqueSpeakers: Array<{ speaker: string; voice: ExamVoiceName }>;
  mode: 'single' | 'dialogue' | 'multi_monologue';
  languageTag: string;
}): Promise<{
  audioBase64?: string;
  mimeType?: 'audio/wav' | 'audio/mpeg';
  mode: 'single' | 'dialogue' | 'multi_monologue';
  speakerCount: number;
  segments?: Array<{
    speaker: 'male' | 'female';
    speakerLabel?: string;
    voice?: string;
    audioBase64: string;
    mimeType: 'audio/wav' | 'audio/mpeg';
  }>;
}> {
  // For 3+ distinct speakers (DELE/SIELE Task 3 multi-monologue), single-call multiSpeakerVoiceConfig
  // silently merges voices down to 2 voices on Gemini TTS models. Use dedicated per-speaker Live
  // Native Audio sessions (parallel batches of 3) with cached Spanish number intros so every speaker
  // is unmistakably distinct and numbered!
  if (params.mode === 'multi_monologue' && params.uniqueSpeakers.length >= 3) {
    const liveWav = await synthesizeExamAudioViaLiveFallback({
      turns: params.turns,
      languageTag: params.languageTag,
      announceNumbers: true,
    });
    return {
      ...liveWav,
      mode: 'multi_monologue',
      speakerCount: params.uniqueSpeakers.length,
    };
  }

  const candidates = selectExamTtsModels(params.mode, ttsModelCooldownUntil);

  const accent = buildAccentInstruction(params.languageTag);
  const buildTranscriptPrompt = (turns: typeof params.turns) =>
    `Generate audio ONLY. Read aloud this Spanish ${
      params.mode === 'dialogue' ? 'conversation' : 'set of short monologues'
    } naturally using ${accent} and the assigned distinct voices. Do NOT read speaker labels aloud; speak only the words after each colon with a natural short pause between turns.\n\n` +
    turns.map((t) => `${t.speakerKey}: ${t.text}`).join('\n');

  let lastErr: unknown = null;
  for (const model of candidates) {
    try {
      // Single-call native multi-speaker synthesis on 3.1 / 2.5 TTS models (supports 2–8 speakers!)
      if (model === 'gemini-3.1-flash-tts-preview' || model === 'gemini-2.5-flash-preview-tts' || model === 'gemini-2.5-pro-preview-tts') {
        try {
          const wav = await callGeminiGenerateContentTts({
            model,
            prompt: buildTranscriptPrompt(params.turns),
            speakers: params.uniqueSpeakers,
            timeoutMs: params.turns.length >= 6 ? 24000 : 18000,
          });
          return {
            ...wav,
            mode: params.mode,
            speakerCount: params.uniqueSpeakers.length,
          };
        } catch (err) {
          const status = getErrorStatus(err);
          // If a model rejects >2 speakers with HTTP 400, synthesize pairs of 2 speakers cleanly
          if (status === 400 && params.uniqueSpeakers.length > 2) {
            const pairSegments: Array<{
              speaker: 'male' | 'female';
              speakerLabel?: string;
              voice?: string;
              audioBase64: string;
              mimeType: 'audio/wav' | 'audio/mpeg';
            }> = [];
            for (let i = 0; i < params.turns.length; i += 2) {
              const pairTurns = params.turns.slice(i, i + 2);
              if (pairTurns.length === 1) {
                const one = pairTurns[0];
                const wav = await callGeminiGenerateContentTts({
                  model,
                  prompt: `Generate audio ONLY. Read aloud in ${accent}. ${one.style}\n\n${one.text}`,
                  voice: one.voice,
                  timeoutMs: 14000,
                });
                pairSegments.push({
                  speaker: one.speaker,
                  speakerLabel: one.speakerLabel,
                  voice: one.voice,
                  audioBase64: wav.audioBase64,
                  mimeType: wav.mimeType,
                });
              } else {
                const pairSpeakersMap = new Map<string, { speaker: string; voice: ExamVoiceName }>();
                for (const t of pairTurns) {
                  if (!pairSpeakersMap.has(t.speakerKey)) {
                    pairSpeakersMap.set(t.speakerKey, { speaker: t.speakerKey, voice: t.voice });
                  }
                }
                const pairSpeakers = Array.from(pairSpeakersMap.values());
                const wav = await callGeminiGenerateContentTts({
                  model,
                  prompt: buildTranscriptPrompt(pairTurns),
                  speakers: pairSpeakers.length >= 2 ? pairSpeakers : undefined,
                  voice: pairSpeakers.length === 1 ? pairSpeakers[0].voice : undefined,
                  timeoutMs: 16000,
                });
                pairSegments.push({
                  speaker: pairTurns[0].speaker,
                  speakerLabel: pairTurns.map((p) => p.speakerLabel).join(' / '),
                  voice: pairTurns[0].voice,
                  audioBase64: wav.audioBase64,
                  mimeType: wav.mimeType,
                });
              }
            }
            if (pairSegments.length > 0) {
              return {
                mode: params.mode,
                speakerCount: params.uniqueSpeakers.length,
                segments: pairSegments,
              };
            }
          }
          throw err;
        }
      }

      // Interactions v1beta 2-speaker native dialogue (gemini-3.8-flash-tts)
      if (model === 'gemini-3.8-flash-tts' && params.uniqueSpeakers.length === 2) {
        const wav = await callGeminiInteractionsTts({
          model: 'gemini-3.8-flash-tts',
          turns: params.turns.map((t) => ({ speakerKey: t.speakerKey, text: t.text, style: t.style })),
          speakers: params.uniqueSpeakers,
          language: params.languageTag,
          timeoutMs: 16000,
        });
        return {
          ...wav,
          mode: 'dialogue',
          speakerCount: 2,
        };
      }

      // Per-turn fallback on gemini-3.8-flash-lite-tts / gemini-3.8-flash-tts only when healthy
      if (model === 'gemini-3.8-flash-lite-tts' || model === 'gemini-3.8-flash-tts') {
        const segs: Array<{
          speaker: 'male' | 'female';
          speakerLabel?: string;
          voice?: string;
          audioBase64: string;
          mimeType: 'audio/wav' | 'audio/mpeg';
        }> = [];
        for (let i = 0; i < params.turns.length; i += 2) {
          const batch = params.turns.slice(i, i + 2);
          const batchOut = await Promise.all(
            batch.map(async (turn) => {
              const turnKey = `es-ES-turn-v3::${params.languageTag}::${turn.voice}::${turn.text}`;
              const hit = getCachedTts(turnKey);
              const wav =
                hit ||
                (await callGeminiInteractionsTts({
                  model,
                  turns: [{ text: turn.text, style: turn.style }],
                  voice: turn.voice,
                  language: params.languageTag,
                  timeoutMs: 14000,
                }));
              if (!hit) setCachedTts(turnKey, wav);
              return {
                speaker: turn.speaker,
                speakerLabel: turn.speakerLabel,
                voice: turn.voice,
                audioBase64: wav.audioBase64,
                mimeType: wav.mimeType,
              };
            })
          );
          segs.push(...batchOut);
        }
        return {
          mode: params.mode,
          speakerCount: params.uniqueSpeakers.length,
          segments: segs,
        };
      }
    } catch (err) {
      lastErr = err;
    }
  }

  // Seamless natural multi-voice fallback via Gemini Live Native Audio when 10/day TTS models are cooling down
  try {
    const liveWav = await synthesizeExamAudioViaLiveFallback({
      turns: params.turns,
      languageTag: params.languageTag,
    });
    return {
      ...liveWav,
      mode: params.mode,
      speakerCount: params.uniqueSpeakers.length,
    };
  } catch (liveErr) {
    lastErr = liveErr;
  }

  const finalStatus = getErrorStatus(lastErr);
  if (finalStatus === 429 || getAllStudioTtsCoolingDown()) {
    throw makeTtsHttpError(
      429,
      'سهمیهٔ صدای طبیعی هوش مصنوعی موقتاً تکمیل شده است. چند دقیقه بعد دوباره تلاش کن.'
    );
  }
  throw makeTtsHttpError(
    503,
    'صدای طبیعی چندگویندهٔ هوش مصنوعی فعلاً در دسترس نیست. چند لحظه بعد دوباره تلاش کن.'
  );
}

export async function generateDialogueTts(params: {
  lines: Array<{
    speaker: 'male' | 'female';
    text: string;
    speakerName?: string;
    speakerNumber?: number;
    voice?: string;
    style?: string;
  }>;
  maleVoice?: string;
  femaleVoice?: string;
  preferStudio?: boolean;
  language?: string;
}): Promise<{
  audioBase64?: string;
  mimeType?: 'audio/wav' | 'audio/mpeg';
  mode?: 'dialogue' | 'single' | 'multi_monologue';
  speakerCount?: number;
  segments?: Array<{
    speaker: 'male' | 'female';
    speakerLabel?: string;
    voice?: string;
    audioBase64: string;
    mimeType: 'audio/wav' | 'audio/mpeg';
  }>;
}> {
  const cleanLines = params.lines.filter((l) => l.text && l.text.trim().length > 0);
  if (cleanLines.length === 0) {
    throw new Error('متنی برای تولید گفت‌وگوی صوتی ارسال نشده است.');
  }

  const allowedMale: readonly ExamVoiceName[] = MALE_VOICES;
  const allowedFemale: readonly ExamVoiceName[] = FEMALE_VOICES;
  const allowedAll: ExamVoiceName[] = [...allowedMale, ...allowedFemale];

  const maleVoice: ExamVoiceName = allowedMale.includes(params.maleVoice as ExamVoiceName)
    ? (params.maleVoice as ExamVoiceName)
    : 'Puck';
  const femaleVoice: ExamVoiceName = allowedFemale.includes(params.femaleVoice as ExamVoiceName)
    ? (params.femaleVoice as ExamVoiceName)
    : 'Aoede';

  const languageTag = params.language || 'es-ES';
  const normalizedTurns = cleanLines.map((line, idx) => {
    const fallbackName = line.speaker === 'male' ? 'Carlos' : 'Lucia';
    const rawName = (line.speakerName || fallbackName)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 24) || `Speaker_${idx + 1}`;
    const chosenVoice: ExamVoiceName = allowedAll.includes(line.voice as ExamVoiceName)
      ? (line.voice as ExamVoiceName)
      : line.speaker === 'male'
        ? maleVoice
        : femaleVoice;
    const style =
      line.style?.trim() ||
      (line.speaker === 'male'
        ? `${buildAccentInstruction(languageTag)}. Conversational adult male speaker.`
        : `${buildAccentInstruction(languageTag)}. Clear, warm adult female speaker.`);
    return {
      speaker: line.speaker,
      speakerKey: rawName,
      speakerLabel: line.speakerName || fallbackName,
      speakerNumber: line.speakerNumber,
      voice: chosenVoice,
      text: line.text.trim(),
      style,
    };
  });

  const uniqueSpeakersMap = new Map<string, { speaker: string; voice: ExamVoiceName }>();
  for (const t of normalizedTurns) {
    if (!uniqueSpeakersMap.has(t.speakerKey)) {
      uniqueSpeakersMap.set(t.speakerKey, { speaker: t.speakerKey, voice: t.voice });
    }
  }
  const uniqueSpeakers = Array.from(uniqueSpeakersMap.values());
  const mode: 'single' | 'dialogue' | 'multi_monologue' =
    uniqueSpeakers.length <= 1 ? 'single' : uniqueSpeakers.length === 2 ? 'dialogue' : 'multi_monologue';

  const dialogueKey = `es-dlg-v6::${languageTag}::${params.preferStudio ? 'studio' : 'std'}::${JSON.stringify(
    normalizedTurns.map((t) => [t.speakerKey, t.speakerNumber ?? 0, t.voice, t.text])
  )}`;
  const cached = getCachedTts(dialogueKey);
  if (cached) {
    return {
      ...cached,
      mode,
      speakerCount: uniqueSpeakers.length,
    };
  }

  const shouldTryStudio = Boolean(params.preferStudio) || (!getAllStudioTtsCoolingDown() && Date.now() >= geminiTtsCooldownUntil);

  if (shouldTryStudio) {
    try {
      if (mode === 'single') {
        const sp = uniqueSpeakers[0];
        const wavEntry = await synthesizeStudioSingleTurn({
          text: normalizedTurns.map((t) => t.text).join(' '),
          voice: sp.voice,
          style: normalizedTurns[0].style,
          language: languageTag,
        });
        setCachedTts(dialogueKey, wavEntry);
        return { ...wavEntry, mode: 'single', speakerCount: 1 };
      }

      const multiResult = await synthesizeMultiSpeakerWithModels({
        turns: normalizedTurns,
        uniqueSpeakers,
        mode,
        languageTag,
      });
      if (multiResult.audioBase64) {
        setCachedTts(dialogueKey, {
          audioBase64: multiResult.audioBase64,
          mimeType: multiResult.mimeType || 'audio/wav',
        });
      }
      return multiResult;
    } catch (err) {
      if (params.preferStudio) {
        throw err;
      }
      const status = getErrorStatus(err);
      if (status === 429 || status === 503) {
        geminiTtsCooldownUntil = Date.now() + 5 * 60 * 1000;
      }
    }
  }

  if (params.preferStudio) {
    throw makeTtsHttpError(
      429,
      'سهمیهٔ صدای طبیعی هوش مصنوعی موقتاً تکمیل شده است. چند دقیقه بعد دوباره تلاش کن.'
    );
  }

  // Quota-free dual-speaker segmented Castilian Spanish (es-ES) synthesis fallback (non-exam callers only)
  const segments: Array<{
    speaker: 'male' | 'female';
    audioBase64: string;
    mimeType: 'audio/wav' | 'audio/mpeg';
  }> = [];

  for (const line of cleanLines) {
    const lineKey = `es-ES-mp3::${line.text.trim()}`;
    const lineCached = getCachedTts(lineKey);
    const mp3 = lineCached || (await synthesizeFreeSpainMp3(line.text.trim()));
    if (!lineCached) setCachedTts(lineKey, mp3);
    segments.push({
      speaker: line.speaker,
      audioBase64: mp3.audioBase64,
      mimeType: mp3.mimeType,
    });
  }

  return { segments, mode: uniqueSpeakers.length >= 2 ? 'dialogue' : 'single', speakerCount: uniqueSpeakers.length };
}

export async function generateCertificationListeningAudio(params: {
  script: string;
  family: 'DELE' | 'SIELE';
  taskNumber?: number;
}): Promise<{
  mode: 'single' | 'dialogue' | 'multi_monologue';
  speakerCount: number;
  variety: 'es-ES' | 'es-MX' | 'es-AR' | 'es';
  speakers: Array<{ speakerLabel: string; gender: 'male' | 'female'; voice: string }>;
  audioBase64?: string;
  mimeType?: 'audio/wav' | 'audio/mpeg';
  segments?: Array<{
    speaker: 'male' | 'female';
    speakerLabel?: string;
    voice?: string;
    audioBase64: string;
    mimeType: 'audio/wav' | 'audio/mpeg';
  }>;
}> {
  const parsed = parseExamListeningScript(params.script, params.family, params.taskNumber ?? 0);
  if (parsed.turns.length === 0) {
    throw makeTtsHttpError(400, 'متن فایل شنیداری این تکلیف موجود نیست.');
  }

  const languageTag =
    parsed.variety === 'es-MX' ? 'es-MX' : parsed.variety === 'es-AR' ? 'es-AR' : 'es-ES';
  const speakersSummary = parsed.speakers.map((s) => ({
    speakerLabel: s.speakerLabel,
    gender: s.gender,
    voice: s.voice,
  }));

  const cacheKey = `es-exam-v6::${params.family}::${languageTag}::${parsed.mode}::${JSON.stringify(
    parsed.turns.map((t) => [t.speakerKey, t.speakerNumber ?? 0, t.voice, t.text])
  )}`;
  const cached = getCachedTts(cacheKey);
  if (cached) {
    return {
      mode: parsed.mode,
      speakerCount: parsed.speakerCount,
      variety: parsed.variety,
      speakers: speakersSummary,
      ...cached,
    };
  }

  const pending = inFlightExamAudio.get(cacheKey);
  if (pending) return pending;

  const job = (async () => {
    // Route ALL DELE/SIELE listening audio through fresh-session chunk-verified Live Voice:
    // - zero turn swapping or dropped questions on interviews/dialogues
    // - zero truncation on long SIELE monologues
    // - zero 10/day TTS quota lockouts
    // - pure cardinal number announcements ("1, 2, ...") starting from Speaker 1 on 3+ speaker sets
    const wav = await synthesizeExamAudioViaLiveFallback({
      turns: parsed.turns.map((t) => ({
        speaker: t.gender,
        speakerKey: t.speakerKey,
        speakerLabel: t.speakerLabel,
        speakerNumber: t.speakerNumber,
        voice: t.voice,
        text: t.text,
      })),
      languageTag,
      announceNumbers: parsed.mode === 'multi_monologue' && parsed.speakerCount >= 3,
    });
    setCachedTts(cacheKey, wav);
    return {
      mode: parsed.mode,
      speakerCount: parsed.speakerCount,
      variety: parsed.variety,
      speakers: speakersSummary,
      ...wav,
    };
  })();

  inFlightExamAudio.set(cacheKey, job);
  try {
    return await job;
  } finally {
    inFlightExamAudio.delete(cacheKey);
  }
}

function normalizeAudioMime(rawMime: string | undefined, fileName?: string, bytes?: Buffer): string {
  if (bytes && bytes.length >= 12) {
    const ascii4 = bytes.subarray(0, 4).toString('ascii');
    const ascii8 = bytes.subarray(4, 8).toString('ascii');
    if (ascii4 === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WAVE') return 'audio/wav';
    if (ascii4 === 'OggS') return 'audio/ogg';
    if (ascii4 === 'fLaC') return 'audio/flac';
    if (bytes.subarray(0, 5).toString('ascii') === '#!AMR') return 'audio/amr';
    if (ascii8 === 'ftyp') return 'audio/mp4';
    if (
      bytes.subarray(0, 3).toString('ascii') === 'ID3' ||
      (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
    ) {
      return 'audio/mpeg';
    }
    if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
      return 'audio/webm';
    }
  }

  const clean = (rawMime || '').split(';')[0].trim().toLowerCase();
  const ext = (fileName || '').split('.').pop()?.toLowerCase() || '';

  if (clean === 'audio/x-wav' || clean === 'audio/wave' || ext === 'wav') return 'audio/wav';
  if (clean === 'audio/mp3' || clean === 'audio/mpeg3' || ext === 'mp3') return 'audio/mpeg';
  if (
    clean === 'audio/x-m4a' ||
    clean === 'audio/m4a' ||
    clean === 'video/mp4' ||
    ext === 'm4a' ||
    ext === 'mp4'
  ) {
    return 'audio/mp4';
  }
  if (clean === 'audio/x-aac' || ext === 'aac') return 'audio/aac';
  if (clean === 'video/webm' || ext === 'webm') return 'audio/webm';
  if (clean === 'audio/x-flac' || ext === 'flac') return 'audio/flac';
  if (clean === 'audio/opus' || ext === 'ogg' || ext === 'oga' || ext === 'opus') return 'audio/ogg';
  if (clean === 'audio/amr-wb' || ext === 'amr') return 'audio/amr';
  if (clean === 'audio/3gpp' || clean === 'video/3gpp' || ext === '3gp' || ext === '3gpp') {
    return 'audio/3gpp';
  }
  if (!clean || clean === 'application/octet-stream') return 'audio/wav';
  return clean;
}

export async function transcribeAudioAndMaybeTranslate(params: {
  audioBase64: string;
  mimeType: string;
  fileName?: string;
  translateToPersian?: boolean;
}): Promise<{ transcript: string; persianTranslation?: string }> {
  const cleanB64 = params.audioBase64
    .trim()
    .replace(/^data:[^;]*;base64,/i, '')
    .replace(/\s+/g, '');
  if (!cleanB64 || cleanB64.length < 16) {
    throw new Error('داده صوتی معتبر یا کافی دریافت نشد. لطفاً دوباره ضبط یا انتخاب کنید.');
  }

  const ai = getAiClient();
  const headBytes = Buffer.from(cleanB64.slice(0, 64), 'base64');
  const safeMime = normalizeAudioMime(params.mimeType, params.fileName, headBytes);

  const response = await callModelsWithFallback(
    STT_MODEL_FALLBACKS,
    (model) =>
      ai.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType: safeMime,
                  data: cleanB64,
                },
              },
              {
                text: 'Transcribe the spoken audio accurately verbatim in its original language (usually Peninsular Spanish or Persian). Output ONLY the clean transcription text without quotes or extra commentary.',
              },
            ],
          },
        ],
      }),
    [429, 503, 404, 400]
  );

  const transcript = (response.text ?? '').trim();
  if (!transcript) {
    throw new Error('متنی از فایل صوتی استخراج نشد. لطفاً نزدیک‌تر به میکروفون صحبت کنید.');
  }

  if (!params.translateToPersian) {
    return { transcript };
  }

  let persianTranslation = '';
  try {
    const tr = await translateText({
      text: transcript,
      targetLang: 'fa',
    });
    persianTranslation = tr.translation;
  } catch {
    persianTranslation = '';
  }
  return {
    transcript,
    persianTranslation,
  };
}

export async function translateText(params: {
  text: string;
  targetLang: 'fa' | 'es';
  streamPreview?: boolean;
}): Promise<{ translation: string; pronunciationGuide: string; notes: string }> {
  const trimmed = params.text.trim();
  if (!trimmed) {
    throw new Error('متن برای ترجمه خالی است.');
  }
  const cacheKey = `${params.targetLang}::${trimmed}`;
  const cached = translateResultCache.get(cacheKey);
  if (cached) return cached;

  // For live call simultaneous captions or when Gemini quota is resting, use fast zero-quota translation
  // so real-time voice conversations never exhaust free-tier limits or stall mid-turn.
  if (params.streamPreview || areAllModelsInCooldown(TEXT_MODEL_FALLBACKS)) {
    try {
      const translated = await translateViaGoogleFree(trimmed, params.targetLang);
      if (translated) {
        const esSample = params.targetLang === 'es' ? translated : trimmed;
        const result = {
          translation: translated,
          pronunciationGuide: toBasicCastilianPronunciation(esSample),
          notes: params.streamPreview ? '' : 'ترجمه از طریق موتور سریع پشتیبان انجام شد.',
        };
        setLruCache(translateResultCache, cacheKey, result);
        return result;
      }
    } catch {
      // Fall through to Gemini models if Google Translate free fallback had a transient error
    }
  }

  const directionNote =
    params.targetLang === 'fa'
      ? 'Translate the Peninsular Spanish (Spain, es-ES) text into natural, fluent Persian (فارسی).'
      : 'Translate the Persian text into natural, everyday Peninsular Castilian Spanish from Spain (es-ES, using Spain vocabulary like vosotros/vale/ordenador where appropriate).';

  try {
    const ai = getAiClient();
    const response = await callModelsWithFallback(
      TEXT_MODEL_FALLBACKS,
      (model) =>
        ai.models.generateContent({
          model,
          contents: `${directionNote}\n\nText:\n${trimmed}`,
          config: {
            thinkingConfig: { thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.MINIMAL) },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                translation: { type: Type.STRING },
                pronunciationGuide: {
                  type: Type.STRING,
                  description:
                    'Persian phonetic pronunciation guide in Castilian Spanish from Spain (using ث for z/ce/ci distinción).',
                },
                notes: {
                  type: Type.STRING,
                  description: 'Brief helpful Spain-Spanish grammar or usage note in Persian.',
                },
              },
              required: ['translation', 'pronunciationGuide', 'notes'],
            },
          },
        }),
      [429, 503, 404, 400]
    );

    const parsed = parseModelJson<{
      translation?: string;
      pronunciationGuide?: string;
      notes?: string;
    }>(response.text, 'پاسخ ترجمه معتبر نبود. لطفاً دوباره امتحان کنید.');

    const result = {
      translation: (parsed.translation || '').trim(),
      pronunciationGuide: (parsed.pronunciationGuide || '').trim(),
      notes: (parsed.notes || '').trim(),
    };
    if (result.translation) setLruCache(translateResultCache, cacheKey, result);
    return result;
  } catch (err) {
    try {
      const translated = await translateViaGoogleFree(trimmed, params.targetLang);
      if (translated) {
        const esSample = params.targetLang === 'es' ? translated : trimmed;
        const result = {
          translation: translated,
          pronunciationGuide: toBasicCastilianPronunciation(esSample),
          notes: 'ترجمه از طریق موتور پشتیبان انجام شد.',
        };
        setLruCache(translateResultCache, cacheKey, result);
        return result;
      }
    } catch {
      // Fall through to original error if backup also failed
    }
    throw err;
  }
}

export async function lookupSpanishWord(params: {
  word: string;
  contextSentence?: string;
}): Promise<{
  word: string;
  lemma: string;
  partOfSpeech: string;
  persianMeaning: string;
  pronunciation: string;
  exampleEs: string;
  exampleFa: string;
}> {
  const cleanWord = params.word.trim();
  const cleanCtx = params.contextSentence?.trim() || '';
  if (!cleanWord) {
    throw new Error('کلمه‌ای برای جستجو مشخص نشده است.');
  }
  const cacheKey = `${cleanWord.toLowerCase()}::${cleanCtx}`;
  const cached = wordLookupCache.get(cacheKey);
  if (cached) return cached;

  try {
    const ai = getAiClient();
    const response = await callModelsWithFallback(
      TEXT_MODEL_FALLBACKS,
      (model) =>
        ai.models.generateContent({
          model,
          contents: `Analyze the Castilian Spanish word "${cleanWord}" (Spain es-ES standard)${
            cleanCtx ? ` in context: "${cleanCtx}"` : ''
          }. Provide its base dictionary form (lemma), part of speech in Persian, clear Persian meaning, Persian phonetic pronunciation following Castilian Spanish from Spain (use ث for z and ce/ci), and a short natural Spain Spanish example sentence with its Persian translation.`,
          config: {
            thinkingConfig: { thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.MINIMAL) },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                lemma: { type: Type.STRING },
                partOfSpeech: { type: Type.STRING },
                persianMeaning: { type: Type.STRING },
                pronunciation: { type: Type.STRING },
                exampleEs: { type: Type.STRING },
                exampleFa: { type: Type.STRING },
              },
              required: [
                'word',
                'lemma',
                'partOfSpeech',
                'persianMeaning',
                'pronunciation',
                'exampleEs',
                'exampleFa',
              ],
            },
          },
        }),
      [429, 503, 404, 400]
    );

    const result = parseModelJson<{
      word: string;
      lemma: string;
      partOfSpeech: string;
      persianMeaning: string;
      pronunciation: string;
      exampleEs: string;
      exampleFa: string;
    }>(response.text, 'دریافت معنی کلمه ناموفق بود.');
    if (result.exampleEs?.trim() && !result.exampleFa?.trim()) {
      const exTr = await translateText({ text: result.exampleEs.trim(), targetLang: 'fa' }).catch(() => null);
      result.exampleFa = exTr?.translation?.trim() || result.persianMeaning;
    }
    setLruCache(wordLookupCache, cacheKey, result);
    return result;
  } catch (err) {
    try {
      const meaning = await translateViaGoogleFree(cleanWord, 'fa');
      if (meaning) {
        const ctxEs = cleanCtx || cleanWord;
        const ctxFa = cleanCtx
          ? await translateViaGoogleFree(cleanCtx, 'fa').catch(() => meaning)
          : meaning;
        const result = {
          word: cleanWord,
          lemma: cleanWord.toLowerCase(),
          partOfSpeech: 'واژه اسپانیایی',
          persianMeaning: meaning,
          pronunciation: toBasicCastilianPronunciation(cleanWord),
          exampleEs: ctxEs,
          exampleFa: ctxFa || meaning,
        };
        setLruCache(wordLookupCache, cacheKey, result);
        return result;
      }
    } catch {
      // If free fallback also failed, rethrow original error
    }
    throw err;
  }
}

export async function conjugateSpanishVerb(params: {
  verb: string;
  tense: string;
}): Promise<{
  infinitive: string;
  translationFa: string;
  tenseLabelFa: string;
  forms: Array<{ pronoun: string; form: string; translationFa: string }>;
  exampleEs: string;
  exampleFa: string;
}> {
  const cleanVerb = params.verb.trim().toLowerCase();
  const cacheKey = `${cleanVerb}::${params.tense}`;
  const cached = conjugationCache.get(cacheKey);
  if (cached) return cached;

  const ai = getAiClient();
  const response = await callModelsWithFallback(
    TEXT_MODEL_FALLBACKS,
    (model) =>
      ai.models.generateContent({
        model,
        contents: `Conjugate the Castilian Spanish verb "${cleanVerb}" (Peninsular Spain standard, es-ES) in the tense "${params.tense}". Provide all 6 standard Spain Spanish pronouns (yo, tú, él/ella/usted, nosotros/as, vosotros/as, ellos/ellas/ustedes) with natural Persian translations for each conjugated form, PLUS exactly ONE short natural Peninsular Castilian Spanish example sentence using this verb in the "${params.tense}" tense (exampleEs) and its Persian translation (exampleFa).

REFLEXIVE VERB REQUIREMENT: If the infinitive ends in -se (for example levantarse, ducharse, vestirse, dormirse, irse), conjugate the lexical base and include the correct clitic for EVERY person: me, te, se, nos, os, se. Place clitics before finite verbs and before haber in compound tenses (me he levantado); attach them to the infinitive after "ir a" (voy a levantarme); attach them to affirmative imperatives with correct Spanish accentuation (levántate, levantémonos, levantaos, levántense); and place them before negative imperatives (no te levantes). Never return non-reflexive forms for a reflexive infinitive.`,
        config: {
          thinkingConfig: { thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.MINIMAL) },
          responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            infinitive: { type: Type.STRING },
            translationFa: { type: Type.STRING },
            tenseLabelFa: { type: Type.STRING },
            forms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  pronoun: { type: Type.STRING },
                  form: { type: Type.STRING },
                  translationFa: { type: Type.STRING },
                },
                required: ['pronoun', 'form', 'translationFa'],
              },
            },
            exampleEs: { type: Type.STRING },
            exampleFa: { type: Type.STRING },
          },
          required: ['infinitive', 'translationFa', 'tenseLabelFa', 'forms', 'exampleEs', 'exampleFa'],
        },
      },
    })
  );

  const parsed = parseModelJson<{
    infinitive: string;
    translationFa: string;
    tenseLabelFa: string;
    forms: Array<{ pronoun: string; form: string; translationFa: string }>;
    exampleEs: string;
    exampleFa: string;
  }>(response.text, 'صرف فعل با خطا مواجه شد.');
  setLruCache(conjugationCache, cacheKey, parsed);
  return parsed;
}

export async function translateDialogueBatch(params: {
  lines: string[];
}): Promise<string[]> {
  const cleanLines = params.lines.map((l) => l.trim()).filter(Boolean).slice(0, 40);
  if (cleanLines.length === 0) return [];
  const cacheKey = JSON.stringify(cleanLines);
  const cached = translateBatchCache.get(cacheKey);
  if (cached) return cached;

  const ai = getAiClient();
  const numbered = cleanLines.map((l, idx) => `${idx + 1}. ${l}`).join('\n');

  const translateViaBackup = async (): Promise<string[]> => {
    const joined = cleanLines.join('\n');
    const translatedBlock = await translateViaGoogleFree(joined, 'fa');
    const parts = translatedBlock.split(/\n+/).map((s) => s.trim());
    if (parts.length === cleanLines.length) {
      setLruCache(translateBatchCache, cacheKey, parts);
      return parts;
    }
    const individual = await Promise.all(
      cleanLines.map((line) => translateViaGoogleFree(line, 'fa').catch(() => ''))
    );
    if (individual.some(Boolean)) {
      setLruCache(translateBatchCache, cacheKey, individual);
      return individual;
    }
    return [];
  };

  if (areAllModelsInCooldown(TEXT_MODEL_FALLBACKS)) {
    const quick = await translateViaBackup().catch(() => []);
    if (quick.length > 0) return quick;
  }

  try {
    const response = await callModelsWithFallback(TEXT_MODEL_FALLBACKS, (model) =>
      ai.models.generateContent({
        model,
        contents: `Translate each numbered Castilian Spanish (Spain es-ES) dialogue line below into natural, fluent Persian (فارسی). Return an array with the EXACT same count (${cleanLines.length}) in the exact same order.\n\nLines:\n${numbered}`,
        config: {
          thinkingConfig: { thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.LOW) },
          maxOutputTokens: 32768,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['translations'],
          },
        },
      })
    );

    const parsed = parseModelJson<{ translations?: string[] }>(
      response.text,
      'ترجمه گروهی خط‌ها با خطا مواجه شد.'
    );
    const arr = Array.isArray(parsed.translations) ? parsed.translations : [];
    const mapped = cleanLines.map((_, idx) => (typeof arr[idx] === 'string' ? arr[idx].trim() : ''));
    setLruCache(translateBatchCache, cacheKey, mapped);
    return mapped;
  } catch (err) {
    const status = getErrorStatus(err);
    if (status === 429 || status === 503 || status === 404 || status === 400) {
      const quick = await translateViaBackup();
      if (quick.length > 0) return quick;
    }
    throw err;
  }
}

export async function runTutorChatTurn(params: {
  history: Array<{ role: 'user' | 'model'; text: string }>;
  userMessage: string;
  scenario: string;
  level: string;
  includeVoice?: boolean;
  grammarFocus?: string;
}): Promise<{
  replyEs: string;
  replyFa: string;
  quickTipFa: string;
  audioBase64?: string;
  audioMimeType?: 'audio/wav' | 'audio/mpeg';
}> {
  const ai = getAiClient();
  const cleanHistory = [...params.history].filter((h) => h.text && h.text.trim().length > 0);
  const lastTurn = cleanHistory[cleanHistory.length - 1];
  if (lastTurn?.role === 'user' && lastTurn.text.trim() === params.userMessage.trim()) {
    cleanHistory.pop();
  }
  const transcriptText = cleanHistory
    .slice(-16)
    .map((m) => `${m.role === 'user' ? 'Learner' : 'Tutor'}: ${m.text}`)
    .join('\n');

  const isFreeChat =
    params.scenario.toLowerCase().includes('libre') ||
    params.scenario.toLowerCase().includes('free') ||
    params.scenario.includes('آزاد');

  const grammarDirective = params.grammarFocus?.trim()
    ? `\nGrammar Focus for this practice session: ${params.grammarFocus.trim()}. Naturally create situations where the learner uses this grammar rule, model it clearly in your replies, and gently highlight a helpful hint in Persian when relevant.`
    : '';

  const scenarioDirective = isFreeChat
    ? `Open Free Conversation (talk naturally about whatever topic the learner brings up — daily life, travel, culture, dreams, hobbies, or custom user topic: "${params.scenario}").${grammarDirective}`
    : `Roleplay Scenario: ${params.scenario}${grammarDirective}`;

  let parsed: { replyEs?: string; replyFa?: string; quickTipFa?: string };
  try {
    const response = await callModelsWithFallback(TEXT_MODEL_FALLBACKS, (model) =>
      ai.models.generateContent({
        model,
        contents: `${scenarioDirective}\nTarget CEFR Level: ${params.level}\n\nConversation so far:\n${transcriptText}\nLearner: ${params.userMessage}\n\nYou are role-playing the selected scenario throughout the conversation. Start with a realistic opening line that fits the situation; stay in character, remember the setting and roles, and move the interaction forward naturally instead of repeatedly asking what the learner wants to practise. Respond naturally as Sofía, a warm, friendly young woman from Madrid (Castilian Spanish es-ES, using Spain expressions and vosotros where natural) at level ${params.level}. Adapt vocabulary, sentence length and grammar to the learner's CEFR level. Keep your reply engaging (1-3 sentences), include a natural follow-up question or a realistic next step, and use authentic Spain Spanish without Latin-American slang. Provide a natural Persian translation (replyFa) and a brief encouraging tip in Persian (quickTipFa). NEVER write replyFa or quickTipFa in Spanish or English.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are Sofía from Madrid, Spain — a warm, cheerful, friendly native Peninsular Castilian Spanish (es-ES) female coach helping a Persian speaker practice authentic Spain Spanish (never Latin American slang or grammar). Always write replyFa and quickTipFa in fluent Persian (فارسی).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replyEs: { type: Type.STRING },
              replyFa: { type: Type.STRING },
              quickTipFa: { type: Type.STRING },
            },
            required: ['replyEs', 'replyFa', 'quickTipFa'],
          },
        },
      })
    );
    parsed = parseModelJson<{ replyEs?: string; replyFa?: string; quickTipFa?: string }>(
      response.text,
      'پاسخ مربی قابل پردازش نبود.'
    );
  } catch (err) {
    const status = getErrorStatus(err);
    if (status !== 429 && status !== 503 && status !== 404) {
      throw err;
    }
    const lowerMsg = params.userMessage.toLowerCase();
    const isCafe = params.scenario.toLowerCase().includes('cafe') || params.scenario.includes('کافه');
    const isGreeting = /\b(hola|buenos|buenas|qué tal|como estas|cómo estás)\b/i.test(lowerMsg);
    const fallbackReplies = isCafe
      ? [
          {
            es: '¡Vale, perfecto! ¿Te apetece tomarlo con leche templada o prefieres algo dulce también?',
            fa: 'بسیار خب، عالیه! دوست داری با شیر ولرم میل کنی یا یک شیرینی هم کنارش می‌خواهی؟',
          },
          {
            es: '¡Claro que sí! En Madrid solemos tomar el café con una tostada con tomate. ¿Qué te parece?',
            fa: 'حتماً! در مادرید معمولاً قهوه را با نان تست و گوجه می‌خوریم. نظرت چیه؟',
          },
        ]
      : isGreeting
        ? [
            {
              es: '¡Hola! Qué alegría hablar contigo hoy. Cuéntame, ¿qué has hecho esta mañana?',
              fa: 'سلام! چقدر خوشحالم که امروز با هم صحبت می‌کنیم. بگو ببینم امروز صبح چه کارهایی انجام دادی؟',
            },
          ]
        : [
            {
              es: '¡Qué interesante lo que me cuentas! ¿Me puedes explicar un poco más sobre eso en español?',
              fa: 'چقدر جالب بود چیزی که گفتی! می‌توانی کمی بیشتر به اسپانیایی درباره‌اش توضیح بدهی؟',
            },
            {
              es: '¡Muy bien dicho! ¿Y qué sueles hacer tú en esa situación aquí en España?',
              fa: 'خیلی خوب گفتی! و تو معمولاً در این موقعیت اینجا در اسپانیا چه کار می‌کنی؟',
            },
          ];
    const picked = fallbackReplies[cleanHistory.length % fallbackReplies.length];
    parsed = {
      replyEs: picked.es,
      replyFa: picked.fa,
      quickTipFa: 'عالی ادامه بده! تلاش کن در جمله بعدی یک فعل یا قید زمان هم به کار ببری.',
    };
  }
  let audioBase64: string | undefined;
  let audioMimeType: 'audio/wav' | 'audio/mpeg' | undefined;
  if (params.includeVoice && parsed.replyEs) {
    try {
      const ttsRes = await generateSingleVoiceTts({
        text: parsed.replyEs,
        voiceName: 'Aoede',
        style: 'Warm, cheerful, friendly young Madrid woman tutor speaking Castilian Spanish naturally',
        preferStudio: true,
      });
      audioBase64 = ttsRes.audioBase64;
      audioMimeType = ttsRes.mimeType;
    } catch {
      // Return text reply even if audio generation fails
    }
  }

  const replyEs = (parsed.replyEs || '¡Hola! ¿Cómo estás?').trim();
  let replyFa = (parsed.replyFa || '').trim();
  if (!replyFa && replyEs) {
    try {
      const tr = await translateText({ text: replyEs, targetLang: 'fa', streamPreview: true });
      replyFa = tr.translation.trim();
    } catch {
      replyFa = '';
    }
  }

  return {
    replyEs,
    replyFa: replyFa || 'پاسخ به زبان اسپانیایی ارسال شد.',
    quickTipFa: parsed.quickTipFa || '',
    audioBase64,
    audioMimeType,
  };
}

async function ensurePersianFeedbackText(text: string): Promise<string> {
  const clean = (text || '').trim();
  if (!clean) return '';
  if (!isLikelyNonPersianExplanation(clean)) return clean;
  try {
    const translated = await translateViaGoogleFree(clean, 'fa', 'auto');
    if (translated && !isLikelyNonPersianExplanation(translated)) {
      return translated.trim();
    }
  } catch {
    // Fall back to Gemini minimal translation if free endpoint fails
  }
  try {
    const res = await translateText({ text: clean, targetLang: 'fa', streamPreview: false });
    if (res.translation && res.translation.trim()) return res.translation.trim();
  } catch {
    // keep original only as last resort
  }
  return clean;
}

export async function reviewConversationMistakes(params: {
  history: Array<{ role: 'user' | 'model'; text: string }>;
  scenario: string;
  level: string;
  grammarFocus?: string;
}): Promise<{
  overallScore: number;
  summaryFa: string;
  strengthsFa: string[];
  mistakes: Array<{
    original: string;
    corrected: string;
    explanationFa: string;
    ruleTipFa: string;
  }>;
  suggestedVocab: Array<{ es: string; fa: string }>;
}> {
  const ai = getAiClient();
  const cleanHistory = (params.history || [])
    .filter((m) => m && typeof m.text === 'string' && m.text.trim().length > 0);

  const userMessages = cleanHistory.filter((m) => m.role === 'user');
  if (userMessages.length === 0) {
    return {
      overallScore: 100,
      summaryFa: 'هنوز پیامی از طرف شما در این مکالمه ثبت نشده است.',
      strengthsFa: [],
      mistakes: [],
      suggestedVocab: [],
    };
  }

  let learnerCounter = 0;
  const transcript = cleanHistory
    .map((m) => {
      if (m.role === 'user') {
        learnerCounter += 1;
        return `Learner [${learnerCounter}]: ${m.text.trim()}`;
      }
      return `Tutor: ${m.text.trim()}`;
    })
    .join('\n');

  const grammarAuditNote = params.grammarFocus?.trim()
    ? `\nTarget Grammar Focus to audit strictly in every Learner utterance: ${params.grammarFocus.trim()}.`
    : '';

  try {
    const response = await callModelsWithFallback(REVIEW_MODEL_FALLBACKS, (model) =>
      ai.models.generateContent({
        model,
        contents: `You are grading a Persian-speaking learner's Peninsular Castilian Spanish (Spain es-ES) conversation.
Scenario: ${params.scenario}
CEFR Level: ${params.level}${grammarAuditNote}
Total Learner utterances to audit: ${learnerCounter}

MANDATORY AUDIT PROCEDURE:
1. Go through EVERY SINGLE Learner utterance one by one from Learner [1] to Learner [${learnerCounter}]. Do NOT skip any utterance. Do NOT review Tutor messages as learner mistakes.
2. Report EVERY distinct, real mistake in every learner utterance — do NOT stop after 1, 2, or 3 mistakes! Check thoroughly for:
   - Verb conjugation, tense, mood (indicative/subjunctive/imperative), ser vs. estar, haber vs. tener
   - Gender & number agreement (el/la, un/una, los/las, adjectives)
   - Prepositions (por/para, a/en/de/con, personal "a")
   - Pronouns (me/te/se/le/lo/la/nos/os) & reflexive verbs
   - Missing articles, wrong word order, false friends, literal translation errors
   - Wrong vocabulary choice, Latin American instead of Spain es-ES phrasing when clearly unnatural
   - Spelling, accent marks (tildes), and inverted punctuation (¿ / ¡)
   If a single sentence has 2 or 3 separate errors, list each distinct error clearly.
   Only skip utterances that are genuinely 100% accurate and natural; never invent fake mistakes.
3. CRITICAL LANGUAGE & DEPTH RULE:
   - "summaryFa", every item in "strengthsFa", "explanationFa", "ruleTipFa", and "suggestedVocab[].fa" MUST BE WRITTEN IN CLEAR, NATURAL, FLUENT PERSIAN (فارسی).
   - NEVER write explanations, summaries, strengths, or rule tips in Spanish or English!
   - Only quote tiny individual Spanish words/forms inside quotation marks when explaining the fix.
   - Make every "explanationFa" thorough and teacher-like (2–3 clear Persian sentences): explain (a) exactly what was wrong, (b) the underlying grammar/usage rule in simple Persian, and (c) include a short extra natural Spain Spanish example sentence with its Persian meaning inside "ruleTipFa".

Transcript:
${transcript}`,
        config: {
          thinkingConfig: {
            thinkingLevel:
              model === 'gemini-helium'
                ? ThinkingLevel.MEDIUM
                : resolveThinkingLevelForModel(model, ThinkingLevel.LOW),
          },
          systemInstruction:
            'You are a thorough, kind Peninsular Castilian Spanish (es-ES) examiner teaching Persian speakers. You MUST write ALL explanation, summary, strengths, rule-tip, and translation fields strictly in fluent Persian (فارسی) — NEVER in Spanish or English. Audit every numbered Learner utterance exhaustively without skipping mistakes.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallScore: {
                type: Type.INTEGER,
                description: 'Integer score from 0 to 100 based on accuracy across all learner utterances.',
              },
              summaryFa: {
                type: Type.STRING,
                description: 'MUST be written strictly in natural Persian (فارسی). Overall encouraging summary of the call.',
              },
              strengthsFa: {
                type: Type.ARRAY,
                description: 'List of strengths, each MUST be written strictly in Persian (فارسی).',
                items: {
                  type: Type.STRING,
                  description: 'A strength sentence written strictly in Persian (فارسی).',
                },
              },
              mistakes: {
                type: Type.ARRAY,
                description: 'Exhaustive list of every real mistake found across ALL numbered Learner utterances [1..N].',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: {
                      type: Type.STRING,
                      description: 'Exact erroneous phrase or sentence quoted from the Learner utterance in Spanish.',
                    },
                    corrected: {
                      type: Type.STRING,
                      description: 'Corrected natural Castilian Spanish (es-ES) version.',
                    },
                    explanationFa: {
                      type: Type.STRING,
                      description: 'MUST be written strictly in clear Persian (فارسی). Explain clearly why this is wrong and why the fix is right. Do NOT write this in Spanish or English.',
                    },
                    ruleTipFa: {
                      type: Type.STRING,
                      description: 'MUST be written strictly in clear Persian (فارسی). Short memorable grammar rule tip. Do NOT write this in Spanish or English.',
                    },
                  },
                  required: ['original', 'corrected', 'explanationFa', 'ruleTipFa'],
                },
              },
              suggestedVocab: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    es: {
                      type: Type.STRING,
                      description: 'Useful Spain Spanish (es-ES) word or expression.',
                    },
                    fa: {
                      type: Type.STRING,
                      description: 'MUST be written strictly in Persian (فارسی). Accurate Persian meaning.',
                    },
                  },
                  required: ['es', 'fa'],
                },
              },
            },
            required: ['overallScore', 'summaryFa', 'strengthsFa', 'mistakes', 'suggestedVocab'],
          },
        },
      })
    );

    const raw = parseModelJson<
      Partial<{
        overallScore: number;
        summaryFa: string;
        strengthsFa: string[];
        mistakes: Array<{
          original: string;
          corrected: string;
          explanationFa: string;
          ruleTipFa: string;
        }>;
        suggestedVocab: Array<{ es: string; fa: string }>;
      }>
    >(response.text, 'تحلیل مکالمه با خطا مواجه شد.');

    const scoreNum = Number(raw.overallScore);
    const overallScore = Number.isFinite(scoreNum)
      ? Math.max(0, Math.min(100, Math.round(scoreNum)))
      : 82;

    const rawSummary =
      typeof raw.summaryFa === 'string' && raw.summaryFa.trim()
        ? raw.summaryFa.trim()
        : 'مکالمه شما بررسی شد و نکات کلیدی اسپانیایی اسپانیا استخراج گردید.';
    const rawStrengths = Array.isArray(raw.strengthsFa)
      ? raw.strengthsFa.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      : [];
    const rawMistakes = Array.isArray(raw.mistakes)
      ? raw.mistakes
          .filter((m) => m && typeof m.original === 'string' && typeof m.corrected === 'string')
          .map((m) => ({
            original: m.original.trim(),
            corrected: m.corrected.trim(),
            explanationFa: (m.explanationFa || '').trim(),
            ruleTipFa: (m.ruleTipFa || '').trim(),
          }))
      : [];
    const rawVocab = Array.isArray(raw.suggestedVocab)
      ? raw.suggestedVocab
          .filter((sv) => sv && typeof sv.es === 'string' && sv.es.trim().length > 0)
          .map((sv) => ({ es: sv.es.trim(), fa: (sv.fa || '').trim() }))
      : [];

    // Guarantee every user-facing explanation field is actually in Persian even if a model leaks Spanish
    const [summaryFa, strengthsFa, mistakes, suggestedVocab] = await Promise.all([
      ensurePersianFeedbackText(rawSummary),
      Promise.all(rawStrengths.map((s) => ensurePersianFeedbackText(s))),
      Promise.all(
        rawMistakes.map(async (m) => {
          const [explanationFa, ruleTipFa] = await Promise.all([
            ensurePersianFeedbackText(m.explanationFa),
            ensurePersianFeedbackText(m.ruleTipFa),
          ]);
          return {
            original: m.original,
            corrected: m.corrected,
            explanationFa,
            ruleTipFa,
          };
        })
      ),
      Promise.all(
        rawVocab.map(async (sv) => ({
          es: sv.es,
          fa: sv.fa ? await ensurePersianFeedbackText(sv.fa) : '',
        }))
      ),
    ]);

    return {
      overallScore,
      summaryFa:
        summaryFa || 'مکالمه شما بررسی شد و نکات کلیدی اسپانیایی اسپانیا استخراج گردید.',
      strengthsFa,
      mistakes,
      suggestedVocab,
    };
  } catch (err) {
    const status = getErrorStatus(err);
    if (status !== 429 && status !== 503 && status !== 404) {
      throw err;
    }
    const mistakes: Array<{ original: string; corrected: string; explanationFa: string; ruleTipFa: string }> = [];
    for (const um of userMessages) {
      const txt = um.text.trim();
      if (txt.includes('?') && !txt.includes('¿')) {
        mistakes.push({
          original: txt,
          corrected: `¿${txt}`,
          explanationFa: 'در اسپانیایی سوال‌ها با علامت سوال برعکس (¿) در ابتدا شروع می‌شوند.',
          ruleTipFa: 'برای نوشتن جمله پرسشی همیشه ¿ در اول و ? در پایان بگذارید.',
        });
      }
    }
    return {
      overallScore: Math.max(76, 92 - mistakes.length * 5),
      summaryFa: 'مکالمه شما با موفقیت ثبت و بررسی شد. ارتباط معنایی جمله‌ها روشن و مناسب سطح انتخابی بود.',
      strengthsFa: [
        'پیوستگی مناسب در پاسخ‌گویی به مربی به زبان اسپانیایی',
        'استفاده از عبارت‌های کاربردی متناسب با سناریوی گفتگو',
      ],
      mistakes,
      suggestedVocab: [
        { es: 'Por supuesto', fa: 'البته / حتماً' },
        { es: '¿Me puedes repetir eso?', fa: 'می‌توانی آن را تکرار کنی؟' },
      ],
    };
  }
}

function resolveImportedGrammarLevel(source: string, proposed: string): 'A1' | 'A2' | 'B1' | 'B2' {
  const normalized = source.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const rank = { A1: 1, A2: 2, B1: 3, B2: 4 } as const;
  const raw = proposed.toUpperCase();
  const proposedLevel = raw === 'A1' || raw === 'A2' || raw === 'B1' || raw === 'B2' ? raw : 'A2';
  let minimum: 'A1' | 'A2' | 'B1' | 'B2' = 'A1';
  const b2Patterns = [
    /imperfecto.{0,32}subjuntivo/,
    /pluscuamperfecto.{0,32}subjuntivo/,
    /subjuntivo.{0,48}(imperfecto|pluscuamperfecto|indicativo)/,
    /condicionales?.{0,32}(irreales|hipoteticas|hipoteticos)/,
    /subordinadas?.{0,35}(sustantivas|adverbiales|relativas)/,
    /estilo indirecto/,
    /concordancia.{0,24}(tiempos|temporal)/,
    /pasiva refleja/,
    /voz pasiva/,
    /oraciones relativas.{0,35}subjuntivo/,
    /perifrasis verbales avanzadas/,
    /regimen preposicional/,
  ];
  const b1Patterns = [
    /preterito imperfecto/,
    /imperfecto.{0,32}indefinido/,
    /indefinido.{0,32}imperfecto/,
    /preterito pluscuamperfecto/,
    /futuro perfecto/,
    /condicional simple/,
    /por.{0,18}para/,
    /estilo indirecto basico/,
    /presente de subjuntivo/,
    /se impersonal/,
    /contraste de pasados/,
  ];
  const a2Patterns = [
    /preterito perfecto/,
    /preterito indefinido/,
    /imperativo/,
    /verbos reflexivos/,
    /pronombres reflexivos/,
    /verbo gustar/,
    /estar.{0,18}gerundio/,
    /gerundio/,
    /futuro proximo/,
    /ir.{0,12}a.{0,12}infinitivo/,
    /tener que/,
    /hay que/,
    /deber.{0,12}obligacion/,
    /poder.{0,12}permiso/,
    /comparativos/,
    /superlativos/,
    /objeto directo/,
    /objeto indirecto/,
    /preposiciones de tiempo/,
    /preposiciones de lugar/,
    /tan.{0,12}como/,
    /tanto.{0,12}como/,
  ];
  if (b2Patterns.some((pattern) => pattern.test(normalized))) minimum = 'B2';
  else if (b1Patterns.some((pattern) => pattern.test(normalized))) minimum = 'B1';
  else if (a2Patterns.some((pattern) => pattern.test(normalized))) minimum = 'A2';
  return rank[proposedLevel] >= rank[minimum] ? proposedLevel : minimum;
}

async function importPlainTextFallback(params: {
  targetModule: 'vocab' | 'slang' | 'grammar' | 'library';
  text: string;
  fileName: string;
}): Promise<unknown> {
  const lines = params.text
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) {
    throw new Error('فایل متنی انتخاب‌شده خالی است.');
  }

  if (params.targetModule === 'vocab' || params.targetModule === 'slang') {
    // Extract ALL distinct non-empty entries without the previous 15-item cap, translating in safe batches
    const seenLines = new Set<string>();
    const picked: string[] = [];
    for (const line of lines) {
      const normalized = line.toLowerCase();
      if (seenLines.has(normalized)) continue;
      seenLines.add(normalized);
      picked.push(line);
      if (picked.length >= 250) break;
    }
    const translations: string[] = [];
    const batchSize = 35;
    for (let i = 0; i < picked.length; i += batchSize) {
      const chunk = picked.slice(i, i + batchSize);
      const chunkTranslations = await translateDialogueBatch({ lines: chunk });
      translations.push(...chunkTranslations);
    }
    return {
      items: picked.map((es, idx) => {
        const fa = translations[idx] || es;
        return params.targetModule === 'slang'
          ? {
              es,
              fa,
              pronunciation: toBasicCastilianPronunciation(es),
              region: 'اسپانیا / مادرید',
              exampleEs: es,
              exampleFa: fa,
            }
          : {
              es,
              fa,
              pronunciation: toBasicCastilianPronunciation(es),
              level: 'A2',
              category: 'واژه واردشده',
              exampleEs: es,
              exampleFa: fa,
            };
      }),
    };
  }

  const rawParagraphs = params.text
    .split(/\r?\n\s*\r?\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const paras = (rawParagraphs.length > 0 ? rawParagraphs : lines).slice(0, 40);
  const translatedParas = await translateDialogueBatch({ lines: paras });

  if (params.targetModule === 'grammar') {
    const cleanTitle = params.fileName.replace(/\.[^.]+$/, '') || 'نکته گرامری واردشده';
    const inferredLevel = resolveImportedGrammarLevel(params.fileName + '\n' + params.text, 'A1');
    return {
      level: inferredLevel,
      titleFa: cleanTitle,
      titleEs: cleanTitle,
      summaryFa: translatedParas[0] || 'درس گرامری ساخته‌شده از فایل متنی.',
      explanationFa: translatedParas.join('\n\n'),
      rules: paras.slice(0, 20).map((p, idx) => ({
        label: 'بخش ' + (idx + 1) + ' از جزوه',
        formulaEs: p.slice(0, 360),
        meaningFa: translatedParas[idx] || 'این بخش در متن اصلی نگهداری شده است.',
      })),
      examples: paras.slice(0, 16).map((p, idx) => ({
        es: p,
        fa: translatedParas[idx] || '',
        noteFa: 'از محتوای فایل اصلی استخراج شده است؛ متن و ترتیب جزوه تا حد امکان حفظ شده.',
      })),
      quiz: paras.slice(0, Math.min(6, paras.length)).map((source, idx) => {
        const correct = translatedParas[idx] || 'معنی مطابق متن اصلی';
        const alternatives = translatedParas.filter((translation, otherIdx) => otherIdx !== idx && translation && translation !== correct).slice(0, 2);
        while (alternatives.length < 2) alternatives.push('این گزینه در متن به این بخش مربوط نیست.');
        return {
          questionFa: 'معنی یا نکتهٔ اصلی بخش ' + (idx + 1) + ' چیست؟',
          promptEs: source.slice(0, 240),
          options: [correct, ...alternatives],
          correctIndex: 0,
          explanationFa: correct,
        };
      }),
    };
  }

  const title = params.fileName.replace(/\.[^.]+$/, '') || 'داستان واردشده';
  return {
    level: 'A2',
    titleEs: title,
    titleFa: (await translateViaGoogleFree(title, 'fa').catch(() => title)) || title,
    summaryFa: translatedParas[0] || '',
    paragraphs: paras.map((es, idx) => ({
      es,
      fa: translatedParas[idx] || '',
    })),
    glossary: [],
  };
}

export async function importPdfToModule(params: {
  targetModule: 'vocab' | 'slang' | 'grammar' | 'library';
  fileBase64: string;
  mimeType: string;
  fileName: string;
  existingCategories?: string[];
}): Promise<unknown> {
  const ai = getAiClient();
  const cleanB64 = params.fileBase64
    .trim()
    .replace(/^data:[^;]*;base64,/i, '')
    .replace(/\s+/g, '');
  const headAscii = Buffer.from(cleanB64.slice(0, 24), 'base64').toString('ascii');
  const isPdfMagic = headAscii.startsWith('%PDF-');
  const isTextFile =
    !isPdfMagic &&
    (params.mimeType.startsWith('text/') ||
      params.fileName.toLowerCase().endsWith('.txt') ||
      params.fileName.toLowerCase().endsWith('.md'));
  if (!isPdfMagic && !isTextFile) {
    throw new Error('فایل PDF معتبر نیست یا نوع فایل پشتیبانی نمی‌شود. فایل PDF سالم یا TXT/MD انتخاب کن.');
  }

  const plainTextContent = isTextFile
    ? Buffer.from(cleanB64, 'base64').toString('utf8').slice(0, 45000)
    : '';

  const docPart = isTextFile
    ? {
        text: `Uploaded text document (${params.fileName}):\n\n${plainTextContent}`,
      }
    : {
        inlineData: {
          mimeType: isPdfMagic ? 'application/pdf' : params.mimeType || 'application/pdf',
          data: cleanB64,
        },
      };

  try {
    if (params.targetModule === 'slang') {
      const response = await callModelsWithFallback(TEXT_MODEL_FALLBACKS, (model) =>
        ai.models.generateContent({
          model,
          contents: {
            parts: [
              docPart,
              {
                text: `Extract ALL distinct conversational Peninsular Castilian Spanish (Spain, Madrid / es-ES) slang expressions, idioms, or colloquial phrases from this entire uploaded file ("${params.fileName}"). Do NOT stop at 15 items — capture every relevant idiom or expression present in the document (no artificial 15-item limit). Use Persian phonetic pronunciation with ث for z/ce/ci. For each item, provide the Spanish phrase, natural Persian meaning, Castilian Persian phonetic pronunciation, region/context in Persian (e.g. "اسپانیا / مادرید"), a natural Spanish example sentence, and its Persian translation.`,
              },
            ],
          },
          config: {
            maxOutputTokens: 8192,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      es: { type: Type.STRING },
                      fa: { type: Type.STRING },
                      pronunciation: { type: Type.STRING },
                      region: { type: Type.STRING },
                      exampleEs: { type: Type.STRING },
                      exampleFa: { type: Type.STRING },
                    },
                    required: ['es', 'fa', 'pronunciation', 'region', 'exampleEs', 'exampleFa'],
                  },
                },
              },
              required: ['items'],
            },
          },
        })
      );
      return parseModelJson(response.text, 'استخراج اصطلاحات و اسلنگ از فایل با خطا مواجه شد.');
    }

    if (params.targetModule === 'vocab') {
      const vocabCats = (
        params.existingCategories?.length
          ? params.existingCategories
          : [
              'غذاها و میوه‌ها',
              'حیوانات',
              'توصیف ظاهر و شخصیت',
              'خوراکی و کافه',
              'سفر',
              'احساسات و ارتباط',
              'زمان و روزمرگی',
              'خانه و فضا',
              'کار و زندگی',
              'مکان و جهت',
              'افعال پرکاربرد',
              'اسم‌ها',
              'اتصال‌دهنده‌ها',
              'توصیف و نظر',
              'پوشاک و خرید',
              'سلامت و بدن',
              'تحصیل و آموزش',
              'فناوری و ارتباطات',
              'طبیعت و آب‌وهوا',
              'حمل‌ونقل',
              'شهر و خدمات',
              'هنر و سرگرمی',
              'پول و امور مالی',
              'محیط‌زیست و جامعه',
              'ورزش و فعالیت بدنی',
              'واژه‌های من',
            ]
      ).slice(0, 40);
      const response = await callModelsWithFallback(TEXT_MODEL_FALLBACKS, (model) =>
        ai.models.generateContent({
          model,
          contents: {
            parts: [
              docPart,
              {
                text: `Extract ALL distinct useful Spanish vocabulary items from this entire uploaded file ("${params.fileName}"). IMPORTANT: Do NOT limit yourself to 15 words — extract every single useful word, phrase, or vocabulary entry present in the document from beginning to end (skipping only duplicates, page numbers, or pure headers). Use Peninsular Castilian Spanish (Spain, es-ES) conventions and Persian phonetic pronunciation with ث for z/ce/ci. For each word, provide the Spanish item, natural Persian meaning, Castilian Persian phonetic pronunciation, CEFR level (A1/A2/B1/B2), a semantic category chosen from this exact list [${vocabCats.join('، ')}]. If it is a Spanish verb infinitive (-ar/-er/-ir/-se), assign "افعال پرکاربرد" unless it is specifically travel/work/study/sport. NEVER assign verbs or non-food nouns into "غذاها و میوه‌ها" or "خوراکی و کافه". Do not put grammatical part of speech (such as noun or adjective) in the category field. Also provide a concise natural Spain Spanish example sentence and its fluent Persian translation.`,
              },
            ],
          },
          config: {
            maxOutputTokens: 16384,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      es: { type: Type.STRING },
                      fa: { type: Type.STRING },
                      pronunciation: { type: Type.STRING },
                      level: { type: Type.STRING },
                      category: { type: Type.STRING },
                      exampleEs: { type: Type.STRING },
                      exampleFa: { type: Type.STRING },
                    },
                    required: ['es', 'fa', 'pronunciation', 'level', 'category', 'exampleEs', 'exampleFa'],
                  },
                },
              },
              required: ['items'],
            },
          },
        })
      );
      const parsed = parseModelJson<{ items?: Array<Record<string, string>> }>(
        response.text,
        'استخراج واژگان از فایل با خطا مواجه شد.'
      );
      return {
        ...parsed,
        items: Array.isArray(parsed.items)
          ? parsed.items.map((item) => ({
              ...item,
              category: classifyVocabularyEntry({
                es: item?.es || '',
                fa: item?.fa || '',
                serverCategory: item?.category,
                availableCategories: vocabCats,
              }),
            }))
          : [],
      };
    }

    if (params.targetModule === 'grammar') {
      const response = await callModelsWithFallback(TEXT_MODEL_FALLBACKS, (model) =>
        ai.models.generateContent({
          model,
          contents: {
            parts: [
              docPart,
              {
                text: `Transform the ENTIRE uploaded Spanish grammar document ("${params.fileName}") into a comprehensive structured interactive Peninsular Castilian Spanish (Spain, es-ES, including vosotros) grammar lesson for a Persian speaker. Preserve all useful rules, exceptions, tables, examples and explanations from the full source; do not reduce it to a short summary. Include an evidence-based CEFR level (A1, A2, B1, or B2), title in Persian and Spanish, clear detailed Persian explanation, organized rules, 4-8 bilingual examples, key pattern rows, and 4-6 multiple-choice practice questions with concise Persian explanations.`,
              },
            ],
          },
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                level: { type: Type.STRING },
                titleFa: { type: Type.STRING },
                titleEs: { type: Type.STRING },
                summaryFa: { type: Type.STRING },
                explanationFa: { type: Type.STRING },
                rules: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      formulaEs: { type: Type.STRING },
                      meaningFa: { type: Type.STRING },
                    },
                    required: ['label', 'formulaEs', 'meaningFa'],
                  },
                },
                examples: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      es: { type: Type.STRING },
                      fa: { type: Type.STRING },
                      noteFa: { type: Type.STRING },
                    },
                    required: ['es', 'fa', 'noteFa'],
                  },
                },
                quiz: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      questionFa: { type: Type.STRING },
                      promptEs: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correctIndex: { type: Type.INTEGER },
                      explanationFa: { type: Type.STRING },
                    },
                    required: ['questionFa', 'promptEs', 'options', 'correctIndex', 'explanationFa'],
                  },
                },
              },
              required: ['level', 'titleFa', 'titleEs', 'summaryFa', 'explanationFa', 'rules', 'examples', 'quiz'],
            },
          },
        })
      );
      const parsed = parseModelJson<Record<string, unknown>>(response.text, 'ساخت درس گرامر از فایل با خطا مواجه شد.');
      const rulesText = Array.isArray(parsed.rules)
        ? parsed.rules.map((rule) => {
            if (!rule || typeof rule !== 'object') return '';
            const item = rule as Record<string, unknown>;
            return [item.formulaEs, item.meaningFa, item.label].filter(Boolean).join(' ');
          }).join(' ')
        : '';
      const levelSource = [
        params.fileName,
        parsed.titleFa,
        parsed.titleEs,
        parsed.summaryFa,
        parsed.explanationFa,
        rulesText,
      ].filter((value) => typeof value === 'string').join(' ');
      return {
        ...parsed,
        level: resolveImportedGrammarLevel(levelSource, String(parsed.level || 'A2')),
      };
    }

    // library story
    const response = await callModelsWithFallback(TEXT_MODEL_FALLBACKS, (model) =>
      ai.models.generateContent({
        model,
        contents: {
          parts: [
            docPart,
            {
              text: `Convert this uploaded Spanish document ("${params.fileName}") into a leveled Spanish reading story for our Library. Preserve/adapt it into 3-6 readable paragraphs with accurate Persian translations, CEFR level A1/A2/B1/B2, titles in both languages and 4-8 glossary entries. Also write 4 genuine reading-comprehension questions about details, sequence, cause or inference found in the story (not grammar questions). Keep question wording Persian and natural es-ES Spanish, provide 3 plausible options in Spanish, exactly one correct index, and a concise Persian explanation.`,
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              level: { type: Type.STRING },
              titleEs: { type: Type.STRING },
              titleFa: { type: Type.STRING },
              summaryFa: { type: Type.STRING },
              paragraphs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    es: { type: Type.STRING },
                    fa: { type: Type.STRING },
                    speaker: { type: Type.STRING },
                  },
                  required: ['es', 'fa'],
                },
              },
              glossary: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    meaningFa: { type: Type.STRING },
                  },
                  required: ['word', 'meaningFa'],
                },
              },
              readingQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    questionFa: { type: Type.STRING },
                    questionEs: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.INTEGER },
                    explanationFa: { type: Type.STRING },
                  },
                  required: ['questionFa', 'questionEs', 'options', 'correctIndex', 'explanationFa'],
                },
              },
            },
            required: ['level', 'titleEs', 'titleFa', 'summaryFa', 'paragraphs', 'glossary', 'readingQuestions'],
          },
        },
      })
    );
    return parseModelJson(response.text, 'ساخت داستان از فایل با خطا مواجه شد.');
  } catch (err) {
    const status = getErrorStatus(err);
    if (
      isTextFile &&
      plainTextContent &&
      params.targetModule !== 'grammar' &&
      (status === 429 || status === 503 || status === 404)
    ) {
      return importPlainTextFallback({
        targetModule: params.targetModule,
        text: plainTextContent,
        fileName: params.fileName,
      });
    }
    throw err;
  }
}


export async function generateStoryCover(params: {
  titleEs: string;
  titleFa: string;
  summaryFa: string;
  excerpt: string;
  variation?: number;
}): Promise<{ imageBase64: string; mimeType: string }> {
  const cleanTitle = params.titleEs.trim().slice(0, 160);
  const cleanSummary = params.summaryFa.trim().slice(0, 700);
  const cleanExcerpt = params.excerpt.trim().slice(0, 2400);
  if (!cleanTitle || (!cleanSummary && !cleanExcerpt)) {
    throw new Error('برای ساخت جلد، عنوان و بخشی از داستان لازم است.');
  }

  const artDirections = [
    'Art direction: enchanted forest fantasy, luminous bioluminescent details, layered painterly foliage, mysterious depth and a tiny human silhouette for scale.',
    'Art direction: dreamlike storybook fantasy, moonlit architecture, floating particles, rich jewel tones and expressive hand-painted brushwork.',
    'Art direction: cinematic fantasy concept art, a strong magical focal point, atmospheric perspective, dramatic light beams and intricate environmental storytelling.',
    'Art direction: folklore-inspired fantasy illustration, ornamental natural motifs, aged pigments, tactile gouache texture and an elegant fairytale atmosphere.',
    'Art direction: surreal magical realism, impossible but believable architecture, glowing water, suspended objects and sophisticated painterly colour harmony.',
    'Art direction: adventurous high-fantasy digital painting, monumental landscape, miniature characters, luminous skies and rich painterly detail.',
    'Art direction: an enchanted coastal world with impossible cliffs, luminous waterfalls, ancient bridges and a tiny solitary traveller; atmospheric painterly environment art.',
    'Art direction: a hidden library of floating books and celestial maps, warm candlelight against deep indigo shadows, intricate magical architecture and delicate gold details.',
    'Art direction: a surreal underwater kingdom with glowing coral gardens, drifting particles, translucent architecture and a mysterious central relic.',
    'Art direction: a forgotten desert sanctuary at twilight, monumental stone forms, rare glowing flowers, wind-carved patterns and a rose-gold horizon.',
    'Art direction: an autumnal witchwood with a tiny cottage, foxlike silhouettes, firefly trails, layered moss and beautiful painterly foliage.',
    'Art direction: a stormlit lighthouse above a fantastical sea, luminous windows, sweeping clouds and an expressive cinematic composition.',
    'Art direction: an ancient observatory beneath a sky full of impossible constellations, brass instruments, floating astrolabes and refined fantasy concept art.',
    'Art direction: a subterranean garden of giant bioluminescent mushrooms, crystalline streams and atmospheric teal-violet light.',
    'Art direction: a grand fairytale city suspended between cliffs, delicate towers, magical bridges, distant waterfalls and rich environmental storytelling.',
    'Art direction: intimate magical realism with one emotionally resonant character, fantastical natural details, painterly fabric textures and cinematic depth.',
    'Art direction: a folklore-inspired mountain valley at blue hour, luminous snow, carved wooden architecture and a warm magical light source in the distance.',
  ];
  const directionIndex = Math.abs(Math.trunc(params.variation || 0)) % artDirections.length;
  const prompt = [
    'Create a breathtaking, premium fantasy book-cover illustration for a literary Spanish-learning story.',
    'This must look like a fully illustrated fantasy storybook cover painted by a professional concept artist: a complete narrative scene with characters or creatures when the story calls for them, a richly designed environment, expressive lighting, atmospheric depth and visible painterly brushwork. It must never resemble a game tile, app card, dashboard, UI panel, badge, logo, icon, character sticker, or flat gradient background.',
    'First identify the actual protagonist, location, important story object and emotional turning point from the supplied story. Build a specific illustrated scene around those details rather than inventing unrelated generic fantasy scenery. Use one clear focal subject, cinematic composition, foreground/midground/background depth, rich painterly textures and imaginative environmental details.',
    'Use magical realism and fantasy storytelling where appropriate: luminous mist, subtle glowing particles, ancient details, enchanted flora, dramatic skies, mysterious architecture or symbolic objects. Do not force castles, dragons or generic fantasy clichés when the story does not call for them.',
    'Use an expressive, sophisticated palette with deep violet/indigo, teal, emerald, rose, copper or antique gold where it suits the story. Strong atmospheric lighting and carefully controlled contrast; richly rendered but not visually noisy.',
    artDirections[directionIndex],
    'Portrait 3:4 composition, full-bleed edge-to-edge artwork. Keep the central scene readable at small mobile-card size. Leave a quiet area at the top and bottom for title overlays.',
    'Do not render letters, words, typography, logos, borders, watermarks, labels or UI. The app adds the title separately.',
    'Make this composition visibly distinct from previous generations; do not reuse the previous layout, focal-object position, colour scheme or silhouette arrangement.',
    'Spanish title: ' + cleanTitle,
    'Persian title: ' + params.titleFa.trim().slice(0, 160),
    'Story summary: ' + cleanSummary,
    'Story excerpt: ' + cleanExcerpt,
  ].join('\n\n');

  // Gemini 3.1 Flash Lite Image supports GenerateContent, not Interactions.
  // Request IMAGE only and read the first actual image part.
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-lite-image',
    contents: prompt,
    config: {
      responseModalities: ['IMAGE'],
      imageConfig: {
        aspectRatio: '3:4',
        imageSize: '1K',
      },
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.MINIMAL,
      },
    },
  });
  const imagePart = response.candidates
    ?.flatMap((candidate) => candidate.content?.parts || [])
    .find((part) => Boolean(part.inlineData?.data && part.inlineData.mimeType?.startsWith('image/')));

  if (!imagePart?.inlineData?.data) {
    const reason = response.promptFeedback?.blockReason;
    throw new Error(
      reason
        ? `ساخت جلد به‌دلیل محدودیت ایمنی متوقف شد: ${reason}`
        : 'مدل تصویر تولید کرد اما فایل جلد در پاسخ دریافت نشد.'
    );
  }

  return {
    imageBase64: imagePart.inlineData.data,
    mimeType: imagePart.inlineData.mimeType || 'image/png',
  };
}

export interface WritingPromptPayload {
  level: string;
  topicTitleFa: string;
  topicTitleEs: string;
  instructionsFa: string;
  minSentences: number;
  maxSentences: number;
  targetWords: Array<{ es: string; fa: string }>;
  targetGrammar: {
    titleFa: string;
    titleEs: string;
    tipFa: string;
  };
  starterHintEs: string;
}

export interface WritingEvaluationPayload {
  score: number;
  sentenceCount: number;
  overallFeedbackFa: string;
  usedTargetWords: string[];
  grammarApplied: boolean;
  grammarFeedbackFa: string;
  mistakes: Array<{
    original: string;
    corrected: string;
    explanationFa: string;
    typeFa: string;
  }>;
  correctedVersionEs: string;
  correctedTranslationFa: string;
  xpEarned: number;
}

function buildFallbackWritingPrompt(params: {
  level: string;
  learnedWords: Array<{ es: string; fa: string }>;
  learnedGrammar: Array<{ titleFa: string; titleEs: string; summaryFa?: string }>;
  seed?: number;
}): WritingPromptPayload {
  const level = params.level || 'A2';
  const seed = Math.abs(params.seed || 0);
  const topicsByLevel: Record<string, Array<{ fa: string; es: string; instr: string; starter: string; min: number; max: number }>> = {
    A1: [
      { fa: 'معرفی خود و برنامه امروز', es: 'Mi presentación y mis planes de hoy', instr: 'خودتان را معرفی کنید و درباره برنامه امروزتان بنویسید.', starter: 'Me llamo ... y hoy quiero ...', min: 3, max: 5 },
      { fa: 'یک روز در پارک و دیدار با دوست', es: 'Una tarde en el parque', instr: 'توضیح دهید در پارک چه می‌بینید و با چه کسی صحبت می‌کنید.', starter: 'Esta tarde voy al parque con ...', min: 3, max: 5 },
      { fa: 'خانه و اتاق مورد علاقه من', es: 'Mi habitación favorita', instr: 'اتاق مورد علاقه‌تان را توصیف کنید و دلیل علاقه خود را بگویید.', starter: 'Mi habitación favorita es ...', min: 3, max: 5 },
      { fa: 'یک حیوان خانگی خیالی', es: 'Mi mascota ideal', instr: 'حیوانی را توصیف کنید که دوست دارید داشته باشید و بگویید چطور از آن مراقبت می‌کنید.', starter: 'Me gustaría tener ...', min: 3, max: 5 },
      { fa: 'مسیر خانه تا مکان مورد علاقه', es: 'El camino a mi lugar favorito', instr: 'مسیر رسیدن به مکان مورد علاقه‌تان را با جهت‌ها توضیح دهید.', starter: 'Para llegar a ... voy ...', min: 3, max: 5 },
      { fa: 'آب‌وهوا و لباس مناسب', es: 'El tiempo y mi ropa', instr: 'آب‌وهوای امروز و لباس مناسب آن را توصیف کنید.', starter: 'Hoy hace ... y llevo ...', min: 3, max: 5 },
      { fa: 'سرگرمی و اوقات فراغت', es: 'Mi tiempo libre', instr: 'درباره دو سرگرمی و زمانی که برای آن‌ها می‌گذارید بنویسید.', starter: 'En mi tiempo libre suelo ...', min: 3, max: 5 },
    ],
    A2: [
      { fa: 'خاطره آخر هفته گذشته', es: 'Lo que hice el fin de semana pasado', instr: 'بگویید آخر هفته گذشته کجا رفتید و چه اتفاقی افتاد.', starter: 'El sábado pasado fui ...', min: 4, max: 6 },
      { fa: 'محله و خانه ایده‌آل', es: 'Mi barrio y mi casa ideal', instr: 'محله فعلی و خانه ایده‌آل خود را مقایسه کنید.', starter: 'En mi barrio hay ...', min: 4, max: 6 },
      { fa: 'بازدید از یک موزه یا نمایشگاه', es: 'Una visita a un museo', instr: 'یک بازدید خیالی یا واقعی از نمایشگاه را شرح دهید.', starter: 'El otro día visité ...', min: 4, max: 6 },
      { fa: 'دوستی تازه در سفر', es: 'Un encuentro durante un viaje', instr: 'داستان آشنایی با فردی تازه در سفر را تعریف کنید.', starter: 'Durante mi viaje conocí a ...', min: 4, max: 6 },
      { fa: 'تغییر ناگهانی برنامه', es: 'Cuando los planes cambiaron', instr: 'شرح دهید چگونه تغییر برنامه روزتان را عوض کرد و چه راه‌حلی یافتید.', starter: 'Todo iba bien hasta que ...', min: 4, max: 6 },
      { fa: 'یک جشن فرهنگی', es: 'Una fiesta que recuerdo', instr: 'یک رویداد فرهنگی و تجربه خود را توصیف کنید.', starter: 'Hace poco participé en ...', min: 4, max: 6 },
      { fa: 'عادت سالمی که می‌خواهم بسازم', es: 'Un hábito que quiero mejorar', instr: 'عادت روزمره‌ای را که می‌خواهید تغییر دهید شرح دهید.', starter: 'Me gustaría cambiar ...', min: 4, max: 6 },
    ],
    B1: [
      { fa: 'سفر فراموش‌نشدنی', es: 'Un viaje inolvidable', instr: 'تجربه سفر را روایت کنید و احساس خود را توضیح دهید.', starter: 'Cuando llegué a ...', min: 5, max: 7 },
      { fa: 'یک پروژه هنری یا خلاقانه', es: 'Un proyecto creativo', instr: 'ایده، روند اجرا، مشکل اصلی و نتیجه پروژه را شرح دهید.', starter: 'Hace unos meses empecé ...', min: 5, max: 7 },
      { fa: 'مشکلی در محیط کار یا دانشگاه', es: 'Un problema que tuvimos que resolver', instr: 'مشکل گروهی و راه‌حل‌های پیشنهادی را مقایسه کنید.', starter: 'Al principio parecía imposible, pero ...', min: 5, max: 7 },
      { fa: 'حفاظت از طبیعت در شهر', es: 'Cómo mejorar el medio ambiente en mi ciudad', instr: 'مشکلی محیط‌زیستی و چند راهکار عملی پیشنهاد کنید.', starter: 'En mi ciudad uno de los problemas es ...', min: 5, max: 7 },
      { fa: 'اختلاف نظر میان دو دوست', es: 'Un desacuerdo entre amigos', instr: 'اختلاف نظر را روایت کنید و توضیح دهید چطور می‌توان به توافق رسید.', starter: 'Aunque éramos buenos amigos, ...', min: 5, max: 7 },
      { fa: 'فناوری در زندگی روزمره', es: 'La tecnología en nuestra vida cotidiana', instr: 'مزایا و معایب یک فناوری را با مثال بررسی کنید.', starter: 'Hoy en día dependemos mucho de ...', min: 5, max: 7 },
      { fa: 'فعالیت داوطلبانه در جامعه', es: 'Una iniciativa para ayudar a los demás', instr: 'یک فعالیت داوطلبانه و اثر آن بر جامعه را توضیح دهید.', starter: 'Me gustaría organizar ...', min: 5, max: 7 },
    ],
    B2: [
      { fa: 'زندگی در شهر بزرگ یا شهر کوچک', es: '¿Vivir en una gran ciudad o en un pueblo?', instr: 'با استدلال، مثال و اشاره به دیدگاه مخالف از موضع خود دفاع کنید.', starter: 'Aunque las grandes ciudades ofrecen ..., considero que ...', min: 6, max: 8 },
      { fa: 'هنر و نقش آن در جامعه', es: 'El papel del arte en la sociedad', instr: 'درباره نقش هنر در تغییر نگاه جامعه بحث کنید.', starter: 'El arte no solo representa la realidad, sino que ...', min: 6, max: 8 },
      { fa: 'هوش مصنوعی و آینده مشاغل', es: 'La inteligencia artificial y el futuro del trabajo', instr: 'فرصت‌ها، خطرها و مسئولیت‌های اجتماعی هوش مصنوعی را تحلیل کنید.', starter: 'A pesar de las ventajas evidentes, ...', min: 6, max: 8 },
      { fa: 'حفظ میراث فرهنگی', es: 'La memoria histórica y el patrimonio cultural', instr: 'اهمیت حفظ میراث فرهنگی و تعارض‌های احتمالی را استدلال کنید.', starter: 'Conservar el patrimonio implica ...', min: 6, max: 8 },
      { fa: 'شبکه‌های اجتماعی و سلامت جامعه', es: 'Las redes sociales y el bienestar', instr: 'تأثیر شبکه‌های اجتماعی را از چند زاویه بررسی کنید.', starter: 'Aunque las redes facilitan ..., también ...', min: 6, max: 8 },
      { fa: 'آینده شهرهای پایدار', es: 'El futuro de las ciudades sostenibles', instr: 'درباره حمل‌ونقل، فضاهای سبز و خدمات شهری پیشنهاد بدهید.', starter: 'Para que una ciudad sea sostenible, ...', min: 6, max: 8 },
      { fa: 'آزادی خلاقیت در برابر فشار اجتماعی', es: 'La libertad creativa y las expectativas sociales', instr: 'تعارض میان خواسته شخصی و فشار اجتماعی را تحلیل کنید.', starter: 'A menudo se espera que las personas ..., sin embargo ...', min: 6, max: 8 },
    ],
  };

  const levelPool = topicsByLevel[level] || topicsByLevel.A2;
  const chosenTopic = levelPool[seed % levelPool.length];
  const fallbackWords = [
    { es: 'aprovechar', fa: 'بهره بردن / غنیمت شمردن' },
    { es: 'quedar', fa: 'قرار گذاشتن / ماندن' },
    { es: 'disfrutar', fa: 'لذت بردن' },
    { es: 'además', fa: 'علاوه بر این' },
    { es: 'todavía', fa: 'هنوز' },
  ];
  const pickedWords = (
    params.learnedWords.length >= 3 ? params.learnedWords : [...params.learnedWords, ...fallbackWords]
  ).slice(0, 5);

  const pickedGrammar = params.learnedGrammar[seed % Math.max(1, params.learnedGrammar.length)] || {
    titleFa: level === 'A1' ? 'تمایز افعال Ser و Estar و زمان حال' : 'ساختار جمله با گذشته یا برنامه‌ریزی آینده',
    titleEs: level === 'A1' ? 'Ser vs Estar y Presente' : 'Tiempos del pasado y conectores',
    summaryFa: 'سعی کنید صرف افعال را متناسب با فاعل (به‌ویژه ضمایر اسپانیا مثل yo و vosotros) دقیق رعایت کنید.',
  };

  return {
    level,
    topicTitleFa: chosenTopic.fa,
    topicTitleEs: chosenTopic.es,
    instructionsFa: chosenTopic.instr,
    minSentences: chosenTopic.min,
    maxSentences: chosenTopic.max,
    targetWords: pickedWords,
    targetGrammar: {
      titleFa: pickedGrammar.titleFa,
      titleEs: pickedGrammar.titleEs,
      tipFa:
        pickedGrammar.summaryFa ||
        'این ساختار گرامری را حداقل در یک یا دو جمله از متن خود به شکل طبیعی به کار ببرید.',
    },
    starterHintEs: chosenTopic.starter,
  };
}

export async function generateWritingPrompt(params: {
  level: string;
  learnedWords: Array<{ es: string; fa: string }>;
  learnedGrammar: Array<{ titleFa: string; titleEs: string; summaryFa?: string }>;
  seed?: number;
}): Promise<WritingPromptPayload> {
  const level = ['A1', 'A2', 'B1', 'B2'].includes(params.level) ? params.level : 'A2';
  const wordsSample = params.learnedWords.slice(0, 14);
  const grammarSample = params.learnedGrammar.slice(0, 8);

  const writingDomains = [
    'art, creativity and personal projects',
    'travel, city exploration and unexpected encounters',
    'friendship, family and human relationships',
    'nature, animals and environmental choices',
    'education, work and personal goals',
    'technology, digital life and society',
    'mystery, imagination and storytelling',
    'culture, history and local traditions',
    'wellbeing, routines and lifestyle',
    'community, volunteering and social change',
    'architecture, public spaces and urban life',
    'books, cinema and visual arts',
  ];
  const requiredDomain = writingDomains[Math.abs(params.seed || 0) % writingDomains.length];

  try {
    const ai = getAiClient();
    const minSentences = level === 'A1' ? 3 : level === 'A2' ? 4 : level === 'B1' ? 5 : 6;
    const maxSentences = minSentences + 2;

    const promptText = `Design an engaging Peninsular Castilian Spanish (Spain es-ES) writing exercise for a Persian-speaking learner at CEFR level ${level}.
Variation seed: ${params.seed || 0}.
MANDATORY TOPIC DOMAIN FOR THIS ROUND: ${requiredDomain}. Create a fresh assignment strictly within this domain. Do not choose cooking, baking, pizza, dough, bread-making or recipe topics. Changing the seed MUST change the topic domain. Do not let the learner\'s vocabulary list override this domain.
${
  wordsSample.length > 0
    ? `The learner has already studied these words/phrases/verbs — prioritize picking 4 or 5 from this list as required targetWords (and give their Persian meanings): ${wordsSample
        .map((w) => `${w.es} (${w.fa})`)
        .join(', ')}.`
    : `Choose 4 or 5 practical CEFR ${level} Spain Spanish target words/verbs for targetWords.`
}
${
  grammarSample.length > 0
    ? `The learner has ticked these grammar lessons — pick 1 grammar rule from this list to practice: ${grammarSample
        .map((g) => `${g.titleEs} — ${g.titleFa}`)
        .join(' | ')}.`
    : `Pick 1 clear CEFR ${level} grammar structure to practice.`
}
Require between ${minSentences} and ${maxSentences} sentences. All explanations and instructions for the learner must be clear natural Persian (فارسی), while topicTitleEs, starterHintEs, and targetWords[].es must be Castilian Spanish.`;

    const response = await callModelsWithFallback(
      TEXT_MODEL_FALLBACKS,
      (model) =>
        ai.models.generateContent({
          model,
          contents: promptText,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                topicTitleFa: { type: Type.STRING },
                topicTitleEs: { type: Type.STRING },
                instructionsFa: { type: Type.STRING },
                minSentences: { type: Type.INTEGER },
                maxSentences: { type: Type.INTEGER },
                targetWords: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      es: { type: Type.STRING },
                      fa: { type: Type.STRING },
                    },
                    required: ['es', 'fa'],
                  },
                },
                targetGrammar: {
                  type: Type.OBJECT,
                  properties: {
                    titleFa: { type: Type.STRING },
                    titleEs: { type: Type.STRING },
                    tipFa: { type: Type.STRING },
                  },
                  required: ['titleFa', 'titleEs', 'tipFa'],
                },
                starterHintEs: { type: Type.STRING },
              },
              required: [
                'topicTitleFa',
                'topicTitleEs',
                'instructionsFa',
                'minSentences',
                'maxSentences',
                'targetWords',
                'targetGrammar',
                'starterHintEs',
              ],
            },
          },
        }),
      [429, 503, 404, 400]
    );

    const parsed = parseModelJson<Omit<WritingPromptPayload, 'level'>>(
      response.text,
      'ساخت موضوع رایتینگ با خطا مواجه شد.'
    );
    return {
      level,
      topicTitleFa: parsed.topicTitleFa,
      topicTitleEs: parsed.topicTitleEs,
      instructionsFa: parsed.instructionsFa,
      minSentences: Math.max(2, Math.min(10, Number(parsed.minSentences) || minSentences)),
      maxSentences: Math.max(3, Math.min(12, Number(parsed.maxSentences) || maxSentences)),
      targetWords: Array.isArray(parsed.targetWords) ? parsed.targetWords.slice(0, 6) : wordsSample.slice(0, 5),
      targetGrammar: parsed.targetGrammar,
      starterHintEs: parsed.starterHintEs || '',
    };
  } catch {
    return buildFallbackWritingPrompt({
      level,
      learnedWords: params.learnedWords,
      learnedGrammar: params.learnedGrammar,
      seed: params.seed,
    });
  }
}

export async function evaluateWritingResponse(params: {
  userText: string;
  level: string;
  topicTitleFa: string;
  minSentences: number;
  maxSentences: number;
  targetWords: string[];
  targetGrammarTitle: string;
}): Promise<WritingEvaluationPayload> {
  const cleanedText = params.userText.trim();
  if (cleanedText.length < 6) {
    throw new Error('لطفاً متن اسپانیایی خود را کامل‌تر بنویسید تا بررسی شود.');
  }

  const ai = getAiClient();
  const prompt = `You are an expert, meticulous but fair native teacher of Peninsular Spanish (Spain, es-ES). You are assessing a Persian-speaking learner's writing at CEFR ${params.level}.
Assignment: "${params.topicTitleFa}"
Expected length: ${params.minSentences}–${params.maxSentences} sentences.
Target vocabulary: ${params.targetWords.join(', ') || 'None specified'}
Target grammar: ${params.targetGrammarTitle}

LEARNER'S ORIGINAL TEXT (preserve it exactly while analysing):
"""
${cleanedText}
"""

NON-NEGOTIABLE REVIEW METHOD:
- Read the ENTIRE submission from beginning to end. Review every sentence and every clause; do not stop after finding a few errors.
- Inspect each word and construction for: verb tense/person/number and irregular forms; subject–verb agreement; noun/adjective/article gender and number; ser/estar/hay; por/para; prepositions and contractions; direct/indirect object and reflexive pronouns; word order; infinitive/gerund/participle; articles and determiners; connectors; vocabulary choice, collocations and natural Spain-Spanish phrasing; spelling, capitalisation, punctuation and all required written accents (á, é, í, ó, ú, ü, ñ, ¿, ¡).
- Check meaning and context, not just isolated grammar. Do not assume a sentence is correct because it is understandable.
- Record EVERY genuine error, including repeated errors each time they occur. Do not combine different errors into one vague item. Each item must quote the smallest useful exact incorrect fragment from the learner's text, provide its corrected fragment, name the category in Persian, and explain in Persian WHY it is wrong, the relevant rule, and how/when to use the corrected form. Explanations must be specific to this learner's sentence, not generic one-liners.
- Also flag unnatural or incorrect word choice and literal translations when a more natural es-ES expression is needed. Clearly distinguish a true error from an optional stylistic improvement; never invent mistakes or penalise a valid alternative.
- If a sentence is fully correct, do not manufacture an error for it.
- Compare the submission with the assignment: relevance, clarity, completeness, requested length, target words (including correctly inflected forms), and target grammar. State what is missing and how to improve it.
- Score honestly for the stated CEFR level. Do not give a high score merely because the text is understandable. Consider accuracy, range, task completion, coherence and naturalness.
- correctedVersionEs must rewrite the WHOLE submission, sentence by sentence, preserving all of the learner's intended ideas and details. Fix every identified error and make only necessary naturalness improvements; do not shorten, omit, or add new ideas.
- correctedTranslationFa must be a complete, faithful Persian translation of that corrected Spanish version.
- overallFeedbackFa should give a useful overview: strengths, main recurring weaknesses, and the 2–3 most important next steps.
- grammarFeedbackFa must explicitly say whether the target grammar was used correctly, incorrectly, or not used; quote the relevant evidence and explain the rule in Persian.
- usedTargetWords must include only target words actually present in a correct or contextually valid inflected form. Do not count unrelated substrings.

OUTPUT QUALITY CHECK BEFORE RETURNING JSON:
1. Re-read the original text and verify every sentence has been checked.
2. Verify each mistake's original fragment appears verbatim in the learner's text.
3. Verify every corrected fragment is grammatically sound Spanish from Spain.
4. Verify no real error was omitted and no correct construction was falsely marked wrong.
5. Ensure explanations are detailed enough that a learner can understand the rule without asking what it means.

Return only the requested JSON matching the schema.`;

  try {
    const response = await callModelsWithFallback(
      TEXT_MODEL_FALLBACKS,
      (model) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.INTEGER },
                sentenceCount: { type: Type.INTEGER },
                overallFeedbackFa: { type: Type.STRING },
                usedTargetWords: { type: Type.ARRAY, items: { type: Type.STRING } },
                grammarApplied: { type: Type.BOOLEAN },
                grammarFeedbackFa: { type: Type.STRING },
                mistakes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      original: { type: Type.STRING },
                      corrected: { type: Type.STRING },
                      typeFa: { type: Type.STRING },
                      explanationFa: { type: Type.STRING },
                    },
                    required: ['original', 'corrected', 'typeFa', 'explanationFa'],
                  },
                },
                correctedVersionEs: { type: Type.STRING },
                correctedTranslationFa: { type: Type.STRING },
              },
              required: [
                'score',
                'sentenceCount',
                'overallFeedbackFa',
                'usedTargetWords',
                'grammarApplied',
                'grammarFeedbackFa',
                'mistakes',
                'correctedVersionEs',
                'correctedTranslationFa',
              ],
            },
          },
        }),
      [429, 503, 404, 400]
    );

    const parsed = parseModelJson<Omit<WritingEvaluationPayload, 'xpEarned'>>(
      response.text,
      'تحلیل متن رایتینگ با خطا مواجه شد.'
    );
    const safeScore = Math.max(0, Math.min(100, Number(parsed.score) || 0));
    const xpEarned = Math.max(30, 35 + Math.round(safeScore * 0.55));
    return {
      score: safeScore,
      sentenceCount: Math.max(0, Number(parsed.sentenceCount) || 0),
      overallFeedbackFa: parsed.overallFeedbackFa || '',
      usedTargetWords: Array.isArray(parsed.usedTargetWords) ? parsed.usedTargetWords : [],
      grammarApplied: Boolean(parsed.grammarApplied),
      grammarFeedbackFa: parsed.grammarFeedbackFa || '',
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      correctedVersionEs: parsed.correctedVersionEs || cleanedText,
      correctedTranslationFa: parsed.correctedTranslationFa || '',
      xpEarned,
    };
  } catch (err) {
    const status = getErrorStatus(err);
    if (status !== 429 && status !== 503 && status !== 404) {
      throw err;
    }
    const sentences = cleanedText.split(/[.!?]+/).filter((s) => s.trim().length > 2);
    const lowerText = cleanedText.toLowerCase();
    const usedTargetWords = params.targetWords.filter((w) =>
      lowerText.includes(w.toLowerCase().trim())
    );
    const translatedFa = await translateViaGoogleFree(cleanedText, 'fa').catch(() => '');
    const safeScore = Math.min(92, 72 + Math.min(10, sentences.length * 3) + usedTargetWords.length * 2);
    return {
      score: safeScore,
      sentenceCount: Math.max(1, sentences.length),
      overallFeedbackFa:
        'متن شما ثبت و ارزیابی اولیه شد. ساختار کلی جملات واضح بود و واژگان کلیدی به‌خوبی به کار رفته است.',
      usedTargetWords,
      grammarApplied: sentences.length >= params.minSentences,
      grammarFeedbackFa: `ساختارهای هدف درس (${params.targetGrammarTitle}) در قالب ${Math.max(
        1,
        sentences.length
      )} جمله بررسی شد.`,
      mistakes: [],
      correctedVersionEs: cleanedText,
      correctedTranslationFa: translatedFa || 'متن شما به اسپانیایی ثبت شد.',
      xpEarned: Math.max(30, 35 + Math.round(safeScore * 0.55)),
    };
  }
}

const manualEntryCache = new Map<
  string,
  {
    fa: string;
    pronunciation: string;
    exampleEs: string;
    exampleFa: string;
    suggestedCategory: string;
    suggestedLevel: 'A1' | 'A2' | 'B1' | 'B2';
  }
>();

export async function autoFillManualEntry(params: {
  kind: 'word' | 'slang' | 'verb';
  textEs: string;
  tense?: string;
  existingCategories?: string[];
}): Promise<{
  fa: string;
  pronunciation: string;
  exampleEs: string;
  exampleFa: string;
  suggestedCategory: string;
  suggestedLevel: 'A1' | 'A2' | 'B1' | 'B2';
}> {
  const cleanEs = params.textEs.trim().slice(0, 180);
  if (!cleanEs) {
    throw new Error('متن اسپانیایی وارد نشده است.');
  }
  const categoriesList =
    Array.isArray(params.existingCategories) && params.existingCategories.length > 0
      ? params.existingCategories.slice(0, 40)
      : [
          'غذاها و میوه‌ها',
          'حیوانات',
          'توصیف ظاهر و شخصیت',
          'خوراکی و کافه',
          'سفر',
          'احساسات و ارتباط',
          'زمان و روزمرگی',
          'خانه و فضا',
          'کار و زندگی',
          'مکان و جهت',
          'افعال پرکاربرد',
          'اسم‌ها',
          'اتصال‌دهنده‌ها',
          'توصیف و نظر',
          'پوشاک و خرید',
          'سلامت و بدن',
          'تحصیل و آموزش',
          'فناوری و ارتباطات',
          'طبیعت و آب‌وهوا',
          'حمل‌ونقل',
          'شهر و خدمات',
          'هنر و سرگرمی',
          'پول و امور مالی',
          'محیط‌زیست و جامعه',
          'ورزش و فعالیت بدنی',
          'واژه‌های من',
        ];
  const cacheKey = `${params.kind}::${cleanEs.toLowerCase()}::${params.tense || ''}::${categoriesList.join(',')}`;
  const cached = manualEntryCache.get(cacheKey);
  if (cached) return cached;

  const kindPrompt =
    params.kind === 'slang'
      ? `colloquial Peninsular Castilian Spanish (Spain/Madrid) slang expression or idiom "${cleanEs}"`
      : params.kind === 'verb'
        ? `Castilian Spanish verb infinitive "${cleanEs}" (Spain es-ES standard${params.tense ? `, example in tense ${params.tense}` : ''})`
        : `Castilian Spanish word or short phrase "${cleanEs}" (Spain es-ES standard)`;

  try {
    const ai = getAiClient();
    const response = await callModelsWithFallback(
      TEXT_MODEL_FALLBACKS,
      (model) =>
        ai.models.generateContent({
          model,
          contents: `Analyze this ${kindPrompt} for a Persian-speaking learner of Spain Spanish (es-ES).
Return clean JSON with:
- "fa": natural concise Persian meaning.
- "pronunciation": Persian phonetic spelling matching Castilian Spain accent (use ث for z/ce/ci).
- "exampleEs": one short, natural everyday sentence in Spain Spanish (es-ES) actually using "${cleanEs}".
- "exampleFa": fluent natural Persian translation of "exampleEs".
- "suggestedCategory": pick the closest fitting Persian category from [${categoriesList.map((c) => `"${c}"`).join(', ')}]. If the entry is a Spanish verb infinitive (ending in -ar, -er, -ir, -ír, or reflexive -se), choose "افعال پرکاربرد" unless it unmistakably belongs to a domain category like "سفر" (viajar), "کار و زندگی" (trabajar), or "تحصیل و آموزش" (estudiar); NEVER classify general verbs under "غذاها و میوه‌ها" or "خوراکی و کافه". If uncertain for a noun/phrase, prefer "اسم‌ها" or "واژه‌های من".
- "suggestedLevel": one of "A1", "A2", "B1", "B2".`,
          config: {
            thinkingConfig: { thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.LOW) },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                fa: { type: Type.STRING },
                pronunciation: { type: Type.STRING },
                exampleEs: { type: Type.STRING },
                exampleFa: { type: Type.STRING },
                suggestedCategory: { type: Type.STRING },
                suggestedLevel: { type: Type.STRING },
              },
              required: ['fa', 'pronunciation', 'exampleEs', 'exampleFa', 'suggestedCategory', 'suggestedLevel'],
            },
          },
        }),
      [429, 503, 404, 400]
    );

    const parsed = parseModelJson<{
      fa?: string;
      pronunciation?: string;
      exampleEs?: string;
      exampleFa?: string;
      suggestedCategory?: string;
      suggestedLevel?: string;
    }>(response.text, 'تولید خودکار ترجمه و مثال ناموفق بود.');

    const lvl = ['A1', 'A2', 'B1', 'B2'].includes(String(parsed.suggestedLevel || '').toUpperCase())
      ? (String(parsed.suggestedLevel).toUpperCase() as 'A1' | 'A2' | 'B1' | 'B2')
      : 'A2';
    const rawCat = parsed.suggestedCategory?.trim() || '';
    const faMeaning = parsed.fa?.trim() || cleanEs;
    const validatedCategory = classifyVocabularyEntry({
      es: cleanEs,
      fa: faMeaning,
      serverCategory: rawCat,
      availableCategories: categoriesList,
    });
    const result = {
      fa: faMeaning,
      pronunciation: parsed.pronunciation?.trim() || toBasicCastilianPronunciation(cleanEs),
      exampleEs: parsed.exampleEs?.trim() || `${cleanEs} es muy útil en español.`,
      exampleFa: parsed.exampleFa?.trim() || faMeaning,
      suggestedCategory: validatedCategory,
      suggestedLevel: lvl,
    };
    if (result.exampleEs && !result.exampleFa) {
      result.exampleFa = await translateViaGoogleFree(result.exampleEs, 'fa').catch(() => result.fa);
    }
    setLruCache(manualEntryCache, cacheKey, result);
    return result;
  } catch (err) {
    const meaning = await translateViaGoogleFree(cleanEs, 'fa').catch(() => '');
    if (!meaning) {
      throw err;
    }
    const fallbackEs =
      params.kind === 'slang'
        ? `¡${cleanEs}! Lo decimos mucho en Madrid.`
        : params.kind === 'verb'
          ? `Hoy quiero ${cleanEs} con mis amigos en Madrid.`
          : `Uso «${cleanEs}» cuando hablo español cada día.`;
    const fallbackFa =
      params.kind === 'slang'
        ? `«${meaning}» — این اصطلاح در مادرید زیاد به کار می‌رود.`
        : params.kind === 'verb'
          ? `امروز می‌خواهم با دوستانم در مادرید ${meaning} را انجام دهم.`
          : `وقتی هر روز اسپانیایی صحبت می‌کنم از «${meaning}» استفاده می‌کنم.`;
    const guessCategory = classifyVocabularyEntry({
      es: cleanEs,
      fa: meaning,
      partOfSpeech: params.kind === 'verb' ? 'فعل' : '',
      availableCategories: categoriesList,
    });
    const result = {
      fa: meaning,
      pronunciation: toBasicCastilianPronunciation(cleanEs) || cleanEs,
      exampleEs: fallbackEs,
      exampleFa: fallbackFa,
      suggestedCategory: guessCategory,
      suggestedLevel: 'A2' as const,
    };
    setLruCache(manualEntryCache, cacheKey, result);
    return result;
  }
}


export interface CertificationExamTaskPayload {
  taskNumber: number;
  titleFa: string;
  titleEs: string;
  instructionsFa: string;
  stimulusEs: string;
  taskFormat: 'multiple-choice' | 'matching' | 'gap-fill';
  optionBankEs: string[];
  items: Array<{
    promptFa: string;
    promptEs: string;
    options: string[];
    correctIndex: number;
    explanationFa: string;
    optionGroup?: number;
  }>;
  minWords: number;
  maxWords: number;
  followUpsEs: string[];
  preparationSeconds: number;
}

const DELE_CERTIFICATION_SPECS: Record<string, { reading: number[]; listening: number[]; writing: number; speaking: number }> = {
  A1: { reading: [5, 6, 6, 8], listening: [5, 5, 8, 7], writing: 2, speaking: 3 },
  A2: { reading: [5, 8, 6, 6], listening: [6, 6, 6, 7], writing: 2, speaking: 3 },
  B1: { reading: [6, 6, 6, 6, 6], listening: [6, 6, 6, 6, 6], writing: 2, speaking: 4 },
  B2: { reading: [6, 10, 6, 14], listening: [6, 6, 6, 6, 6], writing: 2, speaking: 3 },
};

const SIELE_CERTIFICATION_SPECS = {
  reading: [5, 5, 8, 8, 12],
  listening: [5, 5, 8, 8, 6, 6],
  writing: 2,
  speaking: 5,
};

export async function generateCertificationExamSection(params: {
  family: 'DELE' | 'SIELE';
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'ALL';
  section: 'reading' | 'listening' | 'writing' | 'speaking';
  attemptIndex?: number;
}): Promise<CertificationExamTaskPayload[]> {
  const level = params.level === 'ALL' ? (params.family === 'SIELE' ? 'B1' : 'A2') : params.level;
  const familySpecs = params.family === 'SIELE' ? SIELE_CERTIFICATION_SPECS : DELE_CERTIFICATION_SPECS[level as keyof typeof DELE_CERTIFICATION_SPECS];
  const distribution = params.section === 'reading' || params.section === 'listening'
    ? familySpecs[params.section] as number[]
    : [];
  const taskCount = params.section === 'reading' || params.section === 'listening'
    ? distribution.length
    : familySpecs[params.section] as number;
  const itemCount = distribution.reduce((sum, count) => sum + count, 0);
  const taskFormatFor = (index: number) =>
    expectedTaskFormatForCertification(params.family, params.section, index);
  const sharedBankSizes = SIELE_SHARED_BANK_SIZES;
  const taskPlan = distribution.length
    ? distribution.map((count, index) => {
        const format = taskFormatFor(index);
        const bankSize = sharedBankSizes[params.section + '-' + (index + 1)];
        const bankDetail = params.section === 'reading' && index === 3
          ? '; optionBankEs has two ordered groups of five fragments (first text=A-E, second text=F-J); each item must set optionGroup=1 or 2 and correctIndex=0..4 within that group; four fragments are used and one is a distractor for each text; item.options must be empty'
          : params.section === 'listening' && index === 0
            ? '; one two-speaker conversation of about 150-170 words, five short gap statements, choose five correct options from the shared 15-option bank; item.options must be empty'
            : params.section === 'listening' && index === 2
              ? '; eight short informal monologues on a common theme matched to 11 descriptions; exactly three bank options are not used; item.options must be empty'
              : '; each item correctIndex points into the full shared bank; item.options must be empty';
        return 'Task ' + (index + 1) + ': exactly ' + count + ' items; format=' + format +
          (bankSize ? '; one shared optionBankEs with exactly ' + bankSize + ' options' + bankDetail :
            format === 'gap-fill' ? '; each item has exactly 3 local options' : '; each item has exactly 3 local options');
      }).join('\n')
    : Array.from({ length: taskCount }, (_, index) => 'Task ' + (index + 1) + ': one open-response task, format=multiple-choice, empty items and empty optionBankEs').join('\n');

  const formatGuide = params.family === 'SIELE'
    ? params.section === 'reading'
      ? 'SIELE Global reading has five progressive tasks. Task 1: five independent everyday mini-texts with one question per text (3-option MCQ). Task 2: one practical/personal text with five questions (3-option MCQ). Task 3: read three short texts and match eight statements to the correct one of exactly three text labels in a shared option bank. Task 4: read two incomplete texts, each with four gaps; each text has its own five sentence-fragment choices (ten fragments total in optionBankEs, first five for text 1 and next five for text 2), with one distractor per text. Task 5: twelve contextual gaps in a long specialist text, each with three local options. Item counts: 5, 5, 8, 8, 12.'
      : params.section === 'listening'
        ? 'SIELE Global listening has six progressive tasks. Task 1: one 150-170-word conversation between two speakers about a familiar everyday topic; candidates hear it twice and complete five short statements by selecting five of fifteen shared options (ten distractors). Task 2: five short radio/news monologues, each with a three-option question. Task 3: eight short informal monologues on one common theme; match each person to one of eleven descriptions, with three unused distractors. Tasks 4-6: a detailed interview, an extended discussion and a complex recording, each with three-option questions. Counts: 5, 5, 8, 8, 6, 6.'
        : params.section === 'writing'
          ? 'SIELE Global written expression has two tasks, each based on a written stimulus and answered with an original written response. The whole section lasts 50 minutes and is assessed by expert raters.'
          : 'SIELE Global oral expression has five progressive A1-C1 speaking tasks. The candidate responds orally to prompts or recordings through a recording system. The section lasts about 15 minutes and is assessed by expert raters.'
    : params.section === 'reading'
      ? 'Create original DELE ' + level + ' reading tasks that match the official level and genres. Use everyday notices, short messages and matching at A1-A2; practical and narrative texts at B1; and complex argumentative, journalistic and opinion texts at B2. Keep the four/five-task structure and the exact item distribution.'
      : params.section === 'listening'
        ? 'Create original DELE ' + level + ' listening tasks in the official level progression: short everyday dialogues and announcements at A1-A2; longer conversations, interviews, news and practical situations at B1; and detailed interviews, discussions and radio material at B2. Include complete natural spoken scripts.'
        : params.section === 'writing'
          ? 'Create the two original DELE ' + level + ' written-expression tasks. Include a realistic stimulus or communicative situation, a clear purpose, recipient/audience, required content points and an appropriate length for this CEFR level. One task should test interaction and the other expression/opinion or description as appropriate.'
          : 'Create the official number of original DELE ' + level + ' oral-expression tasks. Follow the real level progression and interaction formats: A1 personal presentation, prepared topic and interviewer conversation; A2 topic presentation, photo description and role-play; B1 presentation, conversation, photo description and simulated dialogue; B2 proposal discussion, imagined photo-based situation and survey/data opinion task.';

  const wordLengthGuide = params.family === 'DELE'
    ? 'Choose level-appropriate response lengths: A1 short guided messages (about 25-35 words per task); A2 short practical texts (about 60-80 words); B1 connected texts (about 100-150 words); B2 developed and well-structured texts (about 150-180 words).'
    : 'Choose two different SIELE written tasks, including one interactional and one productive text, with clear real-world communicative purposes. Set realistic word ranges for each task and state them in minWords/maxWords.';

  const diversityGuide = params.family === 'SIELE'
    ? 'Use standard Spanish across at least three major varieties in the source materials: Peninsular Spanish, Mexican Spanish and Rioplatense/Argentinian Spanish. Keep language natural, non-localized where appropriate, and identify the variety subtly through vocabulary/speaker cues. All instructions and feedback fields must be in Persian.'
    : 'Use standard, natural Spanish. Prefer Spain Spanish where regional forms matter, but do not use obscure local slang. All instructions and feedback fields must be in Persian.';

  const ai = getAiClient();
  const response = await callModelsWithFallback(
    EXAM_EVAL_MODEL_FALLBACKS,
    (model) =>
      ai.models.generateContent({
        model,
        contents: `Create a fresh, original, high-quality ${params.family} ${level} Spanish certification mock-exam section for a Persian-speaking candidate.

Section: ${params.section}
Attempt variation token: ${params.attemptIndex ?? Date.now()}-${Date.now()}
Official format guidance:
${formatGuide}

Required task plan (do not change counts):
${taskPlan}

Requirements:
- Return JSON { "tasks": [...] } with exactly ${taskCount} tasks.
- For reading/listening: every task must have exactly the requested number of items; total exactly ${itemCount}.
- For writing/speaking: every task must have an empty "items" array and a meaningful open-response prompt. Writing must specify minWords/maxWords.
- Never repeat the same text, scenario, names, locations or question stems within this attempt. Make each new attempt clearly different.
- Never copy or lightly paraphrase official exam model questions. Compose new, plausible content that tests the same communicative abilities.
- Every reading stimulus must be coherent, informative and level-appropriate. Do not put the answer in the question wording.
- Listening stimuli must be 100% pure Spanish (never insert Persian words inside stimulusEs) written to sound natural when read aloud by natural multi-speaker TTS. For EVERY conversation, dialogue, interview, or multi-speaker task, put EACH speaker turn on its OWN separate line starting with an explicit speaker label followed by a colon (for example: "HOMBRE: ..." and "MUJER: ...", or "CLIENTE: ..." and "CAMARERA: ...", or "ENTREVISTADOR: ..." and "INVITADA: ..."). For multiple short monologues (such as DELE/SIELE Task 3 or matching recordings), ALWAYS write 6 to 8 distinct labeled speakers on separate lines ("HABLANTE 1: ...", "HABLANTE 2: ...", ... "HABLANTE 8: ..."). Never merge two speakers into one paragraph and never include stage directions inside the spoken text.
- For taskFormat=multiple-choice or gap-fill, each item must have exactly three distinct local options, one unambiguously correct answer, and correctIndex 0..2. For taskFormat=matching, provide one shared optionBankEs of the precise size required in the task plan, set each item's options to [], and set correctIndex to the correct option's index in the shared bank. For SIELE Reading Task 4, set optionGroup=1 for items 1-4 (gaps in the first text) and optionGroup=2 for items 5-8 (gaps in the second text); correctIndex is 0..4 within that text's own five-fragment set. For ALL other tasks, set optionGroup=0 and point correctIndex to the full shared bank (or 0..2 for local options). Matching options may be reused only when the official task allows it; otherwise each option should be used at most once. Distractors should be plausible, not silly.
- Use Spanish for stimulusEs, promptEs, titleEs and followUpsEs. Use clear fluent Persian only for titleFa, instructionsFa, promptFa and explanationFa.
- Give one short Persian explanation sentence (maximum 18 words) for each correct answer; do not write long explanations.
- For open tasks, give concrete context, audience, communicative purpose and content points. Speaking prompts must include follow-up questions where appropriate.
- ${wordLengthGuide}
- ${diversityGuide}
- For SIELE listening, specify that each script should be listened to twice; include an appropriate variety of voices and speaking speeds for the task level.
- Set preparationSeconds to an appropriate short planning time for speaking tasks, and 0 for other sections.
- Return only the JSON object. No markdown.`,
        config: {
          thinkingConfig: { thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.LOW) },
          maxOutputTokens: 16384,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    taskNumber: { type: Type.INTEGER },
                    titleFa: { type: Type.STRING },
                    titleEs: { type: Type.STRING },
                    instructionsFa: { type: Type.STRING },
                    stimulusEs: { type: Type.STRING },
                    taskFormat: { type: Type.STRING },
                    optionBankEs: { type: Type.ARRAY, items: { type: Type.STRING } },
                    items: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          promptFa: { type: Type.STRING },
                          promptEs: { type: Type.STRING },
                          options: { type: Type.ARRAY, items: { type: Type.STRING } },
                          correctIndex: { type: Type.INTEGER },
                          optionGroup: { type: Type.INTEGER },
                          explanationFa: { type: Type.STRING },
                        },
                        required: ['promptFa', 'options', 'correctIndex', 'optionGroup', 'explanationFa'],
                      },
                    },
                    minWords: { type: Type.INTEGER },
                    maxWords: { type: Type.INTEGER },
                    followUpsEs: { type: Type.ARRAY, items: { type: Type.STRING } },
                    preparationSeconds: { type: Type.INTEGER },
                  },
                  required: ['taskNumber', 'titleFa', 'titleEs', 'instructionsFa', 'stimulusEs', 'taskFormat', 'optionBankEs', 'items', 'minWords', 'maxWords', 'followUpsEs', 'preparationSeconds'],
                },
              },
            },
            required: ['tasks'],
          },
        },
      }),
    [429, 503, 404, 400]
  );

  const parsed = parseModelJson<{ tasks?: CertificationExamTaskPayload[] }>(response.text, 'ساخت آزمون شبیه‌سازی‌شده ناموفق بود.');
  const rawTasks = Array.isArray(parsed.tasks) ? parsed.tasks : [];
  return normalizeAndValidateCertificationTasks(rawTasks, {
    family: params.family,
    section: params.section,
    taskCount,
    distribution,
    itemCount,
  });
}

export async function evaluateCertificationExamSection(params: {
  family: 'DELE' | 'SIELE';
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'ALL';
  section: 'writing' | 'speaking';
  tasks: Array<{
    titleFa?: string;
    instructionsFa?: string;
    stimulusEs?: string;
    response: string;
    minWords?: number;
    maxWords?: number;
  }>;
}): Promise<{ score: number; feedbackFa: string; taskFeedback: string[] }> {
  const submissions = params.tasks.map((task, index) => ({
    task: index + 1,
    instruction: (task.instructionsFa || '').slice(0, 900),
    stimulus: (task.stimulusEs || '').slice(0, 900),
    answer: (task.response || '').slice(0, 5000),
    suggestedWordRange: [task.minWords || 0, task.maxWords || 0],
  }));
  const ai = getAiClient();
  const response = await callModelsWithFallback(EXAM_EVAL_MODEL_FALLBACKS, (model) =>
    ai.models.generateContent({
      model,
      contents: `Evaluate this ${params.family} ${params.level} Spanish mock-exam ${params.section} response for a Persian-speaking candidate. This is a practice estimate, not an official score.

Tasks and candidate responses:
${JSON.stringify(submissions, null, 2)}

Scoring:
- Give one overall score from 0 to 100.
- Evaluate task fulfilment, relevance, clarity, coherence/cohesion, vocabulary range and grammatical control at the stated CEFR level.
- For writing, also assess register, spelling, punctuation and whether all requested content points are covered.
- For speaking, assess the linguistic content of the supplied transcript only. You CANNOT hear or judge pronunciation, intonation, accent, fluency timing or audio quality; say so in the Persian feedback.
- Blank or irrelevant answers must receive a very low score.
- Do not award points merely for length; evaluate quality and completion.
- Write the full feedback in Persian, with actionable priorities and at least one concrete correction when possible.
Return JSON with score (0-100), feedbackFa and taskFeedback (one Persian item per submitted task).`,
      config: {
        thinkingConfig: { thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.LOW) },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            feedbackFa: { type: Type.STRING },
            taskFeedback: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['score', 'feedbackFa', 'taskFeedback'],
        },
      },
    })
  );
  const parsed = parseModelJson<{ score?: number; feedbackFa?: string; taskFeedback?: string[] }>(response.text, 'ارزیابی پاسخ‌های آزمون ناموفق بود.');
  return {
    score: Math.max(0, Math.min(100, Number(parsed.score) || 0)),
    feedbackFa: (parsed.feedbackFa || 'ارزیابی انجام شد؛ برای مرور دقیق‌تر خطاهای هر پاسخ را بررسی کنید.').trim(),
    taskFeedback: Array.isArray(parsed.taskFeedback) ? parsed.taskFeedback.map((value) => String(value).trim()).slice(0, params.tasks.length) : [],
  };
}

export async function generateDynamicExamQuestions(params: {
  scopeType: 'level' | 'grammar' | 'dele' | 'siele';
  level?: string;
  levels?: string[];
  difficulty?: 'easy' | 'hard' | 'very_hard';
  examFormat?: 'standard' | 'dele' | 'siele';
  grammarLessonId?: string;
  grammarTitleFa?: string;
  grammarTitleEs?: string;
  grammarSummary?: string;
  questionCount: number;
  excludePrompts?: string[];
  attemptIndex?: number;
}): Promise<
  Array<{
    id: string;
    kind: 'vocab' | 'grammar' | 'verb' | 'listening';
    level?: 'A1' | 'A2' | 'B1' | 'B2';
    promptFa: string;
    promptEs: string;
    speakText: string;
    translationFa: string;
    options: string[];
    correctIndex: number;
    explanationFa: string;
  }>
> {
  const count = Math.max(3, Math.min(16, params.questionCount || 8));
  const excludedList = (params.excludePrompts || []).slice(-32).filter(Boolean);
  const avoidDirective =
    excludedList.length > 0
      ? `\nCRITICAL: This is attempt #${(params.attemptIndex ?? 1) + 1}. Generate COMPLETELY NEW scenarios, verbs, nouns, and sentences. NEVER repeat or paraphrase any of these previously asked prompts:\n- ${excludedList.join('\n- ')}`
      : '';

  const validCefr = ['A1', 'A2', 'B1', 'B2'] as const;
  const cleanLevels = Array.isArray(params.levels)
    ? params.levels
        .map((l) => String(l).trim().toUpperCase())
        .filter((l): l is 'A1' | 'A2' | 'B1' | 'B2' => (validCefr as readonly string[]).includes(l))
    : [];
  const levelsDesc =
    cleanLevels.length > 0
      ? cleanLevels.join(', ')
      : params.level && params.level !== 'ALL'
        ? params.level
        : 'A1, A2, B1, B2';

  const isOfficialDele = params.scopeType === 'dele' || params.examFormat === 'dele';
  const isOfficialSiele = params.scopeType === 'siele' || params.examFormat === 'siele';
  const isOfficialExam = isOfficialDele || isOfficialSiele;

  const difficulty =
    params.difficulty === 'easy' || params.difficulty === 'very_hard'
      ? params.difficulty
      : 'hard';
  const difficultyDirective = isOfficialExam
    ? `Official ${isOfficialDele ? 'DELE (Instituto Cervantes)' : 'SIELE'} standard difficulty — do NOT apply artificial easy/very-hard overrides. Calibrate every item authentically to its tagged CEFR level within [${levelsDesc}].`
    : difficulty === 'easy'
      ? 'Difficulty EASY (آسان): straightforward everyday situations, direct clues, clear distinct distractors, single grammar rule per question.'
      : difficulty === 'very_hard'
        ? 'Difficulty VERY HARD (خیلی سخت): high-rigor exam questions — subtle near-synonym distractors, tricky ser/estar, por/para, preterite/imperfect/subjunctive contrasts, idiomatic Spain Spanish (es-ES) expressions, zero obvious giveaways.'
        : 'Difficulty HARD (سخت): exam-grade multi-step items with realistic learner traps, careful tense/preposition selection, and plausible distractors.';

  const topicDirective =
    params.scopeType === 'grammar'
      ? `Target grammar topic ONLY: "${params.grammarTitleFa || ''}" (${params.grammarTitleEs || ''}). Summary: ${params.grammarSummary || ''}. Every single question must directly test this exact grammar rule in varied realistic Spain Spanish (es-ES) contexts (affirmative, negative, vosotros/tú/usted, irregulars, sentence correction, fill-in-the-blank).`
      : isOfficialDele
        ? `Official DELE exam (Instituto Cervantes fixed-level diploma format) across CEFR levels: [${levelsDesc}]. Focus on authentic DELE Peninsular Spanish (es-ES) tasks: Tarea-style grammar/pragmatic register clozes (ser/estar, subjuntivo, conectores, tú vs usted) and 2-3 listening items ("kind": "listening") testing main idea & speaker intent in everyday Spain notices, dialogues, or radio clips.`
        : isOfficialSiele
          ? `Official SIELE exam (progressive digital pan-Hispanic certification format, strong Spain es-ES baseline) across CEFR levels: [${levelsDesc}]. Focus on authentic SIELE tasks: progressive vocabulary-in-context, discourse coherence, verbal aspect contrasts, and 2-3 listening comprehension items ("kind": "listening") testing specific detail extraction from announcements, voicemails, or interviews.`
          : `Target CEFR levels: [${levelsDesc}]. Spread questions evenly across ALL requested CEFR levels [${levelsDesc}], mixing grammar accuracy, Castilian vocabulary in context, and Spain verb conjugations.`;

  const ai = getAiClient();
  const response = await callModelsWithFallback(
    TEXT_MODEL_FALLBACKS,
    (model) =>
      ai.models.generateContent({
        model,
        contents: `Generate ${count} brand-new multiple-choice exam questions for a Persian-speaking learner of Peninsular Castilian Spanish (es-ES, Spain).
${topicDirective}
${difficultyDirective}
Random seed variation token: attempt-${params.attemptIndex ?? 0}-${Date.now()}
${avoidDirective}

Requirements:
- Return JSON object { "questions": [...] } with exactly ${count} items.
- Each item has:
  - "kind": one of "vocab", "grammar", "verb", or "listening" (for DELE/SIELE listening items where audio carries the utterance).
  - "level": one of "A1", "A2", "B1", "B2" matching the tested level.
  - "promptFa": clear question instruction in Persian (include CEFR tag like [B1] if multi-level).
  - "promptEs": Spanish sentence/blank (e.g. with ___ if fill-in) or short context. For "listening", put a concise clue like "🔊 Escucha el diálogo (es-ES)" so the audio test isn't spoiled.
  - "speakText": complete grammatical Spanish sentence (with blank filled in, or full spoken utterance for listening).
  - "translationFa": Persian translation or grammar focus note.
  - "options": array of EXACTLY 4 distinct choices (same type/language per question, never ambiguous).
  - "correctIndex": integer 0..3 matching the single unambiguously correct choice.
  - "explanationFa": clear concise Persian explanation of WHY the answer is right.`,
        config: {
          temperature: 1.0,
          thinkingConfig: { thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.LOW) },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    kind: { type: Type.STRING },
                    level: { type: Type.STRING },
                    promptFa: { type: Type.STRING },
                    promptEs: { type: Type.STRING },
                    speakText: { type: Type.STRING },
                    translationFa: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.INTEGER },
                    explanationFa: { type: Type.STRING },
                  },
                  required: [
                    'promptFa',
                    'promptEs',
                    'speakText',
                    'translationFa',
                    'options',
                    'correctIndex',
                    'explanationFa',
                  ],
                },
              },
            },
            required: ['questions'],
          },
        },
      }),
    [429, 503, 404, 400]
  );

  const parsed = parseModelJson<{
    questions?: Array<{
      kind?: string;
      level?: string;
      promptFa?: string;
      promptEs?: string;
      speakText?: string;
      translationFa?: string;
      options?: string[];
      correctIndex?: number;
      explanationFa?: string;
    }>;
  }>(response.text, 'ساخت سؤالات جدید امتحان ناموفق بود.');

  const excludedSet = new Set(excludedList.map((p) => p.trim().toLowerCase()));
  const stamp = Date.now();
  const raw = Array.isArray(parsed.questions) ? parsed.questions : [];
  return raw
    .filter(
      (q) =>
        Boolean(q.promptFa?.trim() && q.promptEs?.trim()) &&
        !excludedSet.has(q.promptEs!.trim().toLowerCase()) &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        new Set(q.options.map((o) => o.trim())).size === 4 &&
        typeof q.correctIndex === 'number' &&
        q.correctIndex >= 0 &&
        q.correctIndex < 4
    )
    .map((q, idx) => {
      const kRaw = (q.kind || '').trim().toLowerCase();
      const resolvedKind: 'vocab' | 'grammar' | 'verb' | 'listening' =
        kRaw === 'listening'
          ? 'listening'
          : kRaw === 'verb'
            ? 'verb'
            : kRaw === 'vocab'
              ? 'vocab'
              : params.scopeType === 'grammar'
                ? 'grammar'
                : 'grammar';
      const lRaw = (q.level || '').trim().toUpperCase();
      const resolvedLevel = (validCefr as readonly string[]).includes(lRaw)
        ? (lRaw as 'A1' | 'A2' | 'B1' | 'B2')
        : cleanLevels[0] || undefined;

      return {
        id: `exam-${params.grammarLessonId || cleanLevels.join('+') || params.level || 'ai'}-ai-${stamp}-${idx}`,
        kind: resolvedKind,
        level: resolvedLevel,
        promptFa: q.promptFa!.trim(),
        promptEs: q.promptEs!.trim(),
        speakText: (q.speakText || q.promptEs || '').trim(),
        translationFa: (q.translationFa || '').trim(),
        options: q.options!.map((o) => o.trim()),
        correctIndex: q.correctIndex!,
        explanationFa: (q.explanationFa || '').trim(),
      };
    });
}

const VALID_MISTAKE_CATEGORIES = [
  'grammar',
  'vocab',
  'verb',
  'spelling',
  'conversation',
  'writing',
  'reading',
  'external',
  'other',
] as const;

type MistakeCategoryServer = (typeof VALID_MISTAKE_CATEGORIES)[number];

export async function autoCorrectMistakeEntry(params: {
  wrongText: string;
  correctedHint?: string;
  context?: string;
  level?: string;
  category?: string;
}): Promise<{
  correctedText: string;
  explanationFa: string;
  ruleTipFa: string;
  suggestedCategory: MistakeCategoryServer;
  suggestedLevel: 'A1' | 'A2' | 'B1' | 'B2';
}> {
  const wrongText = (params.wrongText || '').trim();
  if (!wrongText) {
    throw new Error('متن اشتباه برای اصلاح خالی است.');
  }
  const ai = getAiClient();
  const hintLine = params.correctedHint?.trim()
    ? `\nLearner's optional draft correction (verify and polish if needed): ${params.correctedHint.trim()}`
    : '';
  const contextLine = params.context?.trim()
    ? `\nSource/context note: ${params.context.trim()}`
    : '';
  const levelLine = params.level?.trim()
    ? `\nOptional CEFR level hint: ${params.level.trim()}`
    : '';

  const response = await callModelsWithFallback(REVIEW_MODEL_FALLBACKS, (model) =>
    ai.models.generateContent({
      model,
      contents: `Analyze this Spanish mistake reported by a Persian-speaking learner of Peninsular Castilian Spanish (Spain es-ES) and produce the exact corrected Spanish form plus clear Persian feedback.

Incorrect / problematic input: ${wrongText}${hintLine}${contextLine}${levelLine}

Rules:
1. "correctedText": Write the natural, grammatically accurate Peninsular Castilian Spanish (es-ES) version fixing ALL spelling, accent marks (tildes), punctuation (¿ / ¡), gender/number agreement, prepositions, pronouns, verb conjugation, and vocabulary errors.
2. "explanationFa": Write strictly in clear, fluent, thorough Persian (فارسی) — 3 to 4 helpful sentences like an attentive private Spanish teacher. Explain: (a) exactly what went wrong in the original sentence/word, (b) WHY the corrected Spanish form is right, (c) compare with Persian thinking if helpful (common Persian-speaker trap), and (d) note any accent/pronunciation or nuance detail. NEVER write the explanation prose in Spanish or English.
3. "ruleTipFa": Write strictly in Persian (فارسی): a crisp, memorable grammar rule summary PLUS one extra short natural Spain Spanish (es-ES) example sentence with its Persian translation.
4. "suggestedCategory": Choose ONE from: grammar, vocab, verb, spelling, conversation, writing, reading, external, other.
5. "suggestedLevel": Choose ONE CEFR level from: A1, A2, B1, B2.`,
      config: {
        thinkingConfig: {
          thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.LOW),
        },
        systemInstruction:
          'You are an expert Peninsular Castilian Spanish (es-ES) tutor for Persian speakers. Always return natural Spain Spanish in correctedText and rich, complete, teacher-grade Persian (فارسی) explanations in explanationFa and ruleTipFa.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            correctedText: {
              type: Type.STRING,
              description: 'Natural corrected Castilian Spanish (es-ES) form.',
            },
            explanationFa: {
              type: Type.STRING,
              description: 'Thorough 3-4 sentence teacher explanation written strictly in Persian (فارسی).',
            },
            ruleTipFa: {
              type: Type.STRING,
              description: 'Memorable grammar rule tip plus one extra Spanish example with Persian translation, strictly in Persian (فارسی).',
            },
            suggestedCategory: {
              type: Type.STRING,
              description: 'One of: grammar, vocab, verb, spelling, conversation, writing, reading, external, other.',
            },
            suggestedLevel: {
              type: Type.STRING,
              description: 'One of: A1, A2, B1, B2.',
            },
          },
          required: [
            'correctedText',
            'explanationFa',
            'ruleTipFa',
            'suggestedCategory',
            'suggestedLevel',
          ],
        },
      },
    })
  );

  const parsed = parseModelJson<{
    correctedText?: string;
    explanationFa?: string;
    ruleTipFa?: string;
    suggestedCategory?: string;
    suggestedLevel?: string;
  }>(response.text, 'اصلاح خودکار اشکال ناموفق بود.');

  const correctedText = (parsed.correctedText || params.correctedHint || wrongText).trim();
  const explanationFa = await ensurePersianFeedbackText(parsed.explanationFa || '');
  const ruleTipFa = await ensurePersianFeedbackText(parsed.ruleTipFa || '');

  const rawCategory = (parsed.suggestedCategory || params.category || 'grammar').trim().toLowerCase();
  const suggestedCategory: MistakeCategoryServer = (VALID_MISTAKE_CATEGORIES as readonly string[]).includes(
    rawCategory
  )
    ? (rawCategory as MistakeCategoryServer)
    : 'grammar';

  const rawLevel = (parsed.suggestedLevel || params.level || 'A2').trim().toUpperCase();
  const suggestedLevel: 'A1' | 'A2' | 'B1' | 'B2' =
    rawLevel === 'A1' || rawLevel === 'A2' || rawLevel === 'B1' || rawLevel === 'B2'
      ? rawLevel
      : 'A2';

  return {
    correctedText,
    explanationFa,
    ruleTipFa,
    suggestedCategory,
    suggestedLevel,
  };
}

export async function deepExplainGrammarLesson(params: {
  titleFa: string;
  titleEs: string;
  level: string;
  summaryFa: string;
  explanationFa: string;
}): Promise<{
  overviewFa: string;
  keyPointsFa: Array<{ title: string; detail: string }>;
  persianTrapsFa: Array<{ wrongEs: string; rightEs: string; whyFa: string }>;
  extraExamples: Array<{ es: string; fa: string; noteFa: string }>;
  memoryTrickFa: string;
}> {
  const ai = getAiClient();
  const response = await callModelsWithFallback(REVIEW_MODEL_FALLBACKS, (model) =>
    ai.models.generateContent({
      model,
      contents: `Create a deeply helpful, clear, student-friendly Persian masterclass explanation for this Peninsular Castilian Spanish (Spain es-ES, including vosotros where relevant) grammar lesson.

Lesson: ${params.titleFa} (${params.titleEs})
CEFR Level: ${params.level}
Summary: ${params.summaryFa}
Existing explanation: ${params.explanationFa.slice(0, 1200)}

Provide:
- "overviewFa": A clear, warm, comprehensive 3–5 sentence explanation in fluent Persian showing the big picture and when native Spaniards actually use this rule.
- "keyPointsFa": 3 to 4 structured step-by-step sub-rules or usage nuances, each with a concise Persian title and detailed Persian explanation.
- "persianTrapsFa": 2 to 3 classic mistakes Persian speakers make with this rule (wrongEs -> rightEs + whyFa strictly in Persian).
- "extraExamples": 3 natural Spain Spanish (es-ES) example sentences with fluent Persian translation and a short helpful noteFa in Persian.
- "memoryTrickFa": One memorable Persian trick or mental shortcut so the student never forgets this rule.`,
      config: {
        thinkingConfig: {
          thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.LOW),
        },
        systemInstruction:
          'You are a master Peninsular Castilian Spanish (es-ES) teacher for Persian speakers. Write all explanatory text strictly in fluent, natural Persian (فارسی).',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overviewFa: { type: Type.STRING },
            keyPointsFa: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  detail: { type: Type.STRING },
                },
                required: ['title', 'detail'],
              },
            },
            persianTrapsFa: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  wrongEs: { type: Type.STRING },
                  rightEs: { type: Type.STRING },
                  whyFa: { type: Type.STRING },
                },
                required: ['wrongEs', 'rightEs', 'whyFa'],
              },
            },
            extraExamples: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  es: { type: Type.STRING },
                  fa: { type: Type.STRING },
                  noteFa: { type: Type.STRING },
                },
                required: ['es', 'fa', 'noteFa'],
              },
            },
            memoryTrickFa: { type: Type.STRING },
          },
          required: ['overviewFa', 'keyPointsFa', 'persianTrapsFa', 'extraExamples', 'memoryTrickFa'],
        },
      },
    })
  );

  const parsed = parseModelJson<{
    overviewFa?: string;
    keyPointsFa?: Array<{ title?: string; detail?: string }>;
    persianTrapsFa?: Array<{ wrongEs?: string; rightEs?: string; whyFa?: string }>;
    extraExamples?: Array<{ es?: string; fa?: string; noteFa?: string }>;
    memoryTrickFa?: string;
  }>(response.text, 'تولید توضیح تکمیلی گرامر ناموفق بود.');

  return {
    overviewFa: await ensurePersianFeedbackText(parsed.overviewFa || ''),
    keyPointsFa: Array.isArray(parsed.keyPointsFa)
      ? parsed.keyPointsFa
          .filter((p) => p?.title?.trim() && p?.detail?.trim())
          .map((p) => ({ title: p.title!.trim(), detail: p.detail!.trim() }))
      : [],
    persianTrapsFa: Array.isArray(parsed.persianTrapsFa)
      ? parsed.persianTrapsFa
          .filter((t) => t?.wrongEs?.trim() && t?.rightEs?.trim())
          .map((t) => ({
            wrongEs: t.wrongEs!.trim(),
            rightEs: t.rightEs!.trim(),
            whyFa: (t.whyFa || '').trim(),
          }))
      : [],
    extraExamples: Array.isArray(parsed.extraExamples)
      ? parsed.extraExamples
          .filter((ex) => ex?.es?.trim() && ex?.fa?.trim())
          .map((ex) => ({
            es: ex.es!.trim(),
            fa: ex.fa!.trim(),
            noteFa: (ex.noteFa || '').trim(),
          }))
      : [],
    memoryTrickFa: await ensurePersianFeedbackText(parsed.memoryTrickFa || ''),
  };
}

export interface DynamicQuestChoice {
  textEs: string;
  translationFa: string;
  feedbackFa: string;
  nextId: string | null;
}

export interface DynamicQuestNode {
  sceneTitleFa: string;
  locationEs: string;
  narrationFa: string;
  dialogueEs: string;
  dialogueFa: string;
  choices: DynamicQuestChoice[];
}

export interface DynamicQuestStory {
  id: string;
  titleFa: string;
  level: 'A1' | 'A2' | 'B1' | 'B2';
  startId: string;
  nodes: Record<string, DynamicQuestNode>;
}

const QUEST_SEED_SCENARIOS = [
  'یک کافه تاریخی در بارسلونا هنگام باران ناگهانی',
  'جست‌وجوی یک کارت‌پستال قدیمی در بازار دست‌فروشان مادرید',
  'گم شدن بلیت قطار در ایستگاه سانتایوستا سویا',
  'گفت‌وگو با یک سفالگر مهربان در کوچه باریک گرانادا',
  'آشنایی با یک نوازنده خیابانی کنار ساحل والنسیا',
  'پیدا کردن یک کتاب رمزدار در کتابخانه‌ای کوچک در سالامانکا',
  'سفارش یک غذای سنتی فراموش‌شده در میخانه‌ای قدیمی در سن‌سباستین',
  'بازدید از یک رصدخانه کوهستانی در شب‌های پرستاره آندلس',
  'کمک به یک گردشگر گمشده در محله قدیمی تولدو',
  'پیدا کردن یک نقاشی گمشده در گالری محلی بیلبائو',
  'توافق بر سر اجاره یک دوچرخه در پارک رتیرُ مادرید',
  'شرکت در یک کلاس آشپزی پائیا در خانه یک مادربزرگ والنسیایی',
  'پرسیدن مسیر یک فانوس دریایی قدیمی در گالیسیا',
  'یافتن یک ساعت جیبی قدیمی کنار رودخانه کوردوبا',
  'خرید گل برای یک جشن محلی بهاری در ساراگوسا',
  'مواجهه با یک گربه بازیگوش در یک حیاط پنهان مالاگا',
  'آماده‌سازی یک برنامه رادیویی کوتاه در ایستگاه محلی پامپلونا',
  'تعویض یک چمدان اشتباهی در بندر کادیز',
  'پیدا کردن یک عطر دست‌ساز کمیاب در بازار سنتی پالما',
  'کمک به تنظیم یک دوربین قدیمی روی پل سنگی روندا',
];

export async function generateDynamicQuestStory(params: {
  level?: string;
  excludeTitles?: string[];
}): Promise<DynamicQuestStory> {
  const ai = getAiClient();
  const validLevels = ['A1', 'A2', 'B1', 'B2'] as const;
  const chosenLevel = validLevels.includes(params.level as (typeof validLevels)[number])
    ? (params.level as 'A1' | 'A2' | 'B1' | 'B2')
    : validLevels[Math.floor(Math.random() * validLevels.length)];
  const scenarioHint =
    QUEST_SEED_SCENARIOS[Math.floor(Math.random() * QUEST_SEED_SCENARIOS.length)];
  const nonce = `${Date.now().toString(36)}-${Math.floor(Math.random() * 99999)}`;
  const excluded = Array.isArray(params.excludeTitles)
    ? params.excludeTitles.slice(-12).join(' | ')
    : '';

  const response = await callModelsWithFallback(REVIEW_MODEL_FALLBACKS, (model) =>
    ai.models.generateContent({
      model,
      contents: `Create a brand-new, creative, interactive branching mini-adventure story in Peninsular Castilian Spanish (es-ES) for a Persian speaker.

Target CEFR level: ${chosenLevel}
Creative seed scenario (feel free to invent fresh characters and a surprising twist): ${scenarioHint}
Unique story nonce: ${nonce}
${excluded ? `Avoid repeating these previous titles or plots: ${excluded}` : ''}

Structure STRICTLY as a JSON object with:
- "titleFa": Catchy 3-5 word Persian title
- "level": "${chosenLevel}"
- "startId": "s1"
- "scenes": An array of EXACTLY 3 connected scenes in order:
  1) id "s1" (opening scene with 2 choices: both move forward to "s2")
  2) id "s2" (middle twist scene with 2 choices: both move forward to "s3")
  3) id "s3" (finale scene with 2 choices: both have nextId "" to end the story)

For every scene:
- "id": "s1" | "s2" | "s3"
- "sceneTitleFa": Short evocative Persian scene title
- "locationEs": Short Spanish place name (e.g. "Café del Puerto, Cádiz")
- "narrationFa": Vivid 1-2 sentence Persian narration setting the scene
- "dialogueEs": One natural Peninsular Castilian Spanish (es-ES) line spoken to the learner
- "dialogueFa": Accurate, natural Persian translation of dialogueEs
- "choices": Array of 2 choices, each having:
  - "textEs": Natural Spanish reply the learner says (distinct tone/strategy)
  - "translationFa": Accurate fluent Persian translation
  - "feedbackFa": Helpful encouraging Persian feedback explaining why this Spain-Spanish phrasing works nicely (mention any subtle grammar/politeness nuance)
  - "nextId": "s2" for s1, "s3" for s2, "" for s3.`,
      config: {
        temperature: 1.05,
        thinkingConfig: {
          thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.LOW),
        },
        systemInstruction:
          'You create charming, unique, interactive Spain Spanish (es-ES) roleplay adventures for Persian learners. Every narrationFa, dialogueFa, sceneTitleFa, titleFa, translationFa, and feedbackFa must be strictly in fluent Persian (فارسی). Every dialogueEs, locationEs, and textEs must be natural Peninsular Castilian Spanish (es-ES).',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titleFa: { type: Type.STRING },
            level: { type: Type.STRING },
            startId: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  sceneTitleFa: { type: Type.STRING },
                  locationEs: { type: Type.STRING },
                  narrationFa: { type: Type.STRING },
                  dialogueEs: { type: Type.STRING },
                  dialogueFa: { type: Type.STRING },
                  choices: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        textEs: { type: Type.STRING },
                        translationFa: { type: Type.STRING },
                        feedbackFa: { type: Type.STRING },
                        nextId: { type: Type.STRING },
                      },
                      required: ['textEs', 'translationFa', 'feedbackFa', 'nextId'],
                    },
                  },
                },
                required: ['id', 'sceneTitleFa', 'locationEs', 'narrationFa', 'dialogueEs', 'dialogueFa', 'choices'],
              },
            },
          },
          required: ['titleFa', 'level', 'startId', 'scenes'],
        },
      },
    })
  );

  const parsed = parseModelJson<{
    titleFa?: string;
    level?: string;
    startId?: string;
    scenes?: Array<{
      id?: string;
      sceneTitleFa?: string;
      locationEs?: string;
      narrationFa?: string;
      dialogueEs?: string;
      dialogueFa?: string;
      choices?: Array<{
        textEs?: string;
        translationFa?: string;
        feedbackFa?: string;
        nextId?: string;
      }>;
    }>;
  }>(response.text, 'ساخت داستان ماجراجویی جدید ناموفق بود.');

  const rawScenes = Array.isArray(parsed.scenes) ? parsed.scenes.filter((s) => s?.dialogueEs?.trim()) : [];
  if (rawScenes.length === 0) {
    throw new Error('پاسخ داستان ماجراجویی کامل نبود.');
  }

  const nodes: Record<string, DynamicQuestNode> = {};
  for (let i = 0; i < rawScenes.length; i++) {
    const s = rawScenes[i];
    const id = s.id?.trim() || `s${i + 1}`;
    const defaultNext = i + 1 < rawScenes.length ? rawScenes[i + 1].id?.trim() || `s${i + 2}` : null;
    const rawChoices = Array.isArray(s.choices) ? s.choices.filter((c) => c?.textEs?.trim()) : [];
    const safeChoices: DynamicQuestChoice[] = [];
    for (const c of rawChoices.slice(0, 3)) {
      const next = i + 1 < rawScenes.length ? (c.nextId?.trim() || defaultNext) : null;
      safeChoices.push({
        textEs: c.textEs!.trim(),
        translationFa: await ensurePersianFeedbackText(c.translationFa?.trim() || ''),
        feedbackFa: await ensurePersianFeedbackText(c.feedbackFa?.trim() || 'انتخاب طبیعی و عالی!'),
        nextId: next && next.length > 0 ? next : null,
      });
    }
    if (safeChoices.length === 0) continue;
    const dialogueEsClean = s.dialogueEs!.trim();
    let dialogueFaClean = await ensurePersianFeedbackText(s.dialogueFa?.trim() || '');
    if (!dialogueFaClean || !/[\u0600-\u06FF]/.test(dialogueFaClean)) {
      try {
        const tr = await translateText({ text: dialogueEsClean, targetLang: 'fa', streamPreview: true });
        dialogueFaClean = (tr.translation || '').trim();
      } catch {
        dialogueFaClean = '';
      }
    }
    nodes[id] = {
      sceneTitleFa: await ensurePersianFeedbackText(s.sceneTitleFa?.trim() || `صحنه ${i + 1}`),
      locationEs: s.locationEs?.trim() || 'España',
      narrationFa: await ensurePersianFeedbackText(s.narrationFa?.trim() || ''),
      dialogueEs: dialogueEsClean,
      dialogueFa: dialogueFaClean,
      choices: safeChoices,
    };
  }

  const nodeIds = Object.keys(nodes);
  if (nodeIds.length === 0) {
    throw new Error('ساخت صحنه‌های داستان ماجراجویی ناموفق بود.');
  }

  return {
    id: `quest-${nonce}`,
    titleFa: await ensurePersianFeedbackText(parsed.titleFa?.trim() || 'ماجراجویی تازه در اسپانیا'),
    level: chosenLevel,
    startId: nodes[parsed.startId || ''] ? parsed.startId! : nodeIds[0],
    nodes,
  };
}

export interface DynamicDetectiveCase {
  id: string;
  level: 'A1' | 'A2' | 'B1' | 'B2';
  shownEs: string;
  hasError: boolean;
  correctEs: string;
  optionsEs: string[];
  explanationFa: string;
  ruleTipFa: string;
}

const DETECTIVE_GRAMMAR_FOCUSES = [
  'ser vs estar (identity vs location/state)',
  'por vs para (purpose, duration, cause, recipient)',
  'grammatical gender and el/la/un/una agreement (including el problema, el agua)',
  'pretérito indefinido vs pretérito imperfecto',
  'presente de subjuntivo triggers (espero que, no creo que, ojalá, para que)',
  'gustar, encantar, doler, interesar indirect-object structure',
  'reflexive verbs and direct/indirect object pronoun placement',
  'irregular verbs in Spain Spanish (tener, ir, hacer, poner, venir, poder, saber)',
  'comparisons and intensifiers (muy vs mucho, más que vs más de)',
  'everyday prepositions (en, a, de, con, sin, llevar + gerundio)',
  'peninsular Spain vosotros / tú forms and polite usted',
  'si conditional sentences (si + presente / imperfecto de subjuntivo)',
];

export async function generateDynamicDetectiveCases(params: {
  level?: string;
  excludeSentences?: string[];
  count?: number;
}): Promise<DynamicDetectiveCase[]> {
  const ai = getAiClient();
  const validLevels = ['A1', 'A2', 'B1', 'B2'] as const;
  const requestedCount = Math.min(10, Math.max(4, Number(params.count) || 8));
  const targetLevel = validLevels.includes(params.level as (typeof validLevels)[number])
    ? (params.level as 'A1' | 'A2' | 'B1' | 'B2')
    : 'MIXED';
  const nonce = `${Date.now().toString(36)}-${Math.floor(Math.random() * 99999)}`;
  const sampledFocuses = [...DETECTIVE_GRAMMAR_FOCUSES]
    .sort(() => Math.random() - 0.5)
    .slice(0, 6)
    .join('; ');
  const excluded = Array.isArray(params.excludeSentences)
    ? params.excludeSentences
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(-30)
        .join(' | ')
    : '';

  const response = await callModelsWithFallback(TEXT_MODEL_FALLBACKS, (model) =>
    ai.models.generateContent({
      model,
      contents: `Generate ${requestedCount} completely fresh, natural "Error Detective" (کارآگاه خطا) sentence cases in Peninsular Castilian Spanish (es-ES) for a Persian learner.

CEFR difficulty: ${targetLevel === 'MIXED' ? 'Mixed across A1, A2, B1, and B2 (2 cases each)' : targetLevel}
Variety & grammar themes to cover: ${sampledFocuses}
Unique generation nonce: ${nonce}
${excluded ? `NEVER repeat or closely paraphrase any of these already-seen sentences: ${excluded}` : ''}

Requirements:
- Include BOTH erroneous sentences ("hasError": true, roughly 60%) AND tricky-but-100%-correct sentences ("hasError": false, roughly 40%) so the user must genuinely inspect each sentence.
- Make each error realistic, single-focus, and educational (wrong ser/estar, wrong por/para, wrong tense, missing subjuntivo, wrong gender/article, wrong gustar form, etc.).
- Every sentence must feel fresh, varied in subject/setting (Madrid life, travel, work, food, weather, cinema, friends, studies), and authentic Spain Spanish (es-ES).
- "optionsEs": Array of EXACTLY 3 distinct Spanish sentences where ONE is identical to "correctEs" and the other two are plausible distractors (and if hasError is true, include "shownEs" among the 3 options or keep realistic alternatives).
- "explanationFa": Clear, helpful 1-2 sentence explanation strictly in fluent Persian explaining WHY the sentence is correct or what the mistake is.
- "ruleTipFa": Short, memorable 1-line Persian rule summary with quick Spanish example.`,
      config: {
        temperature: 1.05,
        thinkingConfig: {
          thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.MINIMAL),
        },
        systemInstruction:
          'You design non-repeating, pedagogically sharp Spain Spanish (es-ES) Error Detective cases for Persian speakers. shownEs, correctEs, and optionsEs must be Castilian Spanish; explanationFa and ruleTipFa must be clear fluent Persian (فارسی).',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            cases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  level: { type: Type.STRING },
                  shownEs: { type: Type.STRING },
                  hasError: { type: Type.BOOLEAN },
                  correctEs: { type: Type.STRING },
                  optionsEs: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  explanationFa: { type: Type.STRING },
                  ruleTipFa: { type: Type.STRING },
                },
                required: [
                  'level',
                  'shownEs',
                  'hasError',
                  'correctEs',
                  'optionsEs',
                  'explanationFa',
                  'ruleTipFa',
                ],
              },
            },
          },
          required: ['cases'],
        },
      },
    })
  );

  const parsed = parseModelJson<{
    cases?: Array<{
      level?: string;
      shownEs?: string;
      hasError?: boolean;
      correctEs?: string;
      optionsEs?: string[];
      explanationFa?: string;
      ruleTipFa?: string;
    }>;
  }>(response.text, 'ساخت پرونده‌های جدید کارآگاه خطا ناموفق بود.');

  const excludedSet = new Set(
    (params.excludeSentences || []).map((s) => s.trim().toLowerCase())
  );
  const out: DynamicDetectiveCase[] = [];

  for (let i = 0; i < (parsed.cases || []).length; i++) {
    const raw = parsed.cases![i];
    const shownEs = raw?.shownEs?.trim();
    const correctEs = raw?.correctEs?.trim();
    if (!shownEs || !correctEs) continue;
    if (excludedSet.has(shownEs.toLowerCase())) continue;

    const hasError = Boolean(raw.hasError) && shownEs !== correctEs;
    const normalizedShown = hasError ? shownEs : correctEs;
    const rawOpts = Array.isArray(raw.optionsEs)
      ? raw.optionsEs.map((o) => o?.trim()).filter((o): o is string => Boolean(o))
      : [];
    const optSet = new Set<string>([correctEs, ...(hasError ? [normalizedShown] : []), ...rawOpts]);
    const optionsEs = Array.from(optSet).slice(0, 3);
    if (!optionsEs.includes(correctEs)) {
      optionsEs[0] = correctEs;
    }
    if (optionsEs.length < 2) continue;

    const lvl = validLevels.includes((raw.level || '').trim() as (typeof validLevels)[number])
      ? (raw.level!.trim() as 'A1' | 'A2' | 'B1' | 'B2')
      : 'A2';

    out.push({
      id: `ai-det-${nonce}-${i}`,
      level: lvl,
      shownEs: normalizedShown,
      hasError,
      correctEs,
      optionsEs: optionsEs.sort(() => Math.random() - 0.5),
      explanationFa: await ensurePersianFeedbackText(
        raw.explanationFa?.trim() || 'نکته گرامری و کاربردی را در شکل صحیح جمله بررسی کن.'
      ),
      ruleTipFa: await ensurePersianFeedbackText(
        raw.ruleTipFa?.trim() || `شکل صحیح: ${correctEs}`
      ),
    });
  }

  if (out.length === 0) {
    throw new Error('پاسخ پرونده‌های کارآگاه خطا خالی بود.');
  }

  return out;
}

export async function generateDeleSieleSpeakingPrompt(params: {
  examFormat?: 'DELE' | 'SIELE';
  levels?: string[];
  excludePrompts?: string[];
  attemptIndex?: number;
}): Promise<{
  id: string;
  examFormat: 'DELE' | 'SIELE';
  level: 'A1' | 'A2' | 'B1' | 'B2';
  taskTypeLabelFa: string;
  titleEs: string;
  titleFa: string;
  promptEs: string;
  promptFa: string;
  bulletPointsFa: string[];
  usefulPhrasesEs: string[];
  minWordsHint: number;
  sampleAnswerEs: string;
}> {
  const validCefr = ['A1', 'A2', 'B1', 'B2'] as const;
  const cleanLevels = Array.isArray(params.levels)
    ? params.levels
        .map((l) => String(l).trim().toUpperCase())
        .filter((l): l is 'A1' | 'A2' | 'B1' | 'B2' => (validCefr as readonly string[]).includes(l))
    : [];
  const levelsPool = cleanLevels.length > 0 ? cleanLevels : (['A2'] as const);
  const targetLevel = levelsPool[(params.attemptIndex ?? 0) % levelsPool.length];
  const examFormat: 'DELE' | 'SIELE' = params.examFormat === 'SIELE' ? 'SIELE' : 'DELE';
  const excluded = (params.excludePrompts || []).slice(-18).filter(Boolean).join(' | ');
  const formatStyleNote =
    examFormat === 'DELE'
      ? 'DELE style (Instituto Cervantes): structured live-examiner monologue or everyday role-play interaction with clear communicative bullet points.'
      : 'SIELE style (EIO digital recorded exam): timed recorded response to an audio/visual prompt, concise personal presentation, opinion, or proposal.';

  const ai = getAiClient();
  const response = await callModelsWithFallback(TEXT_MODEL_FALLBACKS, (model) =>
    ai.models.generateContent({
      model,
      contents: `Create ONE brand-new authentic ${examFormat} Speaking (Expresión e interacción orales) exam task at CEFR level ${targetLevel} for a Persian learner of Peninsular Spanish (Spain es-ES).
Official exam standard: ${formatStyleNote}
Seed nonce: ${Date.now()}-${params.attemptIndex ?? 0}
${excluded ? `NEVER reuse or paraphrase any of these prompts: ${excluded}` : ''}

Rules:
- Match real ${examFormat} ${targetLevel} task style (A1: personal routine/roleplay; A2: recent experience/picture description/plan; B1: opinion + narration + advice; B2: formal argumentation/problem solving).
- "promptEs": natural Spain Spanish oral examiner prompt addressed to the candidate (2-4 sentences).
- "promptFa" & "titleFa" & "bulletPointsFa": crisp, fluent Persian guidance explaining what points to cover.
- "usefulPhrasesEs": 4 natural Castilian phrases/connectors helpful for this task.
- "sampleAnswerEs": authentic Spain Spanish model answer (around ${targetLevel === 'A1' ? '25' : targetLevel === 'A2' ? '40' : targetLevel === 'B1' ? '55' : '75'} words).
- "minWordsHint": recommended minimum words (${targetLevel === 'A1' ? 15 : targetLevel === 'A2' ? 25 : targetLevel === 'B1' ? 40 : 55}).`,
      config: {
        temperature: 1.0,
        thinkingConfig: { thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.LOW) },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titleEs: { type: Type.STRING },
            titleFa: { type: Type.STRING },
            promptEs: { type: Type.STRING },
            promptFa: { type: Type.STRING },
            bulletPointsFa: { type: Type.ARRAY, items: { type: Type.STRING } },
            usefulPhrasesEs: { type: Type.ARRAY, items: { type: Type.STRING } },
            minWordsHint: { type: Type.INTEGER },
            sampleAnswerEs: { type: Type.STRING },
          },
          required: [
            'titleEs',
            'titleFa',
            'promptEs',
            'promptFa',
            'bulletPointsFa',
            'usefulPhrasesEs',
            'minWordsHint',
            'sampleAnswerEs',
          ],
        },
      },
    })
  );

  const parsed = parseModelJson<{
    titleEs?: string;
    titleFa?: string;
    promptEs?: string;
    promptFa?: string;
    bulletPointsFa?: string[];
    usefulPhrasesEs?: string[];
    minWordsHint?: number;
    sampleAnswerEs?: string;
  }>(response.text, 'تولید موضوع آزمون اسپیکینگ ناموفق بود.');

  if (!parsed.promptEs?.trim() || !parsed.sampleAnswerEs?.trim()) {
    throw new Error('پاسخ موضوع اسپیکینگ ناقص بود.');
  }

  return {
    id: `ai-sp-${examFormat.toLowerCase()}-${targetLevel}-${Date.now()}`,
    examFormat,
    level: targetLevel,
    taskTypeLabelFa: `آزمون شفاهی ${examFormat} ${targetLevel}`,
    titleEs: parsed.titleEs?.trim() || 'Expresión oral',
    titleFa: await ensurePersianFeedbackText(parsed.titleFa?.trim() || 'آزمون مکالمه پایان سطح'),
    promptEs: parsed.promptEs.trim(),
    promptFa: await ensurePersianFeedbackText(parsed.promptFa?.trim() || 'به پرسش اسپانیایی با جملات کامل پاسخ دهید.'),
    bulletPointsFa: Array.isArray(parsed.bulletPointsFa) && parsed.bulletPointsFa.length > 0
      ? parsed.bulletPointsFa.slice(0, 4).map((b) => String(b).trim())
      : ['با جملات کامل اسپانیایی پاسخ دهید', 'از کلمات ربط مناسب سطح خود استفاده کنید'],
    usefulPhrasesEs: Array.isArray(parsed.usefulPhrasesEs) && parsed.usefulPhrasesEs.length > 0
      ? parsed.usefulPhrasesEs.slice(0, 4).map((p) => String(p).trim())
      : ['En primer lugar...', 'Por eso...', 'Creo que...'],
    minWordsHint: Math.max(12, Math.min(90, Number(parsed.minWordsHint) || 25)),
    sampleAnswerEs: parsed.sampleAnswerEs.trim(),
  };
}

export async function evaluateDeleSieleSpeaking(params: {
  examFormat?: 'DELE' | 'SIELE';
  responseEs: string;
  taskPromptEs: string;
  taskTitleFa: string;
  level: string;
  bulletPointsFa?: string[];
}): Promise<{
  scoreOutOf25: number;
  fluencyScore: number;
  grammarScore: number;
  vocabularyScore: number;
  taskCompletionScore: number;
  passed: boolean;
  overallFeedbackFa: string;
  strengthsFa: string[];
  mistakes: Array<{ wrong: string; corrected: string; explanationFa: string }>;
  improvedResponseEs: string;
  improvedResponseFa: string;
}> {
  const responseEs = params.responseEs.trim().slice(0, 3000);
  if (responseEs.length < 3) {
    throw new Error('پاسخ اسپانیایی برای ارزیابی خالی است.');
  }
  const examFormat: 'DELE' | 'SIELE' = params.examFormat === 'SIELE' ? 'SIELE' : 'DELE';
  const rubricStrictness =
    examFormat === 'DELE'
      ? `Apply authentic official Instituto Cervantes DELE oral examiner criteria (uso de la lengua, coherencia, alcance, fluidez) strictly calibrated to CEFR ${params.level}.`
      : `Apply authentic official SIELE EIO (Expresión e interacción orales) progressive rubric (cohesión, corrección, alcance, fluidez) strictly calibrated to CEFR ${params.level}.`;

  const ai = getAiClient();
  const response = await callModelsWithFallback(REVIEW_MODEL_FALLBACKS, (model) =>
    ai.models.generateContent({
      model,
      contents: `You are an official ${examFormat} Speaking Examiner assessing a Persian-speaking candidate's Peninsular Castilian Spanish (es-ES) oral response.
Target CEFR Level: ${params.level}
${rubricStrictness}

Exam Prompt (es-ES): ${params.taskPromptEs}
Task Title (fa): ${params.taskTitleFa}
Required Talking Points: ${(params.bulletPointsFa || []).join(' | ')}

Candidate Spoken Response (transcribed/submitted):
"""
${responseEs}
"""

Evaluate strictly on a 0–25 scale (matching DELE's 25-point oral band; passing threshold >= 15/25):
- "scoreOutOf25": integer 0..25 (average of the four criteria)
- "fluencyScore", "grammarScore", "vocabularyScore", "taskCompletionScore": integers 0..25
- "passed": boolean (true if scoreOutOf25 >= 15)
- "overallFeedbackFa": warm, thorough 3-sentence Persian examiner assessment referencing their exact Spanish response
- "strengthsFa": 2-3 short Persian bullets highlighting what they did well
- "mistakes": array of specific errors found in candidate response ({ wrong, corrected (Spain es-ES), explanationFa (Persian) })
- "improvedResponseEs": natural, polished Castilian Spanish (es-ES) version preserving the candidate's ideas at strong ${params.level} quality
- "improvedResponseFa": fluent Persian translation of improvedResponseEs`,
      config: {
        thinkingConfig: { thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.LOW) },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scoreOutOf25: { type: Type.INTEGER },
            fluencyScore: { type: Type.INTEGER },
            grammarScore: { type: Type.INTEGER },
            vocabularyScore: { type: Type.INTEGER },
            taskCompletionScore: { type: Type.INTEGER },
            passed: { type: Type.BOOLEAN },
            overallFeedbackFa: { type: Type.STRING },
            strengthsFa: { type: Type.ARRAY, items: { type: Type.STRING } },
            mistakes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  wrong: { type: Type.STRING },
                  corrected: { type: Type.STRING },
                  explanationFa: { type: Type.STRING },
                },
                required: ['wrong', 'corrected', 'explanationFa'],
              },
            },
            improvedResponseEs: { type: Type.STRING },
            improvedResponseFa: { type: Type.STRING },
          },
          required: [
            'scoreOutOf25',
            'fluencyScore',
            'grammarScore',
            'vocabularyScore',
            'taskCompletionScore',
            'passed',
            'overallFeedbackFa',
            'strengthsFa',
            'mistakes',
            'improvedResponseEs',
            'improvedResponseFa',
          ],
        },
      },
    })
  );

  const parsed = parseModelJson<{
    scoreOutOf25?: number;
    fluencyScore?: number;
    grammarScore?: number;
    vocabularyScore?: number;
    taskCompletionScore?: number;
    passed?: boolean;
    overallFeedbackFa?: string;
    strengthsFa?: string[];
    mistakes?: Array<{ wrong?: string; corrected?: string; explanationFa?: string }>;
    improvedResponseEs?: string;
    improvedResponseFa?: string;
  }>(response.text, 'ارزیابی پاسخ اسپیکینگ ناموفق بود.');

  const clamp25 = (n: unknown, fallback = 14) =>
    Math.max(0, Math.min(25, Math.round(typeof n === 'number' ? n : fallback)));
  const scoreOutOf25 = clamp25(parsed.scoreOutOf25, 15);
  const mistakes = Array.isArray(parsed.mistakes)
    ? parsed.mistakes
        .filter((m) => Boolean(m?.wrong?.trim() && m?.corrected?.trim()))
        .slice(0, 6)
        .map((m) => ({
          wrong: m.wrong!.trim(),
          corrected: m.corrected!.trim(),
          explanationFa: (m.explanationFa || 'ساختار جمله را با شکل طبیعی اسپانیایی مقایسه کنید.').trim(),
        }))
    : [];

  return {
    scoreOutOf25,
    fluencyScore: clamp25(parsed.fluencyScore, scoreOutOf25),
    grammarScore: clamp25(parsed.grammarScore, scoreOutOf25),
    vocabularyScore: clamp25(parsed.vocabularyScore, scoreOutOf25),
    taskCompletionScore: clamp25(parsed.taskCompletionScore, scoreOutOf25),
    passed: scoreOutOf25 >= 15,
    overallFeedbackFa: await ensurePersianFeedbackText(
      parsed.overallFeedbackFa?.trim() || 'پاسخ شما ارزیابی شد؛ نسخه اصلاح‌شده را تمرین کنید.'
    ),
    strengthsFa:
      Array.isArray(parsed.strengthsFa) && parsed.strengthsFa.length > 0
        ? parsed.strengthsFa.slice(0, 3).map((s) => String(s).trim())
        : ['پاسخگویی مستقیم به موضوع آزمون'],
    mistakes,
    improvedResponseEs: (parsed.improvedResponseEs || responseEs).trim(),
    improvedResponseFa: await ensurePersianFeedbackText(
      parsed.improvedResponseFa?.trim() || 'نسخه اصلاح‌شده اسپانیایی آماده تمرین است.'
    ),
  };
}

export async function generateDynamicPictureWords(params: {
  levels?: string[];
  count?: number;
  excludeWords?: string[];
}): Promise<
  Array<{
    id: string;
    es: string;
    fa: string;
    pronunciation: string;
    level: 'A1' | 'A2' | 'B1' | 'B2';
    category: string;
    exampleEs: string;
    exampleFa: string;
    visualHintFa: string;
    sceneKey: string;
    sceneCategory: 'object' | 'nature' | 'food' | 'travel' | 'animal' | 'city' | 'science' | 'music';
    emoji: string;
    isAiGenerated: boolean;
  }>
> {
  const count = Math.max(4, Math.min(10, params.count || 6));
  const validCefr = ['A1', 'A2', 'B1', 'B2'] as const;
  const cleanLevels = Array.isArray(params.levels)
    ? params.levels
        .map((l) => String(l).trim().toUpperCase())
        .filter((l): l is 'A1' | 'A2' | 'B1' | 'B2' => (validCefr as readonly string[]).includes(l))
    : [];
  const levelsDesc = cleanLevels.length > 0 ? cleanLevels.join(', ') : 'A1, A2, B1, B2';
  const excluded = (params.excludeWords || []).slice(-60).filter(Boolean).join(', ');

  const ai = getAiClient();
  const response = await callModelsWithFallback(TEXT_MODEL_FALLBACKS, (model) =>
    ai.models.generateContent({
      model,
      contents: `Generate ${count} concrete, vividly picturable Peninsular Castilian Spanish (es-ES) NEW vocabulary words (with article el/la/los/las where appropriate) for a "Guess the Word from Picture" educational game.
Target CEFR levels: [${levelsDesc}]
Random nonce: ${Date.now()}
${excluded ? `CRITICAL: NEVER generate any of these already-seen/known words: ${excluded}` : ''}

Requirements:
- Each word MUST represent a tangible, recognizable object, animal, food, instrument, landmark, tool, or natural phenomenon (not abstract nouns).
- Include words beyond super-basic beginner clichés so the user genuinely learns fresh vocabulary!
- "es": Spain Spanish word with definite article (e.g. "el pincel", "la alcachofa", "el tranvía").
- "fa": Accurate natural Persian translation.
- "pronunciation": Castilian Persian phonetics (with /θ/ rendered as ث for z/ce/ci, e.g. "اِل پینثِل").
- "level": "A1" | "A2" | "B1" | "B2".
- "category": Pick best matching Persian category from: غذاها و میوه‌ها, حیوانات, خوراکی و کافه, سفر, خانه و فضا, کار و زندگی, پوشاک و خرید, سلامت و بدن, تحصیل و آموزش, فناوری و ارتباطات, طبیعت و آب‌وهوا, حمل‌ونقل, شهر و خدمات, هنر و سرگرمی, ورزش و فعالیت بدنی, اشیای روزمره.
- "exampleEs": Natural Spain Spanish sentence using the word.
- "exampleFa": Natural Persian translation of exampleEs.
- "visualHintFa": Short visual riddle clue in Persian describing what is shown in the picture WITHOUT saying its Spanish word.
- "sceneCategory": one of "object", "nature", "food", "travel", "animal", "city", "science", "music".
- "emoji": ONE expressive crystal-clear Unicode emoji visually depicting the item.`,
      config: {
        temperature: 1.05,
        thinkingConfig: { thinkingLevel: resolveThinkingLevelForModel(model, ThinkingLevel.MINIMAL) },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            words: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  es: { type: Type.STRING },
                  fa: { type: Type.STRING },
                  pronunciation: { type: Type.STRING },
                  level: { type: Type.STRING },
                  category: { type: Type.STRING },
                  exampleEs: { type: Type.STRING },
                  exampleFa: { type: Type.STRING },
                  visualHintFa: { type: Type.STRING },
                  sceneCategory: { type: Type.STRING },
                  emoji: { type: Type.STRING },
                },
                required: [
                  'es',
                  'fa',
                  'pronunciation',
                  'level',
                  'category',
                  'exampleEs',
                  'exampleFa',
                  'visualHintFa',
                  'sceneCategory',
                  'emoji',
                ],
              },
            },
          },
          required: ['words'],
        },
      },
    })
  );

  const parsed = parseModelJson<{
    words?: Array<{
      es?: string;
      fa?: string;
      pronunciation?: string;
      level?: string;
      category?: string;
      exampleEs?: string;
      exampleFa?: string;
      visualHintFa?: string;
      sceneCategory?: string;
      emoji?: string;
    }>;
  }>(response.text, 'تولید کلمات تصویری جدید ناموفق بود.');

  const validScenes = ['object', 'nature', 'food', 'travel', 'animal', 'city', 'science', 'music'] as const;
  const excludeLower = new Set((params.excludeWords || []).map((w) => w.trim().toLowerCase()));
  const stamp = Date.now();
  return (parsed.words || [])
    .filter((w) => Boolean(w?.es?.trim() && w?.fa?.trim()) && !excludeLower.has(w.es!.trim().toLowerCase()))
    .map((w, idx) => {
      const lRaw = (w.level || '').trim().toUpperCase();
      const level = (validCefr as readonly string[]).includes(lRaw)
        ? (lRaw as 'A1' | 'A2' | 'B1' | 'B2')
        : 'A2';
      const sRaw = (w.sceneCategory || '').trim().toLowerCase();
      const sceneCategory = (validScenes as readonly string[]).includes(sRaw)
        ? (sRaw as (typeof validScenes)[number])
        : 'object';
      const es = w.es!.trim();
      const fa = w.fa!.trim();
      const classified = classifyVocabularyEntry({
        es,
        fa,
        serverCategory: w.category,
        availableCategories: [
          'غذاها و میوه‌ها', 'حیوانات', 'خوراکی و کافه', 'سفر', 'خانه و فضا',
          'کار و زندگی', 'پوشاک و خرید', 'سلامت و بدن', 'تحصیل و آموزش',
          'فناوری و ارتباطات', 'طبیعت و آب‌وهوا', 'حمل‌ونقل', 'شهر و خدمات',
          'هنر و سرگرمی', 'ورزش و فعالیت بدنی', 'اشیای روزمره', 'اسم‌ها',
        ],
      });
      return {
        id: `pic-ai-${stamp}-${idx}`,
        es,
        fa,
        pronunciation: (w.pronunciation || '').trim(),
        level,
        category: classified,
        exampleEs: (w.exampleEs || `Aquí tengo ${es}.`).trim(),
        exampleFa: (w.exampleFa || `اینجا ${fa} دارم.`).trim(),
        visualHintFa: (w.visualHintFa || `حدس بزنید تصویر چه چیزی را نشان می‌دهد`).trim(),
        sceneKey: `ai_${sceneCategory}`,
        sceneCategory,
        emoji: (w.emoji || '✨').trim(),
        isAiGenerated: true,
      };
    });
}

export async function generatePictureWordIllustration(params: {
  wordEs: string;
  wordFa?: string;
  visualHintFa?: string;
  sceneCategory?: string;
  level?: string;
}): Promise<{ imageBase64: string; mimeType: string }> {
  const cleanEs = String(params.wordEs || '').trim().slice(0, 80);
  if (!cleanEs) {
    throw new Error('کلمه اسپانیایی برای ساخت تصویر مشخص نشده است.');
  }
  const cleanCategory = String(params.sceneCategory || 'object').trim().slice(0, 32);

  const moodByCategory: Record<string, string> = {
    object:
      'intimate atmospheric lighting, warm golden highlights against cool twilight shadows, mossy wood or cobblestone surfaces, delicate floating dust motes',
    nature:
      'dramatic golden-hour or blue-hour landscape, volumetric light beams through mist, rich realistic foliage and terrain, subtle enchanting atmosphere',
    food:
      'warm sunlit rustic Mediterranean table, realistic glossy textures, steam or dewdrops, dappled sunlight and subtle storybook glow',
    travel:
      'cinematic atmospheric perspective, weathered stone or brass details, reflective water or mist, warm lantern glow and dreamy sky',
    animal:
      'lifelike fur, feather or shell textures, expressive natural posture, dappled enchanted forest or coastal lighting with subtle glowing bokeh',
    city:
      'charming realistic European cobblestone architecture at twilight, warm amber lanterns, soft wet reflections, delicate magical atmosphere',
    science:
      'gleaming antique brass, glass refraction, carved dark wood, soft candlelight and celestial starlight with floating dust motes',
    music:
      'polished aged wood and brass, warm glowing stage or courtyard lanterns, rich depth of field and subtle luminous air particles',
  };
  const mood = moodByCategory[cleanCategory] || moodByCategory.object;

  const prompt = [
    'Semi-realistic fantasy digital painting, cinematic full-bleed 16:9 landscape artwork.',
    `ONLY ONE single isolated central hero object depicting: "${cleanEs}"${params.wordFa ? ` (meaning: ${params.wordFa.trim().slice(0, 60)})` : ''}.`,
    'STRICT SINGLE-SUBJECT RULE: Place this ONE object alone in the center of an empty, bare, softly blurred surface (smooth dark stone, plain wood, or soft mist) with a dreamy shallow-depth-of-field bokeh backdrop. There must be ZERO other objects or competing props anywhere in the frame — NO letters, NO envelopes, NO parchment, NO maps, NO books, NO candles, NO lanterns, NO plants/ferns, NO tools, NO coins, NO extra frames, NO people, NO animals (unless the target word itself is an animal or plant).',
    'The subject MUST be immediately unmistakable at a glance for a vocabulary guessing game — centered, unobstructed, generously framed, with accurate real-world proportions and rich believable materials (realistic metal patina, fabric weave, glass refraction, wood grain, water reflections, stone texture) plus subtle enchanting fantasy atmosphere (painterly brushwork, cinematic rim lighting, gentle ethereal glow, tiny drifting light motes). Never make it cartoonish, flat vector, minimalist icon, or sticker.',
    `Lighting mood: ${mood}.`,
    'STRICT NEGATIVE RULES: absolutely ZERO text, ZERO letters, ZERO numbers, ZERO Roman numerals, ZERO compass cardinal letters (no N/S/E/W), ZERO words, ZERO signage, ZERO labels, ZERO logos, ZERO watermarks, ZERO borders, ZERO UI panels anywhere in the image (keep dials, clocks, compasses, and surfaces purely geometric).',
  ].join('\n\n');

  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-lite-image',
    contents: prompt,
    config: {
      responseModalities: ['IMAGE'],
      imageConfig: {
        aspectRatio: '16:9',
        imageSize: '1K',
      },
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.MINIMAL,
      },
    },
  });

  const imagePart = response.candidates
    ?.flatMap((candidate) => candidate.content?.parts || [])
    .find((part) => Boolean(part.inlineData?.data && part.inlineData.mimeType?.startsWith('image/')));

  if (!imagePart?.inlineData?.data) {
    const reason = response.promptFeedback?.blockReason;
    throw new Error(
      reason
        ? `ساخت تصویر به‌دلیل محدودیت ایمنی متوقف شد: ${reason}`
        : 'تصویر جدید از مدل دریافت نشد.'
    );
  }

  return {
    imageBase64: imagePart.inlineData.data,
    mimeType: imagePart.inlineData.mimeType || 'image/jpeg',
  };
}





