export interface DeepExplainNarrationInput {
  overviewFa?: string;
  keyPointsFa?: Array<{ title?: string; detail?: string }>;
  persianTrapsFa?: Array<{ wrongEs?: string; rightEs?: string; whyFa?: string }>;
  extraExamples?: Array<{ es?: string; fa?: string; noteFa?: string }>;
  memoryTrickFa?: string;
}

export interface StaticDeepDiveNarrationInput {
  sections?: Array<{ title?: string; body?: string }>;
  commonMistakes?: Array<{ wrong?: string; correct?: string; why?: string }>;
}

export const MAX_GRAMMAR_FA_TTS_CHARS = 4200;

function ensureSentenceEnding(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (/[.!?؟؛:]$/.test(cleaned)) return cleaned;
  return `${cleaned}.`;
}

export function capNarrationOnSentenceBoundary(
  raw: string,
  maxChars = MAX_GRAMMAR_FA_TTS_CHARS
): string {
  const normalized = raw.replace(/\s+/g, ' ').trim();
  if (!normalized || maxChars <= 0) return '';
  if (normalized.length <= maxChars) return normalized;

  const sliced = normalized.slice(0, maxChars);
  const sentenceBreaks = [
    sliced.lastIndexOf('. '),
    sliced.lastIndexOf('! '),
    sliced.lastIndexOf('? '),
    sliced.lastIndexOf('؟ '),
    sliced.lastIndexOf('؛ '),
    sliced.lastIndexOf('!'),
    sliced.lastIndexOf('؟'),
    sliced.lastIndexOf('.'),
  ];
  const bestSentence = Math.max(...sentenceBreaks);
  if (bestSentence >= Math.floor(maxChars * 0.5)) {
    return sliced.slice(0, bestSentence + 1).trim();
  }

  const lastSpace = sliced.lastIndexOf(' ');
  if (lastSpace >= Math.floor(maxChars * 0.5)) {
    return sliced.slice(0, lastSpace).trim();
  }
  return sliced.trim();
}

/**
 * Builds clean Persian narration text for the AI-generated extended grammar guide
 * («توضیح عمیق و کاربردی معلم») so it can be read aloud separately from the lesson intro.
 */
export function buildAiDeepExplainNarrationFa(
  data: DeepExplainNarrationInput,
  maxChars = MAX_GRAMMAR_FA_TTS_CHARS
): string {
  const parts: string[] = [];

  const overview = ensureSentenceEnding(data.overviewFa || '');
  if (overview) parts.push(overview);

  const keyPointLines = (data.keyPointsFa || [])
    .map((pt) => {
      const title = (pt.title || '').replace(/\s+/g, ' ').trim();
      const detail = (pt.detail || '').replace(/\s+/g, ' ').trim();
      if (title && detail) return ensureSentenceEnding(`${title}. ${detail}`);
      return ensureSentenceEnding(title || detail);
    })
    .filter(Boolean);
  if (keyPointLines.length > 0) {
    parts.push('نکته‌های کلیدی.');
    parts.push(...keyPointLines);
  }

  const trapLines = (data.persianTrapsFa || [])
    .map((trap) => {
      const wrongEs = (trap.wrongEs || '').replace(/\s+/g, ' ').trim();
      const rightEs = (trap.rightEs || '').replace(/\s+/g, ' ').trim();
      const whyFa = (trap.whyFa || '').replace(/\s+/g, ' ').trim();
      const segments: string[] = [];
      if (wrongEs && rightEs) {
        segments.push(`به‌جای ${wrongEs} بگو ${rightEs}.`);
      } else if (rightEs) {
        segments.push(`شکل درست ${rightEs} است.`);
      }
      if (whyFa) segments.push(ensureSentenceEnding(whyFa));
      return segments.join(' ').trim();
    })
    .filter(Boolean);
  if (trapLines.length > 0) {
    parts.push('تله‌های رایج فارسی‌زبان‌ها.');
    parts.push(...trapLines);
  }

  const exampleLines = (data.extraExamples || [])
    .map((ex) => {
      const fa = (ex.fa || '').replace(/\s+/g, ' ').trim();
      const noteFa = (ex.noteFa || '').replace(/\s+/g, ' ').trim();
      const segments: string[] = [];
      if (fa) segments.push(ensureSentenceEnding(fa));
      if (noteFa) segments.push(ensureSentenceEnding(noteFa));
      return segments.join(' ').trim();
    })
    .filter(Boolean);
  if (exampleLines.length > 0) {
    parts.push('توضیح فارسی مثال‌های اضافه.');
    parts.push(...exampleLines);
  }

  const memoryTrick = ensureSentenceEnding(data.memoryTrickFa || '');
  if (memoryTrick) {
    parts.push(`رمز یادآوری سریع. ${memoryTrick}`);
  }

  return capNarrationOnSentenceBoundary(parts.join(' '), maxChars);
}

/**
 * Builds clean Persian narration text for the static step-by-step detailed grammar block
 * («آموزش کامل و مرحله‌به‌مرحله») so it can be listened to separately from the brief lesson intro.
 */
export function buildStaticDeepDiveNarrationFa(
  deepDive: StaticDeepDiveNarrationInput,
  maxChars = MAX_GRAMMAR_FA_TTS_CHARS
): string {
  const parts: string[] = [];

  for (const section of deepDive.sections || []) {
    const title = (section.title || '').replace(/\s+/g, ' ').trim();
    const body = (section.body || '').replace(/\s+/g, ' ').trim();
    if (title && body) parts.push(ensureSentenceEnding(`${title}. ${body}`));
    else if (title || body) parts.push(ensureSentenceEnding(title || body));
  }

  const mistakeLines = (deepDive.commonMistakes || [])
    .map((m) => {
      const wrong = (m.wrong || '').replace(/\s+/g, ' ').trim();
      const correct = (m.correct || '').replace(/\s+/g, ' ').trim();
      const why = (m.why || '').replace(/\s+/g, ' ').trim();
      const segments: string[] = [];
      if (wrong && correct) {
        segments.push(`به‌جای ${wrong} شکل درست ${correct} است.`);
      } else if (correct) {
        segments.push(`شکل درست ${correct} است.`);
      }
      if (why) segments.push(ensureSentenceEnding(why));
      return segments.join(' ').trim();
    })
    .filter(Boolean);

  if (mistakeLines.length > 0) {
    parts.push('اشتباه‌های رایج و اصلاح آن‌ها.');
    parts.push(...mistakeLines);
  }

  return capNarrationOnSentenceBoundary(parts.join(' '), maxChars);
}
