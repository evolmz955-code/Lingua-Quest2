import type {
  AcademicCoverCategory,
  CefrLevel,
  ReadingQuestion,
  StoryGlossaryEntry,
  StoryItem,
  StoryParagraph,
} from '../types';
import {
  ACADEMIC_COVER_CATEGORY_META,
  classifyAcademicCoverCategory,
} from '../data/scientificLiteraryTexts';
import {
  MAX_LIBRARY_PARAGRAPH_SENTENCES,
  normalizeStoryParagraphs,
} from './storyParagraphs';

export type WebLibrarySearchKind = 'story' | 'scientific' | 'literary';
export type WebSummaryPercent = 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100;
export type WebSummaryMode = 'full' | 'light' | 'medium' | 'short' | WebSummaryPercent;

export const WEB_SUMMARY_PERCENT_OPTIONS: WebSummaryPercent[] = [
  100, 90, 80, 70, 60, 50, 40, 30, 20,
];

export function normalizeSummaryPercent(mode: unknown): WebSummaryPercent {
  if (mode === 'full' || mode === 100 || mode === '100') return 100;
  if (mode === 'light') return 70;
  if (mode === 'medium') return 40;
  if (mode === 'short') return 20;
  const parsed = typeof mode === 'number' ? mode : Number(mode);
  if (Number.isFinite(parsed) && parsed >= 20 && parsed <= 100) {
    const snapped = Math.round(parsed / 10) * 10;
    const clamped = Math.max(20, Math.min(100, snapped));
    return clamped as WebSummaryPercent;
  }
  return 100;
}

export interface WebSearchCitation {
  url: string;
  title?: string;
}

export interface WebLibrarySearchResult {
  id: string;
  titleEs: string;
  titleFa: string;
  summaryFa: string;
  excerptEs: string;
  level: CefrLevel;
  kind: WebLibrarySearchKind;
  genre: 'story' | 'scientific' | 'literary';
  disciplineFa: string;
  disciplineEs: string;
  sourceName: string;
  sourceUrl: string;
  readingMinutes: number;
  coverCategory?: AcademicCoverCategory;
}

export interface WebLibraryTopicPreset {
  id: string;
  kind: WebLibrarySearchKind;
  queryFa: string;
  queryEs: string;
}

export const WEB_LIBRARY_TOPIC_PRESETS: WebLibraryTopicPreset[] = [
  // Stories
  { id: 'story-travel', kind: 'story', queryFa: 'سفر با قطار در اسپانیا', queryEs: 'viaje en tren por España' },
  { id: 'story-mystery', kind: 'story', queryFa: 'داستان کوتاه معمایی', queryEs: 'relato corto de misterio' },
  { id: 'story-daily', kind: 'story', queryFa: 'زندگی روزمره در مادرید', queryEs: 'vida cotidiana en Madrid' },
  { id: 'story-fable', kind: 'story', queryFa: 'افسانه و داستان کلاسیک اسپانیایی', queryEs: 'cuento clásico español' },
  // Scientific
  { id: 'sci-space', kind: 'scientific', queryFa: 'فضا، سیاره‌ها و نجوم', queryEs: 'astronomía y planetas' },
  { id: 'sci-ai', kind: 'scientific', queryFa: 'هوش مصنوعی و فناوری', queryEs: 'inteligencia artificial y tecnología' },
  { id: 'sci-ocean', kind: 'scientific', queryFa: 'اقیانوس‌ها و اقلیم زمین', queryEs: 'océanos y cambio climático' },
  { id: 'sci-neuro', kind: 'scientific', queryFa: 'مغز انسان و حافظه', queryEs: 'cerebro humano y memoria' },
  // Literary
  { id: 'lit-cervantes', kind: 'literary', queryFa: 'میگل د سروانتس و دن کیشوت', queryEs: 'Miguel de Cervantes y literatura clásica' },
  { id: 'lit-lorca', kind: 'literary', queryFa: 'شعر و آثار فدریکو گارسیا لورکا', queryEs: 'poesía de Federico García Lorca' },
  { id: 'lit-machado', kind: 'literary', queryFa: 'نسل ۹۸ و آنتونیو ماچادو', queryEs: 'Antonio Machado y Generación del 98' },
  { id: 'lit-essay', kind: 'literary', queryFa: 'جستار درباره کتاب و زبان', queryEs: 'ensayo sobre lectura y lenguaje' },
];

