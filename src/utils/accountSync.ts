import type {
  CefrLevel,
  GrammarLesson,
  MascotId,
  MistakeEntry,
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
} from '../types';
import { normalizeMistakeKey } from './mistakeLog';
import { DEFAULT_STATS } from './storage';

export interface UserAccountSnapshot {
  version: 1;
  updatedAt: string;
  customVocab: VocabItem[];
  customVocabCategories: string[];
  vocabCategoryOverrides: Record<string, string>;
  customSlangs: SlangItem[];
  customVerbs: VerbEntry[];
  customGrammar: GrammarLesson[];
  customStories: StoryItem[];
  hiddenVocabIds: string[];
  hiddenSlangIds: string[];
  hiddenGrammarIds: string[];
  hiddenStoryIds: string[];
  learnedVocabIds: string[];
  learnedSlangIds: string[];
  learnedVerbInfinitives: string[];
  savedDialogues: SavedDialogue[];
  savedAiChats: SavedAiConversation[];
  savedClips: SavedAudioClip[];
  savedWritings: SavedWritingEntry[];
  mistakes: MistakeEntry[];
  stats: UserStats;
  theme?: 'light' | 'dark';
  uiLanguage?: UiLanguage;
  playbackRate?: number;
  mascot?: MascotId;
}

const CEFR_RANK: Record<CefrLevel, number> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
};

function dedupeStrings(items: unknown): string[] {
  if (!Array.isArray(items)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

function dedupeById<T extends { id?: string }>(primary: T[], secondary: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of [...primary, ...secondary]) {
    if (!item || typeof item !== 'object') continue;
    const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : '';
    if (id) {
      if (seen.has(id)) continue;
      seen.add(id);
    }
    out.push(item);
  }
  return out;
}

function dedupeVerbs(primary: VerbEntry[], secondary: VerbEntry[]): VerbEntry[] {
  const seen = new Set<string>();
  const out: VerbEntry[] = [];
  for (const item of [...primary, ...secondary]) {
    if (!item || typeof item !== 'object' || typeof item.infinitive !== 'string') continue;
    const key = item.infinitive.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function mergeMistakeLists(primary: MistakeEntry[], secondary: MistakeEntry[]): MistakeEntry[] {
  const byKey = new Map<string, MistakeEntry>();
  for (const entry of [...primary, ...secondary]) {
    if (!entry || typeof entry !== 'object') continue;
    const key = normalizeMistakeKey(entry.wrongText || '', entry.correctedText || '');
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, entry);
      continue;
    }
    const existingTime = Date.parse(existing.lastSeenAt || existing.createdAt || '') || 0;
    const entryTime = Date.parse(entry.lastSeenAt || entry.createdAt || '') || 0;
    const newer = entryTime > existingTime ? entry : existing;
    const older = entryTime > existingTime ? existing : entry;
    byKey.set(key, {
      ...newer,
      explanationFa:
        (newer.explanationFa || '').length >= (older.explanationFa || '').length
          ? newer.explanationFa
          : older.explanationFa,
      ruleTipFa: newer.ruleTipFa || older.ruleTipFa,
      promptContext: newer.promptContext || older.promptContext,
      repeatCount: Math.max(existing.repeatCount || 1, entry.repeatCount || 1),
    });
  }
  return Array.from(byKey.values());
}

function sanitizeStats(raw: unknown, fallbackStats: UserStats = DEFAULT_STATS): UserStats {
  if (!raw || typeof raw !== 'object') return { ...fallbackStats };
  const obj = raw as Record<string, unknown>;
  const validLevels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];
  const level =
    typeof obj.currentLevel === 'string' && validLevels.includes(obj.currentLevel as CefrLevel)
      ? (obj.currentLevel as CefrLevel)
      : fallbackStats.currentLevel;

  return {
    xp: typeof obj.xp === 'number' && Number.isFinite(obj.xp) ? Math.max(0, obj.xp) : fallbackStats.xp,
    streakDays:
      typeof obj.streakDays === 'number' && Number.isFinite(obj.streakDays)
        ? Math.max(0, obj.streakDays)
        : fallbackStats.streakDays,
    gamesCompleted:
      typeof obj.gamesCompleted === 'number' && Number.isFinite(obj.gamesCompleted)
        ? Math.max(0, obj.gamesCompleted)
        : fallbackStats.gamesCompleted,
    completedLessons: dedupeStrings(obj.completedLessons ?? fallbackStats.completedLessons),
    currentLevel: level,
  };
}

