import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  FastForward,
  Gamepad2,
  GraduationCap,
  Home,
  Library,
  MessageSquare,
  Mic,
  Moon,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  AppTab,
  GrammarLesson,
  MascotId,
  SavedAudioClip,
  SavedDialogue,
  SlangItem,
  StoryItem,
  UiLanguage,
  UserStats,
  VaultWord,
  VerbEntry,
  VocabItem,
  WordLookupResult,
} from './types';
import {
  INITIAL_DIALOGUES,
  INITIAL_GRAMMAR_LESSONS,
  INITIAL_SLANGS,
  INITIAL_STORIES,
  INITIAL_VERBS,
  INITIAL_VOCAB,
  INSTANT_SPANISH_DICT,
} from './data/curriculum';
import { normalizeClientErrorMessage, safeFetchJson, setPlaybackRate } from './utils/audioPlayer';
import { getUiStrings } from './utils/i18n';
import { isSfxEnabled, playSfx, setSfxEnabled } from './utils/soundEffects';
import { DEFAULT_STATS, loadStorage, saveStorage, STORAGE_KEYS } from './utils/storage';
import { WordLookupModal } from './components/WordLookupModal';
import { AccountPanel } from './components/AccountPanel';
import { ServerConnectionCard } from './components/ServerConnectionCard';
import { HomeView } from './views/HomeView';
import { GamesView } from './views/GamesView';
import { VocabView } from './views/VocabView';
import { GrammarView } from './views/GrammarView';
import { ConversationView } from './views/ConversationView';
import { AudioStudioView } from './views/AudioStudioView';
import { LibraryView } from './views/LibraryView';

