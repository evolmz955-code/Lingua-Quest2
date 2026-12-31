import type { StoryParagraph } from '../types';

export const MAX_LIBRARY_PARAGRAPH_SENTENCES = 6;

const DOT_PLACEHOLDER = '\uE000';
const ELLIPSIS_PLACEHOLDER = '\uE001';

const SPANISH_MULTI_ABBR_RE =
  /\b(?:p\.\s*ej|a\.\s*C|d\.\s*C|a\.\s*de\s*C|d\.\s*de\s*C|EE\.\s*UU|s\.\s*f|v\.\s*gr|op\.\s*cit)\./gi;

const SPANISH_SINGLE_ABBR_RE =
  /\b(?:Sr|Sra|Srta|Dr|Dra|Prof|Ud|Uds|Vd|Vds|Dña|Av|Avda|etc|pág|págs|cap|caps|vol|vols|núm|núms|art|arts|aprox|tel|cía|sig|sigs|fig|figs|ej|ref|ed|trad|pp)\.(?=\s)/gi;

const SPANISH_INITIAL_RE = /\b([A-ZÁÉÍÓÚÑ])\.(?=\s+[A-ZÁÉÍÓÚÑ])/g;

function shieldSpanishNonSentencePunctuation(text: string): string {
  return text
    .replace(/(\d)\.(\d)/g, `$1${DOT_PLACEHOLDER}$2`)
    .replace(SPANISH_MULTI_ABBR_RE, (m) => m.replace(/\./g, DOT_PLACEHOLDER))
    .replace(SPANISH_SINGLE_ABBR_RE, (m) => m.replace(/\./g, DOT_PLACEHOLDER))
    .replace(SPANISH_INITIAL_RE, `$1${DOT_PLACEHOLDER}`)
    .replace(/\bD\.(?=\s+[A-ZÁÉÍÓÚÑ])/g, `D${DOT_PLACEHOLDER}`)
    .replace(/(?:\.\.\.|…)(?=\s+[a-záéíóúüñ])/g, ELLIPSIS_PLACEHOLDER);
}

function unshieldSpanishPunctuation(text: string): string {
  return text
    .replaceAll(DOT_PLACEHOLDER, '.')
    .replaceAll(ELLIPSIS_PLACEHOLDER, '...')
    .trim();
}