export function createEmptyAccountSnapshot(
  defaultDialogues: SavedDialogue[] = []
): UserAccountSnapshot {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    customVocab: [],
    customVocabCategories: [],
    vocabCategoryOverrides: {},
    customSlangs: [],
    customVerbs: [],
    customGrammar: [],
    customStories: [],
    hiddenVocabIds: [],
    hiddenSlangIds: [],
    hiddenGrammarIds: [],
    hiddenStoryIds: [],
    learnedVocabIds: [],
    learnedSlangIds: [],
    learnedVerbInfinitives: [],
    savedDialogues: defaultDialogues,
    savedAiChats: [],
    savedClips: [],
    savedWritings: [],
    mistakes: [],
    stats: { ...DEFAULT_STATS, completedLessons: [] },
  };
}

export function sanitizeAccountSnapshot(
  raw: unknown,
  defaultDialogues: SavedDialogue[] = []
): UserAccountSnapshot {
  const empty = createEmptyAccountSnapshot(defaultDialogues);
  if (!raw || typeof raw !== 'object') return empty;
  const obj = raw as Record<string, unknown>;

  const overridesRaw =
    obj.vocabCategoryOverrides && typeof obj.vocabCategoryOverrides === 'object'
      ? (obj.vocabCategoryOverrides as Record<string, unknown>)
      : {};
  const vocabCategoryOverrides: Record<string, string> = {};
  for (const [k, v] of Object.entries(overridesRaw)) {
    if (typeof k === 'string' && typeof v === 'string' && k.trim() && v.trim()) {
      vocabCategoryOverrides[k] = v;
    }
  }

  return {
    version: 1,
    updatedAt:
      typeof obj.updatedAt === 'string' && obj.updatedAt.trim()
        ? obj.updatedAt
        : new Date().toISOString(),
    customVocab: Array.isArray(obj.customVocab) ? (obj.customVocab as VocabItem[]) : [],
    customVocabCategories: dedupeStrings(obj.customVocabCategories),
    vocabCategoryOverrides,
    customSlangs: Array.isArray(obj.customSlangs) ? (obj.customSlangs as SlangItem[]) : [],
    customVerbs: Array.isArray(obj.customVerbs) ? (obj.customVerbs as VerbEntry[]) : [],
    customGrammar: Array.isArray(obj.customGrammar) ? (obj.customGrammar as GrammarLesson[]) : [],
    customStories: Array.isArray(obj.customStories) ? (obj.customStories as StoryItem[]) : [],
    hiddenVocabIds: dedupeStrings(obj.hiddenVocabIds),
    hiddenSlangIds: dedupeStrings(obj.hiddenSlangIds),
    hiddenGrammarIds: dedupeStrings(obj.hiddenGrammarIds),
    hiddenStoryIds: dedupeStrings(obj.hiddenStoryIds),
    learnedVocabIds: dedupeStrings(obj.learnedVocabIds),
    learnedSlangIds: dedupeStrings(obj.learnedSlangIds),
    learnedVerbInfinitives: dedupeStrings(obj.learnedVerbInfinitives),
    savedDialogues: Array.isArray(obj.savedDialogues)
      ? (obj.savedDialogues as SavedDialogue[])
      : defaultDialogues,
    savedAiChats: Array.isArray(obj.savedAiChats) ? (obj.savedAiChats as SavedAiConversation[]) : [],
    savedClips: Array.isArray(obj.savedClips) ? (obj.savedClips as SavedAudioClip[]) : [],
    savedWritings: Array.isArray(obj.savedWritings) ? (obj.savedWritings as SavedWritingEntry[]) : [],
    mistakes: Array.isArray(obj.mistakes) ? (obj.mistakes as MistakeEntry[]) : [],
    stats: sanitizeStats(obj.stats, empty.stats),
    theme: obj.theme === 'dark' || obj.theme === 'light' ? obj.theme : undefined,
    uiLanguage:
      obj.uiLanguage === 'fa' || obj.uiLanguage === 'en' || obj.uiLanguage === 'es'
        ? obj.uiLanguage
        : undefined,
    playbackRate:
      typeof obj.playbackRate === 'number' && Number.isFinite(obj.playbackRate)
        ? obj.playbackRate
        : undefined,
    mascot:
      obj.mascot === 'owl' ||
      obj.mascot === 'fox' ||
      obj.mascot === 'dragon'
        ? obj.mascot
        : undefined,
  };
}

