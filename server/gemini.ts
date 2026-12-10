import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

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

// Keep model IDs configurable on the server so model deprecations or API access
// differences can be handled without shipping a new Android APK.
const TEXT_MODEL = process.env.GEMINI_TEXT_MODEL?.trim() || 'gemini-4-hydrogen';
const TTS_PRIMARY_MODEL = process.env.GEMINI_TTS_MODEL?.trim() || 'gemini-3.8-flash-lite-tts';
const TTS_FALLBACK_MODEL = process.env.GEMINI_TTS_FALLBACK_MODEL?.trim() || 'gemini-3.8-flash-tts';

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
let geminiTtsCooldownUntil = 0;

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

function getErrorStatus(err: unknown): number {
  if (!err || typeof err !== 'object') return 500;
  const anyErr = err as { status?: number; code?: number; message?: string };
  if (typeof anyErr.status === 'number') return anyErr.status;
  if (typeof anyErr.code === 'number') return anyErr.code;
  const msg = String(anyErr.message || '');
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.toUpperCase().includes('QUOTA')) {
    return 429;
  }
  if (msg.includes('503') || msg.includes('UNAVAILABLE')) return 503;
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

export async function generateSingleVoiceTts(params: {
  text: string;
  voiceName?: string;
  style?: string;
  preferStudio?: boolean;
}): Promise<CachedAudioEntry> {
  const allowedVoices = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'];
  const voiceName = allowedVoices.includes(params.voiceName || '')
    ? params.voiceName!
    : 'Kore';
  const extraTone = params.style?.trim() || '';
  const style = extraTone
    ? `${SPAIN_CASTILIAN_VOICE_RULE} Delivery: ${extraTone}`
    : SPAIN_CASTILIAN_VOICE_RULE;
  const trimmedText = params.text.trim();
  const cacheKey = `es-ES-v4::${voiceName}::${extraTone}::${trimmedText}`;

  const cached = getCachedTts(cacheKey);
  if (cached) return cached;

  // Prefer Gemini 3.8 TTS for natural, controllable speech, including short
  // vocabulary items. The Lite model is the everyday default; Studio requests
  // use the higher-fidelity Flash model first.
  if (Date.now() >= geminiTtsCooldownUntil) {
    try {
      const ttsAi = getTtsAiClient();
      const modelOrder = params.preferStudio
        ? [TTS_FALLBACK_MODEL, TTS_PRIMARY_MODEL]
        : [TTS_PRIMARY_MODEL, TTS_FALLBACK_MODEL];

      let response: Awaited<ReturnType<typeof ttsAi.interactions.create>> | null = null;
      let lastError: unknown = null;

      for (const model of modelOrder) {
        try {
          response = await withRetry(() => ttsAi.interactions.create({
            model,
            input: [{
              type: 'user_input',
              content: [{
                type: 'text',
                text: trimmedText,
                annotations: [{
                  type: 'speech_metadata',
                  style,
                }],
              }],
            }],
            response_format: { type: 'audio' },
            generation_config: {
              speech_config: [{ voice: voiceName }],
            },
          }), 1);
          break;
        } catch (error) {
          lastError = error;
          const status = getErrorStatus(error);
          if (status === 429 || status === 503) continue;
          // A model-specific availability error should not prevent trying the
          // configured alternate TTS model.
          continue;
        }
      }

      if (!response) throw lastError || new Error('Gemini TTS did not return an audio response.');
      const base64Audio = response.output_audio?.data;
      if (base64Audio) {
        const wavEntry: CachedAudioEntry = { audioBase64: base64Audio, mimeType: 'audio/wav' };
        setCachedTts(cacheKey, wavEntry);
        return wavEntry;
      }
    } catch (error) {
      const status = getErrorStatus(error);
      if (status === 429 || status === 503) {
        geminiTtsCooldownUntil = Date.now() + 15 * 60 * 1000;
      }
    }
  }

  // Free best-effort fallback; this endpoint is undocumented and may be
  // throttled or removed. It is not treated as the primary natural-voice engine.
  const mp3 = await synthesizeFreeSpainMp3(trimmedText);
  setCachedTts(cacheKey, mp3);
  return mp3;
}

