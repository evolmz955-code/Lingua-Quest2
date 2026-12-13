import { Capacitor, registerPlugin } from '@capacitor/core';
import type { CefrLevel, GrammarLesson, VocabItem } from '../types';
import { getLocalDateKey, pickDailyGrammar, pickDailyWord } from './linguaLogic';

export type WidgetDeckSource = 'daily_mixed' | 'daily_vocab' | 'daily_grammar';
export type WidgetThemeId = 'royal' | 'emerald' | 'crimson' | 'sapphire' | 'amber';

export interface WidgetThemeMeta {
  id: WidgetThemeId;
  labelFa: string;
  labelEn: string;
  swatchHex: string;
  shellClass: string;
  frontFaceClass: string;
  backFaceClass: string;
  accentTextClass: string;
  meaningTextClass: string;
  filigreeHex: string;
  flipBtnClass: string;
}

export const WIDGET_THEMES: WidgetThemeMeta[] = [
  {
    id: 'royal',
    labelFa: 'بنفش سلطنتی',
    labelEn: 'Royal Amethyst',
    swatchHex: '#7C3AED',
    shellClass:
      'bg-gradient-to-br from-[#160C32] via-[#2A155A] to-[#110824] border-amber-300/45 shadow-[0_18px_42px_-12px_rgba(91,33,182,0.72)]',
    frontFaceClass:
      'bg-gradient-to-br from-[#271355]/95 via-[#351A70]/90 to-[#1B0D3B]/98 border-amber-300/35',
    backFaceClass:
      'bg-gradient-to-br from-[#33145C]/98 via-[#220E42]/98 to-[#140829]/98 border-amber-300/55',
    accentTextClass: 'text-amber-300',
    meaningTextClass: 'text-amber-200',
    filigreeHex: '#FCD34D',
    flipBtnClass: 'bg-gradient-to-r from-amber-500 via-amber-600 to-purple-600 hover:brightness-110 text-white',
  },
  {
    id: 'emerald',
    labelFa: 'زمرد جادویی',
    labelEn: 'Mystic Emerald',
    swatchHex: '#10B981',
    shellClass:
      'bg-gradient-to-br from-[#05241E] via-[#0B4236] to-[#031915] border-emerald-300/45 shadow-[0_18px_42px_-12px_rgba(16,185,129,0.58)]',
    frontFaceClass:
      'bg-gradient-to-br from-[#0B4235]/95 via-[#105745]/90 to-[#06271F]/98 border-emerald-200/35',
    backFaceClass:
      'bg-gradient-to-br from-[#0E4A3A]/98 via-[#073127]/98 to-[#041D17]/98 border-amber-200/50',
    accentTextClass: 'text-emerald-200',
    meaningTextClass: 'text-amber-200',
    filigreeHex: '#6EE7B7',
    flipBtnClass: 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white',
  },
  {
    id: 'crimson',
    labelFa: 'یاقوت سرخ',
    labelEn: 'Crimson Ruby',
    swatchHex: '#E11D48',
    shellClass:
      'bg-gradient-to-br from-[#2E081B] via-[#51102F] to-[#1D0512] border-rose-300/45 shadow-[0_18px_42px_-12px_rgba(225,29,72,0.58)]',
    frontFaceClass:
      'bg-gradient-to-br from-[#521030]/95 via-[#68143D]/90 to-[#2E081B]/98 border-rose-200/35',
    backFaceClass:
      'bg-gradient-to-br from-[#5A1132]/98 via-[#390A21]/98 to-[#220513]/98 border-amber-300/50',
    accentTextClass: 'text-rose-200',
    meaningTextClass: 'text-amber-200',
    filigreeHex: '#FDA4AF',
    flipBtnClass: 'bg-gradient-to-r from-rose-500 to-fuchsia-600 hover:brightness-110 text-white',
  },
  {
    id: 'sapphire',
    labelFa: 'شب یاقوت کبود',
    labelEn: 'Starlight Sapphire',
    swatchHex: '#0284C7',
    shellClass:
      'bg-gradient-to-br from-[#081A3B] via-[#103269] to-[#051029] border-sky-300/45 shadow-[0_18px_42px_-12px_rgba(14,165,233,0.58)]',
    frontFaceClass:
      'bg-gradient-to-br from-[#0F3369]/95 via-[#154387]/90 to-[#091D40]/98 border-sky-200/35',
    backFaceClass:
      'bg-gradient-to-br from-[#133B76]/98 via-[#0B244E]/98 to-[#061430]/98 border-amber-200/50',
    accentTextClass: 'text-sky-200',
    meaningTextClass: 'text-amber-200',
    filigreeHex: '#7DD3FC',
    flipBtnClass: 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:brightness-110 text-white',
  },
  {
    id: 'amber',
    labelFa: 'طلای آندلس',
    labelEn: 'Andalusian Gold',
    swatchHex: '#D97706',
    shellClass:
      'bg-gradient-to-br from-[#271506] via-[#47250B] to-[#1A0D04] border-amber-300/55 shadow-[0_18px_42px_-12px_rgba(217,119,6,0.58)]',
    frontFaceClass:
      'bg-gradient-to-br from-[#49270B]/95 via-[#60330E]/90 to-[#291506]/98 border-amber-200/40',
    backFaceClass:
      'bg-gradient-to-br from-[#522A0C]/98 via-[#361B07]/98 to-[#1F0F04]/98 border-yellow-200/55',
    accentTextClass: 'text-amber-200',
    meaningTextClass: 'text-yellow-200',
    filigreeHex: '#FDE68A',
    flipBtnClass: 'bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white',
  },
];

