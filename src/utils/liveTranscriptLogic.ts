import type { ChatTurn } from '../types';

export interface LiveVoiceOption {
  id: string;
  labelFa: string;
  labelEn: string;
  subtitleFa: string;
}

export const FEMALE_SPAIN_LIVE_VOICES: LiveVoiceOption[] = [
  {
    id: 'es-es-commercial-7',
    labelFa: 'سوفیا (زن جوان، روشن و شفاف · مادرید · پیش‌فرض)',
    labelEn: 'Sofía (Bright Clear Young Female · Madrid · Default)',
    subtitleFa: 'صدای زن بومی اسپانیا با زیر و بمی روشن و کاملاً زنانه',
  },
  {
    id: 'es-es-csagent-5',
    labelFa: 'لوسیا (زن جوان، گرم و پرانرژی · اسپانیا)',
    labelEn: 'Lucía (Confident Clear Female · Spain)',
    subtitleFa: 'صدای زن شفاف، صمیمی و مناسب مکالمه روزمره',
  },
  {
    id: 'es-es-training-12',
    labelFa: 'کارمن (زن باصدای شفاف و آموزشی · اسپانیا)',
    labelEn: 'Carmen (Clear Friendly Female · Spain)',
    subtitleFa: 'تلفظ بسیار واضح و دوستانه برای یادگیری دقیق',
  },
  {
    id: 'Aoede',
    labelFa: 'کلارا (زن مهربان و روشن · Gemini)',
    labelEn: 'Clara (Bright Natural Female · Gemini)',
    subtitleFa: 'صدای زن نرم، روشن و بسیار طبیعی',
  },
  {
    id: 'Zephyr',
    labelFa: 'النا (زن جوان و پرانرژی · Gemini)',
    labelEn: 'Elena (Warm Lively Female · Gemini)',
    subtitleFa: 'صدای زن صمیمی، شاد و روان',
  },
  {
    id: 'Leda',
    labelFa: 'مارتا (زن جوان و ملایم · Gemini)',
    labelEn: 'Marta (Warm Soft Female · Gemini)',
    subtitleFa: 'صدای زن جوان، آرام و دلنشین',
  },
];

export const DEFAULT_LIVE_FEMALE_VOICE = 'es-es-commercial-7';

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

/**
 * Pitch-preserving overlap-add time-stretch (WSOLA) for mono Float32 PCM audio.
 * Lets live tutor speed vary (0.5x–1.5x) without shifting a female voice down
 * into a lower/masculine register the way raw Web Audio playbackRate does.
 */
export function timeStretchPcmFloat32(
  input: Float32Array<ArrayBuffer>,
  sampleRate: number,
  rate: number
): Float32Array<ArrayBuffer> {
  const safeRate = Math.min(1.5, Math.max(0.5, Number.isFinite(rate) ? rate : 1));
  // Bypass DSP for near-unity speeds (including the 0.95x default) so live female
  // voice PCM streams with zero chunk-boundary clicks or phase distortion.
  if (Math.abs(safeRate - 1) <= 0.06 || input.length === 0 || sampleRate <= 0) {
    return input;
  }

  const windowSize = Math.max(128, Math.round(sampleRate * 0.024) & ~1);
  const hopOut = Math.round(windowSize / 2);
  const maxSeek = Math.max(16, Math.round(sampleRate * 0.006));

  if (input.length < windowSize + hopOut) {
    return input;
  }

  const outLength = Math.max(windowSize, Math.round(input.length / safeRate));
  const out = new Float32Array(outLength);
  const weights = new Float32Array(outLength);
  const hann = new Float32Array(windowSize);
  for (let i = 0; i < windowSize; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (windowSize - 1)));
  }

  const maxStart = input.length - windowSize;
  let lastInPos = 0;

  for (let outPos = 0; outPos < outLength; outPos += hopOut) {
    let bestInPos = Math.min(maxStart, Math.max(0, Math.round(outPos * safeRate)));

    if (outPos > 0) {
      const refStart = Math.min(maxStart, Math.max(0, lastInPos + hopOut));
      const searchStart = Math.max(0, bestInPos - maxSeek);
      const searchEnd = Math.min(maxStart, bestInPos + maxSeek);
      let bestCorr = -Infinity;
      let alignedPos = bestInPos;

      for (let cand = searchStart; cand <= searchEnd; cand += 2) {
        let corr = 0;
        for (let k = 0; k < hopOut; k += 2) {
          corr += input[refStart + k] * input[cand + k];
        }
        if (corr > bestCorr) {
          bestCorr = corr;
          alignedPos = cand;
        }
      }
      bestInPos = alignedPos;
    }

    const writeLen = Math.min(windowSize, outLength - outPos);
    for (let i = 0; i < writeLen; i++) {
      const w = hann[i];
      out[outPos + i] += input[bestInPos + i] * w;
      weights[outPos + i] += w;
    }
    lastInPos = bestInPos;
  }

  for (let i = 0; i < outLength; i++) {
    if (weights[i] > 1e-4) {
      out[i] /= weights[i];
    }
  }

  const edgeFade = Math.min(16, Math.floor(outLength / 8));
  for (let i = 0; i < edgeFade; i++) {
    const gain = 0.5 * (1 - Math.cos((Math.PI * (i + 1)) / (edgeFade + 1)));
    out[i] *= gain;
    out[outLength - 1 - i] *= gain;
  }

  return out;
}

export type LivePauseMode = 'normal' | 'patient' | 'extra';

export interface LivePausePreset {
  id: LivePauseMode;
  silenceDurationMs: number;
  labelFa: string;
  labelEn: string;
}