export async function generateDialogueTts(params: {
  lines: Array<{ speaker: 'male' | 'female'; text: string }>;
  maleVoice?: string;
  femaleVoice?: string;
}): Promise<{
  audioBase64?: string;
  mimeType?: 'audio/wav' | 'audio/mpeg';
  segments?: Array<{
    speaker: 'male' | 'female';
    audioBase64: string;
    mimeType: 'audio/wav' | 'audio/mpeg';
  }>;
}> {
  const cleanLines = params.lines.filter((line) => line.text.trim().length > 0);
  if (cleanLines.length === 0) {
    throw new Error('متنی برای تولید گفت‌وگوی صوتی ارسال نشده است.');
  }
  if (cleanLines.length > 40 || cleanLines.some((line) => line.text.length > 2000)) {
    throw new Error('گفت‌وگو بیش از حد طولانی است؛ تعداد خطوط یا طول هر خط را کاهش بده.');
  }

  const maleVoice = ['Puck', 'Charon', 'Fenrir'].includes(params.maleVoice || '')
    ? params.maleVoice!
    : 'Puck';
  const femaleVoice = ['Kore', 'Zephyr'].includes(params.femaleVoice || '')
    ? params.femaleVoice!
    : 'Kore';

  const dialogueKey = `es-ES-dlg-v2::${maleVoice}::${femaleVoice}::${JSON.stringify(cleanLines)}`;
  const cached = getCachedTts(dialogueKey);
  if (cached) return cached;

  if (Date.now() >= geminiTtsCooldownUntil) {
    try {
      const ttsAi = getTtsAiClient();
      const dialogueInput = [{
        type: 'user_input' as const,
        content: cleanLines.map((line) => {
          const speakerName = line.speaker === 'male' ? 'Carlos' : 'Lucía';
          const style = line.speaker === 'male'
            ? `${SPAIN_CASTILIAN_VOICE_RULE} Conversational adult male speaker from Madrid.`
            : `${SPAIN_CASTILIAN_VOICE_RULE} Clear, warm adult female speaker from Madrid.`;
          return {
            type: 'text' as const,
            text: line.text.trim(),
            annotations: [{
              type: 'speech_metadata' as const,
              speaker: speakerName,
              style,
            }],
          };
        }),
      }];

      const response = await ttsAi.interactions.create({
        model: TTS_FALLBACK_MODEL,
        input: dialogueInput,
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: {
            speakers: [
              { speaker: 'Carlos', voice: maleVoice },
              { speaker: 'Lucía', voice: femaleVoice },
            ],
          },
        },
      });

      const base64Audio = response.output_audio?.data;
      if (base64Audio) {
        const entry: CachedAudioEntry = { audioBase64: base64Audio, mimeType: 'audio/wav' };
        setCachedTts(dialogueKey, entry);
        return entry;
      }
    } catch (error) {
      const status = getErrorStatus(error);
      if (status === 429 || status === 503) {
        geminiTtsCooldownUntil = Date.now() + 15 * 60 * 1000;
      }
    }
  }

  // The generic fallback cannot preserve two different character voices.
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

  return { segments };
}


function normalizeAudioMime(rawMime: string | undefined, fileName?: string): string {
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
  if (ext === 'ogg' || ext === 'oga') return 'audio/ogg';
  if (!clean || clean === 'application/octet-stream') return 'audio/wav';
  return clean;
}

