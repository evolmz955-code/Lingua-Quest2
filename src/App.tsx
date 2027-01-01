import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import {
  AlertCircle,
  BookOpen,
  BookOpenCheck,
  FastForward,
  Gamepad2,
  GraduationCap,
  Home,
  Library,
  MessageSquare,
  Mic,
  Palette,
  Settings,
  Sparkles,
  Check,
  UserRound,
  LoaderCircle,
  X,
} from 'lucide-react';
import type {
  AppTab,
  CefrLevel,
  GrammarLesson,
  MascotId,
  MistakeEntry,
  NewMistakeInput,
  SavedAiConversation,
  SavedAudioClip,
  SavedDialogue,
  SavedWritingEntry,
  SlangItem,
  StoryItem,
  UiLanguage,
  UserStats,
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
import {
  normalizeClientErrorMessage,
  safeFetchJson,
  setPlaybackRate,
  subscribePlaybackRate,
} from './utils/audioPlayer';
import {
  getSavedWidgetCustomColor,
  getSavedWidgetDeckSource,
  getSavedWidgetTheme,
  isAndroidWidgetNativeAvailable,
  requestPinFlashcardWidget,
  setSavedWidgetCustomColor,
  setSavedWidgetDeckSource,
  syncFlashcardWidgetCards,
  syncFlashcardWidgetCustomColor,
  syncFlashcardWidgetTheme,
  type WidgetDeckSource,
  type WidgetThemeId,
} from './utils/flashcardWidget';
import { getUiStrings } from './utils/i18n';
import { resolveUserLevel } from './utils/linguaLogic';
import { upsertMistake, upsertMistakesBatch } from './utils/mistakeLog';
import { normalizeVerbEntry } from './utils/spanishConjugator';
import { normalizeSpanishEntry } from './utils/contentDedup';
import { isSfxEnabled, playSfx, setSfxEnabled } from './utils/soundEffects';
import {
  APP_THEMES,
  DEFAULT_APP_THEME_ID,
  getAppThemeMeta,
  normalizeAppThemeId,
  type AppThemeId,
} from './utils/appThemes';
import { loadStatsStorage, loadStorage, saveStorage, STORAGE_KEYS } from './utils/storage';
import { EXPANDED_SLANGS, EXPANDED_VERBS, EXPANDED_VOCAB } from './data/expandedVocabulary';
import { HomeView } from './views/HomeView';
const GamesView = lazy(() => import('./views/GamesView').then((module) => ({ default: module.GamesView })));
const VocabView = lazy(() => import('./views/VocabView').then((module) => ({ default: module.VocabView })));
const GrammarView = lazy(() => import('./views/GrammarView').then((module) => ({ default: module.GrammarView })));
const ConversationView = lazy(() => import('./views/ConversationView').then((module) => ({ default: module.ConversationView })));
const AudioStudioView = lazy(() => import('./views/AudioStudioView').then((module) => ({ default: module.AudioStudioView })));
const LibraryView = lazy(() => import('./views/LibraryView').then((module) => ({ default: module.LibraryView })));
const MistakesView = lazy(() => import('./views/MistakesView').then((module) => ({ default: module.MistakesView })));
const SettingsModal = lazy(() => import('./components/SettingsModal').then((module) => ({ default: module.SettingsModal })));
const WordLookupModal = lazy(() => import('./components/WordLookupModal').then((module) => ({ default: module.WordLookupModal })));
const AccountModal = lazy(() => import('./components/AccountModal').then((module) => ({ default: module.AccountModal })));
import {
  fetchAccountAppData,
  isAccountAuthConfigured,
  observeAccountAuth,
  saveAccountAppData,
  signOutAccount,
  type AccountUserSummary,
} from './utils/accountAuth';
import {
  loadAccountVaultSnapshot,
  mergeAccountSnapshots,
  normalizeVaultEmail,
  resolveHydratedAccountSnapshot,
  saveAccountVaultSnapshot,
  sanitizeAccountSnapshot,
  type UserAccountSnapshot,
} from './utils/accountSync';

const LAST_ACCOUNT_UID_KEY = 'lq_last_account_uid_v1';
const LAST_ACCOUNT_EMAIL_KEY = 'lq_last_account_email_v1';

interface ExtendedContentPack {
  extendedStories: StoryItem[];
  moreStories: StoryItem[];
  scientificLiteraryTexts: StoryItem[];
  extendedGrammar: GrammarLesson[];
  foundationGrammar: GrammarLesson[];
}

const EMPTY_EXTENDED_CONTENT: ExtendedContentPack = {
  extendedStories: [],
  moreStories: [],
  scientificLiteraryTexts: [],
  extendedGrammar: [],
  foundationGrammar: [],
};

function isAcademicLibraryItem(item: Pick<StoryItem, 'genre'>): boolean {
  return item.genre === 'scientific' || item.genre === 'literary';
}

function mergeAcademicLibraryTexts(
  builtInTexts: StoryItem[],
  customItems: StoryItem[],
  hiddenIds: string[] = []
): StoryItem[] {
  const hiddenSet = new Set(hiddenIds);
  const builtInIds = new Set(builtInTexts.map((item) => item.id));
  const customAcademic = customItems.filter(isAcademicLibraryItem);
  const overrideMap = new Map<string, StoryItem>();
  const standaloneCustom: StoryItem[] = [];

  for (const item of customAcademic) {
    if (builtInIds.has(item.id)) {
      overrideMap.set(item.id, item);
    } else if (!hiddenSet.has(item.id)) {
      standaloneCustom.push(item);
    }
  }

  const mergedBuiltIns = builtInTexts
    .filter((item) => !hiddenSet.has(item.id))
    .map((item) => overrideMap.get(item.id) ?? item);

  return [...standaloneCustom, ...mergedBuiltIns];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    loadStorage<'light' | 'dark'>(STORAGE_KEYS.theme, 'light')
  );
  const [appTheme, setAppTheme] = useState<AppThemeId>(() =>
    normalizeAppThemeId(loadStorage<string>(STORAGE_KEYS.appTheme, DEFAULT_APP_THEME_ID))
  );
  const [themePopoverOpen, setThemePopoverOpen] = useState(false);
  const themePopoverRef = useRef<HTMLDivElement | null>(null);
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
  const [widgetTheme, setWidgetTheme] = useState<WidgetThemeId>(() => getSavedWidgetTheme());
  const [widgetCustomColor, setWidgetCustomColor] = useState<string | null>(() =>
    getSavedWidgetCustomColor()
  );
  const [widgetSource, setWidgetSource] = useState<WidgetDeckSource>(() =>
    getSavedWidgetDeckSource()
  );
  const [widgetNotice, setWidgetNotice] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountUser, setAccountUser] = useState<AccountUserSummary | null>(null);
  const [accountReady, setAccountReady] = useState(false);

  const [customVocab, setCustomVocab] = useState<VocabItem[]>(() =>
    loadStorage<VocabItem[]>(STORAGE_KEYS.customVocab, [])
  );
  const [customVocabCategories, setCustomVocabCategories] = useState<string[]>(() =>
    loadStorage<string[]>(STORAGE_KEYS.customVocabCategories, [])
  );
  const [vocabCategoryOverrides, setVocabCategoryOverrides] = useState<Record<string, string>>(() =>
    loadStorage<Record<string, string>>(STORAGE_KEYS.vocabCategoryOverrides, {})
  );
  const [customSlangs, setCustomSlangs] = useState<SlangItem[]>(() =>
    loadStorage<SlangItem[]>(STORAGE_KEYS.customSlangs, [])
  );
  const [customVerbs, setCustomVerbs] = useState<VerbEntry[]>(() =>
    loadStorage<VerbEntry[]>(STORAGE_KEYS.customVerbs, [])
      .filter((v): v is VerbEntry => Boolean(v && typeof v === 'object' && typeof v.infinitive === 'string'))
      .map(normalizeVerbEntry)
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
  const [learnedVocabIds, setLearnedVocabIds] = useState<string[]>(() =>
    loadStorage<string[]>(STORAGE_KEYS.learnedVocabIds, [])
  );
  const [learnedSlangIds, setLearnedSlangIds] = useState<string[]>(() =>
    loadStorage<string[]>(STORAGE_KEYS.learnedSlangIds, [])
  );
  const [learnedVerbInfinitives, setLearnedVerbInfinitives] = useState<string[]>(() =>
    loadStorage<string[]>(STORAGE_KEYS.learnedVerbInfinitives, [])
  );
  const [savedDialogues, setSavedDialogues] = useState<SavedDialogue[]>(() =>
    loadStorage<SavedDialogue[]>(STORAGE_KEYS.savedDialogues, INITIAL_DIALOGUES)
  );
  const [savedAiChats, setSavedAiChats] = useState<SavedAiConversation[]>(() =>
    loadStorage<SavedAiConversation[]>(STORAGE_KEYS.savedAiChats, [])
  );
  const [savedClips, setSavedClips] = useState<SavedAudioClip[]>(() =>
    loadStorage<SavedAudioClip[]>(STORAGE_KEYS.savedClips, [])
  );
  const [mistakes, setMistakes] = useState<MistakeEntry[]>(() =>
    loadStorage<MistakeEntry[]>(STORAGE_KEYS.mistakes, [])
  );
  const [stats, setStats] = useState<UserStats>(() => loadStatsStorage());

  const [toastError, setToastError] = useState<string | null>(null);
  const [speedPopoverOpen, setSpeedPopoverOpen] = useState(false);
  const speedPopoverRef = useRef<HTMLDivElement | null>(null);

  // Global Word Lookup Modal State
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupExampleLoading, setLookupExampleLoading] = useState(false);
  const [selectedWordInfo, setSelectedWordInfo] = useState<WordLookupResult | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupSource, setLookupSource] = useState<string>('Lingua Quest');
  const lastTapRef = useRef<{ cleanWord: string; contextSentence: string; sourceLabel?: string } | null>(null);
  const lookupRequestSeqRef = useRef(0);

  const t = useMemo(() => getUiStrings(uiLang), [uiLang]);
  const userLevel = useMemo(
    () => resolveUserLevel(stats.currentLevel, stats.xp),
    [stats.currentLevel, stats.xp]
  );

  const [savedWritings, setSavedWritings] = useState<SavedWritingEntry[]>(() =>
    loadStorage<SavedWritingEntry[]>(STORAGE_KEYS.savedWritings, [])
  );
  const [extendedData, setExtendedData] = useState<ExtendedContentPack>(EMPTY_EXTENDED_CONTENT);
  const extendedDataPromiseRef = useRef<Promise<ExtendedContentPack> | null>(null);
  const hydratedUidRef = useRef<string | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const lastSyncedSignatureRef = useRef<string>('');

  const ensureExtendedContentLoaded = useCallback((): Promise<ExtendedContentPack> => {
    if (extendedDataPromiseRef.current) return extendedDataPromiseRef.current;
    extendedDataPromiseRef.current = Promise.all([
      import('./data/extendedStories'),
      import('./data/moreStories'),
      import('./data/scientificLiteraryTexts'),
      import('./data/grammarExtended'),
      import('./data/grammarFoundations'),
    ])
      .then(([extStoriesMod, moreStoriesMod, sciLitMod, extGrammarMod, foundGrammarMod]) => {
        const loaded: ExtendedContentPack = {
          extendedStories: extStoriesMod.EXTENDED_STORIES,
          moreStories: moreStoriesMod.MORE_STORIES,
          scientificLiteraryTexts: sciLitMod.SCIENTIFIC_LITERARY_TEXTS,
          extendedGrammar: extGrammarMod.EXTENDED_GRAMMAR_LESSONS,
          foundationGrammar: foundGrammarMod.FOUNDATION_GRAMMAR_LESSONS,
        };
        setExtendedData(loaded);
        return loaded;
      })
      .catch(() => {
        extendedDataPromiseRef.current = null;
        return EMPTY_EXTENDED_CONTENT;
      });
    return extendedDataPromiseRef.current;
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void ensureExtendedContentLoaded();
    }, 220);
    return () => window.clearTimeout(timer);
  }, [ensureExtendedContentLoaded]);

  useEffect(() => {
    if (settingsOpen || activeTab !== 'home') {
      void ensureExtendedContentLoaded();
    }
  }, [settingsOpen, activeTab, ensureExtendedContentLoaded]);

  const currentSnapshotCore = useMemo(
    () => ({
      version: 1 as const,
      customVocab,
      customVocabCategories,
      vocabCategoryOverrides,
      customSlangs,
      customVerbs,
      customGrammar,
      customStories,
      hiddenVocabIds,
      hiddenSlangIds,
      hiddenGrammarIds,
      hiddenStoryIds,
      learnedVocabIds,
      learnedSlangIds,
      learnedVerbInfinitives,
      savedDialogues,
      savedAiChats,
      savedClips,
      savedWritings,
      mistakes,
      stats,
      theme,
      uiLanguage: uiLang,
      playbackRate,
      mascot,
    }),
    [
      customVocab,
      customVocabCategories,
      vocabCategoryOverrides,
      customSlangs,
      customVerbs,
      customGrammar,
      customStories,
      hiddenVocabIds,
      hiddenSlangIds,
      hiddenGrammarIds,
      hiddenStoryIds,
      learnedVocabIds,
      learnedSlangIds,
      learnedVerbInfinitives,
      savedDialogues,
      savedAiChats,
      savedClips,
      savedWritings,
      mistakes,
      stats,
      theme,
      uiLang,
      playbackRate,
      mascot,
    ]
  );

  const buildCurrentSnapshot = useCallback(
    (): UserAccountSnapshot => ({
      ...currentSnapshotCore,
      updatedAt: new Date().toISOString(),
    }),
    [currentSnapshotCore]
  );

  const latestSnapshotRef = useRef<UserAccountSnapshot | null>(null);
  if (latestSnapshotRef.current === null) {
    latestSnapshotRef.current = {
      ...currentSnapshotCore,
      updatedAt: new Date().toISOString(),
    };
  }
  useEffect(() => {
    latestSnapshotRef.current = buildCurrentSnapshot();
  }, [buildCurrentSnapshot]);

  const applySnapshotToApp = useCallback((snapshot: UserAccountSnapshot) => {
    const clean = sanitizeAccountSnapshot(snapshot, INITIAL_DIALOGUES);
    const normalizedVerbs = clean.customVerbs.map(normalizeVerbEntry);

    setCustomVocab(clean.customVocab);
    setCustomVocabCategories(clean.customVocabCategories);
    setVocabCategoryOverrides(clean.vocabCategoryOverrides);
    setCustomSlangs(clean.customSlangs);
    setCustomVerbs(normalizedVerbs);
    setCustomGrammar(clean.customGrammar);
    setCustomStories(clean.customStories);
    setHiddenVocabIds(clean.hiddenVocabIds);
    setHiddenSlangIds(clean.hiddenSlangIds);
    setHiddenGrammarIds(clean.hiddenGrammarIds);
    setHiddenStoryIds(clean.hiddenStoryIds);
    setLearnedVocabIds(clean.learnedVocabIds);
    setLearnedSlangIds(clean.learnedSlangIds);
    setLearnedVerbInfinitives(clean.learnedVerbInfinitives);
    setSavedDialogues(clean.savedDialogues);
    setSavedAiChats(clean.savedAiChats);
    setSavedClips(clean.savedClips);
    setSavedWritings(clean.savedWritings);
    setMistakes(clean.mistakes);
    setStats(clean.stats);
    if (clean.theme) setTheme(clean.theme);
    if (clean.uiLanguage) setUiLang(clean.uiLanguage);
    if (typeof clean.playbackRate === 'number') {
      setPlaybackRateState(setPlaybackRate(clean.playbackRate));
    }

    saveStorage(STORAGE_KEYS.customVocab, clean.customVocab);
    saveStorage(STORAGE_KEYS.customVocabCategories, clean.customVocabCategories);
    saveStorage(STORAGE_KEYS.vocabCategoryOverrides, clean.vocabCategoryOverrides);
    saveStorage(STORAGE_KEYS.customSlangs, clean.customSlangs);
    saveStorage(STORAGE_KEYS.customVerbs, normalizedVerbs);
    saveStorage(STORAGE_KEYS.customGrammar, clean.customGrammar);
    saveStorage(STORAGE_KEYS.customStories, clean.customStories);
    saveStorage(STORAGE_KEYS.hiddenVocabIds, clean.hiddenVocabIds);
    saveStorage(STORAGE_KEYS.hiddenSlangIds, clean.hiddenSlangIds);
    saveStorage(STORAGE_KEYS.hiddenGrammarIds, clean.hiddenGrammarIds);
    saveStorage(STORAGE_KEYS.hiddenStoryIds, clean.hiddenStoryIds);
    saveStorage(STORAGE_KEYS.learnedVocabIds, clean.learnedVocabIds);
    saveStorage(STORAGE_KEYS.learnedSlangIds, clean.learnedSlangIds);
    saveStorage(STORAGE_KEYS.learnedVerbInfinitives, clean.learnedVerbInfinitives);
    saveStorage(STORAGE_KEYS.savedDialogues, clean.savedDialogues);
    saveStorage(STORAGE_KEYS.savedAiChats, clean.savedAiChats);
    saveStorage(STORAGE_KEYS.savedClips, clean.savedClips);
    saveStorage(STORAGE_KEYS.savedWritings, clean.savedWritings);
    saveStorage(STORAGE_KEYS.mistakes, clean.mistakes);
    saveStorage(STORAGE_KEYS.stats, clean.stats);
    window.dispatchEvent(new CustomEvent('lq-account-data-hydrated'));
  }, []);

  useEffect(() => {
    const onSavedWritingsChanged = () => {
      setSavedWritings(loadStorage<SavedWritingEntry[]>(STORAGE_KEYS.savedWritings, []));
    };
    window.addEventListener('lq-saved-writings-changed', onSavedWritingsChanged);
    return () => window.removeEventListener('lq-saved-writings-changed', onSavedWritingsChanged);
  }, []);

  // Authentication is optional: guests can keep using the app. Built-in server
  // auth restores a valid HttpOnly session automatically after app reloads.
  useEffect(() => {
    if (!isAccountAuthConfigured()) {
      setAccountReady(true);
      return;
    }
    try {
      return observeAccountAuth(
        (user) => {
          setAccountUser(user);
          setAccountReady(true);
        },
        () => setAccountReady(true)
      );
    } catch {
      setAccountReady(true);
      return;
    }
  }, []);

  // Hydrate and merge server-stored user data on login / session restore without wiping
  // local/per-email data when switching to a newly published server URL
  useEffect(() => {
    const uid = accountUser?.uid;
    const email = accountUser?.email ?? null;
    if (!uid) {
      hydratedUidRef.current = null;
      if (syncTimerRef.current) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      return;
    }

    let cancelled = false;
    hydratedUidRef.current = null;

    void (async () => {
      try {
        const remote = await fetchAccountAppData();
        if (cancelled) return;
        const lastUid = loadStorage<string>(LAST_ACCOUNT_UID_KEY, '');
        const lastEmail = loadStorage<string>(LAST_ACCOUNT_EMAIL_KEY, '');
        const local = latestSnapshotRef.current ?? buildCurrentSnapshot();
        const vault = loadAccountVaultSnapshot(email, INITIAL_DIALOGUES);
        const sanitizedRemote = remote ? sanitizeAccountSnapshot(remote, INITIAL_DIALOGUES) : null;

        const resolution = resolveHydratedAccountSnapshot({
          uid,
          email,
          lastUid,
          lastEmail,
          local,
          vault,
          remote: sanitizedRemote,
          defaultDialogues: INITIAL_DIALOGUES,
        });

        if (resolution.shouldApplyToApp) {
          applySnapshotToApp(resolution.snapshot);
        }
        saveAccountVaultSnapshot(email, resolution.snapshot);
        saveStorage(LAST_ACCOUNT_UID_KEY, resolution.nextLastUid);
        if (resolution.nextLastEmail) {
          saveStorage(LAST_ACCOUNT_EMAIL_KEY, resolution.nextLastEmail);
        }
        const { updatedAt: _u, ...hydratedCore } = resolution.snapshot;
        lastSyncedSignatureRef.current = `${uid}:${JSON.stringify(hydratedCore)}`;
        hydratedUidRef.current = uid;
        if (resolution.shouldPushToRemote) {
          void saveAccountAppData(resolution.snapshot).catch(() => undefined);
        }
      } catch {
        if (!cancelled) {
          hydratedUidRef.current = uid;
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [accountUser?.uid, accountUser?.email, applySnapshotToApp, buildCurrentSnapshot]);

  // Debounced auto-save (>= 1s) to cloud/server + per-email local device vault whenever user edits data
  useEffect(() => {
    const uid = accountUser?.uid;
    const email = accountUser?.email;
    const snapNow = buildCurrentSnapshot();
    latestSnapshotRef.current = snapNow;
    if (email) {
      saveAccountVaultSnapshot(email, snapNow);
    }
    if (!uid || hydratedUidRef.current !== uid) return;
    const { updatedAt: _ignored, ...currentCore } = snapNow;
    const nextSignature = `${uid}:${JSON.stringify(currentCore)}`;
    if (nextSignature === lastSyncedSignatureRef.current) return;

    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      syncTimerRef.current = null;
      const snap = latestSnapshotRef.current ?? buildCurrentSnapshot();
      const { updatedAt: _u2, ...snapCore } = snap;
      const sig = `${uid}:${JSON.stringify(snapCore)}`;
      if (sig === lastSyncedSignatureRef.current) return;
      if (email) saveAccountVaultSnapshot(email, snap);
      void saveAccountAppData(snap)
        .then(() => {
          lastSyncedSignatureRef.current = sig;
        })
        .catch(() => undefined);
    }, 1200);
    return () => {
      if (syncTimerRef.current) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
    };
  }, [
    accountUser?.uid,
    accountUser?.email,
    buildCurrentSnapshot,
  ]);

  useEffect(() => {
    if (!speedPopoverOpen) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (speedPopoverRef.current && !speedPopoverRef.current.contains(e.target as Node)) {
        setSpeedPopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSpeedPopoverOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [speedPopoverOpen]);

  useEffect(() => {
    if (!themePopoverOpen) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (themePopoverRef.current && !themePopoverRef.current.contains(e.target as Node)) {
        setThemePopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setThemePopoverOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [themePopoverOpen]);

  const activeThemeMeta = getAppThemeMeta(appTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    saveStorage(STORAGE_KEYS.theme, theme);

    if (appTheme === DEFAULT_APP_THEME_ID) {
      root.removeAttribute('data-app-theme');
    } else {
      root.setAttribute('data-app-theme', appTheme);
    }
    saveStorage(STORAGE_KEYS.appTheme, appTheme);

    const meta = getAppThemeMeta(appTheme);
    root.style.backgroundColor = theme === 'dark' ? meta.canvasDark : meta.canvasLight;

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute(
        'content',
        theme === 'dark' ? meta.themeColorDark : meta.themeColorLight
      );
    }

    try {
      if (Capacitor.isNativePlatform()) {
        void SystemBars.setStyle({
          style: theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
        }).catch(() => undefined);
      }
    } catch {
      // Ignore SystemBars native call errors on unsupported WebViews
    }
  }, [theme, appTheme]);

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
  useEffect(() => {
    return subscribePlaybackRate((nextRate) => {
      setPlaybackRateState((prev) => (Math.abs(prev - nextRate) > 0.001 ? nextRate : prev));
    });
  }, []);
  useEffect(() => {
    if (!isAndroidWidgetNativeAvailable()) return;
    const currentAllVocab = [
      ...customVocab,
      ...INITIAL_VOCAB.filter((item) => !hiddenVocabIds.includes(item.id)),
      ...EXPANDED_VOCAB.filter((item) => !hiddenVocabIds.includes(item.id)),
    ];
    const currentAllGrammar = [
      ...customGrammar,
      ...INITIAL_GRAMMAR_LESSONS.filter((item) => !hiddenGrammarIds.includes(item.id)),
      ...extendedData.extendedGrammar.filter((item) => !hiddenGrammarIds.includes(item.id)),
      ...extendedData.foundationGrammar.filter((item) => !hiddenGrammarIds.includes(item.id)),
    ];
    void syncFlashcardWidgetCards({
      vocab: currentAllVocab,
      grammar: currentAllGrammar,
      userLevel,
      learnedVocabIds,
      completedLessons: stats.completedLessons,
      source: widgetSource,
      theme: widgetTheme,
      customColorHex: widgetCustomColor,
    });
  }, [
    customVocab,
    hiddenVocabIds,
    customGrammar,
    hiddenGrammarIds,
    extendedData.extendedGrammar,
    extendedData.foundationGrammar,
    userLevel,
    learnedVocabIds,
    stats.completedLessons,
    widgetSource,
    widgetTheme,
    widgetCustomColor,
  ]);
  useEffect(() => saveStorage(STORAGE_KEYS.customVocab, customVocab), [customVocab]);
  useEffect(
    () => saveStorage(STORAGE_KEYS.customVocabCategories, customVocabCategories),
    [customVocabCategories]
  );
  useEffect(
    () => saveStorage(STORAGE_KEYS.vocabCategoryOverrides, vocabCategoryOverrides),
    [vocabCategoryOverrides]
  );
  useEffect(() => saveStorage(STORAGE_KEYS.customSlangs, customSlangs), [customSlangs]);
  useEffect(() => saveStorage(STORAGE_KEYS.customVerbs, customVerbs), [customVerbs]);
  useEffect(() => saveStorage(STORAGE_KEYS.customGrammar, customGrammar), [customGrammar]);
  useEffect(() => saveStorage(STORAGE_KEYS.customStories, customStories), [customStories]);
  useEffect(() => saveStorage(STORAGE_KEYS.hiddenVocabIds, hiddenVocabIds), [hiddenVocabIds]);
  useEffect(() => saveStorage(STORAGE_KEYS.hiddenSlangIds, hiddenSlangIds), [hiddenSlangIds]);
  useEffect(() => saveStorage(STORAGE_KEYS.hiddenGrammarIds, hiddenGrammarIds), [hiddenGrammarIds]);
  useEffect(() => saveStorage(STORAGE_KEYS.hiddenStoryIds, hiddenStoryIds), [hiddenStoryIds]);
  useEffect(() => saveStorage(STORAGE_KEYS.learnedVocabIds, learnedVocabIds), [learnedVocabIds]);
  useEffect(() => saveStorage(STORAGE_KEYS.learnedSlangIds, learnedSlangIds), [learnedSlangIds]);
  useEffect(
    () => saveStorage(STORAGE_KEYS.learnedVerbInfinitives, learnedVerbInfinitives),
    [learnedVerbInfinitives]
  );
  useEffect(() => saveStorage(STORAGE_KEYS.savedDialogues, savedDialogues), [savedDialogues]);
  useEffect(() => saveStorage(STORAGE_KEYS.savedAiChats, savedAiChats), [savedAiChats]);
  useEffect(() => saveStorage(STORAGE_KEYS.savedClips, savedClips), [savedClips]);
  useEffect(() => saveStorage(STORAGE_KEYS.mistakes, mistakes), [mistakes]);
  useEffect(() => saveStorage(STORAGE_KEYS.stats, stats), [stats]);

  const pendingMistakesCount = useMemo(
    () => mistakes.reduce((acc, item) => acc + (item.reviewed ? 0 : 1), 0),
    [mistakes]
  );

  const navItems = useMemo<Array<{ id: AppTab; label: string; shortLabel: string; icon: React.ReactNode }>>(
    () => [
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
      {
        id: 'mistakes',
        label: t.nav.mistakes,
        shortLabel: t.nav.mistakesShort,
        icon: <BookOpenCheck className="h-4.5 w-4.5" />,
      },
    ],
    [t]
  );
  const allStoredVocab = useMemo(
    () => [...customVocab, ...INITIAL_VOCAB, ...EXPANDED_VOCAB],
    [customVocab]
  );
  const allVocab = useMemo(() => [
    ...customVocab,
    ...INITIAL_VOCAB.filter((item) => !hiddenVocabIds.includes(item.id)),
    ...EXPANDED_VOCAB.filter((item) => !hiddenVocabIds.includes(item.id)),
  ].map((item) =>
    vocabCategoryOverrides[item.id]
      ? { ...item, category: vocabCategoryOverrides[item.id] }
      : item
  ), [customVocab, hiddenVocabIds, vocabCategoryOverrides]);
  const allSlangs = useMemo(() => [
    ...customSlangs,
    ...INITIAL_SLANGS.filter((item) => !hiddenSlangIds.includes(item.id)),
    ...EXPANDED_SLANGS.filter((item) => !hiddenSlangIds.includes(item.id)),
  ], [customSlangs, hiddenSlangIds]);
  const allVerbs = useMemo(() => [
    ...customVerbs,
    ...INITIAL_VERBS.filter(
      (item) =>
        !customVerbs.some((cv) => cv.infinitive.toLowerCase() === item.infinitive.toLowerCase())
    ),
    ...EXPANDED_VERBS.filter(
      (item) =>
        !customVerbs.some((cv) => cv.infinitive.toLowerCase() === item.infinitive.toLowerCase()) &&
        !INITIAL_VERBS.some((base) => base.infinitive.toLowerCase() === item.infinitive.toLowerCase())
    ),
  ], [customVerbs]);
  const allGrammar = useMemo(() => [
    ...customGrammar,
    ...INITIAL_GRAMMAR_LESSONS.filter((item) => !hiddenGrammarIds.includes(item.id)),
    ...extendedData.extendedGrammar.filter((item) => !hiddenGrammarIds.includes(item.id)),
    ...extendedData.foundationGrammar.filter((item) => !hiddenGrammarIds.includes(item.id)),
  ], [customGrammar, hiddenGrammarIds, extendedData.extendedGrammar, extendedData.foundationGrammar]);
  // Memoize the larger library collections so unrelated state updates do not rebuild them.
  const allStories = useMemo(() => {
    const storyById = new Map<string, StoryItem>();
    for (const story of [
      ...INITIAL_STORIES,
      ...extendedData.extendedStories,
      ...extendedData.moreStories,
      ...customStories.filter((item) => !isAcademicLibraryItem(item)),
    ]) {
      storyById.set(story.id, story);
    }
    return Array.from(storyById.values()).filter((item) => !hiddenStoryIds.includes(item.id));
  }, [customStories, hiddenStoryIds, extendedData.extendedStories, extendedData.moreStories]);
  const allAcademicTexts = useMemo(
    () =>
      mergeAcademicLibraryTexts(
        extendedData.scientificLiteraryTexts,
        customStories,
        hiddenStoryIds
      ),
    [extendedData.scientificLiteraryTexts, customStories, hiddenStoryIds]
  );
  const allKnownLibraryItems = useMemo(
    () => [
      ...INITIAL_STORIES,
      ...extendedData.extendedStories,
      ...extendedData.moreStories,
      ...extendedData.scientificLiteraryTexts,
      ...customStories,
    ],
    [
      extendedData.extendedStories,
      extendedData.moreStories,
      extendedData.scientificLiteraryTexts,
      customStories,
    ]
  );

  const customCounts = useMemo(
    () => ({
      vocab: customVocab.length,
      grammar: customGrammar.length,
      stories: customStories.length,
    }),
    [customVocab.length, customGrammar.length, customStories.length]
  );

  const handleOpenSettings = useCallback(() => {
    playSfx('pop');
    setSettingsOpen(true);
  }, []);

  const handleImportVocabItems = (items: VocabItem[]): number => {
    const seen = new Set(allStoredVocab.map((item) => normalizeSpanishEntry(item.es)));
    const accepted = items.filter((item) => {
      const key = normalizeSpanishEntry(item.es);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (accepted.length > 0) setCustomVocab((prev) => [...accepted, ...prev]);
    return accepted.length;
  };

  const handleSelectTab = useCallback(
    (tab: AppTab) => {
      playSfx('pop');
      if (tab !== 'home') {
        void ensureExtendedContentLoaded();
      }
      setActiveTab(tab);
      setSelectedWordInfo(null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [ensureExtendedContentLoaded]
  );

  const handleChangeUserLevel = (nextLevel: CefrLevel) => {
    setStats((prev) => ({ ...prev, currentLevel: nextLevel }));
  };

  const handleSelectWidgetTheme = async (nextTheme: WidgetThemeId) => {
    playSfx('pop');
    setWidgetTheme(nextTheme);
    setWidgetCustomColor(null);
    await syncFlashcardWidgetTheme(nextTheme, true);
  };

  const handleSelectWidgetSource = async (nextSource: WidgetDeckSource) => {
    playSfx('pop');
    setWidgetSource(nextSource);
    setSavedWidgetDeckSource(nextSource);
    const count = await syncFlashcardWidgetCards({
      vocab: allVocab,
      grammar: allGrammar,
      userLevel,
      learnedVocabIds,
      completedLessons: stats.completedLessons,
      source: nextSource,
      theme: widgetTheme,
      customColorHex: widgetCustomColor,
    });
    if (isAndroidWidgetNativeAvailable()) {
      setWidgetNotice(
        uiLang === 'fa'
          ? `${count} فلش‌کارت روزانه برای سطح ${userLevel} با ویجت اندروید همگام‌سازی شد.`
          : `${count} daily flashcards synced with the Android widget for level ${userLevel}.`
      );
    } else {
      setWidgetNotice(
        uiLang === 'fa'
          ? 'تنظیمات کارت‌های روزانه ذخیره شد؛ ویجت واقعی صفحهٔ اصلی فقط در نسخهٔ نصب‌شدهٔ اندروید فعال می‌شود.'
          : 'Daily card settings saved. The real home-screen widget is available in the installed Android app only.'
      );
    }
  };

  const handlePinWidget = async () => {
    playSfx('pop');
    const result = await requestPinFlashcardWidget({
      vocab: allVocab,
      grammar: allGrammar,
      userLevel,
      learnedVocabIds,
      completedLessons: stats.completedLessons,
      source: widgetSource,
      theme: widgetTheme,
      customColorHex: widgetCustomColor,
    });
    if (result === 'pinned') {
      setWidgetNotice(
        uiLang === 'fa'
          ? 'پنجره افزودن ویجت باز شد؛ در صفحه سیستم گزینه Add را تأیید کنید تا کارت‌های روزانه روی صفحه گوشی قرار بگیرند.'
          : 'System widget pin prompt opened! Confirm to place daily flashcards on your home screen.'
      );
    } else if (result === 'unsupported') {
      setWidgetNotice(
        uiLang === 'fa'
          ? 'لانچر گوشی شما پین خودکار را نپذیرفت: انگشت را روی فضای خالی صفحه اصلی گوشی نگه دارید، بخش Widgets را باز کنید و ویجت «Lingua Quest» را روی صفحه بکشید.'
          : 'Long-press an empty space on your Android home screen → Widgets → drag Lingua Quest Flashcards onto your screen.'
      );
    } else {
      setWidgetNotice(
        uiLang === 'fa'
          ? 'ویجت صفحهٔ اصلی فقط در نسخهٔ نصب‌شدهٔ اندروید پشتیبانی می‌شود؛ در نسخهٔ وب یا iOS امکان افزودن ویجت واقعی وجود ندارد.'
          : 'The real home-screen widget is supported only in the installed Android app. Web and iOS cannot pin this widget.'
      );
    }
  };

  const findLocalSentenceTranslation = useCallback(
    (sentenceEs: string): string => {
      const cleanTarget = sentenceEs.trim().toLowerCase();
      if (!cleanTarget) return '';
      for (const story of [...allStories, ...allAcademicTexts]) {
        for (const para of story.paragraphs) {
          const pEs = para.es.trim().toLowerCase();
          if (pEs === cleanTarget || (cleanTarget.length >= 12 && pEs.includes(cleanTarget))) {
            return para.fa.trim();
          }
        }
      }
      for (const lesson of allGrammar) {
        for (const ex of lesson.examples) {
          if (ex.es.trim().toLowerCase() === cleanTarget && ex.fa.trim()) {
            return ex.fa.trim();
          }
        }
      }
      for (const v of allVocab) {
        if (v.exampleEs?.trim().toLowerCase() === cleanTarget && v.exampleFa?.trim()) {
          return v.exampleFa.trim();
        }
      }
      for (const s of allSlangs) {
        if (s.exampleEs?.trim().toLowerCase() === cleanTarget && s.exampleFa?.trim()) {
          return s.exampleFa.trim();
        }
      }
      return '';
    },
    [allStories, allAcademicTexts, allGrammar, allVocab, allSlangs]
  );

  const ensureExampleTranslation = useCallback(
    async (wordKey: string, result: WordLookupResult, requestSeq: number) => {
      const exampleEs = (result.exampleEs || '').trim();
      if (!exampleEs || (result.exampleFa && result.exampleFa.trim())) {
        if (requestSeq === lookupRequestSeqRef.current) {
          setLookupExampleLoading(false);
        }
        return;
      }

      const localFa = findLocalSentenceTranslation(exampleEs);
      if (localFa) {
        if (requestSeq !== lookupRequestSeqRef.current) return;
        setSelectedWordInfo((curr) =>
          curr && curr.word === wordKey && !curr.exampleFa?.trim()
            ? { ...curr, exampleFa: localFa }
            : curr
        );
        setLookupExampleLoading(false);
        return;
      }

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        if (requestSeq === lookupRequestSeqRef.current) {
          setLookupExampleLoading(false);
        }
        return;
      }

      setLookupExampleLoading(true);
      try {
        const tr = await safeFetchJson<{ translation?: string }>(
          '/api/translate',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: exampleEs, targetLang: 'fa' }),
          },
          ''
        );
        if (requestSeq !== lookupRequestSeqRef.current) return;
        const translated = (tr.translation || '').trim();
        if (translated) {
          setSelectedWordInfo((curr) =>
            curr && curr.word === wordKey && !curr.exampleFa?.trim()
              ? { ...curr, exampleFa: translated }
              : curr
          );
        }
      } catch {
        // Non-fatal fallback
      } finally {
        if (requestSeq === lookupRequestSeqRef.current) {
          setLookupExampleLoading(false);
        }
      }
    },
    [findLocalSentenceTranslation]
  );

  const handleTapWord = useCallback(
    async (cleanWord: string, contextSentence: string, sourceLabel?: string) => {
      void ensureExtendedContentLoaded();
      const normalized = cleanWord.trim();
      if (!normalized) return;
      const requestSeq = ++lookupRequestSeqRef.current;
      lastTapRef.current = { cleanWord: normalized, contextSentence, sourceLabel };
      playSfx('pop');
      setLookupError(null);
      setLookupExampleLoading(false);
      setLookupSource(sourceLabel || 'Lingua Quest');

      const lower = normalized.toLowerCase();
      const candidateForms = Array.from(
        new Set([
          lower,
          ...(lower.endsWith('es') && lower.length > 4 ? [lower.slice(0, -2)] : []),
          ...(lower.endsWith('s') && lower.length > 3 ? [lower.slice(0, -1)] : []),
        ])
      );
      const ctxTrim = contextSentence.trim();
      const localCtxFa = ctxTrim ? findLocalSentenceTranslation(ctxTrim) : '';

      const dictMatch = candidateForms
        .map((c) => INSTANT_SPANISH_DICT[c])
        .find(Boolean);
      if (dictMatch) {
        setLookupLoading(false);
        const info: WordLookupResult =
          ctxTrim && localCtxFa
            ? { ...dictMatch, word: normalized, exampleEs: ctxTrim, exampleFa: localCtxFa }
            : { ...dictMatch, word: normalized };
        setSelectedWordInfo(info);
        void ensureExampleTranslation(info.word, info, requestSeq);
        return;
      }

      const vocabMatch = allVocab.find((v) =>
        candidateForms.includes(v.es.toLowerCase())
      );
      if (vocabMatch) {
        setLookupLoading(false);
        const useCtx = Boolean(ctxTrim && ctxTrim.toLowerCase() !== normalized.toLowerCase());
        const info: WordLookupResult = {
          word: normalized,
          lemma: vocabMatch.es,
          partOfSpeech: vocabMatch.category,
          persianMeaning: vocabMatch.fa,
          pronunciation: vocabMatch.pronunciation,
          exampleEs: useCtx ? ctxTrim : vocabMatch.exampleEs,
          exampleFa: useCtx ? localCtxFa : vocabMatch.exampleFa,
        };
        setSelectedWordInfo(info);
        void ensureExampleTranslation(info.word, info, requestSeq);
        return;
      }

      const slangMatch = allSlangs.find((s) => candidateForms.includes(s.es.toLowerCase()));
      if (slangMatch) {
        setLookupLoading(false);
        const info: WordLookupResult = {
          word: slangMatch.es,
          lemma: slangMatch.es,
          partOfSpeech: 'اصطلاح اسپانیا',
          persianMeaning: slangMatch.fa,
          pronunciation: slangMatch.pronunciation,
          exampleEs: slangMatch.exampleEs,
          exampleFa: slangMatch.exampleFa,
        };
        setSelectedWordInfo(info);
        void ensureExampleTranslation(info.word, info, requestSeq);
        return;
      }

      // Match against verb infinitives and conjugated tense tables
      for (const verb of allVerbs) {
        if (verb.infinitive.toLowerCase() === lower) {
          setLookupLoading(false);
          const presentEx = verb.exampleSentences?.Presente;
          const info: WordLookupResult = {
            word: normalized,
            lemma: verb.infinitive,
            partOfSpeech: `فعل (${verb.type})`,
            persianMeaning: verb.translationFa,
            pronunciation: '',
            exampleEs: ctxTrim || presentEx?.es || verb.infinitive,
            exampleFa: localCtxFa || presentEx?.fa || '',
          };
          setSelectedWordInfo(info);
          void ensureExampleTranslation(info.word, info, requestSeq);
          return;
        }
        for (const [tenseKey, forms] of Object.entries(verb.tenses)) {
          const matchedForm = forms?.find((f) =>
            f.form
              .toLowerCase()
              .split('/')
              .some((part) => part.trim() === lower)
          );
          if (matchedForm) {
            setLookupLoading(false);
            const tenseEx = verb.exampleSentences?.[tenseKey as keyof typeof verb.exampleSentences];
            const info: WordLookupResult = {
              word: normalized,
              lemma: verb.infinitive,
              partOfSpeech: `صرف فعل · ${tenseKey}`,
              persianMeaning: `${matchedForm.translationFa} (${verb.infinitive} = ${verb.translationFa})`,
              pronunciation: '',
              exampleEs: ctxTrim || tenseEx?.es || `${matchedForm.pronoun} ${matchedForm.form}`,
              exampleFa: localCtxFa || tenseEx?.fa || matchedForm.translationFa,
            };
            setSelectedWordInfo(info);
            void ensureExampleTranslation(info.word, info, requestSeq);
            return;
          }
        }
      }

      const storyGlossaryMatch = [...allStories, ...allAcademicTexts]
        .flatMap((st) => st.glossary)
        .find((g) => candidateForms.includes(g.word.toLowerCase()));
      if (storyGlossaryMatch) {
        setLookupLoading(false);
        const info: WordLookupResult = {
          word: normalized,
          lemma: storyGlossaryMatch.word,
          partOfSpeech: 'واژه داستان',
          persianMeaning: storyGlossaryMatch.meaningFa,
          pronunciation: storyGlossaryMatch.pronunciation || '',
          exampleEs: ctxTrim || storyGlossaryMatch.word,
          exampleFa: localCtxFa,
        };
        setSelectedWordInfo(info);
        void ensureExampleTranslation(info.word, info, requestSeq);
        return;
      }

      setLookupLoading(true);
      setSelectedWordInfo({
        word: normalized,
        lemma: normalized,
        partOfSpeech: '...',
        persianMeaning: '...',
        pronunciation: '',
        exampleEs: ctxTrim,
        exampleFa: localCtxFa,
      });

      try {
        const data = await safeFetchJson<WordLookupResult>(
          '/api/lookup-word',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ word: normalized, contextSentence: ctxTrim }),
          },
          'معنی کلمه دریافت نشد.'
        );
        if (requestSeq !== lookupRequestSeqRef.current) return;
        const resolved: WordLookupResult = {
          ...data,
          exampleEs: (data.exampleEs || ctxTrim || normalized).trim(),
          exampleFa: (data.exampleFa || localCtxFa || '').trim(),
        };
        setSelectedWordInfo(resolved);
        void ensureExampleTranslation(resolved.word, resolved, requestSeq);
      } catch (err) {
        if (requestSeq !== lookupRequestSeqRef.current) return;
        // Fallback to quick translation endpoint before showing lookup error
        try {
          const tr = await safeFetchJson<{ translation?: string }>(
            '/api/translate',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: normalized, targetLang: 'fa' }),
            },
            ''
          );
          if (requestSeq !== lookupRequestSeqRef.current) return;
          const meaningFa = (tr.translation || '').trim();
          if (meaningFa) {
            const resolved: WordLookupResult = {
              word: normalized,
              lemma: normalized,
              partOfSpeech: 'واژه اسپانیایی',
              persianMeaning: meaningFa,
              pronunciation: '',
              exampleEs: ctxTrim || normalized,
              exampleFa: localCtxFa,
            };
            setSelectedWordInfo(resolved);
            void ensureExampleTranslation(resolved.word, resolved, requestSeq);
            return;
          }
        } catch {
          // continue to error display
        }
        if (requestSeq !== lookupRequestSeqRef.current) return;
        setLookupError(normalizeClientErrorMessage(err, 'معنی کلمه دریافت نشد.'));
      } finally {
        if (requestSeq === lookupRequestSeqRef.current) {
          setLookupLoading(false);
        }
      }
    },
    [allVocab, allSlangs, allVerbs, allStories, allAcademicTexts, findLocalSentenceTranslation, ensureExampleTranslation, ensureExtendedContentLoaded]
  );

  const handleToggleLearnedVocab = useCallback((id: string) => {
    playSfx('correct');
    setLearnedVocabIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleToggleLearnedSlang = (id: string) => {
    playSfx('correct');
    setLearnedSlangIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleLearnedVerb = (infinitive: string) => {
    const key = infinitive.trim().toLowerCase();
    playSfx('correct');
    setLearnedVerbInfinitives((prev) =>
      prev.some((v) => v.trim().toLowerCase() === key)
        ? prev.filter((v) => v.trim().toLowerCase() !== key)
        : [...prev, key]
    );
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
      const awarded = prev.awardedGrammarIds ?? prev.completedLessons;
      const alreadyAwarded = awarded.includes(lessonId);
      playSfx(alreadyAwarded ? 'correct' : 'fanfare');
      return {
        ...prev,
        xp: alreadyAwarded ? prev.xp : prev.xp + 40,
        completedLessons: [...prev.completedLessons, lessonId],
        awardedGrammarIds: alreadyAwarded ? awarded : [...awarded, lessonId],
      };
    });
  };

  const handleToggleLessonLearned = (lessonId: string) => {
    setStats((prev) => {
      const isLearned = prev.completedLessons.includes(lessonId);
      if (isLearned) {
        playSfx('pop');
        const awarded = prev.awardedGrammarIds ?? prev.completedLessons;
        return {
          ...prev,
          completedLessons: prev.completedLessons.filter((id) => id !== lessonId),
          awardedGrammarIds: awarded,
        };
      }
      const awarded = prev.awardedGrammarIds ?? prev.completedLessons;
      const alreadyAwarded = awarded.includes(lessonId);
      playSfx(alreadyAwarded ? 'correct' : 'fanfare');
      return {
        ...prev,
        xp: alreadyAwarded ? prev.xp : prev.xp + 40,
        completedLessons: [...prev.completedLessons, lessonId],
        awardedGrammarIds: alreadyAwarded ? awarded : [...awarded, lessonId],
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
    const isBuiltInStory = [
      ...INITIAL_STORIES,
      ...extendedData.extendedStories,
      ...extendedData.moreStories,
      ...extendedData.scientificLiteraryTexts,
    ].some((story) => story.id === id);
    if (isBuiltInStory) {
      // Removing a replaced-cover override must also hide the underlying built-in story;
      // otherwise the original card reappears immediately after deleting its override.
      setCustomStories((prev) => prev.filter((story) => story.id !== id));
      setHiddenStoryIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    } else {
      setCustomStories((prev) => prev.filter((story) => story.id !== id));
    }
  };

  const handleAddVerbEntry = (entry: VerbEntry) => {
    const tagged: VerbEntry = { ...normalizeVerbEntry(entry), isCustom: true };
    setCustomVerbs((prev) => {
      const idx = prev.findIndex(
        (v) => v.infinitive.toLowerCase() === tagged.infinitive.toLowerCase()
      );
      if (idx >= 0) {
        const existing = prev[idx];
        const merged: VerbEntry = {
          ...existing,
          ...tagged,
          tenses: {
            ...normalizeVerbEntry(existing).tenses,
            ...tagged.tenses,
          },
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

  const handleAddVocabCategory = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setCustomVocabCategories((prev) =>
      prev.some((c) => c.toLowerCase() === clean.toLowerCase()) ? prev : [...prev, clean]
    );
  };

  const handleChangeVocabCategory = (vocabId: string, category: string) => {
    const clean = category.trim();
    if (!clean) return;
    playSfx('pop');
    handleAddVocabCategory(clean);
    if (customVocab.some((v) => v.id === vocabId)) {
      setCustomVocab((prev) =>
        prev.map((v) => (v.id === vocabId ? { ...v, category: clean } : v))
      );
    } else {
      setVocabCategoryOverrides((prev) => ({ ...prev, [vocabId]: clean }));
    }
  };

  const handleDeleteVerbEntry = (infinitive: string) => {
    playSfx('pop');
    setCustomVerbs((prev) =>
      prev.filter((v) => v.infinitive.toLowerCase() !== infinitive.toLowerCase())
    );
  };

  const handleLogMistake = useCallback((input: NewMistakeInput) => {
    setMistakes((prev) => upsertMistake(prev, input));
  }, []);

  const handleLogMistakes = useCallback((items: NewMistakeInput[]) => {
    if (!Array.isArray(items) || items.length === 0) return;
    setMistakes((prev) => upsertMistakesBatch(prev, items));
  }, []);

  const handleUpdateMistake = useCallback((id: string, patch: Partial<MistakeEntry>) => {
    setMistakes((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }, []);

  const handleToggleMistakeReviewed = useCallback((id: string) => {
    setMistakes((prev) =>
      prev.map((item) => (item.id === id ? { ...item, reviewed: !item.reviewed } : item))
    );
  }, []);

  const handleDeleteMistake = useCallback((id: string) => {
    setMistakes((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearReviewedMistakes = useCallback(() => {
    setMistakes((prev) => prev.filter((item) => !item.reviewed));
  }, []);

  const handleClearAllMistakes = useCallback(() => {
    setMistakes([]);
  }, []);

  return (
    <div className="min-h-dvh flex flex-col text-[#1B1230] dark:text-[#F3EFFD]">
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
            <stop offset="0%" stopColor={activeThemeMeta.navGradient[0]} />
            <stop offset="55%" stopColor={activeThemeMeta.navGradient[1]} />
            <stop offset="100%" stopColor={activeThemeMeta.navGradient[2]} />
          </linearGradient>
        </defs>
      </svg>

      {/* Compact Sticky Fantasy Top Bar */}
      <header
        data-theme-shell="header"
        className="sticky top-0 z-30 pt-safe px-safe border-b dark:shadow-[0_4px_24px_-8px_rgba(4,2,14,0.75)]"
      >
        <div className="max-w-7xl mx-auto h-14 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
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
                <span className="inline-flex items-center gap-1">
                  <span>{item.id === 'audio' ? item.label : item.shortLabel}</span>
                  {item.id === 'mistakes' && pendingMistakesCount > 0 && (
                    <span className="tabular-nums text-[10px] font-bold text-rose-700 dark:text-rose-300">
                      ({pendingMistakesCount})
                    </span>
                  )}
                </span>
              </button>
            ))}
          </nav>

          {/* Right Header Utilities: Speed Popover + Icon-only Settings Trigger */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setAccountOpen(true);
              }}
              aria-label={uiLang === 'fa' ? 'حساب کاربری' : uiLang === 'es' ? 'Cuenta' : 'Account'}
              title={accountUser?.email || (uiLang === 'fa' ? 'حساب کاربری' : 'Account')}
              className="relative min-h-[40px] min-w-[40px] px-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-300/80 dark:border-purple-700/80 bg-white/95 dark:bg-[#17112E] text-purple-900 dark:text-amber-300 hover:bg-purple-50 dark:hover:bg-purple-950/60 shadow-2xs transition-colors shrink-0"
            >
              {accountReady ? <UserRound className="h-4 w-4" /> : <LoaderCircle className="h-4 w-4 animate-spin" />}
              <span className="hidden sm:inline max-w-[112px] truncate text-[11px] font-bold">
                {accountUser
                  ? (accountUser.displayName || accountUser.email || (uiLang === 'fa' ? 'حساب من' : 'My account'))
                  : (uiLang === 'fa' ? 'ورود' : uiLang === 'es' ? 'Entrar' : 'Sign in')}
              </span>
              {accountUser && <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#17112E]" />}
            </button>

            <div ref={speedPopoverRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setSpeedPopoverOpen((o) => !o);
                }}
                title={t.home.speedTitle}
                aria-label={t.home.speedTitle}
                aria-expanded={speedPopoverOpen}
                className="min-h-[40px] px-2.5 inline-flex items-center gap-1.5 rounded-xl border border-purple-300/80 dark:border-purple-700/80 bg-white/95 dark:bg-[#17112E] text-purple-900 dark:text-amber-300 hover:bg-purple-50 dark:hover:bg-purple-950/60 shadow-2xs transition-colors text-xs font-bold"
              >
                <FastForward className="h-3.5 w-3.5 shrink-0" />
                <span dir="ltr" className="tabular-nums">
                  {playbackRate.toFixed(2)}×
                </span>
              </button>

              {speedPopoverOpen && (
                <div
                  className={`absolute top-12 ${
                    t.dir === 'rtl' ? 'left-0' : 'right-0'
                  } z-50 w-64 rounded-2xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-[#17112E] shadow-xl p-3.5 space-y-2.5`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-purple-950 dark:text-purple-100">
                    <span>{t.home.speedTitle}</span>
                    <span
                      dir="ltr"
                      className="text-xs font-extrabold text-purple-700 dark:text-amber-300 tabular-nums px-2 py-0.5 rounded-md bg-purple-100/70 dark:bg-purple-950/60"
                    >
                      {playbackRate.toFixed(2)}×
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={1.5}
                    step={0.05}
                    value={playbackRate}
                    onChange={(e) => setPlaybackRateState(Number(e.target.value))}
                    aria-label={t.home.speedTitle}
                    className="w-full accent-purple-700 dark:accent-amber-400 cursor-pointer h-2 bg-purple-100 dark:bg-[#221942] rounded-lg"
                  />
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-purple-300/80 font-medium">
                    <span>{t.home.speedSlow} (0.5×)</span>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('pop');
                        setPlaybackRateState(1.0);
                      }}
                      className="text-purple-700 dark:text-amber-300 font-bold hover:underline"
                    >
                      1.0×
                    </button>
                    <span>{t.home.speedFast} (1.5×)</span>
                  </div>
                </div>
              )}
            </div>

            <div ref={themePopoverRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setThemePopoverOpen((o) => !o);
                }}
                aria-label={
                  uiLang === 'fa'
                    ? 'انتخاب تم برنامه'
                    : uiLang === 'es'
                      ? 'Elegir tema'
                      : 'Choose theme'
                }
                title={
                  uiLang === 'fa'
                    ? `تم: ${activeThemeMeta.nameFa}`
                    : `Theme: ${activeThemeMeta.nameEn}`
                }
                aria-expanded={themePopoverOpen}
                className="min-h-[40px] min-w-[40px] px-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-300/80 dark:border-purple-700/80 bg-white/95 dark:bg-[#17112E] text-purple-900 dark:text-amber-300 hover:bg-purple-50 dark:hover:bg-purple-950/60 shadow-2xs transition-colors shrink-0"
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-white/90 shadow-2xs shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${activeThemeMeta.preview.primary} 0%, ${activeThemeMeta.preview.accent} 100%)`,
                  }}
                />
                <Palette className="h-4 w-4 shrink-0" />
              </button>

              {themePopoverOpen && (
                <div
                  dir={t.dir}
                  className={`absolute top-12 ${
                    t.dir === 'rtl' ? 'left-0' : 'right-0'
                  } z-50 w-72 rounded-2xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-[#17112E] shadow-xl p-3 space-y-2`}
                >
                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-purple-100 dark:border-purple-800/70">
                    <span className="text-xs font-extrabold text-purple-950 dark:text-white">
                      {uiLang === 'fa'
                        ? 'تم برنامه'
                        : uiLang === 'es'
                          ? 'Tema visual'
                          : 'App theme'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('pop');
                        setTheme((curr) => (curr === 'dark' ? 'light' : 'dark'));
                      }}
                      className="text-[11px] font-bold text-purple-700 dark:text-amber-300 hover:underline"
                    >
                      {theme === 'dark'
                        ? uiLang === 'fa'
                          ? 'حالت روز'
                          : 'Light'
                        : uiLang === 'fa'
                          ? 'حالت شب'
                          : 'Dark'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {APP_THEMES.map((item) => {
                      const active = appTheme === item.id;
                      const label =
                        uiLang === 'fa'
                          ? item.nameFa
                          : uiLang === 'es'
                            ? item.nameEs
                            : item.nameEn;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            playSfx('pop');
                            setAppTheme(item.id);
                          }}
                          aria-pressed={active}
                          className={`rounded-xl border px-2 py-2 flex items-center gap-2 text-start transition-colors ${
                            active
                              ? 'border-purple-600 dark:border-amber-400 bg-purple-50 dark:bg-[#1E1638] text-purple-950 dark:text-white'
                              : 'border-purple-200/70 dark:border-purple-800/70 hover:border-purple-400 text-slate-700 dark:text-purple-200'
                          }`}
                        >
                          <span
                            className="h-5 w-5 rounded-lg shrink-0 flex items-center justify-center shadow-2xs"
                            style={{
                              background: `linear-gradient(135deg, ${item.preview.primary} 0%, ${item.preview.secondary} 62%, ${item.preview.accent} 100%)`,
                            }}
                          >
                            {active && <Check className="h-3 w-3 text-white stroke-[3]" />}
                          </span>
                          <span className="text-[11px] font-bold leading-tight truncate">
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setSettingsOpen(true);
              }}
              aria-label={t.controls.settingsLabel}
              title={t.controls.settingsLabel}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-purple-300/80 dark:border-purple-700/80 bg-white/95 dark:bg-[#17112E] text-purple-900 dark:text-amber-300 hover:bg-purple-50 dark:hover:bg-purple-950/60 shadow-2xs transition-colors shrink-0"
            >
              <Settings className="h-4.5 w-4.5 shrink-0" />
            </button>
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

      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 pt-3 sm:pt-5 pb-main-safe lg:pb-10">
        <Suspense fallback={<div className="min-h-[220px] flex items-center justify-center text-sm text-purple-700 dark:text-purple-200">{uiLang === 'fa' ? 'در حال بارگذاری بخش…' : 'Loading section…'}</div>}>
        {activeTab === 'home' && (
          <HomeView
            uiLang={uiLang}
            stats={stats}
            userLevel={userLevel}
            vocab={allVocab}
            learnedVocabIds={learnedVocabIds}
            customCounts={customCounts}
            mistakesPendingCount={pendingMistakesCount}
            onNavigate={handleSelectTab}
            onToggleLearnedVocab={handleToggleLearnedVocab}
            onOpenSettings={handleOpenSettings}
            onTapWord={handleTapWord}
            onAudioError={setToastError}
          />
        )}

        {activeTab === 'games' && (
          <GamesView
            uiLang={uiLang}
            vocab={allVocab}
            savedVocab={allStoredVocab}
            slangs={allSlangs}
            grammar={allGrammar}
            verbs={allVerbs}
            learnedVocabIds={learnedVocabIds}
            learnedSlangIds={learnedSlangIds}
            learnedVerbInfinitives={learnedVerbInfinitives}
            completedLessons={stats.completedLessons}
            mascot={mascot}
            onEarnXp={handleEarnXp}
            onSaveWord={(item) => handleImportVocabItems([item])}
            onLogMistake={handleLogMistake}
            onLogMistakes={handleLogMistakes}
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
            learnedVocabIds={learnedVocabIds}
            learnedSlangIds={learnedSlangIds}
            learnedVerbInfinitives={learnedVerbInfinitives}
            hiddenCount={hiddenVocabIds.length + hiddenSlangIds.length}
            customCategories={customVocabCategories}
            onAddCategory={handleAddVocabCategory}
            onChangeVocabCategory={handleChangeVocabCategory}
            onToggleLearnedVocab={handleToggleLearnedVocab}
            onToggleLearnedSlang={handleToggleLearnedSlang}
            onToggleLearnedVerb={handleToggleLearnedVerb}
            onImportVocabItems={handleImportVocabItems}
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
            onToggleLessonLearned={handleToggleLessonLearned}
            onAddGrammarLesson={(lesson) => setCustomGrammar((prev) => [lesson, ...prev])}
            onDeleteLesson={handleDeleteGrammarLesson}
            onRestoreDefaults={() => {
              playSfx('pop');
              setHiddenGrammarIds([]);
            }}
            onLogMistake={handleLogMistake}
            onTapWord={handleTapWord}
            onAudioError={setToastError}
          />
        )}

        {activeTab === 'conversation' && (
          <ConversationView
            uiLang={uiLang}
            grammarLessons={allGrammar}
            savedDialogues={savedDialogues}
            savedAiChats={savedAiChats}
            onSaveDialogue={(d) => {
              playSfx('save');
              setSavedDialogues((prev) => [d, ...prev]);
            }}
            onDeleteDialogue={(id) => {
              playSfx('pop');
              setSavedDialogues((prev) => prev.filter((item) => item.id !== id));
            }}
            onSaveAiChat={(chat) => {
              playSfx('save');
              setSavedAiChats((prev) => [chat, ...prev]);
            }}
            onDeleteAiChat={(id) => {
              playSfx('pop');
              setSavedAiChats((prev) => prev.filter((item) => item.id !== id));
            }}
            onLogMistakes={handleLogMistakes}
            onTapWord={handleTapWord}
            onAudioError={setToastError}
          />
        )}

        {activeTab === 'audio' && (
          <AudioStudioView
            uiLang={uiLang}
            savedClips={savedClips}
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
            academicTexts={allAcademicTexts}
            knownLibraryItems={allKnownLibraryItems}
            hiddenCount={hiddenStoryIds.length}
            onAddStory={(story) => setCustomStories((prev) => [story, ...prev])}
            onUpdateStory={(story) => setCustomStories((prev) => {
              const alreadyCustom = prev.some((item) => item.id === story.id);
              return alreadyCustom
                ? prev.map((item) => item.id === story.id ? story : item)
                : [story, ...prev];
            })}
            onDeleteStory={handleDeleteStory}
            onRestoreDefaults={() => {
              playSfx('pop');
              setHiddenStoryIds([]);
            }}
            onLogMistakes={handleLogMistakes}
            onTapWord={handleTapWord}
            onAudioError={setToastError}
          />
        )}

        {activeTab === 'mistakes' && (
          <MistakesView
            uiLang={uiLang}
            mistakes={mistakes}
            onAddMistake={handleLogMistake}
            onUpdateMistake={handleUpdateMistake}
            onToggleReviewed={handleToggleMistakeReviewed}
            onDeleteMistake={handleDeleteMistake}
            onClearReviewed={handleClearReviewedMistakes}
            onClearAll={handleClearAllMistakes}
            onTapWord={handleTapWord}
            onAudioError={setToastError}
          />
        )}
        </Suspense>
      </main>

      {Boolean(selectedWordInfo) && (
        <Suspense fallback={null}>
          <WordLookupModal
            uiLang={uiLang}
            loading={lookupLoading}
            exampleLoading={lookupExampleLoading}
            error={lookupError}
            wordInfo={selectedWordInfo}
            sourceLabel={lookupSource}
            vocab={allVocab}
            slangs={allSlangs}
            verbs={allVerbs}
            onClose={() => {
              lookupRequestSeqRef.current += 1;
              setLookupLoading(false);
              setLookupExampleLoading(false);
              setLookupError(null);
              setSelectedWordInfo(null);
            }}
            onRetry={() => {
              const last = lastTapRef.current;
              if (last) {
                void handleTapWord(last.cleanWord, last.contextSentence, last.sourceLabel);
              }
            }}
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
        </Suspense>
      )}

      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal
            isOpen={settingsOpen}
            uiLang={uiLang}
            theme={theme}
            appTheme={appTheme}
            sfxOn={sfxOn}
            userLevel={userLevel}
            vocab={allVocab}
            grammar={allGrammar}
            learnedVocabIds={learnedVocabIds}
            completedLessons={stats.completedLessons}
            widgetTheme={widgetTheme}
            widgetSource={widgetSource}
            widgetCustomColor={widgetCustomColor}
            widgetNotice={widgetNotice}
            onClose={() => setSettingsOpen(false)}
            onChangeUiLang={setUiLang}
            onToggleTheme={() => setTheme((curr) => (curr === 'dark' ? 'light' : 'dark'))}
            onSelectAppTheme={setAppTheme}
            onToggleSfx={() => {
              const next = !sfxOn;
              setSfxEnabled(next);
              setSfxOn(next);
              if (next) playSfx('pop');
            }}
            onChangeUserLevel={handleChangeUserLevel}
            onSelectWidgetTheme={(nextTheme) => void handleSelectWidgetTheme(nextTheme)}
            onSelectWidgetCustomColor={(hex) => {
              setWidgetCustomColor(hex);
              setSavedWidgetCustomColor(hex);
              void syncFlashcardWidgetCustomColor(hex);
            }}
            onSelectWidgetSource={(nextSource) => void handleSelectWidgetSource(nextSource)}
            onPinWidget={() => void handlePinWidget()}
            onAudioError={setToastError}
          />
        </Suspense>
      )}

      {accountOpen && (
        <Suspense fallback={null}>
          <AccountModal
            isOpen={accountOpen}
            uiLang={uiLang}
            authReady={accountReady}
            user={accountUser}
            onClose={() => setAccountOpen(false)}
            onOpenSettings={() => {
              setAccountOpen(false);
              setSettingsOpen(true);
            }}
            onGetBackupSnapshot={() => latestSnapshotRef.current ?? buildCurrentSnapshot()}
            onImportBackupSnapshot={async (importedSnapshot) => {
              const currentSnap = latestSnapshotRef.current ?? buildCurrentSnapshot();
              const merged = mergeAccountSnapshots(currentSnap, importedSnapshot);
              applySnapshotToApp(merged);
              if (accountUser?.email) {
                saveAccountVaultSnapshot(accountUser.email, merged);
              } else {
                const lastEmail = loadStorage<string>(LAST_ACCOUNT_EMAIL_KEY, '');
                if (lastEmail) saveAccountVaultSnapshot(lastEmail, merged);
              }
              if (accountUser?.uid) {
                await saveAccountAppData(merged).catch(() => undefined);
              }
            }}
            onSignOut={async () => {
              if (syncTimerRef.current) {
                window.clearTimeout(syncTimerRef.current);
                syncTimerRef.current = null;
              }
              const currentSnap = latestSnapshotRef.current ?? buildCurrentSnapshot();
              if (accountUser?.email) {
                saveAccountVaultSnapshot(accountUser.email, currentSnap);
                const normalized = normalizeVaultEmail(accountUser.email);
                if (normalized) saveStorage(LAST_ACCOUNT_EMAIL_KEY, normalized);
              }
              if (accountUser && hydratedUidRef.current === accountUser.uid) {
                try {
                  await saveAccountAppData(currentSnap);
                } catch {
                  // Proceed with sign-out; local copy also stays preserved
                }
              }
              hydratedUidRef.current = null;
              await signOutAccount();
            }}
          />
        </Suspense>
      )}

      {/* Mobile Thumb-Zone Bottom Navigation Bar — Soft Gentle Gradient */}
      <nav
        aria-label={
          uiLang === 'fa'
            ? 'ناوبری پایین موبایل'
            : uiLang === 'es'
              ? 'Navegación móvil'
              : 'Mobile navigation'
        }
        data-theme-shell="nav"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t pb-safe"
      >
        <div className="grid grid-cols-8 h-[64px]">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-theme-shell="nav-item"
                data-active={active ? 'true' : 'false'}
                onClick={() => handleSelectTab(item.id)}
                aria-label={item.label}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                  active ? 'font-extrabold' : 'font-semibold'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    data-theme-shell="nav-bar"
                    className="absolute top-0 inset-x-3 h-[2.5px] rounded-b-full"
                  />
                )}
                <span
                  data-theme-shell={active ? 'nav-icon-active' : undefined}
                  className={`relative h-7 w-7 rounded-xl inline-flex items-center justify-center transition-all ${
                    active ? 'text-white ring-1 ring-white/30' : ''
                  }`}
                >
                  {item.icon}
                  {item.id === 'mistakes' && pendingMistakesCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-rose-500 text-[9px] font-bold leading-[14px] text-white tabular-nums text-center ring-1 ring-[#F8F5FE] dark:ring-[#17112B]">
                      {pendingMistakesCount > 99 ? '99+' : pendingMistakesCount}
                    </span>
                  )}
                </span>
                <span className="text-[9.5px] leading-tight whitespace-nowrap truncate max-w-full px-0.5">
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
