import { Capacitor, registerPlugin } from '@capacitor/core';
import type { CefrLevel, GrammarLesson, VocabItem } from '../types';
import { getLocalDateKey, pickDailyGrammar, pickDailyWord } from './linguaLogic';

export type WidgetDeckSource = 'daily_mixed' | 'daily_vocab' | 'daily_grammar';
export type WidgetThemeId =
  | 'royal'
  | 'emerald'
  | 'crimson'
  | 'sapphire'
  | 'amber'
  | 'orchid'
  | 'aurora';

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
  {
    id: 'orchid',
    labelFa: 'ارکیده رویایی',
    labelEn: 'Dream Orchid',
    swatchHex: '#C026D3',
    shellClass:
      'bg-gradient-to-br from-[#2B0C3C] via-[#581C87] to-[#1A0829] border-fuchsia-300/50 shadow-[0_18px_42px_-12px_rgba(192,38,211,0.58)]',
    frontFaceClass:
      'bg-gradient-to-br from-[#581C87]/95 via-[#86198F]/90 to-[#2E0F40]/98 border-fuchsia-200/40',
    backFaceClass:
      'bg-gradient-to-br from-[#4A1466]/98 via-[#2E0D42]/98 to-[#1B0729]/98 border-amber-200/55',
    accentTextClass: 'text-fuchsia-200',
    meaningTextClass: 'text-amber-200',
    filigreeHex: '#F5D0FE',
    flipBtnClass: 'bg-gradient-to-r from-fuchsia-500 to-purple-600 hover:brightness-110 text-white',
  },
  {
    id: 'aurora',
    labelFa: 'شفق قطبی',
    labelEn: 'Northern Aurora',
    swatchHex: '#0D9488',
    shellClass:
      'bg-gradient-to-br from-[#072B33] via-[#0F5257] to-[#122645] border-teal-200/50 shadow-[0_18px_42px_-12px_rgba(20,184,166,0.55)]',
    frontFaceClass:
      'bg-gradient-to-br from-[#0E4A50]/95 via-[#136067]/90 to-[#0C263B]/98 border-teal-200/40',
    backFaceClass:
      'bg-gradient-to-br from-[#103D4C]/98 via-[#0A2536]/98 to-[#071826]/98 border-amber-200/50',
    accentTextClass: 'text-teal-200',
    meaningTextClass: 'text-amber-200',
    filigreeHex: '#99F6E4',
    flipBtnClass: 'bg-gradient-to-r from-teal-500 to-sky-600 hover:brightness-110 text-white',
  },
];

export interface CustomWidgetPalette {
  baseHex: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  lipShadow: string;
  rimHex: string;
  cloudHex: string;
  starHex: string;
  btnSecondaryBg: string;
  btnSecondaryBorder: string;
  bannerBg: string;
  cardTintTop: string;
  cardTintBottom: string;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
    else if (max === gn) h = ((bn - rn) / d + 2) / 6;
    else h = ((rn - gn) / d + 4) / 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  if (sn === 0) {
    const v = ln * 255;
    return rgbToHex(v, v, v);
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return rgbToHex(
    hue2rgb(p, q, hn + 1 / 3) * 255,
    hue2rgb(p, q, hn) * 255,
    hue2rgb(p, q, hn - 1 / 3) * 255
  );
}

/**
 * Computes a harmonious, high-contrast fantasy storybook palette from any hex color.
 */
export function buildCustomWidgetPalette(rawHex: string): CustomWidgetPalette {
  const normalized = rawHex.trim().startsWith('#') ? rawHex.trim() : `#${rawHex.trim()}`;
  const rgb = hexToRgb(normalized) ?? { r: 124, g: 58, b: 237 };
  const { h, s } = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const sat = clamp(s, 28, 86);
  return {
    baseHex: rgbToHex(rgb.r, rgb.g, rgb.b),
    skyTop: hslToHex(h, sat, 20),
    skyMid: hslToHex((h + 18) % 360, clamp(sat + 8, 30, 88), 34),
    skyBottom: hslToHex((h - 14 + 360) % 360, sat, 14),
    lipShadow: hslToHex(h, sat, 11),
    rimHex: hslToHex((h + 26) % 360, clamp(sat, 35, 90), 76),
    cloudHex: hslToHex((h + 14) % 360, clamp(sat, 30, 82), 62),
    starHex: '#FDE68A',
    btnSecondaryBg: hslToHex(h, sat, 29),
    btnSecondaryBorder: hslToHex((h + 20) % 360, clamp(sat, 35, 88), 72),
    bannerBg: hslToHex(h, sat, 14),
    cardTintTop: hslToHex((h + 12) % 360, 26, 98),
    cardTintBottom: hslToHex((h + 28) % 360, 62, 88),
  };
}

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
    customColorHex?: string;
    dailySignature?: string;
  }): Promise<{ count: number }>;
  setTheme(options: {
    theme: WidgetThemeId;
    clearCustomColor?: boolean;
  }): Promise<{ theme: WidgetThemeId }>;
  setCustomColor(options: { customColorHex: string }): Promise<{ customColorHex: string }>;
  isPinSupported(): Promise<{ supported: boolean }>;
  requestPinWidget(options?: {
    cardsJson?: string;
    theme?: WidgetThemeId;
    customColorHex?: string;
    dailySignature?: string;
  }): Promise<{ requested: boolean }>;
}

