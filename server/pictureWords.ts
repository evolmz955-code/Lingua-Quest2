import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildPictureWordExcludePromptList,
  mergeUniqueGeneratedPictureWords,
  normalizeSpanishWordStem,
  selectPictureWordThemes,
  type GeneratedPictureWordCandidate,
} from '../src/utils/pictureWordLogic.ts';

const PICTURE_WORD_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
];

let cachedAi: GoogleGenAI | null = null;

function getAi(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('کلید هوش مصنوعی روی سرور تنظیم نشده است.');
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });
  }
  return cachedAi;
}

function getErrStatus(err: unknown): number {
  if (!err || typeof err !== 'object') return 0;
  const anyErr = err as { status?: unknown; code?: unknown; message?: unknown };
  if (typeof anyErr.status === 'number') return anyErr.status;
  if (typeof anyErr.code === 'number') return anyErr.code;
  const msg = typeof anyErr.message === 'string' ? anyErr.message : '';
  const m = msg.match(/\b(400|403|404|429|500|502|503|504)\b/);
  return m ? Number(m[1]) : 0;
}

async function generateOneThemeBatch(params: {
  level: string;
  count: number;
  themes: string[];
  excludePromptList: string[];
  remainingMs: number;
}): Promise<Array<Record<string, unknown>>> {
  const ai = getAi();
  const levelsDesc = ['A1', 'A2', 'B1', 'B2'].includes(params.level)
    ? params.level
    : 'A1, A2, B1, B2';

  const excludedSection = params.excludePromptList.length
    ? `\nCRITICAL EXCLUSION LIST — NEVER generate ANY of these stems (even with different el/la articles or plural): ${params.excludePromptList.join(', ')}.`
    : '';

  const prompt = [
    `Generate ${params.count} distinct, concrete, visually photographable Peninsular Castilian Spanish (es-ES) NEW noun entries (with definite article el/la/los/las) for a "Guess the Word from Picture" game.`,
    `Target CEFR levels: [${levelsDesc}]`,
    `Focus ONLY on items from these specific themes so every word is fresh: ${params.themes.join('; ')}.`,
    `Seed: ${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    excludedSection,
    'Requirements:',
    '- Strictly concrete, single-subject photographable things (no abstract nouns, no verbs, no proper names).',
    '- Avoid overused beginner clichés (apple, dog, cat, car, house, book) and every stem in the exclusion list above.',
    '- "es": Peninsular Spanish noun with article in clean Latin script only (no Arabic/Persian letters).',
    '- "fa": Accurate natural Persian translation.',
    '- "level": "A1" | "A2" | "B1" | "B2".',
    '- "category": Best matching Persian category (e.g. غذاها و میوه‌ها, حیوانات, اشیای روزمره, طبیعت و آب‌وهوا, سفر, هنر و سرگرمی, پوشاک و خرید, فناوری و ارتباطات, خانه و فضا, حمل‌ونقل).',
    '- "imageQuery": Concise 1-to-3-word ENGLISH noun phrase for Wikipedia/photo lookup (e.g. "watering can", "globe artichoke", "spyglass"). Never use "isolated on white background" or filler.',
    '- "sceneCategory": one of "object", "nature", "food", "travel", "animal", "city", "science", "music".',
    '- "emoji": ONE crystal-clear Unicode emoji.',
  ].join('\n');

  let lastErr: unknown;
  const maxModels = Math.min(PICTURE_WORD_MODELS.length, params.remainingMs < 10000 ? 1 : 2);
  for (let i = 0; i < maxModels; i++) {
    const model = PICTURE_WORD_MODELS[i];
    const thinkingLevel = model === 'gemini-3.8-flash' || model === 'gemini-3.6-flash'
      ? ThinkingLevel.LOW
      : ThinkingLevel.MINIMAL;
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature: 1.05,
          thinkingConfig: { thinkingLevel },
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
                    level: { type: Type.STRING },
                    category: { type: Type.STRING },
                    imageQuery: { type: Type.STRING },
                    sceneCategory: { type: Type.STRING },
                    emoji: { type: Type.STRING },
                  },
                  required: ['es', 'fa', 'level', 'category', 'imageQuery', 'sceneCategory', 'emoji'],
                },
              },
            },
            required: ['words'],
          },
        },
      });
      const parsed = JSON.parse(response.text || '{}') as { words?: Array<Record<string, unknown>> };
      if (Array.isArray(parsed.words)) {
        return parsed.words;
      }
    } catch (err) {
      lastErr = err;
      const status = getErrStatus(err);
      if (![429, 503, 500, 404, 400].includes(status) || i === maxModels - 1) {
        throw err;
      }
    }
  }
  if (lastErr) throw lastErr;
  return [];
}

export async function generateThemedPictureWords(params: {
  level: string;
  count: number;
  savedWords: string[];
  excludeWords: string[];
  deadlineMs?: number;
}): Promise<GeneratedPictureWordCandidate[]> {
  const startedAt = Date.now();
  const totalBudget = Math.max(12000, params.deadlineMs || 25000);
  const blockedStems = new Set(
    [...params.savedWords, ...params.excludeWords]
      .map(normalizeSpanishWordStem)
      .filter(Boolean)
  );
  const nonce = Math.floor(Date.now() / 1000);
  const collectedBatches: Array<Array<Record<string, unknown>>> = [];
  let merged: GeneratedPictureWordCandidate[] = [];

  for (let attempt = 0; attempt < 2; attempt++) {
    const elapsed = Date.now() - startedAt;
    const remainingMs = totalBudget - elapsed;
    if (remainingMs < 3500) break;

    const alreadyCollectedStems = merged.map((w) => w.es);
    const excludePromptList = buildPictureWordExcludePromptList(
      params.savedWords,
      [...params.excludeWords, ...alreadyCollectedStems],
      700
    );
    const themes = selectPictureWordThemes(nonce, attempt, 3);
    const batch = await generateOneThemeBatch({
      level: params.level,
      count: Math.max(params.count, 12),
      themes,
      excludePromptList,
      remainingMs,
    });
    collectedBatches.push(batch);
    merged = mergeUniqueGeneratedPictureWords(collectedBatches, blockedStems, params.count);
    if (merged.length >= 10) break;
  }

  // If extensive session history (>80 recent terms) blocked too many candidates even after 2 diverse theme passes,
  // recycle oldest session terms while keeping saved Vocab words and recent 80 seen terms strictly blocked.
  if (merged.length < 4 && params.excludeWords.length > 80) {
    const strictSavedAndRecent = new Set(
      [...params.savedWords, ...params.excludeWords.slice(-80)]
        .map(normalizeSpanishWordStem)
        .filter(Boolean)
    );
    const relaxedMerged = mergeUniqueGeneratedPictureWords(
      collectedBatches,
      strictSavedAndRecent,
      params.count
    );
    if (relaxedMerged.length >= 4) {
      return relaxedMerged;
    }
  }

  return merged;
}
