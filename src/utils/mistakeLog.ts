import type {
  CefrLevel,
  MistakeCategory,
  MistakeEntry,
  NewMistakeInput,
  UiLanguage,
} from '../types';

export interface MistakeCategoryMeta {
  id: MistakeCategory;
  labels: Record<UiLanguage, string>;
}

export const MISTAKE_CATEGORIES: MistakeCategoryMeta[] = [
  {
    id: 'grammar',
    labels: { fa: 'گرامر', en: 'Grammar', es: 'Gramática' },
  },
  {
    id: 'vocab',
    labels: { fa: 'واژگان', en: 'Vocabulary', es: 'Vocabulario' },
  },
  {
    id: 'verb',
    labels: { fa: 'صرف فعل', en: 'Verb Conjugation', es: 'Conjugación' },
  },
  {
    id: 'spelling',
    labels: { fa: 'املا', en: 'Spelling', es: 'Ortografía' },
  },
  {
    id: 'conversation',
    labels: { fa: 'مکالمه و تماس', en: 'Conversation', es: 'Conversación' },
  },
  {
    id: 'writing',
    labels: { fa: 'نوشتار', en: 'Writing', es: 'Escritura' },
  },
  {
    id: 'reading',
    labels: { fa: 'درک مطلب', en: 'Reading', es: 'Lectura' },
  },
  {
    id: 'external',
    labels: { fa: 'خارج از برنامه', en: 'External', es: 'Externo' },
  },
  {
    id: 'other',
    labels: { fa: 'سایر', en: 'Other', es: 'Otros' },
  },
];

export function getMistakeCategoryLabel(
  category: MistakeCategory,
  uiLang: UiLanguage = 'fa'
): string {
  const found = MISTAKE_CATEGORIES.find((c) => c.id === category);
  return found ? found.labels[uiLang] : category;
}

export function normalizeMistakeText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,!?;:¿¡"'«»()[\]{}]+|[\s.,!?;:¿¡"'«»()[\]{}]+$/g, '');
}

export function normalizeMistakeKey(wrongText: string, correctedText: string): string {
  return `${normalizeMistakeText(wrongText)}__to__${normalizeMistakeText(correctedText)}`;
}

