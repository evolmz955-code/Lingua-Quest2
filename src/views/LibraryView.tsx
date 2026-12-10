import React, { useEffect, useMemo, useState } from 'react';
import catImage from '../assets/images/mascot_cat_library_1796706763557.jpg';
import {
  BookOpen,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { CefrLevel, StoryItem, UiLanguage } from '../types';
import { getUiStrings } from '../utils/i18n';
import { playDialogueTts, playNaturalTts } from '../utils/audioPlayer';
import { playSfx } from '../utils/soundEffects';
import {
  ClickableSpanishText,
  type TapWordHandler,
} from '../components/ClickableSpanishText';
import { AudioPauseBar, SpeakButton } from '../components/SpeakButton';
import { PdfImportCard } from '../components/PdfImportCard';

interface LibraryViewProps {
  uiLang: UiLanguage;
  stories: StoryItem[];
  hiddenCount: number;
  onAddStory: (story: StoryItem) => void;
  onDeleteStory: (id: string) => void;
  onRestoreDefaults: () => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  uiLang,
  stories,
  hiddenCount,
  onAddStory,
  onDeleteStory,
  onRestoreDefaults,
  onTapWord,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStoryId, setSelectedStoryId] = useState<string>(stories[0]?.id || '');
  const [readerOpen, setReaderOpen] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);
  const [narrationMode, setNarrationMode] = useState<'single' | 'dual'>('dual');
  const [playingStory, setPlayingStory] = useState(false);
  const [catHop, setCatHop] = useState(false);

  useEffect(() => {
    if (!readerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setReaderOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [readerOpen]);

  // Manual Story Add State
  const [showAddStory, setShowAddStory] = useState(false);
  const [newTitleEs, setNewTitleEs] = useState('');
  const [newTitleFa, setNewTitleFa] = useState('');
  const [newLevel, setNewLevel] = useState<CefrLevel>('A1');
  const [newBodyEs, setNewBodyEs] = useState('');
  const [newBodyFa, setNewBodyFa] = useState('');

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stories.filter((s) => {
      if (levelFilter !== 'ALL' && s.level !== levelFilter) return false;
      if (!q) return true;
      return (
        s.titleEs.toLowerCase().includes(q) ||
        s.titleFa.toLowerCase().includes(q) ||
        s.summaryFa.toLowerCase().includes(q)
      );
    });
  }, [stories, levelFilter, searchQuery]);

  const activeStory =
    filteredStories.find((s) => s.id === selectedStoryId) || filteredStories[0] || stories[0];

  const handleCreateManualStory = (e: React.FormEvent) => {
    e.preventDefault();
    const esLines = newBodyEs
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const faLines = newBodyFa
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (!newTitleEs.trim() || esLines.length === 0) return;

    playSfx('save');
    const story: StoryItem = {
      id: `manual-st-${Date.now()}`,
      level: newLevel,
      titleEs: newTitleEs.trim(),
      titleFa: newTitleFa.trim() || newTitleEs.trim(),
      summaryFa: 'داستان افزوده‌شده توسط شما با معنی لمسی کلمات',
      readingMinutes: Math.max(2, esLines.length),
      paragraphs: esLines.map((es, idx) => ({
        speaker: 'narrator',
        es,
        fa: faLines[idx] || 'برای ترجمه دقیق روی کلمات ضربه بزنید.',
      })),
      glossary: [],
      isCustom: true,
    };

    onAddStory(story);
    setSelectedStoryId(story.id);
    setReaderOpen(true);
    setNewTitleEs('');
    setNewTitleFa('');
    setNewBodyEs('');
    setNewBodyFa('');
    setShowAddStory(false);
  };

  const handlePlayWholeStory = async () => {
    if (!activeStory) return;
    playSfx('pop');
    setPlayingStory(true);
    if (narrationMode === 'single') {
      const fullText = activeStory.paragraphs.map((p) => p.es).join(' ');
      const res = await playNaturalTts({
        text: fullText,
        voiceName: 'Zephyr',
        style: 'Expressive, warm Castilian Spanish audiobook narrator from Spain',
        onEnded: () => setPlayingStory(false),
      });
      if (!res.ok) {
        setPlayingStory(false);
        if (res.error) onAudioError(res.error);
      }
    } else {
      const lines = activeStory.paragraphs.map((p, idx) => ({
        speaker: (
          p.speaker === 'male'
            ? 'male'
            : p.speaker === 'female'
              ? 'female'
              : idx % 2 === 0
                ? 'female'
                : 'male'
        ) as 'male' | 'female',
        text: p.es,
      }));
      const res = await playDialogueTts({
        lines,
        onEnded: () => setPlayingStory(false),
      });
      if (!res.ok) {
        setPlayingStory(false);
        if (res.error) onAudioError(res.error);
      }
    }
  };

  return (
    <div className="space-y-2.5">
      <section className="rounded-3xl border border-purple-300/80 dark:border-purple-700/60 bg-gradient-to-br from-[#FDFBFF] via-[#F7F0FF] to-[#FFF7E8] dark:from-[#16102D] dark:via-[#1E143D] dark:to-[#291746] p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setCatHop(true);
                setTimeout(() => setCatHop(false), 500);
              }}
              aria-label={uiLang === 'fa' ? 'گربه داستان‌خوان' : 'Storybook Cat'}
              className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/90 dark:border-amber-400/60 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/50 cursor-pointer transition-transform hover:scale-105"
            >
              <img
                src={catImage}
                alt={uiLang === 'fa' ? 'گربه داستان‌خوان' : 'Storybook Cat'}
                className={`h-full w-full rounded-xl object-cover ${
                  catHop ? 'animate-mascot-hop' : 'animate-mascot-float'
                }`}
              />
              <Sparkles className="h-4 w-4 text-amber-500 absolute -top-1.5 -right-1.5 animate-sparkle pointer-events-none" />
            </button>

            <div className="space-y-1 min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug [text-wrap:balance]">
                {t.sections.libraryTitle} ({stories.length})
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                {t.sections.librarySub}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 w-full lg:w-auto lg:flex lg:flex-row lg:items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setShowAddStory((s) => !s);
              }}
              className="min-h-[40px] w-full lg:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:opacity-95 text-white px-3 sm:px-4 py-2 text-xs font-semibold shadow-2xs whitespace-nowrap"
            >
              {showAddStory ? <X className="h-3.5 w-3.5 shrink-0" /> : <Plus className="h-3.5 w-3.5 shrink-0" />}
              <span className="truncate">
                {showAddStory
                  ? uiLang === 'fa'
                    ? 'بستن فرم'
                    : 'Close'
                  : uiLang === 'fa'
                    ? 'افزودن داستان'
                    : uiLang === 'es'
                      ? 'Añadir cuento'
                      : 'Add Story'}
              </span>
            </button>

            <PdfImportCard
              targetModule="library"
              uiLang={uiLang}
              flat={true}
              onImported={(payload) => {
                const data = payload as Omit<StoryItem, 'id' | 'readingMinutes'>;
                if (data && data.titleEs && Array.isArray(data.paragraphs)) {
                  const newStory: StoryItem = {
                    ...data,
                    level: (['A1', 'A2', 'B1', 'B2'].includes(data.level)
                      ? data.level
                      : 'A2') as CefrLevel,
                    readingMinutes: Math.max(2, data.paragraphs.length),
                    id: `custom-st-${Date.now()}`,
                    isCustom: true,
                  };
                  onAddStory(newStory);
                  setSelectedStoryId(newStory.id);
                  setReaderOpen(true);
                }
              }}
            />

            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={onRestoreDefaults}
                className="col-span-2 lg:col-span-1 min-h-[40px] w-full lg:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-300 dark:border-purple-700 bg-white/95 dark:bg-[#1E1638] px-3 py-2 text-xs font-semibold text-purple-800 dark:text-amber-300 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{uiLang === 'fa' ? `بازیابی (${hiddenCount})` : `Restore (${hiddenCount})`}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="space-y-2">
        <div className="relative w-full">
          <Search
            className={`h-4 w-4 text-purple-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
              t.dir === 'rtl' ? 'right-3.5' : 'left-3.5'
            }`}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              uiLang === 'fa' ? 'جستجو در داستان‌های کتابخانه...' : 'Search stories...'
            }
            aria-label={t.sections.libraryTitle}
            className={`appearance-none w-full min-h-[42px] py-2 leading-normal rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] text-sm text-slate-900 dark:text-slate-100 ${
              t.dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
          />
        </div>

        <div className="grid grid-cols-[1.45fr_1fr_1fr_1fr_1fr] sm:inline-grid sm:grid-cols-[auto_repeat(4,minmax(44px,1fr))] gap-1 p-0.5 rounded-xl bg-purple-100/80 dark:bg-[#221942] w-full sm:w-auto">
          {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                playSfx('pop');
                setLevelFilter(lvl);
              }}
              className={`min-h-[30px] w-full px-2 sm:px-3 py-0.5 rounded-lg text-[11px] font-semibold transition-colors flex items-center justify-center text-center whitespace-nowrap ${
                levelFilter === lvl
                  ? 'bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 shadow-xs'
                  : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
              }`}
            >
              {lvl === 'ALL' ? t.common.allLevels : lvl}
            </button>
          ))}
        </div>
      </div>

      {showAddStory && (
        <form
          onSubmit={handleCreateManualStory}
          className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/50 dark:bg-[#1E1638] p-3.5 sm:p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              dir="ltr"
              required
              value={newTitleEs}
              onChange={(e) => setNewTitleEs(e.target.value)}
              placeholder="Un paseo por Madrid"
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3.5 text-sm font-es text-purple-950 dark:text-white"
            />
            <input
              type="text"
              value={newTitleFa}
              onChange={(e) => setNewTitleFa(e.target.value)}
              placeholder="عنوان فارسی"
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3.5 text-sm text-slate-900 dark:text-white"
            />
            <select
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value as CefrLevel)}
              aria-label="Story level"
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-sm font-semibold text-purple-950 dark:text-white"
            >
              <option value="A1">A1</option>
              <option value="A2">A2</option>
              <option value="B1">B1</option>
              <option value="B2">B2</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <textarea
              rows={3}
              dir="ltr"
              required
              value={newBodyEs}
              onChange={(e) => setNewBodyEs(e.target.value)}
              placeholder="Spanish text..."
              className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] p-3.5 text-sm font-es text-purple-950 dark:text-white"
            />
            <textarea
              rows={3}
              value={newBodyFa}
              onChange={(e) => setNewBodyFa(e.target.value)}
              placeholder="ترجمه فارسی متناظر (اختیاری)"
              className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] p-3.5 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="min-h-[38px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 py-1.5 text-xs sm:text-sm font-semibold"
          >
            {t.common.save}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {filteredStories.map((story) => {
          const active = readerOpen && activeStory?.id === story.id;
          return (
            <article
              key={story.id}
              className={`rounded-2xl border overflow-hidden transition-all flex flex-col bg-white dark:bg-[#17112E] ${
                active
                  ? 'border-purple-600 ring-2 ring-purple-600/25 shadow-sm'
                  : 'border-purple-200/80 dark:border-purple-800/60 hover:border-purple-400 hover:shadow-xs'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setSelectedStoryId(story.id);
                  setReaderOpen(true);
                }}
                className={`flex-1 flex flex-col w-full ${
                  t.dir === 'rtl' ? 'text-right' : 'text-left'
                }`}
              >
                <div className="aspect-[4/3] w-full bg-gradient-to-br from-purple-100 via-fuchsia-50 to-amber-100 dark:from-[#241645] dark:via-[#1c1338] dark:to-amber-950/50 relative overflow-hidden">
                  {story.coverImage ? (
                    <img
                      src={story.coverImage}
                      alt={story.titleFa}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                      <BookOpen className="h-7 w-7 text-purple-700 dark:text-amber-300 mb-2" />
                      <span className="font-display-es text-sm font-bold text-purple-950 dark:text-purple-100">
                        {story.titleEs}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-3.5 pb-2 space-y-0.5 w-full">
                  <p className="text-[11px] text-slate-500 dark:text-purple-300/80">
                    {story.level} · {story.readingMinutes} min
                  </p>
                  <h2 className="text-sm font-bold text-purple-950 dark:text-white line-clamp-1">
                    {story.titleFa}
                  </h2>
                  <p dir="ltr" className="font-es text-xs text-purple-700 dark:text-amber-300 line-clamp-1 text-start">
                    {story.titleEs}
                  </p>
                </div>
              </button>

              <div className="px-3.5 pb-3 pt-1 flex items-center justify-between gap-2 border-t border-purple-100/70 dark:border-purple-900/50">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    setSelectedStoryId(story.id);
                    setReaderOpen(true);
                  }}
                  className="text-xs font-semibold text-purple-700 dark:text-amber-300 hover:underline"
                >
                  {uiLang === 'fa' ? 'باز کردن داستان ←' : uiLang === 'es' ? 'Leer cuento →' : 'Read story →'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedStoryId === story.id) setReaderOpen(false);
                    onDeleteStory(story.id);
                  }}
                  aria-label={`حذف ${story.titleFa}`}
                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Full-Screen Story Reader Dialog */}
      {readerOpen && activeStory && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-[#17112E]">
          <article
            role="dialog"
            aria-modal="true"
            aria-label={activeStory.titleEs}
            className="w-full h-full max-w-none max-h-none rounded-none flex flex-col overflow-hidden bg-white dark:bg-[#17112E]"
          >
            <div className="p-4 sm:p-5 border-b border-purple-200/80 dark:border-purple-800/70 bg-gradient-to-l from-purple-50/90 via-white to-amber-50/60 dark:from-[#211542] dark:via-[#17112E] dark:to-[#241838] flex flex-col gap-3 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs text-slate-500 dark:text-purple-300/80">
                    {activeStory.level} · {activeStory.readingMinutes} min
                  </p>
                  <h2 dir="ltr" className="font-display-es text-lg sm:text-2xl font-bold text-purple-950 dark:text-white leading-snug text-start">
                    {activeStory.titleEs}
                  </h2>
                  <p className="text-sm font-semibold text-purple-700 dark:text-amber-300">
                    {activeStory.titleFa}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    setReaderOpen(false);
                  }}
                  aria-label={uiLang === 'fa' ? 'بستن داستان' : 'Close story'}
                  className="min-h-[40px] min-w-[40px] shrink-0 inline-flex items-center justify-center rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#1E1638] text-slate-600 dark:text-purple-200 hover:text-purple-950 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-purple-100/80 dark:bg-[#221942]">
                  <button
                    type="button"
                    onClick={() => setNarrationMode('single')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold ${
                      narrationMode === 'single'
                        ? 'bg-white dark:bg-[#17112E] text-purple-900 dark:text-amber-300 shadow-xs'
                        : 'text-slate-600 dark:text-purple-200/80'
                    }`}
                  >
                    {uiLang === 'fa' ? 'تک‌صدا' : '1 Voice'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setNarrationMode('dual')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold ${
                      narrationMode === 'dual'
                        ? 'bg-white dark:bg-[#17112E] text-purple-900 dark:text-amber-300 shadow-xs'
                        : 'text-slate-600 dark:text-purple-200/80'
                    }`}
                  >
                    {uiLang === 'fa' ? 'دوصدا' : '2 Voices'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handlePlayWholeStory}
                  disabled={playingStory}
                  className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
                >
                  {playingStory ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                  <span>{uiLang === 'fa' ? 'شنیدن داستان (es-ES)' : 'Listen (es-ES)'}</span>
                </button>

                <AudioPauseBar uiLang={uiLang} showWhenIdle compact />

                <button
                  type="button"
                  onClick={() => setShowTranslations((s) => !s)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1E1638] px-3.5 py-2 text-xs font-semibold text-purple-900 dark:text-purple-200"
                >
                  {showTranslations ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span>
                    {showTranslations ? t.common.hideTranslation : t.common.showTranslation}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="max-w-4xl mx-auto space-y-4 pb-8">
                {activeStory.paragraphs.map((para, pIdx) => (
                  <div
                    key={pIdx}
                    className="rounded-2xl bg-purple-50/60 dark:bg-[#1E1638] border border-purple-200/70 dark:border-purple-800/60 p-4 sm:p-5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p
                        dir="ltr"
                        lang="es"
                        className="font-es text-base sm:text-lg leading-loose text-purple-950 dark:text-purple-50 flex-1"
                      >
                        <ClickableSpanishText
                          text={para.es}
                          onTapWord={onTapWord}
                          sourceLabel={activeStory.titleFa}
                        />
                      </p>
                      <SpeakButton
                        text={para.es}
                        voiceName={para.speaker === 'male' ? 'Puck' : 'Kore'}
                        compact
                        onError={onAudioError}
                      />
                    </div>
                    {showTranslations && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/85 leading-relaxed pt-2 border-t border-purple-200/70 dark:border-purple-800/60">
                        {para.fa}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};