export async function transcribeAudioAndMaybeTranslate(params: {
  audioBase64: string;
  mimeType: string;
  fileName?: string;
  translateToPersian?: boolean;
}): Promise<{ transcript: string; persianTranslation?: string }> {
  const cleanB64 = params.audioBase64.replace(/^data:[^;]+;base64,/, '').trim();
  if (!cleanB64 || cleanB64.length < 32) {
    throw new Error('داده صوتی معتبر یا کافی دریافت نشد. لطفاً دوباره ضبط یا انتخاب کنید.');
  }

  const ai = getAiClient();
  const safeMime = normalizeAudioMime(params.mimeType, params.fileName);
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: TEXT_MODEL,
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
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    })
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
}): Promise<{ translation: string; pronunciationGuide: string; notes: string }> {
  const ai = getAiClient();
  const directionNote =
    params.targetLang === 'fa'
      ? 'Translate the Peninsular Spanish (Spain, es-ES) text into natural, fluent Persian (فارسی).'
      : 'Translate the Persian text into natural, everyday Peninsular Castilian Spanish from Spain (es-ES, using Spain vocabulary like vosotros/vale/ordenador where appropriate).';

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: TEXT_MODEL,
      contents: `${directionNote}\n\nText:\n${params.text}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            translation: { type: Type.STRING },
            pronunciationGuide: {
              type: Type.STRING,
              description: 'Persian phonetic pronunciation guide in Castilian Spanish from Spain (using ث for z/ce/ci distinción).',
            },
            notes: {
              type: Type.STRING,
              description: 'Brief helpful Spain-Spanish grammar or usage note in Persian.',
            },
          },
          required: ['translation', 'pronunciationGuide', 'notes'],
        },
      },
    })
  );

  const parsed = parseModelJson<{ translation?: string; pronunciationGuide?: string; notes?: string }>(
    response.text,
    'پاسخ ترجمه معتبر نبود. لطفاً دوباره امتحان کنید.'
  );
  return {
    translation: parsed.translation || '',
    pronunciationGuide: parsed.pronunciationGuide || '',
    notes: parsed.notes || '',
  };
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
  const ai = getAiClient();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: TEXT_MODEL,
      contents: `Analyze the Castilian Spanish word "${params.word}" (Spain es-ES standard)${
        params.contextSentence ? ` in context: "${params.contextSentence}"` : ''
      }. Provide its base dictionary form (lemma), part of speech in Persian, clear Persian meaning, Persian phonetic pronunciation following Castilian Spanish from Spain (use ث for z and ce/ci), and a short natural Spain Spanish example sentence with its Persian translation.`,
      config: {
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
    })
  );

  return parseModelJson(response.text, 'دریافت معنی کلمه ناموفق بود.');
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
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: TEXT_MODEL,
    contents: `Conjugate the Castilian Spanish verb "${params.verb}" (Peninsular Spain standard, es-ES) in the tense "${params.tense}". Provide all 6 standard Spain Spanish pronouns (yo, tú, él/ella/usted, nosotros/as, vosotros/as, ellos/ellas/ustedes) with natural Persian translations for each conjugated form, PLUS exactly ONE short natural Peninsular Castilian Spanish example sentence using this verb in the "${params.tense}" tense (exampleEs) and its Persian translation (exampleFa).`,
    config: {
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
  });

  return JSON.parse((response.text ?? '{}').trim());
}

export async function translateDialogueBatch(params: {
  lines: string[];
}): Promise<string[]> {
  const cleanLines = params.lines.map((l) => l.trim()).filter(Boolean).slice(0, 40);
  if (cleanLines.length === 0) return [];
  const ai = getAiClient();
  const numbered = cleanLines.map((l, idx) => `${idx + 1}. ${l}`).join('\n');

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: TEXT_MODEL,
      contents: `Translate each numbered Castilian Spanish (Spain es-ES) dialogue line below into natural, fluent Persian (فارسی). Return an array with the EXACT same count (${cleanLines.length}) in the exact same order.\n\nLines:\n${numbered}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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
  return cleanLines.map((_, idx) => (typeof arr[idx] === 'string' ? arr[idx].trim() : ''));
}

