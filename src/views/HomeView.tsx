import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  BookmarkCheck,
  Check,
  Gamepad2,
  GraduationCap,
  Library,
  MessageSquare,
  Mic,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { AppTab, UiLanguage, UserStats, VaultWord } from '../types';
import { getUiStrings } from '../utils/i18n';
import { playSfx } from '../utils/soundEffects';
import { ClickableSpanishText, type TapWordHandler } from '../components/ClickableSpanishText';
import { SpeakButton } from '../components/SpeakButton';

interface HomeViewProps {
  uiLang: UiLanguage;
  stats: UserStats;
  vault: VaultWord[];
  playbackRate: number;
  customCounts: { vocab: number; grammar: number; stories: number };
  onChangePlaybackRate: (rate: number) => void;
  onNavigate: (tab: AppTab) => void;
  onToggleMastered: (id: string) => void;
  onDeleteVaultWord: (id: string) => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  uiLang,
  stats,
  vault,
  playbackRate,
  customCounts,
  onChangePlaybackRate,
  onNavigate,
  onToggleMastered,
  onDeleteVaultWord,
  onTapWord,
  onAudioError,
}) => {
  const [vaultQuery, setVaultQuery] = useState('');
  const [vaultFilter, setVaultFilter] = useState<'all' | 'learning' | 'mastered'>('all');
  const [owlHop, setOwlHop] = useState(false);
  const t = getUiStrings(uiLang);

  const masteredCount = useMemo(() => vault.filter((w) => w.mastered).length, [vault]);

  const filteredVault = useMemo(() => {
    const q = vaultQuery.trim().toLowerCase();
    return vault.filter((item) => {
      if (vaultFilter === 'mastered' && !item.mastered) return false;
      if (vaultFilter === 'learning' && item.mastered) return false;
      if (!q) return true;
      return (
        item.es.toLowerCase().includes(q) ||
        item.fa.toLowerCase().includes(q) ||
        (item.lemma && item.lemma.toLowerCase().includes(q))
      );
    });
  }, [vault, vaultQuery, vaultFilter]);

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
      iconBg: 'bg-gradient-to-br from-purple-100 to-amber-100 dark:from-purple-950/60 dark:to-amber-950/40',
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
                aria-label={uiLang === 'fa' ? 'جغد دانا' : 'Wise Owl'}
                className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/90 dark:border-amber-400/60 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/50 cursor-pointer transition-transform hover:scale-105"
              >
                <img
                  src="/mascots/owl.png"
                  alt={uiLang === 'fa' ? 'جغد دانا' : 'Wise Owl'}
                  className={`h-full w-full rounded-xl object-cover ${
                    owlHop ? 'animate-mascot-hop' : 'animate-mascot-float'
                  }`}
                />
                <Sparkles className="h-4 w-4 text-amber-500 absolute -top-1.5 -right-1.5 animate-sparkle pointer-events-none" />
              </button>

              <div className="space-y-1 min-w-0">
                <p className="text-xs font-semibold text-purple-800 dark:text-amber-300 text-start">
                  {t.home.eyebrow}
                </p>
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
              <button
                type="button"
                onClick={() => onNavigate('library')}
                className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-purple-300 dark:border-purple-700 bg-white/95 dark:bg-[#221845] hover:bg-purple-50 dark:hover:bg-purple-900/60 text-purple-900 dark:text-purple-100 px-3 py-2 text-xs sm:text-sm font-semibold transition-colors text-center"
              >
                <Library className="h-4 w-4 text-amber-600 dark:text-amber-300 shrink-0" />
                <span className="truncate">{t.home.ctaLibrary}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0 lg:min-w-[260px]">
            <div className="rounded-2xl border border-purple-300/70 dark:border-purple-700/60 bg-white/90 dark:bg-[#1E153D]/90 p-3.5 shadow-2xs">
              <div className="text-[11px] text-slate-500 dark:text-purple-300/80">{t.home.statXp}</div>
              <div
                dir="ltr"
                className="mt-1 text-lg sm:text-xl font-bold text-purple-900 dark:text-white tabular-nums"
              >
                {stats.xp} XP
              </div>
            </div>
            <div className="rounded-2xl border border-amber-300/70 dark:border-amber-700/50 bg-white/90 dark:bg-[#1E153D]/90 p-3.5 shadow-2xs">
              <div className="text-[11px] text-slate-500 dark:text-purple-300/80">
                {t.home.statStreak}
              </div>
              <div className="mt-1 text-lg sm:text-xl font-bold text-amber-600 dark:text-amber-300 tabular-nums">
                {stats.streakDays} {t.home.daysUnit}
              </div>
            </div>
            <div className="rounded-2xl border border-purple-300/70 dark:border-purple-700/60 bg-white/90 dark:bg-[#1E153D]/90 p-3.5 shadow-2xs">
              <div className="text-[11px] text-slate-500 dark:text-purple-300/80">
                {t.home.statVault}
              </div>
              <div className="mt-1 text-lg sm:text-xl font-bold text-violet-700 dark:text-violet-300 tabular-nums">
                {vault.length}
              </div>
            </div>
            <div className="rounded-2xl border border-fuchsia-300/70 dark:border-fuchsia-700/50 bg-white/90 dark:bg-[#1E153D]/90 p-3.5 shadow-2xs">
              <div className="text-[11px] text-slate-500 dark:text-purple-300/80">
                {t.home.statMastered}
              </div>
              <div className="mt-1 text-lg sm:text-xl font-bold text-fuchsia-700 dark:text-amber-300 tabular-nums">
                {masteredCount}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Personal Vocabulary Vault immediately after Learning Path box */}
      <section
        id="vault-section"
        className="rounded-3xl border border-purple-300/75 dark:border-purple-700/60 bg-[#FDFBFF] dark:bg-[#150F2D] p-4 sm:p-6 space-y-4 shadow-2xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-100/80 dark:bg-amber-950/60 flex items-center justify-center">
              <BookmarkCheck className="h-5 w-5 text-amber-700 dark:text-amber-300" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-purple-950 dark:text-white">
                {t.home.vaultHeading}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-purple-100/70 dark:bg-[#221942] w-full sm:w-auto sm:min-w-[320px]">
            {(
              [
                { id: 'all', label: t.home.filterAll },
                { id: 'learning', label: t.home.filterLearning },
                { id: 'mastered', label: t.home.filterMastered },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setVaultFilter(tab.id);
                }}
                className={`min-h-[36px] w-full px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center text-center whitespace-nowrap ${
                  vaultFilter === tab.id
                    ? 'bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 shadow-xs'
                    : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search
            className={`h-4 w-4 text-purple-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
              t.dir === 'rtl' ? 'right-3.5' : 'left-3.5'
            }`}
          />
          <input
            type="search"
            value={vaultQuery}
            onChange={(e) => setVaultQuery(e.target.value)}
            placeholder={t.home.vaultSearchPlaceholder}
            aria-label={t.home.vaultHeading}
            className={`appearance-none w-full min-h-[44px] py-2 leading-normal rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-2 focus:outline-purple-600 ${
              t.dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
          />
        </div>

        {filteredVault.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-purple-300 dark:border-purple-800 p-6 text-center space-y-1.5">
            <p className="text-sm font-medium text-slate-700 dark:text-purple-200">
              {vault.length === 0 ? t.home.vaultEmpty : t.home.vaultNoMatch}
            </p>
            <p className="text-xs text-slate-500 dark:text-purple-300/80">{t.home.vaultEmptyTip}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredVault.map((word) => (
              <div
                key={word.id}
                className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/40 dark:bg-[#1E1638]/70 p-4 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <p className="text-sm sm:text-base font-semibold text-purple-700 dark:text-amber-300">
                      {word.fa}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-purple-300/75">
                      {t.home.sourceLabel}: {word.source}
                      {word.partOfSpeech ? ` · ${word.partOfSpeech}` : ''}
                    </p>
                  </div>
                  <div dir="ltr" className="flex items-center gap-2 shrink-0 max-w-[55%]">
                    <SpeakButton text={word.es} compact onError={onAudioError} />
                    <div className="font-es text-base sm:text-lg font-bold text-purple-950 dark:text-white text-left break-words">
                      <ClickableSpanishText
                        text={word.es}
                        onTapWord={onTapWord}
                        sourceLabel={t.home.vaultHeading}
                      />
                    </div>
                  </div>
                </div>

                {word.exampleEs && (
                  <div className="pt-2 border-t border-purple-200/60 dark:border-purple-800/60 space-y-0.5">
                    <p dir="ltr" className="font-es text-xs text-slate-700 dark:text-purple-100 leading-relaxed">
                      <ClickableSpanishText
                        text={word.exampleEs}
                        onTapWord={onTapWord}
                        sourceLabel={t.home.vaultHeading}
                      />
                    </p>
                    {word.exampleFa && (
                      <p className="text-xs text-slate-500 dark:text-purple-300/80">
                        {word.exampleFa}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleMastered(word.id)}
                    className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold transition-colors ${
                      word.mastered
                        ? 'bg-gradient-to-r from-purple-700 to-amber-500 text-white shadow-2xs'
                        : 'bg-white dark:bg-[#17112E] border border-purple-200 dark:border-purple-800 text-slate-700 dark:text-purple-200'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{word.mastered ? t.home.masteredDone : t.home.markMastered}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteVaultWord(word.id)}
                    aria-label={`حذف ${word.es}`}
                    className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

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