export function splitSpanishSentences(text: string): string[] {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const shielded = shieldSpanishNonSentencePunctuation(cleaned);
  const sentences: string[] = [];
  const boundaryRe = /(?:[.!?…]+|[.!?…][»”"')\]*]*)(?=\s+(?![-—][a-záéíóúüñ]))/g;

  let start = 0;
  let match: RegExpExecArray | null;
  while ((match = boundaryRe.exec(shielded)) !== null) {
    const end = match.index + match[0].length;
    const part = unshieldSpanishPunctuation(shielded.slice(start, end));
    if (part) sentences.push(part);
    start = end;
    while (start < shielded.length && /\s/.test(shielded[start])) {
      start += 1;
    }
  }

  if (start < shielded.length) {
    const tail = unshieldSpanishPunctuation(shielded.slice(start));
    if (tail) sentences.push(tail);
  }

  return sentences.length > 0 ? sentences : [cleaned];
}

export function splitPersianSentences(text: string): string[] {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const shielded = cleaned.replace(/([0-9۰-۹])\.([0-9۰-۹])/g, `$1${DOT_PLACEHOLDER}$2`);
  const parts = shielded
    .split(/(?<=[.؟!…][»”"')\]*]*)\s+/)
    .map((p) => p.replaceAll(DOT_PLACEHOLDER, '.').trim())
    .filter(Boolean);

  return parts.length > 0 ? parts : [cleaned];
}

function distributeCountsBalanced(totalSentences: number, maxPerChunk: number): number[] {
  if (totalSentences <= maxPerChunk) return [totalSentences];
  const chunkCount = Math.ceil(totalSentences / maxPerChunk);
  const base = Math.floor(totalSentences / chunkCount);
  const remainder = totalSentences % chunkCount;
  const counts: number[] = [];
  for (let i = 0; i < chunkCount; i++) {
    counts.push(base + (i < remainder ? 1 : 0));
  }
  return counts;
}

export function splitTextBlockToMaxSentences(
  text: string,
  maxSentences = MAX_LIBRARY_PARAGRAPH_SENTENCES
): string[] {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const cap = Math.max(1, Math.floor(maxSentences));
  const sentences = splitSpanishSentences(cleaned);
  if (sentences.length <= cap) return [cleaned];

  const counts = distributeCountsBalanced(sentences.length, cap);
  const chunks: string[] = [];
  let cursor = 0;
  for (const count of counts) {
    const slice = sentences.slice(cursor, cursor + count).join(' ').trim();
    if (slice) chunks.push(slice);
    cursor += count;
  }
  return chunks.length > 0 ? chunks : [cleaned];
}

function partitionSegmentsByWeights(segments: string[], weights: number[]): string[] {
  const chunkCount = weights.length;
  if (chunkCount <= 1) return [segments.join(' ').trim()];
  if (segments.length < chunkCount) {
    return weights.map((_, idx) => (idx === 0 ? segments.join(' ').trim() : ''));
  }

  const totalWeight = weights.reduce((sum, w) => sum + Math.max(1, w), 0);
  const out: string[] = [];
  let cursor = 0;
  let accumulatedWeight = 0;

  for (let i = 0; i < chunkCount; i++) {
    if (i === chunkCount - 1) {
      out.push(segments.slice(cursor).join(' ').trim());
      break;
    }
    accumulatedWeight += Math.max(1, weights[i]);
    const remainingChunks = chunkCount - i - 1;
    const maxAllowedEnd = segments.length - remainingChunks;
    const idealEnd = Math.round((accumulatedWeight / totalWeight) * segments.length);
    const end = Math.max(cursor + 1, Math.min(maxAllowedEnd, idealEnd));
    out.push(segments.slice(cursor, end).join(' ').trim());
    cursor = end;
  }

  return out;
}

function splitPersianTranslationForChunks(faText: string, chunkSentenceWeights: number[]): string[] {
  const cleaned = String(faText || '').replace(/\s+/g, ' ').trim();
  const chunkCount = chunkSentenceWeights.length;
  if (chunkCount <= 1) return [cleaned];
  if (!cleaned) return chunkSentenceWeights.map(() => '');

  const faSentences = splitPersianSentences(cleaned);
  if (faSentences.length >= chunkCount) {
    return partitionSegmentsByWeights(faSentences, chunkSentenceWeights);
  }

  const faClauses = cleaned
    .split(/(?<=[.؟!…؛،])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (faClauses.length >= chunkCount) {
    return partitionSegmentsByWeights(faClauses, chunkSentenceWeights);
  }

  return chunkSentenceWeights.map((_, idx) =>
    idx === 0 ? cleaned : 'ادامهٔ ترجمه در بند بالا آمده است.'
  );
}

export function splitBilingualParagraphToMaxSentences(
  paragraph: StoryParagraph,
  maxSentences = MAX_LIBRARY_PARAGRAPH_SENTENCES
): StoryParagraph[] {
  const esClean = String(paragraph?.es || '').replace(/\s+/g, ' ').trim();
  const faClean = String(paragraph?.fa || '').replace(/\s+/g, ' ').trim();
  if (!esClean) return [];

  const speaker: StoryParagraph['speaker'] =
    paragraph?.speaker === 'male' || paragraph?.speaker === 'female' ? paragraph.speaker : 'narrator';

  const cap = Math.max(1, Math.floor(maxSentences));
  const sentences = splitSpanishSentences(esClean);
  if (sentences.length <= cap) {
    return [{ es: esClean, fa: faClean, speaker }];
  }

  const counts = distributeCountsBalanced(sentences.length, cap);
  const esChunks: string[] = [];
  let cursor = 0;
  for (const count of counts) {
    const slice = sentences.slice(cursor, cursor + count).join(' ').trim();
    if (slice) esChunks.push(slice);
    cursor += count;
  }

  const faChunks = splitPersianTranslationForChunks(faClean, counts.slice(0, esChunks.length));
  return esChunks.map((es, idx) => ({
    es,
    fa: faChunks[idx] || faClean,
    speaker,
  }));
}

export function normalizeStoryParagraphs(
  paragraphs: StoryParagraph[],
  maxSentences = MAX_LIBRARY_PARAGRAPH_SENTENCES
): StoryParagraph[] {
  if (!Array.isArray(paragraphs)) return [];
  const out: StoryParagraph[] = [];
  for (const paragraph of paragraphs) {
    out.push(...splitBilingualParagraphToMaxSentences(paragraph, maxSentences));
  }
  return out;
}
