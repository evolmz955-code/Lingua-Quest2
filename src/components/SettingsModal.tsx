import React, { useEffect } from 'react';
import {
  ArrowRight,
  Check,
  Globe,
  GraduationCap,
  Moon,
  Palette,
  Settings,
  Smartphone,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { CefrLevel, GrammarLesson, UiLanguage, VocabItem } from '../types';
import {
  WIDGET_THEMES,
  isAndroidWidgetNativeAvailable,
  type WidgetDeckSource,
  type WidgetThemeId,
} from '../utils/flashcardWidget';
import { APP_THEMES, type AppThemeId } from '../utils/appThemes';
import { getUiStrings } from '../utils/i18n';
import { playSfx } from '../utils/soundEffects';
import { FantasyCartoonWidget } from './FantasyCartoonWidget';
import { OfflineVoicePackPanel } from './OfflineVoicePackPanel';
import { PocketTtsCard } from './PocketTtsCard';
import { ServerConnectionCard } from './ServerConnectionCard';

interface SettingsModalProps {
  isOpen: boolean;
  uiLang: UiLanguage;
  theme: 'light' | 'dark';
  appTheme: AppThemeId;
  sfxOn: boolean;
  userLevel: CefrLevel;
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  learnedVocabIds: string[];
  completedLessons: string[];
  widgetTheme: WidgetThemeId;
  widgetSource: WidgetDeckSource;
  widgetCustomColor: string | null;
  widgetNotice: string | null;
  onClose: () => void;
  onChangeUiLang: (lang: UiLanguage) => void;
  onToggleTheme: () => void;
  onSelectAppTheme: (themeId: AppThemeId) => void;
  onToggleSfx: () => void;
  onChangeUserLevel: (level: CefrLevel) => void;
  onSelectWidgetTheme: (theme: WidgetThemeId) => void;
  onSelectWidgetCustomColor: (hex: string | null) => void;
  onSelectWidgetSource: (source: WidgetDeckSource) => void;
  onPinWidget: () => void;
  onAudioError: (msg: string) => void;
}

const CEFR_LEVELS: Array<{
  id: CefrLevel;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
}> = [
  {
    id: 'A1',
    titleFa: 'A1 · مبتدی',
    titleEn: 'A1 · Beginner',
    descFa: 'عبارات روزمره و پایه',
    descEn: 'Core everyday basics',
  },
  {
    id: 'A2',
    titleFa: 'A2 · مقدماتی',
    titleEn: 'A2 · Elementary',
    descFa: 'مکالمه و زمان‌های پرکاربرد',
    descEn: 'Routine & past/future',
  },
  {
    id: 'B1',
    titleFa: 'B1 · متوسط',
    titleEn: 'B1 · Intermediate',
    descFa: 'روایت روان و گرامر میانی',
    descEn: 'Fluent expression',
  },
  {
    id: 'B2',
    titleFa: 'B2 · پیشرفته',
    titleEn: 'B2 · Upper-Int',
    descFa: 'متون پیچیده و اصطلاحات اصیل',
    descEn: 'Complex nuance & idioms',
  },
];

const UI_LANG_OPTIONS: Array<{ id: UiLanguage; label: string; name: string }> = [
  { id: 'fa', label: 'فا', name: 'فارسی' },
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'es', label: 'ES', name: 'Español' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  uiLang,
  theme,
  appTheme,
  sfxOn,
  userLevel,
  vocab,
  grammar,
  learnedVocabIds,
  completedLessons,
  widgetTheme,
  widgetSource,
  widgetCustomColor,
  widgetNotice,
  onClose,
  onChangeUiLang,
  onToggleTheme,
  onSelectAppTheme,
  onToggleSfx,
  onChangeUserLevel,
  onSelectWidgetTheme,
  onSelectWidgetCustomColor,
  onSelectWidgetSource,
  onPinWidget,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isFa = uiLang === 'fa';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.controls.settingsLabel}
      dir={t.dir}
      data-theme-shell="settings-overlay"
      className="fixed inset-0 z-[75] flex flex-col overflow-y-auto"
    >
      {/* Dedicated Full-Screen Settings Top Bar */}
      <header
        data-theme-shell="settings-header"
        className="sticky top-0 z-20 pt-safe px-safe backdrop-blur-md border-b border-purple-300/80 dark:border-purple-800/70 shrink-0"
      >
        <div className="h-14 px-3 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                onClose();
              }}
              aria-label={isFa ? 'بازگشت به برنامه' : 'Back'}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-purple-300/80 dark:border-purple-700/80 bg-white/95 dark:bg-[#17112E] px-3 text-xs sm:text-sm font-bold text-purple-900 dark:text-amber-300 hover:bg-purple-50 dark:hover:bg-purple-900/50 transition-colors"
            >
              <ArrowRight className={`h-4 w-4 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} />
              <span>{isFa ? 'بازگشت' : uiLang === 'es' ? 'Volver' : 'Back'}</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-purple-700 via-fuchsia-600 to-amber-500 text-white inline-flex items-center justify-center shadow-xs">
                <Settings className="h-4 w-4" />
              </span>
              <h1 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white">
                {t.controls.settingsLabel}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSfx('pop');
              onClose();
            }}
            aria-label={isFa ? 'بستن تنظیمات' : 'Close settings'}
            className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl border border-purple-200 dark:border-purple-800 bg-white/90 dark:bg-[#17112E] text-slate-600 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-purple-900/50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5 pb-[calc(3.5rem+env(safe-area-inset-bottom))]">
        {/* Section 1: Learning Level, Language & Theme */}
        <section className="rounded-3xl border border-purple-300/75 dark:border-purple-700/60 bg-white dark:bg-[#150F2D] p-4 sm:p-6 space-y-5 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-100/90 dark:bg-purple-900/60 flex items-center justify-center shrink-0">
              <GraduationCap className="h-5 w-5 text-purple-700 dark:text-amber-300" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-purple-950 dark:text-white">
                {isFa ? 'سطح یادگیری، زبان و ظاهر برنامه' : 'Learning Level, Language & Theme'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-purple-200/80">
                {isFa
                  ? 'کلمه روز صفحه اصلی و کارت‌های روزانه ویجت براساس سطح فعلی شما انتخاب می‌شوند.'
                  : 'Daily Word and daily widget cards automatically adapt to your selected CEFR level.'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-purple-950 dark:text-amber-200">
              {isFa ? 'سطح اسپانیایی شما (CEFR):' : 'Your Spanish CEFR Level:'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CEFR_LEVELS.map((lvl) => {
                const active = userLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => {
                      playSfx('pop');
                      onChangeUserLevel(lvl.id);
                    }}
                    aria-pressed={active}
                    className={`min-h-[60px] rounded-2xl border p-3 text-start transition-all flex flex-col justify-between gap-1 ${
                      active
                        ? 'bg-gradient-to-br from-purple-700 to-fuchsia-600 text-white border-transparent shadow-sm ring-2 ring-amber-300/70'
                        : 'bg-purple-50/50 dark:bg-[#1E1638] border-purple-200 dark:border-purple-800 text-purple-950 dark:text-purple-100 hover:border-purple-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 w-full">
                      <span className="text-xs sm:text-sm font-extrabold">
                        {isFa ? lvl.titleFa : lvl.titleEn}
                      </span>
                      {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </div>
                    <span
                      className={`text-[11px] ${
                        active ? 'text-white/90' : 'text-slate-500 dark:text-purple-300/80'
                      }`}
                    >
                      {isFa ? lvl.descFa : lvl.descEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-purple-200/70 dark:border-purple-800/60">
            <div className="space-y-2">
              <p className="text-xs font-bold text-purple-950 dark:text-amber-200 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" />
                <span>{t.controls.languageLabel}</span>
              </p>
              <div
                role="group"
                aria-label={t.controls.languageLabel}
                className="grid grid-cols-3 gap-1.5 rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/60 dark:bg-[#1E1638] p-1"
              >
                {UI_LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playSfx('pop');
                      onChangeUiLang(opt.id);
                    }}
                    aria-pressed={uiLang === opt.id}
                    className={`min-h-[42px] rounded-xl text-xs font-bold transition-colors ${
                      uiLang === opt.id
                        ? 'bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white shadow-xs'
                        : 'text-slate-700 dark:text-purple-200 hover:text-purple-950 dark:hover:text-white'
                    }`}
                  >
                    {opt.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-purple-950 dark:text-amber-200">
                {isFa ? 'نمای برنامه (روز / شب):' : 'Color Mode:'}
              </p>
              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  onToggleTheme();
                }}
                className="w-full min-h-[50px] rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/60 dark:bg-[#1E1638] hover:border-purple-500 px-4 flex items-center justify-between text-xs sm:text-sm font-bold text-purple-950 dark:text-amber-300 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  <span>{theme === 'dark' ? t.controls.themeLight : t.controls.themeDark}</span>
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-purple-300/80">
                  {theme === 'dark' ? (isFa ? 'شب فعال' : 'Dark') : isFa ? 'روز فعال' : 'Light'}
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-purple-200/70 dark:border-purple-800/60">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs font-bold text-purple-950 dark:text-amber-200 flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5" />
                <span>
                  {isFa
                    ? 'تم و پالت رنگ برنامه:'
                    : uiLang === 'es'
                      ? 'Paleta y tema de la app:'
                      : 'App Color Theme:'}
                </span>
              </p>
              <span className="text-[11px] text-slate-500 dark:text-purple-300/80">
                {isFa
                  ? 'برای همهٔ صفحات در حالت روز و شب'
                  : uiLang === 'es'
                    ? 'Compatible con modo claro y oscuro'
                    : 'Applies to light & dark modes'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {APP_THEMES.map((item) => {
                const selected = appTheme === item.id;
                const isDarkMode = theme === 'dark';
                const canvasHex = isDarkMode ? item.preview.canvasDark : item.preview.canvasLight;
                const cardHex = isDarkMode ? item.preview.cardDark : item.preview.cardLight;
                const title = isFa ? item.nameFa : uiLang === 'es' ? item.nameEs : item.nameEn;
                const desc = isFa ? item.descFa : uiLang === 'es' ? item.descEs : item.descEn;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playSfx('pop');
                      onSelectAppTheme(item.id);
                    }}
                    aria-pressed={selected}
                    className={`group rounded-2xl border p-2.5 text-start transition-all flex flex-col gap-2 ${
                      selected
                        ? 'border-purple-700 dark:border-amber-400 bg-purple-50/90 dark:bg-[#1E1638] ring-2 ring-purple-500/30 dark:ring-amber-400/30 shadow-sm'
                        : 'border-purple-200/80 dark:border-purple-800/80 bg-white/80 dark:bg-[#1E1638]/60 hover:border-purple-500 dark:hover:border-amber-300/70'
                    }`}
                  >
                    {/* Live Mini-UI Preview */}
                    <div
                      className="relative w-full h-14 rounded-xl border border-black/8 dark:border-white/10 p-1.5 flex flex-col justify-between overflow-hidden"
                      style={{ backgroundColor: canvasHex }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="h-2.5 w-10 rounded-full"
                          style={{
                            background: `linear-gradient(90deg, ${item.preview.primary} 0%, ${item.preview.secondary} 100%)`,
                          }}
                        />
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: item.preview.accent }}
                        />
                      </div>
                      <div
                        className="w-full h-6 rounded-lg border border-black/5 dark:border-white/10 px-1.5 flex items-center justify-between gap-1"
                        style={{ backgroundColor: cardHex }}
                      >
                        <span
                          className="h-1.5 w-12 rounded-full opacity-80"
                          style={{ backgroundColor: item.preview.primary }}
                        />
                        <span
                          className="h-3 w-5 rounded-md"
                          style={{ backgroundColor: item.preview.accent }}
                        />
                      </div>
                      {selected && (
                        <span
                          className="absolute top-1.5 left-1.5 h-5 w-5 rounded-full text-white inline-flex items-center justify-center shadow-sm ring-2 ring-white dark:ring-[#1E1638]"
                          style={{ backgroundColor: item.preview.primary }}
                        >
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5 px-0.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-extrabold text-purple-950 dark:text-white truncate">
                          {title}
                        </span>
                        <span className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.preview.primary }}
                          />
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.preview.accent }}
                          />
                        </span>
                      </div>
                      <p className="text-[10.5px] leading-snug text-slate-600 dark:text-purple-200/80 line-clamp-1">
                        {desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 2: Sound Effects, Offline Spanish Voices Download & Toggle */}
        <section className="rounded-3xl border border-purple-300/75 dark:border-purple-700/60 bg-white dark:bg-[#150F2D] p-4 sm:p-6 space-y-4 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-100/90 dark:bg-amber-950/60 flex items-center justify-center shrink-0">
                <Volume2 className="h-5 w-5 text-amber-700 dark:text-amber-300" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-purple-950 dark:text-white">
                  {isFa
                    ? 'تنظیمات صدا و صداهای آفلاین'
                    : 'Audio & Offline Voices'}
                </h2>
                <p className="text-xs text-slate-600 dark:text-purple-200/80">
                  {isFa
                    ? 'دانلود بسته‌های صدای آفلاین اسپانیایی و فعال یا غیرفعال‌کردن پخش آفلاین'
                    : 'Download offline Spanish voice models and enable/disable offline playback.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleSfx}
              aria-pressed={sfxOn}
              className={`min-h-[42px] rounded-xl border px-3.5 inline-flex items-center justify-center gap-2 text-xs font-bold transition-colors shrink-0 ${
                sfxOn
                  ? 'bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white border-transparent shadow-xs'
                  : 'bg-purple-50/50 dark:bg-[#1E1638] border-purple-200 dark:border-purple-800 text-slate-600 dark:text-purple-300'
              }`}
            >
              {sfxOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              <span>{sfxOn ? t.controls.soundOn : t.controls.soundOff}</span>
            </button>
          </div>

          <OfflineVoicePackPanel uiLang={uiLang} onAudioError={onAudioError} />
          <PocketTtsCard uiLang={uiLang} />
        </section>

        {/* Section 3: AI Server URL & Gemini Key Connection */}
        <ServerConnectionCard uiLang={uiLang} />

        {/* Section 4: Fantasy Home-Screen Widget Settings */}
        <section className="rounded-3xl border border-purple-300/75 dark:border-purple-700/60 bg-white dark:bg-[#150F2D] p-4 sm:p-6 space-y-4 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-600 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-purple-950 dark:text-white">
                  {isFa ? 'تنظیمات ویجت فانتزی صفحه گوشی' : 'Fantasy Home-Screen Widget Settings'}
                </h2>
                <p className="text-xs text-slate-600 dark:text-purple-200/80">
                  {isFa
                    ? 'کارت روزانه با سطح شما هماهنگ می‌شود؛ ویجت واقعی صفحهٔ اصلی در نسخهٔ نصب‌شدهٔ اندروید کار می‌کند.'
                    : 'Daily cards adapt to your level. The actual home-screen widget runs in the installed Android app.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onPinWidget}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-700 via-violet-600 to-amber-600 hover:opacity-95 text-white px-4 py-2 text-xs sm:text-sm font-bold shadow-xs shrink-0"
            >
              <Smartphone className="h-4 w-4" />
              <span>
                {isAndroidWidgetNativeAvailable()
                  ? isFa
                    ? 'افزودن ویجت به صفحه اصلی گوشی'
                    : 'Add Widget to Home Screen'
                  : isFa
                    ? 'راهنمای ویجت نسخه اندروید'
                    : 'Android Widget Setup'}
              </span>
            </button>
          </div>

          <FantasyCartoonWidget
            uiLang={uiLang}
            userLevel={userLevel}
            vocab={vocab}
            grammar={grammar}
            learnedVocabIds={learnedVocabIds}
            completedLessons={completedLessons}
            widgetTheme={widgetTheme}
            widgetSource={widgetSource}
            customColorHex={widgetCustomColor}
            onAudioError={onAudioError}
          />

          <div className="space-y-3">
            <p className="text-xs font-bold text-purple-950 dark:text-amber-200 flex items-center gap-1.5">
              <Palette className="h-3.5 w-3.5" />
              <span>{isFa ? 'پالت رنگ و طرح فانتزی ویجت:' : 'Fantasy Widget Color Palette:'}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {WIDGET_THEMES.map((th) => {
                const selected = !widgetCustomColor && widgetTheme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => {
                      onSelectWidgetCustomColor(null);
                      onSelectWidgetTheme(th.id);
                    }}
                    aria-pressed={selected}
                    className={`min-h-[42px] inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                      selected
                        ? 'bg-purple-50 dark:bg-[#241849] border-purple-600 dark:border-amber-400 text-purple-950 dark:text-white shadow-xs ring-2 ring-purple-500/25'
                        : 'bg-purple-50/40 dark:bg-[#1E1638] border-purple-200 dark:border-purple-800 text-slate-700 dark:text-purple-200 hover:border-purple-400'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-white/80 shadow-2xs shrink-0"
                      style={{ backgroundColor: th.swatchHex }}
                    />
                    <span>{isFa ? th.labelFa : th.labelEn}</span>
                    {selected && (
                      <Check className="h-3.5 w-3.5 text-purple-700 dark:text-amber-300 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom Color Palette Picker */}
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-purple-200/80 dark:border-purple-800/70 bg-purple-50/50 dark:bg-[#1E1638] p-3">
              <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs font-bold text-purple-950 dark:text-purple-100">
                <span
                  className="h-9 w-9 rounded-xl border-2 border-white shadow-sm overflow-hidden shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: widgetCustomColor || '#8B5CF6' }}
                >
                  <input
                    type="color"
                    value={widgetCustomColor || '#8B5CF6'}
                    onChange={(e) => onSelectWidgetCustomColor(e.target.value)}
                    aria-label={isFa ? 'انتخاب رنگ دلخواه ویجت' : 'Pick custom widget color'}
                    className="h-12 w-12 cursor-pointer opacity-0"
                  />
                </span>
                <span>
                  {isFa
                    ? 'انتخاب رنگ دلخواه از پالت'
                    : uiLang === 'es'
                      ? 'Elegir color personalizado'
                      : 'Choose custom color'}
                </span>
              </label>

              <div className="flex items-center gap-1.5 flex-wrap">
                {['#EC4899', '#6366F1', '#0EA5E9', '#14B8A6', '#84CC16', '#F97316', '#A855F7', '#F43F5E'].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => {
                      playSfx('pop');
                      onSelectWidgetCustomColor(hex);
                    }}
                    aria-label={hex}
                    style={{ backgroundColor: hex }}
                    className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                      widgetCustomColor?.toLowerCase() === hex.toLowerCase()
                        ? 'border-white ring-2 ring-purple-600 scale-110'
                        : 'border-white/70'
                    }`}
                  />
                ))}
              </div>

              {widgetCustomColor && (
                <button
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    onSelectWidgetCustomColor(null);
                  }}
                  className="min-h-[34px] rounded-lg border border-purple-300 dark:border-purple-700 px-2.5 text-[11px] font-bold text-purple-800 dark:text-amber-200 hover:bg-white dark:hover:bg-purple-950/60"
                >
                  {isFa ? 'بازگشت به تم پیش‌فرض' : 'Reset preset'}
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-purple-200/70 dark:border-purple-800/60">
            <p className="text-xs font-bold text-purple-950 dark:text-amber-200">
              {isFa
                ? `حالت انتخاب خودکار روزانه ویجت (سطح ${userLevel}):`
                : `Daily Auto-Selection Mode (Level ${userLevel}):`}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  {
                    id: 'daily_mixed',
                    label: isFa ? 'ترکیب کلمه و گرامر روز' : 'Daily Word + Grammar',
                  },
                  {
                    id: 'daily_vocab',
                    label: isFa ? 'فقط واژگان روزانه سطح' : 'Daily Level Vocabulary',
                  },
                  {
                    id: 'daily_grammar',
                    label: isFa ? 'فقط نکات گرامری روزانه' : 'Daily Level Grammar',
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectWidgetSource(opt.id)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold flex items-center justify-between gap-2 transition-colors ${
                    widgetSource === opt.id
                      ? 'bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white border-transparent shadow-xs'
                      : 'bg-purple-50/40 dark:bg-[#1E1638] border-purple-200 dark:border-purple-800 text-purple-950 dark:text-purple-100 hover:border-purple-500'
                  }`}
                >
                  <span>{opt.label}</span>
                  {widgetSource === opt.id && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {widgetNotice && (
            <p role="status" aria-live="polite" className="text-xs text-purple-900 dark:text-amber-200 bg-purple-100/80 dark:bg-purple-900/50 rounded-xl p-3 leading-relaxed border border-purple-200 dark:border-purple-700/60">
              {widgetNotice}
            </p>
          )}
          {!isAndroidWidgetNativeAvailable() && (
            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-purple-300/80">
              {isFa
                ? 'نکته: پیش‌نمایش و تنظیم رنگ در همهٔ نسخه‌ها در دسترس است؛ برای قرار دادن ویجت روی صفحهٔ اصلی باید APK اندروید را نصب کنید.'
                : 'Preview and theme settings work everywhere; install the Android APK to place this widget on your home screen.'}
            </p>
          )}
        </section>
      </div>
    </div>
  );
};