const UI_LANG_OPTIONS: Array<{ id: UiLanguage; label: string }> = [
  { id: 'fa', label: 'فا' },
  { id: 'en', label: 'EN' },
  { id: 'es', label: 'ES' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    loadStorage<'light' | 'dark'>(STORAGE_KEYS.theme, 'light')
  );
  const [uiLang, setUiLang] = useState<UiLanguage>(() =>
    loadStorage<UiLanguage>(STORAGE_KEYS.uiLanguage, 'fa')
  );
  const [sfxOn, setSfxOn] = useState<boolean>(() => isSfxEnabled());
  const [mascot] = useState<MascotId>(() =>
    loadStorage<MascotId>(STORAGE_KEYS.mascot, 'owl')
  );
  const [playbackRate, setPlaybackRateState] = useState<number>(() =>
    loadStorage<number>(STORAGE_KEYS.playbackRate, 0.95)
  );

  const [vault, setVault] = useState<VaultWord[]>(() =>
    loadStorage<VaultWord[]>(STORAGE_KEYS.vault, [
      {
        id: 'vault-seed-1',
        es: 'aprovechar',
        fa: 'بهره بردن / غنیمت شمردن',
        pronunciation: 'آپرووِچار',
        exampleEs: 'Quiero aprovechar el buen tiempo para caminar.',
        exampleFa: 'می‌خواهم از هوای خوب برای پیاده‌روی استفاده کنم.',
        source: 'واژگان پایه',
        mastered: false,
        savedAt: '2026-12-01',
      },
    ])
  );

  const [customVocab, setCustomVocab] = useState<VocabItem[]>(() =>
    loadStorage<VocabItem[]>(STORAGE_KEYS.customVocab, [])
  );
  const [customSlangs, setCustomSlangs] = useState<SlangItem[]>(() =>
    loadStorage<SlangItem[]>(STORAGE_KEYS.customSlangs, [])
  );
  const [customVerbs, setCustomVerbs] = useState<VerbEntry[]>(() =>
    loadStorage<VerbEntry[]>(STORAGE_KEYS.customVerbs, [])
  );
  const [customGrammar, setCustomGrammar] = useState<GrammarLesson[]>(() =>
    loadStorage<GrammarLesson[]>(STORAGE_KEYS.customGrammar, [])
  );
  const [customStories, setCustomStories] = useState<StoryItem[]>(() =>
    loadStorage<StoryItem[]>(STORAGE_KEYS.customStories, [])
  );
  const [hiddenVocabIds, setHiddenVocabIds] = useState<string[]>(() =>
    loadStorage<string[]>(STORAGE_KEYS.hiddenVocabIds, [])
  );
  const [hiddenSlangIds, setHiddenSlangIds] = useState<string[]>(() =>
    loadStorage<string[]>(STORAGE_KEYS.hiddenSlangIds, [])
  );
  const [hiddenGrammarIds, setHiddenGrammarIds] = useState<string[]>(() =>
    loadStorage<string[]>(STORAGE_KEYS.hiddenGrammarIds, [])
  );
  const [hiddenStoryIds, setHiddenStoryIds] = useState<string[]>(() =>
    loadStorage<string[]>(STORAGE_KEYS.hiddenStoryIds, [])
  );
  const [savedDialogues, setSavedDialogues] = useState<SavedDialogue[]>(() =>
    loadStorage<SavedDialogue[]>(STORAGE_KEYS.savedDialogues, INITIAL_DIALOGUES)
  );
  const [savedClips, setSavedClips] = useState<SavedAudioClip[]>(() =>
    loadStorage<SavedAudioClip[]>(STORAGE_KEYS.savedClips, [])
  );
  const [stats, setStats] = useState<UserStats>(() =>
    loadStorage<UserStats>(STORAGE_KEYS.stats, DEFAULT_STATS)
  );

  const [cloudUserId, setCloudUserId] = useState<string | null>(null);
  const [cloudSyncReady, setCloudSyncReady] = useState(false);
  const [toastError, setToastError] = useState<string | null>(null);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const headerMenuRef = useRef<HTMLDivElement | null>(null);

  // Global Word Lookup Modal State
  const [lookupLoading, setLookupLoading] = useState(false);
  const [selectedWordInfo, setSelectedWordInfo] = useState<WordLookupResult | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupSource, setLookupSource] = useState<string>('Lingua Quest');

  const t = getUiStrings(uiLang);

  useEffect(() => {
    if (!headerMenuOpen) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (headerMenuRef.current && !headerMenuRef.current.contains(e.target as Node)) {
        setHeaderMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHeaderMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [headerMenuOpen]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    saveStorage(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = uiLang;
    root.dir = t.dir;
    saveStorage(STORAGE_KEYS.uiLanguage, uiLang);
  }, [uiLang, t.dir]);

  useEffect(() => {
    setSfxEnabled(sfxOn);
  }, [sfxOn]);

  useEffect(() => saveStorage(STORAGE_KEYS.mascot, mascot), [mascot]);
  useEffect(() => {
    const clamped = setPlaybackRate(playbackRate);
    saveStorage(STORAGE_KEYS.playbackRate, clamped);
  }, [playbackRate]);
  useEffect(() => saveStorage(STORAGE_KEYS.vault, vault), [vault]);
  useEffect(() => saveStorage(STORAGE_KEYS.customVocab, customVocab), [customVocab]);
  useEffect(() => saveStorage(STORAGE_KEYS.customSlangs, customSlangs), [customSlangs]);
  useEffect(() => saveStorage(STORAGE_KEYS.customVerbs, customVerbs), [customVerbs]);
  useEffect(() => saveStorage(STORAGE_KEYS.customGrammar, customGrammar), [customGrammar]);
  useEffect(() => saveStorage(STORAGE_KEYS.customStories, customStories), [customStories]);
  useEffect(() => saveStorage(STORAGE_KEYS.hiddenVocabIds, hiddenVocabIds), [hiddenVocabIds]);
  useEffect(() => saveStorage(STORAGE_KEYS.hiddenSlangIds, hiddenSlangIds), [hiddenSlangIds]);
  useEffect(() => saveStorage(STORAGE_KEYS.hiddenGrammarIds, hiddenGrammarIds), [hiddenGrammarIds]);
  useEffect(() => saveStorage(STORAGE_KEYS.hiddenStoryIds, hiddenStoryIds), [hiddenStoryIds]);
  useEffect(() => saveStorage(STORAGE_KEYS.savedDialogues, savedDialogues), [savedDialogues]);
  useEffect(() => saveStorage(STORAGE_KEYS.savedClips, savedClips), [savedClips]);
  useEffect(() => saveStorage(STORAGE_KEYS.stats, stats), [stats]);

  useEffect(() => {
    let cancelled = false;
    const refreshAccount = async () => {
      try {
        const response = await fetch('/api/auth/session', { credentials: 'include', cache: 'no-store' });
        if (!response.ok) {
          if (!cancelled) { setCloudUserId(null); setCloudSyncReady(false); }
          return;
        }
        const data = await response.json() as { user?: { id: string } };
        if (!cancelled) setCloudUserId(data.user?.id || null);
      } catch {
        if (!cancelled) { setCloudUserId(null); setCloudSyncReady(false); }
      }
    };
    const handler = () => { void refreshAccount(); };
    window.addEventListener('lq-account-changed', handler);
    window.addEventListener('lq-api-base-changed', handler);
    void refreshAccount();
    return () => {
      cancelled = true;
      window.removeEventListener('lq-account-changed', handler);
      window.removeEventListener('lq-api-base-changed', handler);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setCloudSyncReady(false);
    if (!cloudUserId) return () => { cancelled = true; };
    const restore = async () => {
      try {
        const response = await fetch('/api/user-state', { credentials: 'include', cache: 'no-store' });
        if (!response.ok) throw new Error('Cloud state unavailable');
        const payload = await response.json() as { state?: Record<string, unknown> | null };
        if (cancelled) return;
        const state = payload.state;
        if (state && typeof state === 'object') {
          if (Array.isArray(state.vault)) setVault(state.vault as typeof vault);
          if (Array.isArray(state.customVocab)) setCustomVocab(state.customVocab as typeof customVocab);
          if (Array.isArray(state.customSlangs)) setCustomSlangs(state.customSlangs as typeof customSlangs);
          if (Array.isArray(state.customVerbs)) setCustomVerbs(state.customVerbs as typeof customVerbs);
          if (Array.isArray(state.customGrammar)) setCustomGrammar(state.customGrammar as typeof customGrammar);
          if (Array.isArray(state.customStories)) setCustomStories(state.customStories as typeof customStories);
          if (Array.isArray(state.hiddenVocabIds)) setHiddenVocabIds(state.hiddenVocabIds as string[]);
          if (Array.isArray(state.hiddenSlangIds)) setHiddenSlangIds(state.hiddenSlangIds as string[]);
          if (Array.isArray(state.hiddenGrammarIds)) setHiddenGrammarIds(state.hiddenGrammarIds as string[]);
          if (Array.isArray(state.hiddenStoryIds)) setHiddenStoryIds(state.hiddenStoryIds as string[]);
          if (Array.isArray(state.savedDialogues)) setSavedDialogues(state.savedDialogues as typeof savedDialogues);
          if (Array.isArray(state.savedClips)) setSavedClips(state.savedClips as typeof savedClips);
          if (state.stats && typeof state.stats === 'object') setStats(state.stats as typeof stats);
        }
        setCloudSyncReady(true);
      } catch {
        if (!cancelled) setCloudSyncReady(false);
      }
    };
    void restore();
    return () => { cancelled = true; };
  }, [cloudUserId]);

  useEffect(() => {
    if (!cloudUserId || !cloudSyncReady) return;
    const snapshot = {
      version: 1, vault, customVocab, customSlangs, customVerbs, customGrammar, customStories,
      hiddenVocabIds, hiddenSlangIds, hiddenGrammarIds, hiddenStoryIds, savedDialogues, savedClips, stats,
    };
    const timer = window.setTimeout(() => {
      void fetch('/api/user-state', {
        method: 'PUT', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: snapshot }),
      }).catch(() => undefined);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [cloudUserId, cloudSyncReady, vault, customVocab, customSlangs, customVerbs, customGrammar, customStories, hiddenVocabIds, hiddenSlangIds, hiddenGrammarIds, hiddenStoryIds, savedDialogues, savedClips, stats]);


  const navItems: Array<{ id: AppTab; label: string; shortLabel: string; icon: React.ReactNode }> = [
    { id: 'home', label: t.nav.home, shortLabel: t.nav.homeShort, icon: <Home className="h-4.5 w-4.5" /> },
    { id: 'games', label: t.nav.games, shortLabel: t.nav.gamesShort, icon: <Gamepad2 className="h-4.5 w-4.5" /> },
    { id: 'vocab', label: t.nav.vocab, shortLabel: t.nav.vocabShort, icon: <BookOpen className="h-4.5 w-4.5" /> },
    { id: 'grammar', label: t.nav.grammar, shortLabel: t.nav.grammarShort, icon: <GraduationCap className="h-4.5 w-4.5" /> },
    {
      id: 'conversation',
      label: t.nav.conversation,
      shortLabel: t.nav.conversationShort,
      icon: <MessageSquare className="h-4.5 w-4.5" />,
    },
    { id: 'audio', label: t.nav.audio, shortLabel: t.nav.audioShort, icon: <Mic className="h-4.5 w-4.5" /> },
    { id: 'library', label: t.nav.library, shortLabel: t.nav.libraryShort, icon: <Library className="h-4.5 w-4.5" /> },
  ];

  const allVocab = [
    ...customVocab,
    ...INITIAL_VOCAB.filter((item) => !hiddenVocabIds.includes(item.id)),
  ];
  const allSlangs = [
    ...customSlangs,
    ...INITIAL_SLANGS.filter((item) => !hiddenSlangIds.includes(item.id)),
  ];
  const allVerbs = [
    ...customVerbs,
    ...INITIAL_VERBS.filter(
      (item) =>
        !customVerbs.some((cv) => cv.infinitive.toLowerCase() === item.infinitive.toLowerCase())
    ),
  ];
  const allGrammar = [
    ...customGrammar,
    ...INITIAL_GRAMMAR_LESSONS.filter((item) => !hiddenGrammarIds.includes(item.id)),
  ];
  const allStories = [
    ...customStories,
    ...INITIAL_STORIES.filter((item) => !hiddenStoryIds.includes(item.id)),
  ];

  const handleSelectTab = (tab: AppTab) => {
    playSfx('pop');
    setActiveTab(tab);
    setSelectedWordInfo(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSaveToVault = (entry: Omit<VaultWord, 'id' | 'mastered' | 'savedAt'>) => {
    setVault((prev) => {
      if (prev.some((w) => w.es.toLowerCase() === entry.es.toLowerCase())) return prev;
      playSfx('save');
      const next: VaultWord = {
        ...entry,
        id: `vw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        mastered: false,
        savedAt: new Date().toISOString().slice(0, 10),
      };
      return [next, ...prev];
    });
  };

  const handleTapWord = useCallback(
    async (cleanWord: string, contextSentence: string, sourceLabel?: string) => {
      const normalized = cleanWord.trim();
      if (!normalized) return;
      playSfx('pop');
      setLookupError(null);
      setLookupSource(sourceLabel || 'Lingua Quest');

      const lower = normalized.toLowerCase();
      const dictMatch = INSTANT_SPANISH_DICT[lower];
      if (dictMatch) {
        setLookupLoading(false);
        setSelectedWordInfo(dictMatch);
        return;
      }

      const vocabMatch = allVocab.find((v) => v.es.toLowerCase() === lower);
      if (vocabMatch) {
        setLookupLoading(false);
        setSelectedWordInfo({
          word: vocabMatch.es,
          lemma: vocabMatch.es,
          partOfSpeech: vocabMatch.category,
          persianMeaning: vocabMatch.fa,
          pronunciation: vocabMatch.pronunciation,
          exampleEs: vocabMatch.exampleEs,
          exampleFa: vocabMatch.exampleFa,
        });
        return;
      }

      const slangMatch = allSlangs.find((s) => s.es.toLowerCase() === lower);
      if (slangMatch) {
        setLookupLoading(false);
        setSelectedWordInfo({
          word: slangMatch.es,
          lemma: slangMatch.es,
          partOfSpeech: 'اصطلاح اسپانیا',
          persianMeaning: slangMatch.fa,
          pronunciation: slangMatch.pronunciation,
          exampleEs: slangMatch.exampleEs,
          exampleFa: slangMatch.exampleFa,
        });
        return;
      }

      const storyGlossaryMatch = allStories
        .flatMap((st) => st.glossary)
        .find((g) => g.word.toLowerCase() === lower);
      if (storyGlossaryMatch) {
        setLookupLoading(false);
        setSelectedWordInfo({
          word: normalized,
          lemma: storyGlossaryMatch.word,
          partOfSpeech: 'واژه داستان',
          persianMeaning: storyGlossaryMatch.meaningFa,
          pronunciation: storyGlossaryMatch.pronunciation || '',
          exampleEs: contextSentence,
          exampleFa: '',
        });
        return;
      }

      setLookupLoading(true);
      setSelectedWordInfo({
        word: normalized,
        lemma: normalized,
        partOfSpeech: '...',
        persianMeaning: '...',
        pronunciation: '',
        exampleEs: contextSentence,
        exampleFa: '',
      });

      try {
        const data = await safeFetchJson<WordLookupResult>(
          '/api/lookup-word',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ word: normalized, contextSentence }),
          },
          'معنی کلمه دریافت نشد.'
        );
        setSelectedWordInfo(data);
      } catch (err) {
        setLookupError(normalizeClientErrorMessage(err, 'معنی کلمه دریافت نشد.'));
      } finally {
        setLookupLoading(false);
      }
    },
    [allVocab, allSlangs, allStories]
  );

  const handleToggleMastered = (id: string) => {
    playSfx('correct');
    setVault((prev) => prev.map((w) => (w.id === id ? { ...w, mastered: !w.mastered } : w)));
  };

  const handleDeleteVaultWord = (id: string) => {
    playSfx('pop');
    setVault((prev) => prev.filter((w) => w.id !== id));
  };

  const handleEarnXp = (xp: number) => {
    setStats((prev) => ({
      ...prev,
      xp: prev.xp + xp,
      gamesCompleted: prev.gamesCompleted + 1,
    }));
  };

  const handleCompleteLesson = (lessonId: string) => {
    setStats((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      playSfx('fanfare');
      return {
        ...prev,
        xp: prev.xp + 40,
        completedLessons: [...prev.completedLessons, lessonId],
      };
    });
  };

  const handleDeleteVocab = (id: string) => {
    playSfx('pop');
    if (customVocab.some((v) => v.id === id)) {
      setCustomVocab((prev) => prev.filter((v) => v.id !== id));
    } else {
      setHiddenVocabIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  const handleDeleteSlang = (id: string) => {
    playSfx('pop');
    if (customSlangs.some((s) => s.id === id)) {
      setCustomSlangs((prev) => prev.filter((s) => s.id !== id));
    } else {
      setHiddenSlangIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  const handleDeleteGrammarLesson = (id: string) => {
    playSfx('pop');
    if (customGrammar.some((g) => g.id === id)) {
      setCustomGrammar((prev) => prev.filter((g) => g.id !== id));
    } else {
      setHiddenGrammarIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  const handleDeleteStory = (id: string) => {
    playSfx('pop');
    if (customStories.some((s) => s.id === id)) {
      setCustomStories((prev) => prev.filter((s) => s.id !== id));
    } else {
      setHiddenStoryIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  const handleAddVerbEntry = (entry: VerbEntry) => {
    const tagged: VerbEntry = { ...entry, isCustom: true };
    setCustomVerbs((prev) => {
      const idx = prev.findIndex(
        (v) => v.infinitive.toLowerCase() === tagged.infinitive.toLowerCase()
      );
      if (idx >= 0) {
        const existing = prev[idx];
        const merged: VerbEntry = {
          ...existing,
          ...tagged,
          exampleSentences: {
            ...existing.exampleSentences,
            ...tagged.exampleSentences,
          },
          isCustom: true,
        };
        return [merged, ...prev.filter((_, i) => i !== idx)];
      }
      return [tagged, ...prev];
    });
  };

  const handleDeleteVerbEntry = (infinitive: string) => {
    playSfx('pop');
    setCustomVerbs((prev) =>
      prev.filter((v) => v.infinitive.toLowerCase() !== infinitive.toLowerCase())
    );
  };

  return (
    <div className="min-h-screen flex flex-col text-[#1B1230] dark:text-[#F3EFFD]">
      {/* Shared SVG purple-to-gold gradient definition for bottom navigation icons */}
      <svg className="w-0 h-0 absolute pointer-events-none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient
            id="lq-nav-grad"
            gradientUnits="userSpaceOnUse"
            x1="2"
            y1="22"
            x2="22"
            y2="2"
          >
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="55%" stopColor="#C026D3" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
      </svg>

      {/* Compact Sticky Fantasy Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-[#E5D8FA]/90 dark:bg-[#090517]/90 backdrop-blur-md border-b border-purple-300/80 dark:border-purple-800/70">
        <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleSelectTab('home')}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-purple-700 via-fuchsia-600 to-amber-500 text-amber-100 inline-flex items-center justify-center shadow-xs">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="font-display-es text-base sm:text-lg font-bold tracking-tight text-purple-950 dark:text-purple-100">
              Lingua Quest
            </span>
          </button>

          <nav
            aria-label={uiLang === 'fa' ? 'منوی اصلی' : uiLang === 'es' ? 'Menú principal' : 'Main menu'}
            className="hidden lg:flex items-center gap-4 text-xs sm:text-sm font-medium text-slate-600 dark:text-purple-200/80"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  activeTab === item.id
                    ? 'border-purple-700 text-purple-800 dark:border-amber-400 dark:text-amber-300 font-bold'
                    : 'border-transparent hover:text-purple-800 dark:hover:text-white'
                }`}
              >
                {item.id === 'audio' ? item.label : item.shortLabel}
              </button>
            ))}
          </nav>

          <AccountPanel uiLang={uiLang} />

          {/* Desktop full utility controls */}
          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            {/* Trilingual Switcher (fa / en / es) */}
            <div
              role="group"
              aria-label={t.controls.languageLabel}
              className="inline-flex items-center rounded-xl border border-purple-200 dark:border-purple-800/80 bg-white/90 dark:bg-[#17112E] p-0.5"
            >
              {UI_LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    setUiLang(opt.id);
                  }}
                  aria-pressed={uiLang === opt.id}
                  className={`min-h-[34px] min-w-[32px] px-2 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap ${
                    uiLang === opt.id
                      ? 'bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white dark:text-white'
                      : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* In-App Sound Effects Toggle */}
            <button
              type="button"
              onClick={() => {
                const next = !sfxOn;
                setSfxEnabled(next);
                setSfxOn(next);
                if (next) playSfx('pop');
              }}
              aria-label={sfxOn ? t.controls.soundOn : t.controls.soundOff}
              aria-pressed={sfxOn}
              className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border transition-colors ${
                sfxOn
                  ? 'border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] text-purple-700 dark:text-amber-300 hover:bg-purple-50 dark:hover:bg-purple-950/60'
                  : 'border-purple-200 dark:border-purple-800 bg-purple-100/60 dark:bg-[#17112E] text-slate-400 dark:text-slate-500'
              }`}
            >
              {sfxOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            {/* Light / Dark Theme Toggle */}
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setTheme((curr) => (curr === 'dark' ? 'light' : 'dark'));
              }}
              aria-label={theme === 'dark' ? t.controls.themeLight : t.controls.themeDark}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Playback Speed Quick Button */}
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                const speeds = [0.8, 0.95, 1.0, 1.15, 1.25];
                const currentIndex = speeds.indexOf(playbackRate);
                const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
                setPlaybackRateState(nextSpeed);
              }}
              title={uiLang === 'fa' ? 'سرعت پخش تلفظ' : 'Playback speed'}
              aria-label={uiLang === 'fa' ? 'سرعت پخش تلفظ' : 'Playback speed'}
              className="min-h-[40px] px-2.5 inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 hover:bg-purple-50 dark:hover:bg-purple-950/60 transition-colors text-xs font-bold"
            >
              <FastForward className="h-3.5 w-3.5 shrink-0" />
              <span>{playbackRate}×</span>
            </button>
          </div>

          {/* Mobile / Tablet compact settings dropdown button */}
          <div ref={headerMenuRef} className="relative lg:hidden shrink-0">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setHeaderMenuOpen((open) => !open);
              }}
              aria-expanded={headerMenuOpen}
              aria-label={
                uiLang === 'fa'
                  ? 'تنظیمات زبان، صدا و پوسته'
                  : uiLang === 'es'
                    ? 'Ajustes de idioma, sonido y tema'
                    : 'Language, sound & theme settings'
              }
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-white/95 dark:bg-[#17112E] px-2.5 text-purple-800 dark:text-amber-300 hover:bg-purple-50 dark:hover:bg-purple-950/60 shadow-2xs transition-colors"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="text-[11px] font-bold">
                {UI_LANG_OPTIONS.find((o) => o.id === uiLang)?.label}
              </span>
            </button>

            {headerMenuOpen && (
              <div
                className={`absolute top-12 ${
                  t.dir === 'rtl' ? 'left-0' : 'right-0'
                } z-50 w-[min(88vw,22rem)] max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-[#17112E] shadow-xl p-3 space-y-3`}
              >
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-purple-300/80">
                    {t.controls.languageLabel}
                  </div>
                  <div
                    role="group"
                    aria-label={t.controls.languageLabel}
                    className="grid grid-cols-3 gap-1 rounded-xl border border-purple-200 dark:border-purple-800/80 bg-purple-50/70 dark:bg-[#221942] p-0.5"
                  >
                    {UI_LANG_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          playSfx('pop');
                          setUiLang(opt.id);
                        }}
                        aria-pressed={uiLang === opt.id}
                        className={`min-h-[34px] rounded-lg text-[11px] font-bold transition-colors ${
                          uiLang === opt.id
                            ? 'bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white'
                            : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-purple-100 dark:border-purple-800/60">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-purple-300/80">
                    {uiLang === 'fa' ? 'سرعت پخش تلفظ' : 'Playback speed'}
                  </div>
                  <div className="grid grid-cols-5 gap-1 rounded-xl border border-purple-200 dark:border-purple-800/80 bg-purple-50/70 dark:bg-[#221942] p-0.5">
                    {[0.8, 0.95, 1.0, 1.15, 1.25].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => {
                          playSfx('pop');
                          setPlaybackRateState(rate);
                        }}
                        aria-pressed={playbackRate === rate}
                        className={`min-h-[32px] rounded-lg text-[10px] font-bold transition-colors ${
                          playbackRate === rate
                            ? 'bg-purple-700 text-white'
                            : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
                        }`}
                      >
                        {rate}×
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-purple-100 dark:border-purple-800/60">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !sfxOn;
                      setSfxEnabled(next);
                      setSfxOn(next);
                      if (next) playSfx('pop');
                    }}
                    aria-pressed={sfxOn}
                    className={`min-h-[38px] px-2 inline-flex items-center justify-center gap-1.5 rounded-xl border text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      sfxOn
                        ? 'border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-[#221942] text-purple-800 dark:text-amber-300'
                        : 'border-purple-200 dark:border-purple-800 bg-slate-100/70 dark:bg-[#1E1638] text-slate-500'
                    }`}
                  >
                    {sfxOn ? <Volume2 className="h-3.5 w-3.5 shrink-0" /> : <VolumeX className="h-3.5 w-3.5 shrink-0" />}
                    <span>{sfxOn ? t.controls.soundOn : t.controls.soundOff}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playSfx('pop');
                      setTheme((curr) => (curr === 'dark' ? 'light' : 'dark'));
                    }}
                    className="min-h-[38px] px-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-[#221942] text-purple-800 dark:text-amber-300 text-[11px] font-semibold whitespace-nowrap transition-colors"
                  >
                    {theme === 'dark' ? <Sun className="h-3.5 w-3.5 shrink-0" /> : <Moon className="h-3.5 w-3.5 shrink-0" />}
                    <span>{theme === 'dark' ? t.controls.themeLight : t.controls.themeDark}</span>
                  </button>
                </div>
                <div className="pt-2 border-t border-purple-100 dark:border-purple-800/60">
                  <ServerConnectionCard uiLang={uiLang} />
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {toastError && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-3">
          <div
            role="alert"
            className="rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm text-red-800 dark:text-red-200"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{toastError}</span>
            </div>
            <button
              type="button"
              aria-label={t.controls.closeError}
              onClick={() => setToastError(null)}
              className="p-1 rounded-lg hover:bg-red-100 dark:hover:bg-red-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-5 pb-24 lg:pb-10">
        {activeTab === 'home' && (
          <HomeView
            uiLang={uiLang}
            stats={stats}
            vault={vault}
            playbackRate={playbackRate}
            customCounts={{
              vocab: customVocab.length,
              grammar: customGrammar.length,
              stories: customStories.length,
            }}
            onChangePlaybackRate={setPlaybackRateState}
            onNavigate={handleSelectTab}
            onToggleMastered={handleToggleMastered}
            onDeleteVaultWord={handleDeleteVaultWord}
            onTapWord={handleTapWord}
            onAudioError={setToastError}
          />
        )}

        {activeTab === 'games' && (
          <GamesView
            uiLang={uiLang}
            vocab={allVocab}
            grammar={allGrammar}
            verbs={allVerbs}
            mascot={mascot}
            onEarnXp={handleEarnXp}
            onTapWord={handleTapWord}
            onAudioError={setToastError}
          />
        )}

        {activeTab === 'vocab' && (
          <VocabView
            uiLang={uiLang}
            vocab={allVocab}
            slangs={allSlangs}
            verbs={allVerbs}
            vault={vault}
            hiddenCount={hiddenVocabIds.length + hiddenSlangIds.length}
            onSaveToVault={handleSaveToVault}
            onImportVocabItems={(items) => setCustomVocab((prev) => [...items, ...prev])}
            onAddSlangItem={(item) => setCustomSlangs((prev) => [item, ...prev])}
            onAddVerbEntry={handleAddVerbEntry}
            onDeleteVerbEntry={handleDeleteVerbEntry}
            onDeleteVocab={handleDeleteVocab}
            onDeleteSlang={handleDeleteSlang}
            onRestoreDefaults={() => {
              playSfx('pop');
              setHiddenVocabIds([]);
              setHiddenSlangIds([]);
            }}
            onTapWord={handleTapWord}
            onAudioError={setToastError}
          />
        )}

        {activeTab === 'grammar' && (
          <GrammarView
            uiLang={uiLang}
            lessons={allGrammar}
            completedLessons={stats.completedLessons}
            hiddenCount={hiddenGrammarIds.length}
            onCompleteLesson={handleCompleteLesson}
            onAddGrammarLesson={(lesson) => setCustomGrammar((prev) => [lesson, ...prev])}
            onDeleteLesson={handleDeleteGrammarLesson}
            onRestoreDefaults={() => {
              playSfx('pop');
              setHiddenGrammarIds([]);
            }}
            onTapWord={handleTapWord}
            onAudioError={setToastError}
          />
        )}

        {activeTab === 'conversation' && (
          <ConversationView
            uiLang={uiLang}
            savedDialogues={savedDialogues}
            onSaveDialogue={(d) => {
              playSfx('save');
              setSavedDialogues((prev) => [d, ...prev]);
            }}
            onDeleteDialogue={(id) => {
              playSfx('pop');
              setSavedDialogues((prev) => prev.filter((item) => item.id !== id));
            }}
            onSaveToVault={handleSaveToVault}
            onTapWord={handleTapWord}
            onAudioError={setToastError}
          />
        )}

        {activeTab === 'audio' && (
          <AudioStudioView
            uiLang={uiLang}
            savedClips={savedClips}
            playbackRate={playbackRate}
            onChangePlaybackRate={setPlaybackRateState}
            onSaveClip={(clip) => {
              playSfx('save');
              setSavedClips((prev) => [clip, ...prev]);
            }}
            onDeleteClip={(id) => {
              playSfx('pop');
              setSavedClips((prev) => prev.filter((c) => c.id !== id));
            }}
            onTapWord={handleTapWord}
            onAudioError={setToastError}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView
            uiLang={uiLang}
            stories={allStories}
            hiddenCount={hiddenStoryIds.length}
            onAddStory={(story) => setCustomStories((prev) => [story, ...prev])}
            onDeleteStory={handleDeleteStory}
            onRestoreDefaults={() => {
              playSfx('pop');
              setHiddenStoryIds([]);
            }}
            onTapWord={handleTapWord}
            onAudioError={setToastError}
          />
        )}
      </main>

      <WordLookupModal
        uiLang={uiLang}
        loading={lookupLoading}
        error={lookupError}
        wordInfo={selectedWordInfo}
        sourceLabel={lookupSource}
        vault={vault}
        vocab={allVocab}
        slangs={allSlangs}
        verbs={allVerbs}
        onClose={() => setSelectedWordInfo(null)}
        onSaveToVault={handleSaveToVault}
        onAddToVocab={(item) => {
          if (!allVocab.some((v) => v.es.toLowerCase() === item.es.toLowerCase())) {
            setCustomVocab((prev) => [item, ...prev]);
          }
        }}
        onAddToSlang={(item) => {
          if (!allSlangs.some((s) => s.es.toLowerCase() === item.es.toLowerCase())) {
            setCustomSlangs((prev) => [item, ...prev]);
          }
        }}
        onAddToVerbs={handleAddVerbEntry}
        onAudioError={setToastError}
      />

      {/* Mobile Thumb-Zone Bottom Navigation Bar with Purple-Gold Gradient Icons */}
      <nav
        aria-label={
          uiLang === 'fa'
            ? 'ناوبری پایین موبایل'
            : uiLang === 'es'
              ? 'Navegación móvil'
              : 'Mobile navigation'
        }
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#17112E]/95 backdrop-blur-md border-t border-purple-200 dark:border-purple-900/70 pb-safe"
      >
        <div className="grid grid-cols-7 h-[62px]">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                aria-label={item.label}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-all ${
                  active
                    ? 'text-purple-800 dark:text-amber-300 font-bold'
                    : 'text-slate-600 dark:text-purple-200/80'
                }`}
              >
                <span
                  className={`h-7 w-7 rounded-xl inline-flex items-center justify-center transition-all ${
                    active
                      ? 'bg-gradient-to-tr from-purple-700 via-fuchsia-600 to-amber-500 text-white shadow-sm ring-1 ring-amber-300/80'
                      : 'bg-gradient-to-tr from-purple-100/80 via-fuchsia-50/75 to-amber-100/80 dark:from-purple-900/55 dark:via-fuchsia-950/45 dark:to-amber-900/40 [&_svg]:[stroke:url(#lq-nav-grad)]'
                  }`}
                >
                  {item.icon}
                </span>
                <span className="text-[10px] leading-tight whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