export function mergeAccountSnapshots(
  localRaw: UserAccountSnapshot,
  remoteRaw: UserAccountSnapshot
): UserAccountSnapshot {
  const local = sanitizeAccountSnapshot(localRaw);
  const remote = sanitizeAccountSnapshot(remoteRaw);
  const remoteLvl: CefrLevel = remote.stats.currentLevel ?? 'A1';
  const localLvl: CefrLevel = local.stats.currentLevel ?? 'A1';
  const higherLevel: CefrLevel =
    CEFR_RANK[remoteLvl] >= CEFR_RANK[localLvl] ? remoteLvl : localLvl;

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    customVocab: dedupeById(local.customVocab, remote.customVocab),
    customVocabCategories: dedupeStrings([
      ...remote.customVocabCategories,
      ...local.customVocabCategories,
    ]),
    vocabCategoryOverrides: {
      ...remote.vocabCategoryOverrides,
      ...local.vocabCategoryOverrides,
    },
    customSlangs: dedupeById(local.customSlangs, remote.customSlangs),
    customVerbs: dedupeVerbs(local.customVerbs, remote.customVerbs),
    customGrammar: dedupeById(local.customGrammar, remote.customGrammar),
    customStories: dedupeById(local.customStories, remote.customStories),
    hiddenVocabIds: dedupeStrings([...remote.hiddenVocabIds, ...local.hiddenVocabIds]),
    hiddenSlangIds: dedupeStrings([...remote.hiddenSlangIds, ...local.hiddenSlangIds]),
    hiddenGrammarIds: dedupeStrings([...remote.hiddenGrammarIds, ...local.hiddenGrammarIds]),
    hiddenStoryIds: dedupeStrings([...remote.hiddenStoryIds, ...local.hiddenStoryIds]),
    learnedVocabIds: dedupeStrings([...remote.learnedVocabIds, ...local.learnedVocabIds]),
    learnedSlangIds: dedupeStrings([...remote.learnedSlangIds, ...local.learnedSlangIds]),
    learnedVerbInfinitives: dedupeStrings([
      ...remote.learnedVerbInfinitives,
      ...local.learnedVerbInfinitives,
    ]),
    savedDialogues: dedupeById(local.savedDialogues, remote.savedDialogues),
    savedAiChats: dedupeById(local.savedAiChats, remote.savedAiChats),
    savedClips: dedupeById(local.savedClips, remote.savedClips),
    savedWritings: dedupeById(local.savedWritings, remote.savedWritings),
    mistakes: mergeMistakeLists(local.mistakes, remote.mistakes),
    stats: {
      xp: Math.max(local.stats.xp, remote.stats.xp),
      streakDays: Math.max(local.stats.streakDays, remote.stats.streakDays),
      gamesCompleted: Math.max(local.stats.gamesCompleted, remote.stats.gamesCompleted),
      completedLessons: dedupeStrings([
        ...remote.stats.completedLessons,
        ...local.stats.completedLessons,
      ]),
      currentLevel: higherLevel,
    },
    theme: local.theme ?? remote.theme,
    uiLanguage: local.uiLanguage ?? remote.uiLanguage,
    playbackRate: local.playbackRate ?? remote.playbackRate,
    mascot: local.mascot ?? remote.mascot,
  };
}