export const LIVE_PAUSE_PRESETS: LivePausePreset[] = [
  {
    id: 'normal',
    silenceDurationMs: 1850,
    labelFa: 'مکث فکر: ۱.۸ث',
    labelEn: 'Pause: 1.8s',
  },
  {
    id: 'patient',
    silenceDurationMs: 2800,
    labelFa: 'مکث فکر: ۲.۸ث (صبور)',
    labelEn: 'Pause: 2.8s (Patient)',
  },
  {
    id: 'extra',
    silenceDurationMs: 3800,
    labelFa: 'مکث فکر: ۳.۸ث (خیلی صبور)',
    labelEn: 'Pause: 3.8s (Extra)',
  },
];

export function resolveLiveSilenceDurationMs(modeOrMs?: string | number | null): number {
  if (typeof modeOrMs === 'number' && Number.isFinite(modeOrMs)) {
    return Math.min(4500, Math.max(1200, Math.round(modeOrMs)));
  }
  const key = String(modeOrMs || 'normal').trim().toLowerCase();
  const preset = LIVE_PAUSE_PRESETS.find((p) => p.id === key);
  if (preset) return preset.silenceDurationMs;
  const parsed = Number(key);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.min(4500, Math.max(1200, Math.round(parsed)));
  }
  return 1850;
}

/**
 * Anti-aliased resampler to 16kHz mono Float32 PCM for Gemini Live ASR.
 * Area-averages each downsampling window (box/low-pass filter) so 48kHz mobile
 * microphones do not alias high-frequency hiss into Spanish s/z/c/t/f consonants.
 */
export function resampleTo16kFiltered(input: Float32Array, sourceRate: number): Float32Array {
  if (sourceRate === 16000 || sourceRate <= 0 || input.length === 0) return input;
  const ratio = sourceRate / 16000;
  const newLength = Math.max(1, Math.round(input.length / ratio));
  const out = new Float32Array(newLength);

  if (ratio > 1.05) {
    for (let i = 0; i < newLength; i++) {
      const start = i * ratio;
      const end = Math.min(input.length, (i + 1) * ratio);
      const firstIdx = Math.floor(start);
      const lastIdx = Math.min(input.length - 1, Math.floor(end));
      let sum = 0;
      let weightSum = 0;
      for (let j = firstIdx; j <= lastIdx; j++) {
        const wStart = Math.max(start, j);
        const wEnd = Math.min(end, j + 1);
        const w = Math.max(0, wEnd - wStart);
        if (w > 0) {
          sum += input[j] * w;
          weightSum += w;
        }
      }
      out[i] = weightSum > 0 ? sum / weightSum : input[Math.min(firstIdx, input.length - 1)] ?? 0;
    }
    return out;
  }

  for (let i = 0; i < newLength; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const a = input[idx] ?? 0;
    const b = input[Math.min(idx + 1, input.length - 1)] ?? a;
    out[i] = a + (b - a) * frac;
  }
  return out;
}

/**
 * Packs clamped Float32 PCM samples directly into little-endian 16-bit PCM bytes
 * for low-overhead binary WebSocket upstream transport.
 */
export function float32ToInt16PcmBuffer(float32: Float32Array): ArrayBuffer {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return int16.buffer;
}

/**
 * Decodes little-endian 16-bit PCM bytes straight into Float32 PCM without atob().
 * Optionally applies a gentle 32-sample (~1.3ms @ 24kHz) cosine fade-in to avoid
 * pops when starting playback or recovering from a network underrun.
 */
export function int16PcmBufferToFloat32(
  raw: ArrayBuffer,
  applyFadeIn = false
): Float32Array<ArrayBuffer> {
  const evenLen = raw.byteLength - (raw.byteLength % 2);
  if (evenLen <= 0) {
    return new Float32Array(new ArrayBuffer(0));
  }
  const int16 = new Int16Array(raw, 0, evenLen / 2);
  const float32 = new Float32Array(new ArrayBuffer(int16.length * 4));
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  if (applyFadeIn && float32.length > 0) {
    const fadeLen = Math.min(32, float32.length);
    for (let i = 0; i < fadeLen; i++) {
      float32[i] *= 0.5 * (1 - Math.cos((Math.PI * (i + 1)) / (fadeLen + 1)));
    }
  }
  return float32;
}

/**
 * Computes gapless scheduled playback time with an adaptive jitter prebuffer.
 * Fresh turns start smoothly with 140ms cushion; mid-turn network underruns
 * gently step the cushion up (160ms → 280ms) to eliminate choppy cut-outs.
 */
export function computeAdaptiveScheduleStart(
  currentTime: number,
  nextPlayTime: number,
  turnActive: boolean,
  underrunCount: number
): { startAt: number; didUnderrun: boolean; needsFadeIn: boolean } {
  const safeNow = Math.max(0, Number.isFinite(currentTime) ? currentTime : 0);
  const safeNext = Math.max(0, Number.isFinite(nextPlayTime) ? nextPlayTime : 0);

  if (safeNext >= safeNow + 0.005) {
    return { startAt: safeNext, didUnderrun: false, needsFadeIn: false };
  }

  const isFreshStart = !turnActive || safeNext === 0 || safeNow - safeNext > 1.5;
  if (isFreshStart) {
    return { startAt: safeNow + 0.14, didUnderrun: false, needsFadeIn: true };
  }

  const cushionSec = Math.min(0.28, 0.16 + Math.max(0, underrunCount) * 0.04);
  return { startAt: safeNow + cushionSec, didUnderrun: true, needsFadeIn: true };
}

