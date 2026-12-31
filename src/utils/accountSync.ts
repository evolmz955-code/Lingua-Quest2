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
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      ...fallbackStats,
      awardedGrammarIds: dedupeStrings(fallbackStats.awardedGrammarIds),
    };
  }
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
    awardedGrammarIds: dedupeStrings(obj.awardedGrammarIds ?? fallbackStats.awardedGrammarIds),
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
      awardedGrammarIds: dedupeStrings([
        ...(remote.stats.awardedGrammarIds ?? []),
        ...(local.stats.awardedGrammarIds ?? []),
      ]),
      currentLevel: higherLevel,
    },
    theme: local.theme ?? remote.theme,
    uiLanguage: local.uiLanguage ?? remote.uiLanguage,
    playbackRate: local.playbackRate ?? remote.playbackRate,
    mascot: local.mascot ?? remote.mascot,
  };
}

const ACCOUNT_VAULT_PREFIX = 'lq_account_vault_v1:';

export function normalizeVaultEmail(email: string | null | undefined): string {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function getAccountVaultStorageKey(email: string): string {
  const normalized = normalizeVaultEmail(email);
  return `${ACCOUNT_VAULT_PREFIX}${encodeURIComponent(normalized)}`;
}

export function hasMeaningfulAccountData(
  snapshot: UserAccountSnapshot | null | undefined,
  defaultDialogueIds: string[] = ['dlg-1']
): boolean {
  if (!snapshot) return false;
  if (
    snapshot.customVocab.length > 0 ||
    snapshot.customVocabCategories.length > 0 ||
    Object.keys(snapshot.vocabCategoryOverrides).length > 0 ||
    snapshot.customSlangs.length > 0 ||
    snapshot.customVerbs.length > 0 ||
    snapshot.customGrammar.length > 0 ||
    snapshot.customStories.length > 0 ||
    snapshot.hiddenVocabIds.length > 0 ||
    snapshot.hiddenSlangIds.length > 0 ||
    snapshot.hiddenGrammarIds.length > 0 ||
    snapshot.hiddenStoryIds.length > 0 ||
    snapshot.learnedVocabIds.length > 0 ||
    snapshot.learnedSlangIds.length > 0 ||
    snapshot.learnedVerbInfinitives.length > 0 ||
    snapshot.savedAiChats.length > 0 ||
    snapshot.savedClips.length > 0 ||
    snapshot.savedWritings.length > 0 ||
    snapshot.mistakes.length > 0 ||
    snapshot.stats.completedLessons.length > 0 ||
    (snapshot.stats.awardedGrammarIds?.length ?? 0) > 0 ||
    snapshot.stats.xp > DEFAULT_STATS.xp ||
    snapshot.stats.streakDays > DEFAULT_STATS.streakDays ||
    snapshot.stats.gamesCompleted > DEFAULT_STATS.gamesCompleted
  ) {
    return true;
  }
  const defaultSet = new Set(defaultDialogueIds);
  return snapshot.savedDialogues.some((dlg) => dlg?.id && !defaultSet.has(dlg.id));
}

export function loadAccountVaultSnapshot(
  email: string | null | undefined,
  defaultDialogues: SavedDialogue[] = []
): UserAccountSnapshot | null {
  const normalized = normalizeVaultEmail(email);
  if (!normalized || typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(getAccountVaultStorageKey(normalized));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return sanitizeAccountSnapshot(parsed, defaultDialogues);
  } catch {
    return null;
  }
}

export function saveAccountVaultSnapshot(
  email: string | null | undefined,
  snapshot: UserAccountSnapshot
): void {
  const normalized = normalizeVaultEmail(email);
  if (!normalized || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      getAccountVaultStorageKey(normalized),
      JSON.stringify(sanitizeAccountSnapshot(snapshot))
    );
  } catch {
    // Ignore storage quota / restricted storage errors
  }
}

