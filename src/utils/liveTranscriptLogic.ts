import type { ChatTurn } from '../types';

export interface LiveVoiceOption {
  id: string;
  labelFa: string;
  labelEn: string;
  subtitleFa: string;
}

export const FEMALE_SPAIN_LIVE_VOICES: LiveVoiceOption[] = [
  {
    id: 'es-es-concierge-3',
    labelFa: 'سوفیا (زن جوان، گرم و صمیمی · مادرید · پیش‌فرض)',
    labelEn: 'Sofía (Warm Friendly Young Female · Madrid · Default)',
    subtitleFa: 'صدای زن ۲۴ ساله بومی اسپانیا، بسیار صمیمی و دلنشین',
  },
  {
    id: 'es-es-commercial-3',
    labelFa: 'لوسیا (زن شاد و پرانرژی · اسپانیا)',
    labelEn: 'Lucía (Warm & Engaging Female · Spain)',
    subtitleFa: 'صدای زن گرم، زنده و مناسب مکالمه روزمره',
  },
  {
    id: 'es-es-techagent-5',
    labelFa: 'النا (زن دوستانه و روان · اسپانیا)',
    labelEn: 'Elena (Approachable Friendly Female · Spain)',
    subtitleFa: 'صدای زن صمیمی، واضح و بسیار خوش‌برخورد',
  },
  {
    id: 'es-es-training-12',
    labelFa: 'کارمن (زن باصدای شفاف و آموزشی · اسپانیا)',
    labelEn: 'Carmen (Clear Friendly Female · Spain)',
    subtitleFa: 'تلفظ بسیار واضح و دوستانه برای یادگیری دقیق',
  },
  {
    id: 'Aoede',
    labelFa: 'کلارا (زن مهربان و طبیعی · Gemini)',
    labelEn: 'Clara (Friendly Natural Female · Gemini)',
    subtitleFa: 'صدای زن نرم، شاد و طبیعی',
  },
  {
    id: 'Leda',
    labelFa: 'مارتا (زن جوان و ملایم · Gemini)',
    labelEn: 'Marta (Warm Soft Female · Gemini)',
    subtitleFa: 'صدای زن جوان، آرام و دلنشین',
  },
];

export const DEFAULT_LIVE_FEMALE_VOICE = 'es-es-concierge-3';

export const GRAMMAR_SCENARIO_PREFIX = 'grammar::';

export function buildGrammarScenarioValue(lessonId: string): string {
  return `${GRAMMAR_SCENARIO_PREFIX}${lessonId}`;
}

export function isGrammarScenarioValue(scenario: string): boolean {
  return typeof scenario === 'string' && scenario.startsWith(GRAMMAR_SCENARIO_PREFIX);
}

export function extractGrammarLessonId(scenario: string): string | null {
  if (!isGrammarScenarioValue(scenario)) return null;
  const id = scenario.slice(GRAMMAR_SCENARIO_PREFIX.length).trim();
  return id || null;
}

export function formatGrammarScenarioPrompt(lesson: {
  titleEs: string;
  titleFa: string;
  level: string;
  summaryFa?: string;
}): string {
  const titleEs = lesson.titleEs.trim();
  const titleFa = lesson.titleFa.trim();
  const summary = (lesson.summaryFa || '').trim();
  const parts = [`تمرین گرامر (${lesson.level}): ${titleEs}${titleFa ? ` — ${titleFa}` : ''}`];
  if (summary) parts.push(summary);
  return parts.join(' | ');
}

export function hasPersianScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

export function isLikelyNonPersianExplanation(text: string): boolean {
  const trimmed = (text || '').trim();
  if (!trimmed) return false;
  const persianCount = (trimmed.match(/[\u0600-\u06FF]/g) || []).length;
  const latinCount = (trimmed.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g) || []).length;
  if (persianCount === 0 && latinCount >= 6) return true;
  // Explanations with brief quoted Spanish phrases are fine, but if Latin letters heavily dominate
  // (e.g. a full Spanish sentence with a tiny Persian word), treat it as leaked non-Persian prose.
  return latinCount >= 24 && latinCount > persianCount * 2.5;
}

export function mergeLiveTranscriptChunk(existing: string, incoming: string): string {
  if (!existing) return incoming.trimStart();
  if (!incoming) return existing;
  const endsWithSpace = /\s$/.test(existing);
  const startsWithSpace = /^\s/.test(incoming);
  const startsWithPunct = /^[.,!?¿¡;:)\]]/.test(incoming);
  const needsSpace = !endsWithSpace && !startsWithSpace && !startsWithPunct;
  return `${existing}${needsSpace ? ' ' : ''}${incoming}`;
}

/**
 * Prevents tiny acoustic echoes, coughing, or single-character punctuation bursts
 * from tearing Sofía's active speech bubble in half mid-sentence.
 */
export function shouldInterruptModelTurnWithUserChunk(
  chunk: string,
  modelIsActivelySpeaking: boolean
): boolean {
  const lettersOnly = chunk.replace(/[^\p{L}]/gu, '');
  if (!lettersOnly) return false;
  if (!modelIsActivelySpeaking) {
    return lettersOnly.length >= 2;
  }
  const wordCount = chunk
    .trim()
    .split(/\s+/)
    .filter((w) => /[\p{L}]{2,}/u.test(w)).length;
  // While the tutor audio is playing out of speakers, require real multi-letter
  // word content before breaking the model bubble as an interruption.
  return lettersOnly.length >= 6 || wordCount >= 2;
}

/**
 * Decides whether streaming live Persian preview translation should fire right now.
 * User speech translates only after the user finishes (on seal) so subtitles do not
 * distract or interrupt mid-sentence; model speech translates smoothly in real time.
 */
export function getStreamingTranslationPlan(params: {
  role: 'user' | 'model';
  textEs: string;
  lastTranslatedLen: number;
  simultaneousEnabled: boolean;
  isSealed: boolean;
}): { shouldTranslate: boolean; delayMs: number } {
  if (!params.simultaneousEnabled) {
    return { shouldTranslate: false, delayMs: 0 };
  }
  const clean = params.textEs.trim();
  if (!clean || !/[a-záéíóúüñ]{2,}/i.test(clean)) {
    return { shouldTranslate: false, delayMs: 0 };
  }
  if (params.role === 'user') {
    if (!params.isSealed) {
      return { shouldTranslate: false, delayMs: 0 };
    }
    return { shouldTranslate: clean.length > params.lastTranslatedLen, delayMs: 20 };
  }

  if (params.isSealed) {
    return { shouldTranslate: clean.length > params.lastTranslatedLen, delayMs: 0 };
  }

  const endsClause = /[.!?؟,;:]\s*$/.test(clean);
  const delta = clean.length - params.lastTranslatedLen;
  if (endsClause && delta >= 1) {
    return { shouldTranslate: true, delayMs: 40 };
  }
  if (delta >= 4) {
    return { shouldTranslate: true, delayMs: 180 };
  }
  return { shouldTranslate: false, delayMs: 0 };
}

/**
 * Converts saved AI chat turns into dual-speaker dialogue lines for audio playback
 * so Sofía uses a Castilian female voice and user turns use a distinct male voice.
 */
export function buildSavedConversationAudioLines(
  turns: ChatTurn[]
): Array<{ speaker: 'male' | 'female'; text: string }> {
  return turns
    .filter((turn) => typeof turn.textEs === 'string' && turn.textEs.trim().length > 0)
    .map((turn) => ({
      speaker: turn.role === 'model' ? 'female' : 'male',
      text: turn.textEs.trim(),
    }));
}
