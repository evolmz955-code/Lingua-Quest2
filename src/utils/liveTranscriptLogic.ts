import type { ChatTurn } from '../types';

export interface LiveVoiceOption {
  id: string;
  labelFa: string;
  labelEn: string;
  subtitleFa: string;
}

export const FEMALE_SPAIN_LIVE_VOICES: LiveVoiceOption[] = [
  {
    id: 'Kore',
    labelFa: 'سوفیا (صدای زن شفاف و جوان · پیش‌فرض)',
    labelEn: 'Sofía (Bright Female · Default)',
    subtitleFa: 'صدای زن کاملاً شفاف و طبیعی با لهجه مادرید',
  },
  {
    id: 'Leda',
    labelFa: 'لوسیا (صدای زن گرم و ملایم · مادرید)',
    labelEn: 'Lucía (Warm Female · Madrid)',
    subtitleFa: 'صدای زن گرم و مهربان مناسب تمرین روزمره',
  },
  {
    id: 'Zephyr',
    labelFa: 'کارمن (صدای زن آرام و شمرده)',
    labelEn: 'Carmen (Calm Female)',
    subtitleFa: 'تلفظ شمرده و واضح برای یادگیری دقیق',
  },
  {
    id: 'es-es-commercial-3',
    labelFa: 'النا (گوینده بومی اسپانیا)',
    labelEn: 'Elena (Native Spain es-ES)',
    subtitleFa: 'گوینده بومی اسپانیایی اسپانیا',
  },
];

export const DEFAULT_LIVE_FEMALE_VOICE = 'Leda';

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
    const delta = clean.length - params.lastTranslatedLen;
    if (params.isSealed) {
      return { shouldTranslate: delta > 0, delayMs: 0 };
    }
    // Show an early subtitle preview while the learner is still speaking.
    return { shouldTranslate: delta >= 14, delayMs: 180 };
  }

  if (params.isSealed) {
    return { shouldTranslate: clean.length > params.lastTranslatedLen, delayMs: 0 };
  }

  const endsClause = /[.!?؟,;:]\s*$/.test(clean);
  const delta = clean.length - params.lastTranslatedLen;
  if (endsClause && delta >= 2) {
    return { shouldTranslate: true, delayMs: 35 };
  }
  if (delta >= 4) {
    return { shouldTranslate: true, delayMs: 120 };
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
