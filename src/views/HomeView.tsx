import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gamepad2,
  GraduationCap,
  Library,
  MessageSquare,
  Mic,
  Settings,
  Sparkles,
  Sun,
} from 'lucide-react';
import type {
  AppTab,
  CefrLevel,
  GrammarLesson,
  UiLanguage,
  UserStats,
  VocabItem,
} from '../types';
import { getUiStrings } from '../utils/i18n';
import { getLocalDateKey, pickDailyWord } from '../utils/linguaLogic';
import { playSfx } from '../utils/soundEffects';
import {
  buildWidgetCards,
  getWidgetThemeMeta,
  type WidgetDeckSource,
  type WidgetThemeId,
} from '../utils/flashcardWidget';
import { ClickableSpanishText, type TapWordHandler } from '../components/ClickableSpanishText';
import { SpeakButton } from '../components/SpeakButton';

interface HomeViewProps {
  uiLang: UiLanguage;
  stats: UserStats;
  userLevel: CefrLevel;
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  learnedVocabIds: string[];
  customCounts: { vocab: number; grammar: number; stories: number };
  widgetTheme: WidgetThemeId;
  widgetSource: WidgetDeckSource;
  onNavigate: (tab: AppTab) => void;
  onToggleLearnedVocab: (id: string) => void;
  onOpenSettings: () => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

const CornerFiligree: React.FC<{ color: string; className: string }> = ({ color, className }) => (
  <svg
    viewBox="0 0 40 40"
    aria-hidden="true"
    className={`h-8 w-8 pointer-events-none opacity-80 ${className}`}
  >
    <path
      d="M4 34 C4 14, 14 4, 34 4 M4 22 C8 12, 12 8, 22 4 M9 9 L13 13"
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="8" cy="8" r="2" fill={color} />
  </svg>
);

export const HomeView: React.FC<HomeViewProps> = ({
  uiLang,
  stats,
  userLevel,
  vocab,
  grammar,
  learnedVocabIds,
  customCounts,
  widgetTheme,
  widgetSource,
  onNavigate,
  onToggleLearnedVocab,
  onOpenSettings,
  onTapWord,
  onAudioError,
}) => {
  const [owlHop, setOwlHop] = useState(false);
  const [widgetCardIndex, setWidgetCardIndex] = useState(0);
  const [widgetFlipped, setWidgetFlipped] = useState(false);
  const t = getUiStrings(uiLang);
  const isFa = uiLang === 'fa';
  const todayKey = getLocalDateKey();

  const dailyWord = useMemo(
    () => pickDailyWord(vocab, userLevel, learnedVocabIds, todayKey),
    [vocab, userLevel, learnedVocabIds, todayKey]
  );
  const isDailyWordLearned = dailyWord ? learnedVocabIds.includes(dailyWord.id) : false;

  const activeThemeMeta = useMemo(() => getWidgetThemeMeta(widgetTheme), [widgetTheme]);

  const widgetCards = useMemo(
    () =>
      buildWidgetCards({
        vocab,
        grammar,
        userLevel,
        source: widgetSource,
        learnedVocabIds,
        completedLessons: stats.completedLessons,
        dateKey: todayKey,
      }),
    [vocab, grammar, userLevel, widgetSource, learnedVocabIds, stats.completedLessons, todayKey]
  );

  const safeWidgetIndex = widgetCards.length > 0 ? widgetCardIndex % widgetCards.length : 0;
  const activeWidgetCard = widgetCards[safeWidgetIndex];

  const moduleCards: Array<{
    tab: AppTab;
    title: string;
    subtitle: string;
    meta: string;
    icon: React.ReactNode;
    iconBg: string;
  }> = [
    {
      tab: 'games',
      title: t.home.cards.gamesTitle,
      subtitle: t.home.cards.gamesSub,
      meta: t.home.cards.gamesMeta,
      icon: <Gamepad2 className="h-5 w-5 text-purple-700 dark:text-purple-300" />,
      iconBg: 'bg-purple-100/80 dark:bg-purple-950/60',
    },
    {
      tab: 'vocab',
      title: t.home.cards.vocabTitle,
      subtitle: t.home.cards.vocabSub,
      meta: `${customCounts.vocab} ${t.home.cards.vocabMetaSuffix}`,
      icon: <BookOpen className="h-5 w-5 text-amber-700 dark:text-amber-300" />,
      iconBg: 'bg-amber-100/80 dark:bg-amber-950/50',
    },
    {
      tab: 'grammar',
      title: t.home.cards.grammarTitle,
      subtitle: t.home.cards.grammarSub,
      meta: `${stats.completedLessons.length} ${t.home.cards.grammarMetaSuffix}`,
      icon: <GraduationCap className="h-5 w-5 text-violet-700 dark:text-violet-300" />,
      iconBg: 'bg-violet-100/80 dark:bg-violet-950/50',
    },
    {
      tab: 'conversation',
      title: t.home.cards.conversationTitle,
      subtitle: t.home.cards.conversationSub,
      meta: t.home.cards.conversationMeta,
      icon: <MessageSquare className="h-5 w-5 text-fuchsia-700 dark:text-fuchsia-300" />,
      iconBg: 'bg-fuchsia-100/80 dark:bg-fuchsia-950/50',
    },
    {
      tab: 'audio',
      title: t.home.cards.audioTitle,
      subtitle: t.home.cards.audioSub,
      meta: t.home.cards.audioMeta,
      icon: <Mic className="h-5 w-5 text-indigo-700 dark:text-indigo-300" />,
      iconBg: 'bg-indigo-100/80 dark:bg-indigo-950/50',
    },
    {
      tab: 'library',
      title: t.home.cards.libraryTitle,
      subtitle: t.home.cards.librarySub,
      meta: `${customCounts.stories} ${t.home.cards.libraryMetaSuffix}`,
      icon: <Library className="h-5 w-5 text-amber-700 dark:text-amber-300" />,
      iconBg:
        'bg-gradient-to-br from-purple-100 to-amber-100 dark:from-purple-950/60 dark:to-amber-950/40',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Learning Path Hero Box with integrated animated Owl Mascot */}
      <section className="rounded-3xl border border-purple-300/80 dark:border-purple-700/60 bg-gradient-to-br from-[#FDFBFF] via-[#F7F0FF] to-[#FFF7E8] dark:from-[#16102D] dark:via-[#1E143D] dark:to-[#291746] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setOwlHop(true);
                  setTimeout(() => setOwlHop(false), 500);
                }}
                aria-label={isFa ? 'جغد دانا' : 'Wise Owl'}
                className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/90 dark:border-amber-400/60 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/50 cursor-pointer transition-transform hover:scale-105"
              >
                <img
                  src="/mascots/owl.png"
                  alt={isFa ? 'جغد دانا' : 'Wise Owl'}
                  className={`h-full w-full rounded-xl object-cover ${
                    owlHop ? 'animate-mascot-hop' : 'animate-mascot-float'
                  }`}
                />
                <Sparkles className="h-4 w-4 text-amber-500 absolute -top-1.5 -right-1.5 animate-sparkle pointer-events-none" />
              </button>              <div className="space-y-1 min-w-0">
                <h1 className="text-base sm:text-xl text-start font-extrabold text-purple-950 dark:text-white leading-snug [text-wrap:balance]">
                  {t.home.heroTitle}
                </h1>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1 w-full sm:max-w-md">
              <button
                type="button"
                onClick={() => onNavigate('conversation')}
                className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-transparent bg-gradient-to-r from-purple-700 via-violet-600 to-fuchsia-600 hover:from-purple-800 hover:to-fuchsia-700 text-white px-3 py-2 text-xs sm:text-sm font-semibold transition-all shadow-sm text-center"
              >
                <MessageSquare className="h-4 w-4 shrink-0" />
                <span className="truncate">{t.home.ctaChat}</span>
              </button>
              <div
                className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/80 dark:border-amber-500/50 bg-gradient-to-r from-amber-100/80 via-orange-50 to-amber-50/90 dark:from-amber-950/50 dark:via-[#261622] dark:to-purple-950/40 px-3 py-2 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200 shadow-2xs"
                title={`${t.home.statStreak}: ${stats.streakDays} ${t.home.daysUnit}`}
                aria-label={`${t.home.statStreak}: ${stats.streakDays} ${t.home.daysUnit}`}
              >
                <Flame className="h-4 w-4 text-amber-600 dark:text-amber-400 fill-amber-500 shrink-0 animate-pulse" />
                <span className="truncate">
                  {isFa
                    ? `زنجیره: ${stats.streakDays} ${t.home.daysUnit}`
                    : `${t.home.statStreak}: ${stats.streakDays} ${t.home.daysUnit}`}
                </span>
              </div>
            </div>
          </div>


          <div className="grid grid-cols-2 gap-2.5 shrink-0 sm:min-w-[240px] lg:min-w-[260px]">
            <div className="rounded-2xl border border-purple-300/70 dark:border-purple-700/60 bg-white/90 dark:bg-[#1E153D]/90 p-3.5 shadow-2xs">
              <div className="text-[11px] text-slate-500 dark:text-purple-300/80">
                {t.home.statXp}
              </div>
              <div
                dir="ltr"
                className="mt-1 text-lg sm:text-xl font-bold text-purple-900 dark:text-white tabular-nums"
              >
                {stats.xp} XP
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              className="rounded-2xl border border-purple-300/70 dark:border-purple-700/60 bg-white/90 dark:bg-[#1E153D]/90 hover:border-purple-500 dark:hover:border-amber-400 p-3.5 shadow-2xs text-start transition-colors"
            >
              <div className="text-[11px] text-slate-500 dark:text-purple-300/80">
                {t.home.statLevel}
              </div>
              <div className="mt-1 text-lg sm:text-xl font-extrabold text-violet-700 dark:text-violet-300 tabular-nums">
                {userLevel}
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Word of the Day + Enchanted Fantasy 3D Flip Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Daily Word of the Day Card (Matched to User's Active Level) */}
        <section
          aria-labelledby="daily-word-heading"
          className="lg:col-span-6 rounded-3xl border border-amber-300/80 dark:border-amber-500/45 bg-gradient-to-br from-[#FFFDF7] via-[#FDF7FF] to-[#FFF4DF] dark:from-[#17112E] dark:via-[#1F153E] dark:to-[#281A33] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-2xs"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-amber-500 to-purple-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Sun className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2
                    id="daily-word-heading"
                    className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white"
                  >
                    {t.home.dailyWordHeading}
                  </h2>
                  <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-100/90 dark:bg-amber-950/60 border border-amber-300/70 dark:border-amber-600/40 rounded-lg px-2 py-0.5 tabular-nums">
                    {isFa ? `سطح ${userLevel}` : `Level ${userLevel}`}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-purple-200/80 mt-0.5">
                  {t.home.dailyWordSubtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenSettings}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-700 bg-white/90 dark:bg-[#1E1638] px-2.5 py-1 text-[11px] font-bold text-purple-800 dark:text-amber-300 hover:border-purple-500 shrink-0"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>{isFa ? 'تغییر سطح' : 'Level'}</span>
            </button>
          </div>

          {dailyWord ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                  <p className="text-base sm:text-lg font-extrabold text-purple-800 dark:text-amber-300">
                    {dailyWord.fa}
                  </p>

                  <div dir="ltr" className="flex items-center gap-2.5">
                    <SpeakButton text={dailyWord.es} compact onError={onAudioError} />
                    <h3 className="font-display-es text-2xl sm:text-3xl font-extrabold text-purple-950 dark:text-white leading-tight">
                      <ClickableSpanishText
                        text={dailyWord.es}
                        onTapWord={onTapWord}
                        sourceLabel={t.home.dailyWordHeading}
                      />
                    </h3>
                  </div>
                </div>


                {dailyWord.exampleEs && (
                  <div className="rounded-xl bg-purple-50/75 dark:bg-[#1E1638] border border-purple-200/60 dark:border-purple-800/60 p-3 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        dir="ltr"
                        className="font-es text-xs sm:text-sm font-semibold text-purple-950 dark:text-purple-100 leading-relaxed"
                      >
                        <ClickableSpanishText
                          text={dailyWord.exampleEs}
                          onTapWord={onTapWord}
                          sourceLabel={t.home.dailyWordHeading}
                        />
                      </p>
                      <SpeakButton text={dailyWord.exampleEs} compact onError={onAudioError} />
                    </div>
                    {dailyWord.exampleFa && (
                      <p className="text-xs text-slate-600 dark:text-purple-300/85 leading-relaxed">
                        {dailyWord.exampleFa}
                      </p>
                    )}
                  </div>
                )}

              <div className="flex items-center justify-between gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => onToggleLearnedVocab(dailyWord.id)}
                  aria-pressed={isDailyWordLearned}
                  className={`min-h-[42px] inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold border transition-colors ${
                    isDailyWordLearned
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-white dark:bg-[#1E1638] border-emerald-300 dark:border-emerald-700/70 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                  }`}
                >
                  {isDailyWordLearned ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <Check className="h-4 w-4 shrink-0" />
                  )}
                  <span>
                    {isDailyWordLearned
                      ? isFa
                        ? 'این کلمه را یاد گرفتم ✓'
                        : 'Word Learned ✓'
                      : isFa
                        ? 'این کلمه را یاد گرفتم'
                        : 'Mark as Learned'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('vocab')}
                  className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-purple-300 dark:border-purple-700 bg-white/85 dark:bg-[#1E1638] px-3.5 py-2 text-xs font-bold text-purple-800 dark:text-amber-200 hover:border-purple-500"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{isFa ? 'مرور همه واژگان' : 'All Vocabulary'}</span>
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-600 dark:text-purple-200">
              {isFa ? 'کلمه‌ای برای امروز یافت نشد.' : 'No word available for today.'}
            </p>
          )}
        </section>

        {/* Enchanted Fantasy 3D Flip Phone Widget Preview (Color & Daily Source controlled in Settings) */}
        <section
          aria-label={isFa ? 'ویجت فانتزی کلمه و گرامر روز' : 'Fantasy Daily Flashcard Widget'}
          className={`lg:col-span-6 relative overflow-hidden rounded-3xl border p-5 sm:p-6 text-white flex flex-col justify-between gap-4 transition-all ${activeThemeMeta.shellClass}`}
        >
          {/* Ornate Celestial & Filigree Fantasy Frame Layers */}
          <div className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-amber-200/25" />
          <CornerFiligree color={activeThemeMeta.filigreeHex} className="absolute top-2.5 left-2.5" />
          <CornerFiligree
            color={activeThemeMeta.filigreeHex}
            className="absolute top-2.5 right-2.5 scale-x-[-1]"
          />
          <CornerFiligree
            color={activeThemeMeta.filigreeHex}
            className="absolute bottom-2.5 left-2.5 scale-y-[-1]"
          />
          <CornerFiligree
            color={activeThemeMeta.filigreeHex}
            className="absolute bottom-2.5 right-2.5 scale-x-[-1] scale-y-[-1]"
          />
          <svg
            viewBox="0 0 400 220"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-15"
          >
            <circle cx="340" cy="40" r="24" fill="none" stroke={activeThemeMeta.filigreeHex} strokeWidth="0.9" strokeDasharray="3 4" />
            <circle cx="62" cy="180" r="32" fill="none" stroke={activeThemeMeta.filigreeHex} strokeWidth="0.8" strokeDasharray="2 5" />
            <path d="M40 35 L95 55 L140 28 M290 185 L345 162 L370 190" fill="none" stroke={activeThemeMeta.filigreeHex} strokeWidth="0.8" />
          </svg>

          {/* Top Crest Bar */}
          <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-bold">
            <span className={`inline-flex items-center gap-1.5 ${activeThemeMeta.accentTextClass}`}>
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>{activeWidgetCard?.tag || (isFa ? `ویجت روزانه · ${userLevel}` : `Daily Widget · ${userLevel}`)}</span>
            </span>
            <div className="flex items-center gap-1.5">
              {activeWidgetCard && (
                <SpeakButton text={activeWidgetCard.es} compact onError={onAudioError} />
              )}

              <button
                type="button"
                onClick={onOpenSettings}
                aria-label={isFa ? 'تنظیمات رنگ و چیدمان ویجت' : 'Widget Settings'}
                title={isFa ? 'تنظیمات ویجت' : 'Widget Settings'}
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg bg-black/25 hover:bg-black/40 border border-white/20 text-amber-200 transition-colors"
              >
                <Settings className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {activeWidgetCard ? (
            <div
              onClick={() => {
                playSfx('pop');
                setWidgetFlipped((f) => !f);
              }}
              role="button"
              tabIndex={0}
              aria-label={
                isFa
                  ? widgetFlipped
                    ? 'برگرداندن کارت به روی اسپانیایی'
                    : 'چرخاندن کارت برای دیدن ترجمه و توضیحات'
                  : 'Flip flashcard'
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  playSfx('pop');
                  setWidgetFlipped((f) => !f);
                }
              }}
              className="relative z-10 perspective-1200 min-h-[212px] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-amber-300 rounded-2xl"
            >
              <div
                className={`relative w-full h-full min-h-[212px] transition-transform duration-500 ease-out transform-style-3d ${
                  widgetFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* FRONT SIDE */}
                <div
                  className={`absolute inset-0 backface-hidden rounded-2xl border p-5 flex flex-col items-center justify-center text-center gap-2.5 shadow-inner ${activeThemeMeta.frontFaceClass}`}
                >
                  <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-amber-200/20" />

                  <p
                    dir="ltr"
                    className="font-display-es text-2xl sm:text-3xl font-bold text-white leading-tight break-words max-w-full drop-shadow-xs"
                  >
                    {activeWidgetCard.es}
                  </p>
                  <p className={`text-[11px] font-semibold pt-2 ${activeThemeMeta.accentTextClass}`}>
                    {isFa
                      ? '✦ برای چرخش کارت و دیدن ترجمه لمس کنید ✦'
                      : '✦ Tap card to flip & reveal meaning ✦'}
                  </p>
                </div>

                {/* BACK SIDE */}
                <div
                  className={`absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2 overflow-y-auto shadow-inner ${activeThemeMeta.backFaceClass}`}
                >
                  <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-amber-200/25" />
                  <div className="flex items-center justify-center gap-2 text-[11px] text-white/80">
                    <span dir="ltr" className="font-es font-bold">
                      {activeWidgetCard.es}
                    </span>
                  </div>

                  <p
                    className={`text-base sm:text-lg font-extrabold leading-snug ${activeThemeMeta.meaningTextClass}`}
                  >
                    {activeWidgetCard.fa}
                  </p>

                  {activeWidgetCard.exEs && (
                    <div className="w-full rounded-xl bg-black/30 border border-amber-200/20 px-3 py-2 space-y-1">
                      <div
                        className="flex items-center justify-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <p dir="ltr" className="font-es text-xs text-white/95 leading-relaxed">
                          {activeWidgetCard.exEs}
                        </p>
                        <SpeakButton
                          text={activeWidgetCard.exEs}
                          compact
                          onError={onAudioError}
                        />
                      </div>
                      {activeWidgetCard.exFa && (
                        <p className="text-xs text-white/85 leading-relaxed">
                          {activeWidgetCard.exFa}
                        </p>
                      )}
                    </div>
                  )}

                  <p className="text-[10px] text-amber-200/75">
                    {isFa ? 'برای بازگشت دوباره لمس کنید' : 'Tap to flip back'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative z-10 min-h-[212px] flex items-center justify-center text-xs text-white/80">
              {isFa ? 'هنوز کارتی موجود نیست.' : 'No cards available.'}
            </div>
          )}

          {/* Bottom Navigation Arrows */}
          <div className="relative z-10 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={widgetCards.length <= 1}
              onClick={() => {
                playSfx('pop');
                setWidgetFlipped(false);
                setWidgetCardIndex((i) =>
                  widgetCards.length > 0 ? (i - 1 + widgetCards.length) % widgetCards.length : 0
                );
              }}
              aria-label={isFa ? 'کارت قبلی' : 'Previous card'}
              title={isFa ? 'قبلی' : 'Prev'}
              className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/12 hover:bg-white/22 active:scale-95 border border-amber-200/25 text-white shadow-xs transition-all disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <ChevronRight className={`h-5 w-5 ${t.dir === 'rtl' ? '' : 'rotate-180'}`} />
            </button>
            <button
              type="button"
              disabled={widgetCards.length <= 1}
              onClick={() => {
                playSfx('pop');
                setWidgetFlipped(false);
                setWidgetCardIndex((i) =>
                  widgetCards.length > 0 ? (i + 1) % widgetCards.length : 0
                );
              }}
              aria-label={isFa ? 'کارت بعدی' : 'Next card'}
              title={isFa ? 'بعدی' : 'Next'}
              className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/12 hover:bg-white/22 active:scale-95 border border-amber-200/25 text-white shadow-xs transition-all disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <ChevronLeft className={`h-5 w-5 ${t.dir === 'rtl' ? '' : 'rotate-180'}`} />
            </button>
          </div>
        </section>
      </div>

      {/* Learning Modules Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-purple-950 dark:text-white">
            {t.home.modulesHeading}
          </h2>
          <span className="text-xs text-purple-700/80 dark:text-purple-300/80">
            {t.home.modulesHint}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {moduleCards.map((card) => (
            <button
              key={card.tab}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className={`group h-full flex flex-col rounded-2xl border border-purple-300/75 dark:border-purple-700/60 bg-[#FDFBFF] dark:bg-[#150F2D] p-4 hover:border-purple-600 dark:hover:border-amber-400/80 hover:shadow-sm transition-all focus-visible:outline-2 focus-visible:outline-purple-600 ${
                t.dir === 'rtl' ? 'text-right' : 'text-left'
              }`}
            >
              <div className="flex items-center justify-between gap-2.5 w-full">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div
                    className={`h-10 w-10 rounded-xl ${card.iconBg} flex items-center justify-center shrink-0`}
                  >
                    {card.icon}
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white group-hover:text-purple-700 dark:group-hover:text-amber-300 transition-colors leading-snug">
                    {card.title}
                  </h3>
                </div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-purple-300/85 tabular-nums shrink-0">
                  {card.meta}
                </span>
              </div>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                {card.subtitle}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
