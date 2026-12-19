import type {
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

export function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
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