function generateMistakeId(): string {
  return `mk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function pickRicherText(existing?: string, incoming?: string): string | undefined {
  const a = (existing || '').trim();
  const b = (incoming || '').trim();
  if (!a) return b || undefined;
  if (!b) return a || undefined;
  return b.length > a.length ? b : a;
}

export function upsertMistake(
  list: MistakeEntry[],
  input: NewMistakeInput,
  nowIso: string = new Date().toISOString()
): MistakeEntry[] {
  const wrongText = (input.wrongText || '').trim();
  const correctedText = (input.correctedText || '').trim();
  if (!wrongText && !correctedText) return list;

  const key = normalizeMistakeKey(wrongText, correctedText);
  const existingIdx = list.findIndex(
    (item) => normalizeMistakeKey(item.wrongText, item.correctedText) === key
  );

  if (existingIdx >= 0) {
    const existing = list[existingIdx];
    const updated: MistakeEntry = {
      ...existing,
      wrongText: wrongText || existing.wrongText,
      correctedText: correctedText || existing.correctedText,
      category: existing.category === 'other' ? input.category : existing.category,
      sourceLabel: (input.sourceLabel || '').trim() || existing.sourceLabel,
      explanationFa:
        pickRicherText(existing.explanationFa, input.explanationFa) ||
        existing.explanationFa ||
        '',
      ruleTipFa: pickRicherText(existing.ruleTipFa, input.ruleTipFa),
      promptContext: pickRicherText(existing.promptContext, input.promptContext),
      level: input.level || existing.level,
      reviewed: false,
      repeatCount: (existing.repeatCount || 1) + 1,
      lastSeenAt: nowIso,
    };
    const next = list.slice();
    next.splice(existingIdx, 1);
    return [updated, ...next];
  }

  const entry: MistakeEntry = {
    id: generateMistakeId(),
    wrongText,
    correctedText,
    category: input.category,
    sourceLabel: (input.sourceLabel || '').trim() || getMistakeCategoryLabel(input.category, 'fa'),
    explanationFa: (input.explanationFa || '').trim(),
    ruleTipFa: (input.ruleTipFa || '').trim() || undefined,
    promptContext: (input.promptContext || '').trim() || undefined,
    level: input.level,
    isManual: Boolean(input.isManual),
    reviewed: Boolean(input.reviewed),
    repeatCount: 1,
    createdAt: nowIso,
    lastSeenAt: nowIso,
  };

  return [entry, ...list];
}

export function upsertMistakesBatch(
  list: MistakeEntry[],
  inputs: NewMistakeInput[],
  nowIso: string = new Date().toISOString()
): MistakeEntry[] {
  let current = list;
  for (const item of inputs) {
    current = upsertMistake(current, item, nowIso);
  }
  return current;
}

export type MistakeStatusFilter = 'all' | 'pending' | 'reviewed';

export interface MistakeFilterOptions {
  category?: MistakeCategory | 'all';
  status?: MistakeStatusFilter;
  query?: string;
}

export function filterMistakes(
  list: MistakeEntry[],
  options: MistakeFilterOptions = {}
): MistakeEntry[] {
  const category = options.category || 'all';
  const status = options.status || 'all';
  const query = (options.query || '').trim().toLowerCase();

  return list.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (status === 'pending' && item.reviewed) return false;
    if (status === 'reviewed' && !item.reviewed) return false;
    if (!query) return true;

    const haystack = [
      item.wrongText,
      item.correctedText,
      item.explanationFa,
      item.ruleTipFa || '',
      item.sourceLabel,
      item.promptContext || '',
      item.level || '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
}

export interface MistakeStats {
  total: number;
  pending: number;
  reviewed: number;
  repeated: number;
  byCategory: Record<MistakeCategory, number>;
}

export function buildMistakeStats(list: MistakeEntry[]): MistakeStats {
  const byCategory: Record<MistakeCategory, number> = {
    grammar: 0,
    vocab: 0,
    verb: 0,
    spelling: 0,
    conversation: 0,
    writing: 0,
    reading: 0,
    external: 0,
    other: 0,
  };
  let pending = 0;
  let reviewed = 0;
  let repeated = 0;

  for (const item of list) {
    if (item.reviewed) reviewed += 1;
    else pending += 1;
    if ((item.repeatCount || 1) > 1) repeated += 1;
    if (byCategory[item.category] !== undefined) {
      byCategory[item.category] += 1;
    } else {
      byCategory.other += 1;
    }
  }

  return {
    total: list.length,
    pending,
    reviewed,
    repeated,
    byCategory,
  };
}

export interface ManualMistakeDraft {
  wrongText: string;
  correctedText: string;
  category?: MistakeCategory;
  level?: CefrLevel | '';
  sourceLabel?: string;
  explanationFa?: string;
  ruleTipFa?: string;
}

export function validateManualMistakeDraft(
  draft: ManualMistakeDraft,
  uiLang: UiLanguage = 'fa'
): { valid: boolean; errors: Partial<Record<'wrongText' | 'correctedText', string>> } {
  const errors: Partial<Record<'wrongText' | 'correctedText', string>> = {};
  const wrong = (draft.wrongText || '').trim();

  if (!wrong) {
    errors.wrongText =
      uiLang === 'en'
        ? 'Please enter the incorrect form.'
        : uiLang === 'es'
          ? 'Introduce la forma incorrecta.'
          : 'لطفا شکل اشتباه یا جمله اولیه را وارد کنید.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function hasSpanishLatinChars(text?: string): boolean {
  if (!text) return false;
  return /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(text);
}

export function hasPersianChars(text?: string): boolean {
  if (!text) return false;
  return /[\u0600-\u06FF]/.test(text);
}

export function getMistakeTextDir(text?: string): 'ltr' | 'rtl' {
  const trimmed = (text || '').trim();
  if (!trimmed) return 'rtl';
  if (hasPersianChars(trimmed)) return 'rtl';
  return hasSpanishLatinChars(trimmed) ? 'ltr' : 'rtl';
}

export function isPureSpanishMistakeText(text?: string): boolean {
  const trimmed = (text || '').trim();
  if (!trimmed) return false;
  return hasSpanishLatinChars(trimmed) && !hasPersianChars(trimmed);
}

export function extractSpanishSpeakText(text?: string): string | null {
  const trimmed = (text || '').trim();
  if (!trimmed) return null;
  if (isPureSpanishMistakeText(trimmed)) return trimmed;
  if (!hasSpanishLatinChars(trimmed)) return null;
  const cleaned = trimmed
    .replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u200c]+/g, ' ')
    .replace(/[=،؛؟«»()[\]{}]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return hasSpanishLatinChars(cleaned) ? cleaned : null;
}

export function resolveMistakeSpeakTarget(
  item: Pick<MistakeEntry, 'correctedText' | 'promptContext' | 'wrongText'>
): string | null {
  return (
    extractSpanishSpeakText(item.correctedText) ||
    extractSpanishSpeakText(item.promptContext) ||
    extractSpanishSpeakText(item.wrongText) ||
    null
  );
}

