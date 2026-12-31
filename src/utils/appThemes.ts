export type AppThemeId =
  | 'royal'
  | 'azulejo'
  | 'rosa'
  | 'sevilla'
  | 'lavanda'
  | 'sol';

export interface AppThemeMeta {
  id: AppThemeId;
  nameFa: string;
  nameEn: string;
  nameEs: string;
  descFa: string;
  descEn: string;
  descEs: string;
  /** Light-mode canvas hex (used for theme-color meta & initial boot paint). */
  canvasLight: string;
  /** Dark-mode canvas hex (used for theme-color meta & initial boot paint). */
  canvasDark: string;
  /** Header/browser chrome tint in light mode. */
  themeColorLight: string;
  /** Header/browser chrome tint in dark mode. */
  themeColorDark: string;
  /** Preview swatch hexes for theme picker cards. */
  preview: {
    canvasLight: string;
    cardLight: string;
    canvasDark: string;
    cardDark: string;
    primary: string;
    secondary: string;
    accent: string;
  };
  /** SVG gradient stops for bottom navigation icon highlights. */
  navGradient: [string, string, string];
}

export const DEFAULT_APP_THEME_ID: AppThemeId = 'royal';

export const APP_THEMES: readonly AppThemeMeta[] = [
  {
    id: 'royal',
    nameFa: 'بنفش سلطنتی',
    nameEn: 'Royal Quest',
    nameEs: 'Púrpura Real',
    descFa: 'امضای اصلی با ترکیب یاسی و طلایی',
    descEn: 'Signature lavender & warm gold',
    descEs: 'Lavanda clásica y dorado cálido',
    canvasLight: '#EBE0FB',
    canvasDark: '#0B0718',
    themeColorLight: '#E5D8FA',
    themeColorDark: '#090517',
    preview: {
      canvasLight: '#EBE0FB',
      cardLight: '#FDFBFF',
      canvasDark: '#0B0718',
      cardDark: '#17112E',
      primary: '#6D28D9',
      secondary: '#C026D3',
      accent: '#D97706',
    },
    navGradient: ['#6D28D9', '#C026D3', '#F59E0B'],
  },
  {
    id: 'azulejo',
    nameFa: 'آبی کاشی‌کاری',
    nameEn: 'Azulejo Blue',
    nameEs: 'Azul Azulejo',
    descFa: 'الهام از سرامیک مدیترانه‌ای و آفتاب',
    descEn: 'Mediterranean cobalt tile & sunlit gold',
    descEs: 'Cerámica mediterránea y sol dorado',
    canvasLight: '#E3EEF9',
    canvasDark: '#071321',
    themeColorLight: '#DCEAF8',
    themeColorDark: '#06101C',
    preview: {
      canvasLight: '#E3EEF9',
      cardLight: '#F9FCFF',
      canvasDark: '#071321',
      cardDark: '#0E2034',
      primary: '#1D4ED8',
      secondary: '#0284C7',
      accent: '#D97706',
    },
    navGradient: ['#1D4ED8', '#0284C7', '#F59E0B'],
  },
  {
    id: 'rosa',
    nameFa: 'صورتی رز',
    nameEn: 'Rosa Flamenca',
    nameEs: 'Rosa Flamenca',
    descFa: 'صورتی لطیف و شاداب با رزگلد گرم',
    descEn: 'Vibrant berry pink & warm rose-gold',
    descEs: 'Rosa vibrante y oro rosado',
    canvasLight: '#F6E5EE',
    canvasDark: '#180A12',
    themeColorLight: '#F2DCE8',
    themeColorDark: '#13070E',
    preview: {
      canvasLight: '#F6E5EE',
      cardLight: '#FFFAFD',
      canvasDark: '#180A12',
      cardDark: '#27121E',
      primary: '#DB2777',
      secondary: '#EC4899',
      accent: '#E11D48',
    },
    navGradient: ['#DB2777', '#EC4899', '#F59E0B'],
  },
  {
    id: 'sevilla',
    nameFa: 'یاقوت سویل',
    nameEn: 'Sevilla Garnet',
    nameEs: 'Granate Sevilla',
    descFa: 'سرخ‌یاقوتی گرم با سایه زعفرانی',
    descEn: 'Deep Andalusian garnet & saffron',
    descEs: 'Granate andaluz y azafrán',
    canvasLight: '#F3E5E9',
    canvasDark: '#170A0F',
    themeColorLight: '#EEDCE1',
    themeColorDark: '#12070B',
    preview: {
      canvasLight: '#F3E5E9',
      cardLight: '#FFFAFB',
      canvasDark: '#170A0F',
      cardDark: '#26121A',
      primary: '#BE123C',
      secondary: '#9F1239',
      accent: '#D97706',
    },
    navGradient: ['#BE123C', '#E11D48', '#F59E0B'],
  },
  {
    id: 'lavanda',
    nameFa: 'بنفش اسطوخودوسی',
    nameEn: 'Lavanda Iris',
    nameEs: 'Lavanda Iris',
    descFa: 'بنفش خنک و مهتابی، آرام و رؤیایی',
    descEn: 'Cool twilight iris & periwinkle mist',
    descEs: 'Lavanda fresca y niebla crepuscular',
    canvasLight: '#E5E7F8',
    canvasDark: '#0A0C1E',
    themeColorLight: '#DDE0F5',
    themeColorDark: '#080A19',
    preview: {
      canvasLight: '#E5E7F8',
      cardLight: '#F9FAFF',
      canvasDark: '#0A0C1E',
      cardDark: '#131632',
      primary: '#4F46E5',
      secondary: '#7C3AED',
      accent: '#A78BFA',
    },
    navGradient: ['#4338CA', '#6366F1', '#C084FC'],
  },
  {
    id: 'sol',
    nameFa: 'طلایی خورشید',
    nameEn: 'Sol Dorado',
    nameEs: 'Sol Dorado',
    descFa: 'عسلی و کهربایی گرم با حال‌وهوای آفتاب',
    descEn: 'Sunlit honey amber & warm bronze',
    descEs: 'Ámbar solar y miel cálida',
    canvasLight: '#F6EDE0',
    canvasDark: '#171108',
    themeColorLight: '#F0E4D1',
    themeColorDark: '#120D06',
    preview: {
      canvasLight: '#F6EDE0',
      cardLight: '#FFFCF6',
      canvasDark: '#171108',
      cardDark: '#261C0E',
      primary: '#B45309',
      secondary: '#D97706',
      accent: '#C2410C',
    },
    navGradient: ['#B45309', '#D97706', '#EA580C'],
  },
] as const;

const APP_THEME_MAP: Record<AppThemeId, AppThemeMeta> = APP_THEMES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<AppThemeId, AppThemeMeta>
);

export function normalizeAppThemeId(raw: unknown): AppThemeId {
  if (typeof raw === 'string') {
    const trimmed = raw.trim().toLowerCase();
    if (trimmed in APP_THEME_MAP) {
      return trimmed as AppThemeId;
    }
  }
  return DEFAULT_APP_THEME_ID;
}

export function getAppThemeMeta(id: AppThemeId): AppThemeMeta {
  return APP_THEME_MAP[id] ?? APP_THEME_MAP[DEFAULT_APP_THEME_ID];
}