export interface WidgetFlashcard {
  es: string;
  fa: string;
  pron: string;
  exEs: string;
  exFa: string;
  tag?: string;
}

interface NativeFlashcardWidget {
  syncCards(options: {
    cardsJson: string;
    theme?: WidgetThemeId;
    dailySignature?: string;
  }): Promise<{ count: number }>;
  setTheme(options: { theme: WidgetThemeId }): Promise<{ theme: WidgetThemeId }>;
  isPinSupported(): Promise<{ supported: boolean }>;
  requestPinWidget(options?: {
    cardsJson?: string;
    theme?: WidgetThemeId;
    dailySignature?: string;
  }): Promise<{ requested: boolean }>;
}

const NativeFlashcardWidget = registerPlugin<NativeFlashcardWidget>('FlashcardWidget');
const DECK_SOURCE_KEY = 'lq_widget_deck_source_v2';
const WIDGET_THEME_KEY = 'lq_widget_theme_v1';

export function isAndroidWidgetNativeAvailable(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export function getSavedWidgetDeckSource(): WidgetDeckSource {
  try {
    const raw = window.localStorage.getItem(DECK_SOURCE_KEY);
    if (raw === 'daily_mixed' || raw === 'daily_vocab' || raw === 'daily_grammar') {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'daily_mixed';
}

export function setSavedWidgetDeckSource(source: WidgetDeckSource): void {
  try {
    window.localStorage.setItem(DECK_SOURCE_KEY, source);
  } catch {
    // ignore
  }
}

export function getSavedWidgetTheme(): WidgetThemeId {
  try {
    const raw = window.localStorage.getItem(WIDGET_THEME_KEY);
    if (
      raw === 'royal' ||
      raw === 'emerald' ||
      raw === 'crimson' ||
      raw === 'sapphire' ||
      raw === 'amber'
    ) {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'royal';
}

export function setSavedWidgetTheme(theme: WidgetThemeId): void {
  try {
    window.localStorage.setItem(WIDGET_THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function getWidgetThemeMeta(theme: WidgetThemeId): WidgetThemeMeta {
  return WIDGET_THEMES.find((t) => t.id === theme) ?? WIDGET_THEMES[0];
}

function grammarLessonToWidgetCard(
  lesson: GrammarLesson,
  badgePrefix: string
): WidgetFlashcard {
  const firstRule = lesson.rules[0];
  const firstExample = lesson.examples[0];
  return {
    es: firstRule?.formulaEs || lesson.titleEs,
    fa: `${lesson.titleFa} — ${firstRule?.meaningFa || lesson.summaryFa}`,
    pron: `${lesson.level} · گرامر`,
    exEs: firstExample?.es || lesson.titleEs,
    exFa: firstExample ? `${firstExample.fa}${firstExample.noteFa ? ` (${firstExample.noteFa})` : ''}` : lesson.summaryFa,
    tag: `${badgePrefix} · ${lesson.level}`,
  };
}

function vocabItemToWidgetCard(item: VocabItem, badgePrefix: string): WidgetFlashcard {
  return {
    es: item.es,
    fa: item.fa,
    pron: '',
    exEs: item.exampleEs || '',
    exFa: item.exampleFa || '',
    tag: `${badgePrefix} · ${item.level}`,
  };
}

export function buildWidgetCards(params: {
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  userLevel: CefrLevel;
  source?: WidgetDeckSource;
  learnedVocabIds?: string[];
  completedLessons?: string[];
  dateKey?: string;
}): WidgetFlashcard[] {
  const {
    vocab,
    grammar,
    userLevel,
    source = 'daily_mixed',
    learnedVocabIds = [],
    completedLessons = [],
    dateKey = getLocalDateKey(),
  } = params;

  const dailyWord = pickDailyWord(vocab, userLevel, learnedVocabIds, dateKey);
  const dailyGrammar = pickDailyGrammar(grammar, userLevel, completedLessons, dateKey);

  const leveledVocab = vocab.filter((v) => v.level === userLevel);
  const vocabPool = leveledVocab.length > 0 ? leveledVocab : vocab;
  const leveledGrammar = grammar.filter((g) => g.level === userLevel);
  const grammarPool = leveledGrammar.length > 0 ? leveledGrammar : grammar;

  const cards: WidgetFlashcard[] = [];
  const seen = new Set<string>();
  const pushUnique = (card: WidgetFlashcard) => {
    const key = card.es.trim().toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    cards.push(card);
  };

  if (source === 'daily_vocab') {
    if (dailyWord) pushUnique(vocabItemToWidgetCard(dailyWord, 'کلمه امروز'));
    for (const v of vocabPool) {
      pushUnique(vocabItemToWidgetCard(v, 'واژگان سطح'));
    }
  } else if (source === 'daily_grammar') {
    if (dailyGrammar) pushUnique(grammarLessonToWidgetCard(dailyGrammar, 'گرامر امروز'));
    for (const g of grammarPool) {
      pushUnique(grammarLessonToWidgetCard(g, 'گرامر سطح'));
    }
  } else {
    // daily_mixed: Lead with today's Daily Word + today's Daily Grammar, then interleave level words & grammar
    if (dailyWord) pushUnique(vocabItemToWidgetCard(dailyWord, 'کلمه امروز'));
    if (dailyGrammar) pushUnique(grammarLessonToWidgetCard(dailyGrammar, 'گرامر امروز'));

    const maxLen = Math.max(vocabPool.length, grammarPool.length);
    for (let i = 0; i < maxLen && cards.length < 40; i++) {
      if (vocabPool[i]) {
        pushUnique(vocabItemToWidgetCard(vocabPool[i], 'واژه سطح'));
      }
      if (grammarPool[i]) {
        pushUnique(grammarLessonToWidgetCard(grammarPool[i], 'گرامر سطح'));
      }
    }
  }

  return cards.slice(0, 40);
}

export async function syncFlashcardWidgetTheme(theme: WidgetThemeId): Promise<void> {
  setSavedWidgetTheme(theme);
  if (!isAndroidWidgetNativeAvailable()) return;
  try {
    await NativeFlashcardWidget.setTheme({ theme });
  } catch {
    // ignore
  }
}

export async function syncFlashcardWidgetCards(params: {
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  userLevel: CefrLevel;
  learnedVocabIds?: string[];
  completedLessons?: string[];
  source?: WidgetDeckSource;
  theme?: WidgetThemeId;
}): Promise<number> {
  const activeSource = params.source ?? getSavedWidgetDeckSource();
  const activeTheme = params.theme ?? getSavedWidgetTheme();
  const dateKey = getLocalDateKey();
  const cards = buildWidgetCards({
    vocab: params.vocab,
    grammar: params.grammar,
    userLevel: params.userLevel,
    source: activeSource,
    learnedVocabIds: params.learnedVocabIds,
    completedLessons: params.completedLessons,
    dateKey,
  });

  if (!isAndroidWidgetNativeAvailable()) {
    return cards.length;
  }
  try {
    const res = await NativeFlashcardWidget.syncCards({
      cardsJson: JSON.stringify(cards),
      theme: activeTheme,
      dailySignature: `${dateKey}-${params.userLevel}-${activeSource}`,
    });
    return res.count ?? cards.length;
  } catch {
    return cards.length;
  }
}

export async function isWidgetPinSupported(): Promise<boolean> {
  if (!isAndroidWidgetNativeAvailable()) return false;
  try {
    const res = await NativeFlashcardWidget.isPinSupported();
    return Boolean(res?.supported);
  } catch {
    return false;
  }
}

export async function requestPinFlashcardWidget(params: {
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  userLevel: CefrLevel;
  learnedVocabIds?: string[];
  completedLessons?: string[];
  source?: WidgetDeckSource;
  theme?: WidgetThemeId;
}): Promise<'pinned' | 'unsupported' | 'web'> {
  const activeSource = params.source ?? getSavedWidgetDeckSource();
  const activeTheme = params.theme ?? getSavedWidgetTheme();
  const dateKey = getLocalDateKey();
  const cards = buildWidgetCards({
    vocab: params.vocab,
    grammar: params.grammar,
    userLevel: params.userLevel,
    source: activeSource,
    learnedVocabIds: params.learnedVocabIds,
    completedLessons: params.completedLessons,
    dateKey,
  });
  if (!isAndroidWidgetNativeAvailable()) {
    return 'web';
  }
  try {
    const res = await NativeFlashcardWidget.requestPinWidget({
      cardsJson: JSON.stringify(cards),
      theme: activeTheme,
      dailySignature: `${dateKey}-${params.userLevel}-${activeSource}`,
    });
    return res?.requested ? 'pinned' : 'unsupported';
  } catch {
    return 'unsupported';
  }
}
