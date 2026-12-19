import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  Check,
  CheckCircle2,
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
  UiLanguage,
  UserStats,
  VocabItem,
} from '../types';
import { getUiStrings } from '../utils/i18n';
import { getLocalDateKey, pickDailyWord } from '../utils/linguaLogic';
import { playSfx } from '../utils/soundEffects';
import { ClickableSpanishText, type TapWordHandler } from '../components/ClickableSpanishText';
import { SpeakButton } from '../components/SpeakButton';
import owlMascotImg from '../assets/images/character_celestial_owl_1797662853277.jpg';

interface HomeViewProps {
  uiLang: UiLanguage;
  stats: UserStats;
  userLevel: CefrLevel;
  vocab: VocabItem[];
  learnedVocabIds: string[];
  customCounts: { vocab: number; grammar: number; stories: number };
  mistakesPendingCount?: number;
  onNavigate: (tab: AppTab) => void;
  onToggleLearnedVocab: (id: string) => void;
  onOpenSettings: () => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  uiLang,
  stats,
  userLevel,
  vocab,
  learnedVocabIds,
  customCounts,
  mistakesPendingCount = 0,
  onNavigate,
  onToggleLearnedVocab,
  onOpenSettings,
  onTapWord,
  onAudioError,
}) => {
  const [owlHop, setOwlHop] = useState(false);
  const t = getUiStrings(uiLang);
  const isFa = uiLang === 'fa';
  const todayKey = getLocalDateKey();

  const dailyWord = useMemo(
    () => pickDailyWord(vocab, userLevel, learnedVocabIds, todayKey),
    [vocab, userLevel, learnedVocabIds, todayKey]
  );
  const isDailyWordLearned = dailyWord ? learnedVocabIds.includes(dailyWord.id) : false;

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
    {
      tab: 'mistakes',
      title: t.home.cards.mistakesTitle,
      subtitle: t.home.cards.mistakesSub,
      meta: `${mistakesPendingCount} ${t.home.cards.mistakesMetaSuffix}`,
      icon: <BookOpenCheck className="h-5 w-5 text-rose-700 dark:text-rose-300" />,
      iconBg: 'bg-rose-100/80 dark:bg-rose-950/50',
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
                aria-label={isFa ? 'جغد اخترشناس' : 'Celestial Owl'}
                className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/90 dark:border-amber-400/60 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/50 cursor-pointer transition-transform hover:scale-105"
              >
                <img
                  src={owlMascotImg}
                  alt={isFa ? 'جغد اخترشناس' : 'Celestial Owl'}
                  referrerPolicy="no-referrer"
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

      {/* Daily Word of the Day Card (Matched to User's Active Level) */}
      <section
        aria-labelledby="daily-word-heading"
        className="rounded-3xl border border-amber-300/80 dark:border-amber-500/45 bg-gradient-to-br from-[#FFFDF7] via-[#FDF7FF] to-[#FFF4DF] dark:from-[#17112E] dark:via-[#1F153E] dark:to-[#281A33] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-2xs"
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