export function isSafeHttpUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractDomainLabel(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return '';
  }
}

export function extractUrlCitationsFromInteractionSteps(steps: unknown): WebSearchCitation[] {
  if (!Array.isArray(steps)) return [];
  const byUrl = new Map<string, WebSearchCitation>();

  for (const step of steps) {
    if (!step || typeof step !== 'object') continue;
    const stepObj = step as { type?: unknown; content?: unknown };
    if (stepObj.type !== 'model_output' || !Array.isArray(stepObj.content)) continue;

    for (const block of stepObj.content) {
      if (!block || typeof block !== 'object') continue;
      const blockObj = block as { type?: unknown; annotations?: unknown };
      if (blockObj.type !== 'text' || !Array.isArray(blockObj.annotations)) continue;

      for (const ann of blockObj.annotations) {
        if (!ann || typeof ann !== 'object') continue;
        const annObj = ann as { type?: unknown; url?: unknown; title?: unknown };
        if (annObj.type === 'url_citation' && isSafeHttpUrl(annObj.url)) {
          const cleanUrl = annObj.url.trim();
          const cleanTitle = typeof annObj.title === 'string' && annObj.title.trim()
            ? annObj.title.trim().slice(0, 140)
            : undefined;
          if (!byUrl.has(cleanUrl)) {
            byUrl.set(cleanUrl, { url: cleanUrl, title: cleanTitle });
          }
        }
      }
    }
  }

  return Array.from(byUrl.values());
}

export function normalizeWebSearchResults(params: {
  rawItems: unknown;
  citations?: WebSearchCitation[];
  requestedLevel: CefrLevel;
  requestedKind: WebLibrarySearchKind;
}): WebLibrarySearchResult[] {
  const citations = params.citations ?? [];
  const list = Array.isArray(params.rawItems) ? params.rawItems : [];
  const normalized: WebLibrarySearchResult[] = [];
  const seenTitles = new Set<string>();

  list.forEach((raw, index) => {
    if (!raw || typeof raw !== 'object') return;
    const item = raw as Record<string, unknown>;
    const titleEs = typeof item.titleEs === 'string' ? item.titleEs.trim().slice(0, 160) : '';
    if (!titleEs) return;
    const dedupeKey = titleEs.toLowerCase();
    if (seenTitles.has(dedupeKey)) return;
    seenTitles.add(dedupeKey);

    const titleFa =
      typeof item.titleFa === 'string' && item.titleFa.trim()
        ? item.titleFa.trim().slice(0, 160)
        : titleEs;
    const summaryFa =
      typeof item.summaryFa === 'string' && item.summaryFa.trim()
        ? item.summaryFa.trim().slice(0, 420)
        : 'محتوای یافت‌شده از وب متناسب با سطح انتخابی شما.';
    const excerptEs =
      typeof item.excerptEs === 'string' && item.excerptEs.trim()
        ? item.excerptEs.trim().slice(0, 500)
        : titleEs;

    const candidateUrl = isSafeHttpUrl(item.sourceUrl)
      ? item.sourceUrl.trim()
      : citations[index]?.url || citations[0]?.url || '';
    const domain = candidateUrl ? extractDomainLabel(candidateUrl) : '';
    const sourceName =
      typeof item.sourceName === 'string' && item.sourceName.trim()
        ? item.sourceName.trim().slice(0, 80)
        : citations[index]?.title || domain || 'منبع معتبر وب';

    const rawLevel = String(item.level || '').toUpperCase();
    const level: CefrLevel =
      rawLevel === 'A1' || rawLevel === 'A2' || rawLevel === 'B1' || rawLevel === 'B2'
        ? rawLevel
        : params.requestedLevel;

    const kind: WebLibrarySearchKind =
      item.kind === 'story' || item.kind === 'scientific' || item.kind === 'literary'
        ? item.kind
        : params.requestedKind;
    const genre: 'story' | 'scientific' | 'literary' = kind;

    const disciplineFaRaw =
      typeof item.disciplineFa === 'string' && item.disciplineFa.trim()
        ? item.disciplineFa.trim().slice(0, 80)
        : '';
    const disciplineEsRaw =
      typeof item.disciplineEs === 'string' && item.disciplineEs.trim()
        ? item.disciplineEs.trim().slice(0, 80)
        : '';

    const coverCategory =
      genre === 'scientific' || genre === 'literary'
        ? classifyAcademicCoverCategory({
            genre,
            disciplineFa: disciplineFaRaw,
            disciplineEs: disciplineEsRaw,
            titleEs,
            titleFa,
            summaryFa,
            paragraphs: [{ es: excerptEs, fa: summaryFa }],
          })
        : undefined;

    const meta = coverCategory ? ACADEMIC_COVER_CATEGORY_META[coverCategory] : null;
    const readingMinutesRaw = Number(item.readingMinutes);
    const readingMinutes =
      Number.isFinite(readingMinutesRaw) && readingMinutesRaw >= 1 && readingMinutesRaw <= 25
        ? Math.round(readingMinutesRaw)
        : level === 'A1'
          ? 3
          : level === 'A2'
            ? 4
            : level === 'B1'
              ? 5
              : 6;

    normalized.push({
      id: `web-${kind}-${index}-${titleEs.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28) || 'item'}`,
      titleEs,
      titleFa,
      summaryFa,
      excerptEs,
      level,
      kind,
      genre,
      disciplineFa: disciplineFaRaw || meta?.labelFa || (kind === 'story' ? 'داستان و روایت' : 'مقاله خواندنی'),
      disciplineEs: disciplineEsRaw || meta?.labelEs || (kind === 'story' ? 'Narrativa' : 'Lectura'),
      sourceName,
      sourceUrl: candidateUrl,
      readingMinutes,
      coverCategory,
    });
  });

  return normalized.slice(0, 8);
}