export async function runTutorChatTurn(params: {
  history: Array<{ role: 'user' | 'model'; text: string }>;
  userMessage: string;
  scenario: string;
  level: string;
  includeVoice?: boolean;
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

  const scenarioDirective = isFreeChat
    ? `Open Free Conversation (talk naturally about whatever topic the learner brings up — daily life, travel, culture, dreams, hobbies, or custom user topic: "${params.scenario}").`
    : `Roleplay Scenario: ${params.scenario}`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: TEXT_MODEL,
      contents: `${scenarioDirective}\nTarget CEFR Level: ${params.level}\n\nConversation so far:\n${transcriptText}\nLearner: ${params.userMessage}\n\nRespond naturally as Sofía, a friendly native Spaniard from Madrid (Castilian Spanish es-ES, using Spain expressions and vosotros where natural) at level ${params.level}. Keep your reply engaging (1-3 sentences) and ask a follow-up question in Spain Spanish. Provide a natural Persian translation and a brief encouraging tip in Persian.`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are Sofía from Madrid, Spain — a warm native Peninsular Castilian Spanish (es-ES) language coach helping a Persian speaker practice authentic Spain Spanish (never Latin American slang or grammar).',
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

  const parsed = parseModelJson<{ replyEs?: string; replyFa?: string; quickTipFa?: string }>(
    response.text,
    'پاسخ مربی قابل پردازش نبود.'
  );
  let audioBase64: string | undefined;
  let audioMimeType: 'audio/wav' | 'audio/mpeg' | undefined;
  if (params.includeVoice && parsed.replyEs) {
    try {
      const ttsRes = await generateSingleVoiceTts({
        text: parsed.replyEs,
        voiceName: 'Kore',
        style: 'Friendly, encouraging Madrid Spain tutor speaking Castilian Spanish naturally',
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
      const tr = await translateText({ text: replyEs, targetLang: 'fa' });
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

export async function reviewConversationMistakes(params: {
  history: Array<{ role: 'user' | 'model'; text: string }>;
  scenario: string;
  level: string;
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
    .filter((m) => m && typeof m.text === 'string' && m.text.trim().length > 0)
    .slice(-30);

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

  const transcript = cleanHistory
    .map((m) => `${m.role === 'user' ? 'Learner' : 'Tutor'}: ${m.text.trim()}`)
    .join('\n');

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: TEXT_MODEL,
      contents: `Review this Castilian Spanish (Spain es-ES) practice conversation (Scenario: ${params.scenario}, Level: ${params.level}). Examine ONLY the Learner messages for grammar, verb conjugation, gender/number agreement, spelling, or Spain-Spanish phrasing improvements (using Madrid es-ES standard). Explain everything clearly in Persian. If the learner wrote well without errors, return an empty mistakes array and praise them.\n\nTranscript:\n${transcript}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are an encouraging Peninsular Castilian Spanish (es-ES) tutor from Madrid. Return valid JSON matching the exact schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER },
            summaryFa: { type: Type.STRING },
            strengthsFa: { type: Type.ARRAY, items: { type: Type.STRING } },
            mistakes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  corrected: { type: Type.STRING },
                  explanationFa: { type: Type.STRING },
                  ruleTipFa: { type: Type.STRING },
                },
                required: ['original', 'corrected', 'explanationFa', 'ruleTipFa'],
              },
            },
            suggestedVocab: {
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

  return {
    overallScore,
    summaryFa:
      typeof raw.summaryFa === 'string' && raw.summaryFa.trim()
        ? raw.summaryFa.trim()
        : 'مکالمه شما بررسی شد و نکات کلیدی اسپانیایی اسپانیا استخراج گردید.',
    strengthsFa: Array.isArray(raw.strengthsFa)
      ? raw.strengthsFa.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      : [],
    mistakes: Array.isArray(raw.mistakes)
      ? raw.mistakes
          .filter((m) => m && typeof m.original === 'string' && typeof m.corrected === 'string')
          .map((m) => ({
            original: m.original.trim(),
            corrected: m.corrected.trim(),
            explanationFa: (m.explanationFa || '').trim(),
            ruleTipFa: (m.ruleTipFa || '').trim(),
          }))
      : [],
    suggestedVocab: Array.isArray(raw.suggestedVocab)
      ? raw.suggestedVocab
          .filter((sv) => sv && typeof sv.es === 'string' && sv.es.trim().length > 0)
          .map((sv) => ({ es: sv.es.trim(), fa: (sv.fa || '').trim() }))
      : [],
  };
}

export async function importPdfToModule(params: {
  targetModule: 'vocab' | 'slang' | 'grammar' | 'library';
  fileBase64: string;
  mimeType: string;
  fileName: string;
}): Promise<unknown> {
  const ai = getAiClient();
  const isTextFile =
    params.mimeType.startsWith('text/') || params.fileName.toLowerCase().endsWith('.txt');
  const docPart = isTextFile
    ? {
        text: `Uploaded text document (${params.fileName}):\n\n${Buffer.from(
          params.fileBase64,
          'base64'
        )
          .toString('utf8')
          .slice(0, 45000)}`,
      }
    : {
        inlineData: {
          mimeType: params.mimeType || 'application/pdf',
          data: params.fileBase64,
        },
      };

  if (params.targetModule === 'slang') {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: {
          parts: [
            docPart,
            {
              text: `Extract up to 15 conversational Peninsular Castilian Spanish (Spain, Madrid / es-ES) slang expressions, idioms, or colloquial phrases from this uploaded file ("${params.fileName}"). Use Persian phonetic pronunciation with ث for z/ce/ci. For each item, provide the Spanish phrase, natural Persian meaning, Castilian Persian phonetic pronunciation, region/context in Persian (e.g. "اسپانیا / مادرید"), a natural Spanish example sentence, and its Persian translation.`,
            },
          ],
        },
        config: {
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
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: {
          parts: [
            docPart,
            {
              text: `Extract up to 15 useful Spanish vocabulary items from this uploaded file ("${params.fileName}"). Use Peninsular Castilian Spanish (Spain, es-ES) conventions and Persian phonetic pronunciation with ث for z/ce/ci. For each word, provide Spanish word, Persian translation, Castilian Persian phonetic pronunciation, CEFR level (A1/A2/B1/B2), part of speech in Persian, a natural Spain Spanish example sentence, and its Persian translation.`,
            },
          ],
        },
        config: {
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
    return parseModelJson(response.text, 'استخراج واژگان از فایل با خطا مواجه شد.');
  }

  if (params.targetModule === 'grammar') {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: {
          parts: [
            docPart,
            {
              text: `Transform the uploaded Spanish grammar document ("${params.fileName}") into a structured interactive Peninsular Castilian Spanish (Spain, es-ES, including vosotros) grammar lesson for a Persian speaker. Include CEFR level (A1, A2, B1, or B2), title in Persian and Spanish, clear Persian summary and detailed rules, 4-6 bilingual Spanish/Persian examples, key pattern rows, and 3 multiple-choice quiz questions.`,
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
    return parseModelJson(response.text, 'ساخت درس گرامر از فایل با خطا مواجه شد.');
  }

  // library story
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: TEXT_MODEL,
      contents: {
        parts: [
          docPart,
          {
            text: `Convert this uploaded Spanish document ("${params.fileName}") into a leveled Spanish reading story for our Library. Preserve or adapt the text into 3-6 readable Spanish paragraphs with accurate Persian translations for each paragraph, CEFR level (A1/A2/B1/B2), title in Spanish & Persian, and 4-8 key vocabulary words from the story.`,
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
          },
          required: ['level', 'titleEs', 'titleFa', 'summaryFa', 'paragraphs', 'glossary'],
        },
      },
    })
  );
  return parseModelJson(response.text, 'ساخت داستان از فایل با خطا مواجه شد.');
}