export function resolveHydratedAccountSnapshot(params: {
  uid: string;
  email: string | null | undefined;
  lastUid: string;
  lastEmail: string;
  local: UserAccountSnapshot;
  vault: UserAccountSnapshot | null;
  remote: UserAccountSnapshot | null;
  defaultDialogues?: SavedDialogue[];
}): {
  snapshot: UserAccountSnapshot;
  shouldApplyToApp: boolean;
  shouldPushToRemote: boolean;
  nextLastUid: string;
  nextLastEmail: string;
} {
  const defaultDialogues = params.defaultDialogues ?? [];
  const defaultIds = defaultDialogues.map((d) => d.id);
  const currentEmail = normalizeVaultEmail(params.email);
  const prevEmail = normalizeVaultEmail(params.lastEmail);
  const localClean = sanitizeAccountSnapshot(params.local, defaultDialogues);
  const vaultClean = params.vault ? sanitizeAccountSnapshot(params.vault, defaultDialogues) : null;
  const remoteClean = params.remote ? sanitizeAccountSnapshot(params.remote, defaultDialogues) : null;

  const sameAccountIdentity =
    (!params.lastUid && !prevEmail) ||
    params.lastUid === params.uid ||
    Boolean(currentEmail && prevEmail && currentEmail === prevEmail);

  const localHasData = hasMeaningfulAccountData(localClean, defaultIds);
  const vaultHasData = hasMeaningfulAccountData(vaultClean, defaultIds);

  // Also protect guest/device-local data if user never signed into a different email before
  // or if we recovered a local vault matching this email after a server republish/URL change.
  const canKeepCurrentDeviceLocal =
    sameAccountIdentity || (!prevEmail && localHasData);

  const deviceBase =
    canKeepCurrentDeviceLocal && vaultClean
      ? mergeAccountSnapshots(localClean, vaultClean)
      : canKeepCurrentDeviceLocal
        ? localClean
        : vaultClean;

  if (remoteClean) {
    if (deviceBase) {
      const merged = mergeAccountSnapshots(deviceBase, remoteClean);
      return {
        snapshot: merged,
        shouldApplyToApp: true,
        shouldPushToRemote: true,
        nextLastUid: params.uid,
        nextLastEmail: currentEmail || prevEmail,
      };
    }
    return {
      snapshot: remoteClean,
      shouldApplyToApp: true,
      shouldPushToRemote: false,
      nextLastUid: params.uid,
      nextLastEmail: currentEmail,
    };
  }

  if (deviceBase && (canKeepCurrentDeviceLocal || vaultHasData)) {
    return {
      snapshot: deviceBase,
      shouldApplyToApp: true,
      shouldPushToRemote: true,
      nextLastUid: params.uid,
      nextLastEmail: currentEmail || prevEmail,
    };
  }

  const empty = createEmptyAccountSnapshot(defaultDialogues);
  return {
    snapshot: empty,
    shouldApplyToApp: true,
    shouldPushToRemote: true,
    nextLastUid: params.uid,
    nextLastEmail: currentEmail,
  };
}

export function createAccountBackupPayload(
  snapshot: UserAccountSnapshot,
  email?: string | null
): string {
  const clean = sanitizeAccountSnapshot(snapshot);
  return JSON.stringify(
    {
      app: 'LinguaQuest',
      backupVersion: 1,
      exportedAt: new Date().toISOString(),
      email: normalizeVaultEmail(email) || undefined,
      snapshot: clean,
    },
    null,
    2
  );
}

export function parseAccountBackupPayload(
  rawText: string,
  defaultDialogues: SavedDialogue[] = []
): UserAccountSnapshot {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('فایل پشتیبان JSON معتبر نیست.');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('ساختار فایل پشتیبان نامعتبر است.');
  }
  const obj = parsed as Record<string, unknown>;
  const candidate =
    obj.snapshot && typeof obj.snapshot === 'object' && !Array.isArray(obj.snapshot)
      ? obj.snapshot
      : obj;

  const hasKnownKey = [
    'customVocab',
    'customSlangs',
    'customVerbs',
    'mistakes',
    'stats',
    'learnedVocabIds',
    'savedDialogues',
  ].some((k) => k in (candidate as Record<string, unknown>));

  if (!hasKnownKey) {
    throw new Error('این فایل شامل اطلاعات حساب Lingua Quest نیست.');
  }

  return sanitizeAccountSnapshot(candidate, defaultDialogues);
}