export function buildStoryItemFromWebExtract(params: {
  extracted: Record<string, unknown>;
  searchResult: WebLibrarySearchResult;
  id?: string;
}): StoryItem {
  const { extracted, searchResult } = params;
  const titleEs =
    typeof extracted.titleEs === 'string' && extracted.titleEs.trim()
      ? extracted.titleEs.trim()
      : searchResult.titleEs;
  const titleFa =
    typeof extracted.titleFa === 'string' && extracted.titleFa.trim()
      ? extracted.titleFa.trim()
      : searchResult.titleFa;
  const summaryFa =
    typeof extracted.summaryFa === 'string' && extracted.summaryFa.trim()
      ? extracted.summaryFa.trim()
      : searchResult.summaryFa;

  const rawParagraphs = Array.isArray(extracted.paragraphs) ? extracted.paragraphs : [];
  const parsedParagraphs: StoryParagraph[] = rawParagraphs
    .filter(
      (p): p is { es: string; fa: string; speaker?: string } =>
        Boolean(
          p &&
            typeof p === 'object' &&
            typeof (p as { es?: unknown }).es === 'string' &&
            (p as { es: string }).es.trim() &&
            typeof (p as { fa?: unknown }).fa === 'string' &&
            (p as { fa: string }).fa.trim()
        )
    )
    .map((p) => ({
      es: p.es.trim(),
      fa: p.fa.trim(),
      speaker:
        p.speaker === 'male' || p.speaker === 'female' || p.speaker === 'narrator'
          ? p.speaker
          : 'narrator',
    }));
  const paragraphs: StoryParagraph[] = normalizeStoryParagraphs(
    parsedParagraphs,
    MAX_LIBRARY_PARAGRAPH_SENTENCES
  ).slice(0, 240);

  if (paragraphs.length === 0) {
    throw new Error('متن دوزبانه کامل از منبع وب استخراج نشد.');
  }

  const rawGlossary = Array.isArray(extracted.glossary) ? extracted.glossary : [];
  const glossary: StoryGlossaryEntry[] = rawGlossary
    .filter(
      (g): g is { word: string; meaningFa: string; pronunciation?: string } =>
        Boolean(
          g &&
            typeof g === 'object' &&
            typeof (g as { word?: unknown }).word === 'string' &&
            (g as { word: string }).word.trim() &&
            typeof (g as { meaningFa?: unknown }).meaningFa === 'string' &&
            (g as { meaningFa: string }).meaningFa.trim()
        )
    )
    .slice(0, 12)
    .map((g) => ({
      word: g.word.trim(),
      meaningFa: g.meaningFa.trim(),
      pronunciation:
        typeof g.pronunciation === 'string' && g.pronunciation.trim()
          ? g.pronunciation.trim()
          : undefined,
    }));

  const id =
    params.id ||
    `${searchResult.kind === 'story' ? 'web-st' : 'web-acad'}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const rawQuestions = Array.isArray(extracted.readingQuestions)
    ? extracted.readingQuestions
    : [];
  const readingQuestions: ReadingQuestion[] = rawQuestions
    .filter(
      (q): q is {
        questionFa: string;
        questionEs: string;
        options: string[];
        correctIndex: number;
        explanationFa: string;
      } =>
        Boolean(
          q &&
            typeof q === 'object' &&
            typeof (q as { questionFa?: unknown }).questionFa === 'string' &&
            (q as { questionFa: string }).questionFa.trim() &&
            typeof (q as { questionEs?: unknown }).questionEs === 'string' &&
            (q as { questionEs: string }).questionEs.trim() &&
            Array.isArray((q as { options?: unknown }).options) &&
            (q as { options: unknown[] }).options.length === 3 &&
            (q as { options: unknown[] }).options.every(
              (opt) => typeof opt === 'string' && opt.trim().length > 0
            ) &&
            new Set((q as { options: string[] }).options).size === 3 &&
            Number.isInteger((q as { correctIndex?: unknown }).correctIndex) &&
            (q as { correctIndex: number }).correctIndex >= 0 &&
            (q as { correctIndex: number }).correctIndex < 3
        )
    )
    .slice(0, 6)
    .map((q, idx) => ({
      id: `${id}-q-${idx + 1}`,
      questionFa: q.questionFa.trim(),
      questionEs: q.questionEs.trim(),
      options: q.options.map((opt) => opt.trim()),
      correctIndex: q.correctIndex,
      explanationFa:
        typeof q.explanationFa === 'string' && q.explanationFa.trim()
          ? q.explanationFa.trim()
          : 'بر اساس متن مطالعه شده.',
    }));

  const isAcademic = searchResult.kind === 'scientific' || searchResult.kind === 'literary';
  const coverCategory = isAcademic
    ? classifyAcademicCoverCategory({
        genre: searchResult.kind === 'scientific' ? 'scientific' : 'literary',
        disciplineFa: searchResult.disciplineFa,
        disciplineEs: searchResult.disciplineEs,
        titleEs,
        titleFa,
        summaryFa,
        paragraphs,
      })
    : undefined;

  const meta = coverCategory ? ACADEMIC_COVER_CATEGORY_META[coverCategory] : null;
  const wordCount = paragraphs
    .map((p) => p.es)
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return {
    id,
    level: searchResult.level,
    genre: searchResult.kind === 'story' ? undefined : searchResult.kind,
    ...(isAcademic
      ? {
          coverCategory,
          disciplineFa:
            (typeof extracted.disciplineFa === 'string' && extracted.disciplineFa.trim()) ||
            searchResult.disciplineFa ||
            meta?.labelFa,
          disciplineEs:
            (typeof extracted.disciplineEs === 'string' && extracted.disciplineEs.trim()) ||
            searchResult.disciplineEs ||
            meta?.labelEs,
        }
      : {}),
    authorOrSourceFa: searchResult.sourceName,
    sourceUrl: isSafeHttpUrl(extracted.sourceUrl)
      ? extracted.sourceUrl.trim()
      : isSafeHttpUrl(searchResult.sourceUrl)
        ? searchResult.sourceUrl
        : undefined,
    titleEs,
    titleFa,
    summaryFa,
    readingMinutes: Math.max(1, Math.ceil(wordCount / 110)),
    paragraphs,
    glossary,
    readingQuestions: readingQuestions.length > 0 ? readingQuestions : undefined,
    isCustom: true,
  };
}
