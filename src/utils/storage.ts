import type {
  CefrLevel,
  GrammarLesson,
  MascotId,
  SavedAudioClip,
  SavedDialogue,
  SlangItem,
  StoryItem,
  UserStats,
  VerbEntry,
  VocabItem,
} from '../types';

export function parseStoredJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || parsed === undefined) return fallback;
    if (Array.isArray(fallback)) {
      return (Array.isArray(parsed) ? parsed : fallback) as T;
    }
    if (typeof fallback === 'object' && fallback !== null) {
      return (
        typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
          ? parsed
          : fallback
      ) as T;
    }
    if (typeof fallback === 'number') {
      return (typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : fallback) as T;
    }
    if (typeof fallback === 'boolean') {
      return (typeof parsed === 'boolean' ? parsed : fallback) as T;
    }
    if (typeof fallback === 'string') {
      return (typeof parsed === 'string' ? parsed : fallback) as T;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function sanitizeUserStats(raw: unknown, fallback: UserStats = DEFAULT_STATS): UserStats {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      ...fallback,
      completedLessons: [...fallback.completedLessons],
    };
  }
  const obj = raw as Record<string, unknown>;
  const validLevels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];
  const currentLevel =
    typeof obj.currentLevel === 'string' && validLevels.includes(obj.currentLevel as CefrLevel)
      ? (obj.currentLevel as CefrLevel)
      : fallback.currentLevel;

  const completedLessons = Array.isArray(obj.completedLessons)
    ? obj.completedLessons.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : [...fallback.completedLessons];

  const awardedGrammarIds = Array.isArray(obj.awardedGrammarIds)
    ? obj.awardedGrammarIds.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : undefined;

  return {
    xp: typeof obj.xp === 'number' && Number.isFinite(obj.xp) ? Math.max(0, obj.xp) : fallback.xp,
    streakDays:
      typeof obj.streakDays === 'number' && Number.isFinite(obj.streakDays)
        ? Math.max(0, obj.streakDays)
        : fallback.streakDays,
    gamesCompleted:
      typeof obj.gamesCompleted === 'number' && Number.isFinite(obj.gamesCompleted)
        ? Math.max(0, obj.gamesCompleted)
        : fallback.gamesCompleted,
    completedLessons,
    ...(awardedGrammarIds ? { awardedGrammarIds } : {}),
    currentLevel,
  };
}

export function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return parseStoredJson(raw, fallback);
  } catch {
    return fallback;
  }
}

export function loadStatsStorage(): UserStats {
  return sanitizeUserStats(loadStorage<UserStats>(STORAGE_KEYS.stats, DEFAULT_STATS), DEFAULT_STATS);
}

export function saveStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or restricted
  }
}

export const STORAGE_KEYS = {
  theme: 'lq_theme',
  appTheme: 'lq_app_theme_v1',
  uiLanguage: 'lq_ui_lang_v1',
  sfxEnabled: 'lq_sfx_enabled_v1',
  mascot: 'lq_mascot_v1',
  playbackRate: 'lq_playback_rate_v1',
  customVocab: 'lq_custom_vocab_v1',
  customVocabCategories: 'lq_custom_vocab_categories_v1',
  vocabCategoryOverrides: 'lq_vocab_category_overrides_v1',
  customSlangs: 'lq_custom_slangs_v1',
  customVerbs: 'lq_custom_verbs_v1',
  customGrammar: 'lq_custom_grammar_v1',
  customStories: 'lq_custom_stories_v1',
  hiddenVocabIds: 'lq_hidden_vocab_v1',
  hiddenSlangIds: 'lq_hidden_slangs_v1',
  hiddenGrammarIds: 'lq_hidden_grammar_v1',
  hiddenStoryIds: 'lq_hidden_stories_v1',
  savedDialogues: 'lq_saved_dialogues_v1',
  savedAiChats: 'lq_saved_ai_chats_v1',
  savedWritings: 'lq_saved_writings_v1',
  savedClips: 'lq_saved_clips_v1',
  learnedVocabIds: 'lq_learned_vocab_v1',
  learnedSlangIds: 'lq_learned_slang_v1',
  learnedVerbInfinitives: 'lq_learned_verbs_v1',
  widgetTheme: 'lq_widget_theme_v1',
  mistakes: 'lq_mistakes_v1',
  stats: 'lq_stats_v1',
} as const;

export const DEFAULT_STATS: UserStats = {
  xp: 120,
  streakDays: 3,
  gamesCompleted: 2,
  completedLessons: [],
  currentLevel: 'A1',
};

export type AppPersistenceSlice = {
  mascot: MascotId;
  playbackRate: number;
  customVocab: VocabItem[];
  customSlangs: SlangItem[];
  customVerbs: VerbEntry[];
  customGrammar: GrammarLesson[];
  customStories: StoryItem[];
  savedDialogues: SavedDialogue[];
  savedClips: SavedAudioClip[];
  stats: UserStats;
};