const NativeFlashcardWidget = registerPlugin<NativeFlashcardWidget>('FlashcardWidget');
const DECK_SOURCE_KEY = 'lq_widget_deck_source_v2';
const WIDGET_THEME_KEY = 'lq_widget_theme_v1';
const WIDGET_CUSTOM_COLOR_KEY = 'lq_widget_custom_color_v1';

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
      raw === 'amber' ||
      raw === 'orchid' ||
      raw === 'aurora'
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

export function getSavedWidgetCustomColor(): string | null {
  try {
    const raw = window.localStorage.getItem(WIDGET_CUSTOM_COLOR_KEY);
    if (raw && /^#[0-9a-fA-F]{6}$/.test(raw.trim())) {
      return raw.trim();
    }
  } catch {
    // ignore
  }
  return null;
}

export function setSavedWidgetCustomColor(hex: string | null): void {
  try {
    if (hex && /^#[0-9a-fA-F]{6}$/.test(hex.trim())) {
      window.localStorage.setItem(WIDGET_CUSTOM_COLOR_KEY, hex.trim());
    } else {
      window.localStorage.removeItem(WIDGET_CUSTOM_COLOR_KEY);
    }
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

export async function syncFlashcardWidgetTheme(
  theme: WidgetThemeId,
  clearCustomColor = false
): Promise<void> {
  setSavedWidgetTheme(theme);
  if (clearCustomColor) setSavedWidgetCustomColor(null);
  if (!isAndroidWidgetNativeAvailable()) return;
  try {
    await NativeFlashcardWidget.setTheme({ theme, clearCustomColor });
  } catch {
    // ignore
  }
}

export async function syncFlashcardWidgetCustomColor(hex: string | null): Promise<void> {
  const clean = hex && /^#[0-9a-fA-F]{6}$/.test(hex.trim()) ? hex.trim() : null;
  setSavedWidgetCustomColor(clean);
  if (!isAndroidWidgetNativeAvailable()) return;
  try {
    await NativeFlashcardWidget.setCustomColor({ customColorHex: clean ?? '' });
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
  customColorHex?: string | null;
}): Promise<number> {
  const activeSource = params.source ?? getSavedWidgetDeckSource();
  const activeTheme = params.theme ?? getSavedWidgetTheme();
  const activeCustomColor =
    params.customColorHex === undefined ? getSavedWidgetCustomColor() : params.customColorHex;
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
      customColorHex: activeCustomColor ?? '',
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
  customColorHex?: string | null;
}): Promise<'pinned' | 'unsupported' | 'web'> {
  const activeSource = params.source ?? getSavedWidgetDeckSource();
  const activeTheme = params.theme ?? getSavedWidgetTheme();
  const activeCustomColor =
    params.customColorHex === undefined ? getSavedWidgetCustomColor() : params.customColorHex;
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
      customColorHex: activeCustomColor ?? '',
      dailySignature: `${dateKey}-${params.userLevel}-${activeSource}`,
    });
    return res?.requested ? 'pinned' : 'unsupported';
  } catch {
    return 'unsupported';
  }
}
