import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  type Auth,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { sanitizeAccountSnapshot, type UserAccountSnapshot } from './accountSync';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let app: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;
let googleProviderInstance: GoogleAuthProvider | null = null;
let connectionTested = false;

const confirmedProfileUids = new Set<string>();
const confirmedAccountDocUids = new Set<string>();

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig &&
      typeof firebaseConfig.projectId === 'string' &&
      firebaseConfig.projectId &&
      firebaseConfig.projectId !== 'remixed-project-id' &&
      typeof firebaseConfig.apiKey === 'string' &&
      firebaseConfig.apiKey
  );
}

function getFirebaseServices(): {
  app: FirebaseApp;
  db: Firestore;
  auth: Auth;
  googleProvider: GoogleAuthProvider;
} {
  if (!app) {
    app = initializeApp(firebaseConfig);
  }
  if (!dbInstance) {
    const databaseId =
      typeof firebaseConfig.firestoreDatabaseId === 'string' &&
      firebaseConfig.firestoreDatabaseId.trim()
        ? firebaseConfig.firestoreDatabaseId.trim()
        : undefined;
    try {
      // Auto-detect long polling so direct connections stream smoothly while buffering proxies
      // fall back cleanly without prematurely closing hanging GET requests at 8 seconds.
      const firestoreSettings = {
        experimentalAutoDetectLongPolling: true,
        experimentalLongPollingOptions: { timeoutSeconds: 25 },
        ignoreUndefinedProperties: true,
      };
      dbInstance = databaseId
        ? initializeFirestore(app, firestoreSettings, databaseId)
        : initializeFirestore(app, firestoreSettings);
    } catch {
      dbInstance = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
    }
  }
  if (!authInstance) {
    authInstance = getAuth(app);
  }
  if (!googleProviderInstance) {
    googleProviderInstance = new GoogleAuthProvider();
    googleProviderInstance.setCustomParameters({ prompt: 'select_account' });
  }
  return {
    app,
    db: dbInstance,
    auth: authInstance,
    googleProvider: googleProviderInstance,
  };
}

export function getFirebaseAuth(): Auth {
  return getFirebaseServices().auth;
}

export function getFirebaseDb(): Firestore {
  return getFirebaseServices().db;
}

export function getGoogleAuthProvider(): GoogleAuthProvider {
  return getFirebaseServices().googleProvider;
}

let connectionProbeInFlight: Promise<void> | null = null;
let connectionOnlineListenerAttached = false;

export function testConnection(options?: { retryOnTransient?: boolean }): Promise<void> {
  if (connectionTested || typeof window === 'undefined' || !isFirebaseConfigured()) {
    return Promise.resolve();
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    if (!connectionOnlineListenerAttached) {
      connectionOnlineListenerAttached = true;
      window.addEventListener(
        'online',
        () => {
          connectionOnlineListenerAttached = false;
          void testConnection({ retryOnTransient: false });
        },
        { once: true }
      );
    }
    return Promise.resolve();
  }
  if (connectionProbeInFlight) {
    return connectionProbeInFlight;
  }

  const runProbe = async (): Promise<void> => {
    try {
      const { db } = getFirebaseServices();
      await getDocFromServer(doc(db, 'test', 'connection'));
      connectionTested = true;
    } catch (error) {
      const code =
        typeof error === 'object' && error && 'code' in error
          ? String((error as { code?: unknown }).code || '')
          : '';
      const message = error instanceof Error ? error.message : String(error || '');
      const isPermissionDenied = code === 'permission-denied' || message.includes('Missing or insufficient permissions');

      // A permission-denied response confirms the backend is reachable and enforcing rules.
      if (isPermissionDenied) {
        connectionTested = true;
        return;
      }

      const isConfigError =
        code === 'not-found' ||
        code === 'invalid-argument' ||
        code === 'failed-precondition';

      if (isConfigError) {
        connectionTested = true;
        console.error('Please check your Firebase configuration.', code, message);
        return;
      }

      const isTransientOffline =
        code === 'unavailable' ||
        message.toLowerCase().includes('the client is offline') ||
        message.toLowerCase().includes('could not reach cloud firestore');

      if (isTransientOffline) {
        if (options?.retryOnTransient !== false) {
          await new Promise((resolve) => window.setTimeout(resolve, 2500));
          if (connectionProbeInFlight === thisPromise) {
            connectionProbeInFlight = null;
          }
          await testConnection({ retryOnTransient: false });
          return;
        }
        if (!connectionOnlineListenerAttached) {
          connectionOnlineListenerAttached = true;
          window.addEventListener(
            'online',
            () => {
              connectionOnlineListenerAttached = false;
              void testConnection({ retryOnTransient: false });
            },
            { once: true }
          );
        }
        console.warn(
          'Firestore backend is temporarily unreachable; continuing in offline/local mode until connection is restored.'
        );
      }
    } finally {
      if (connectionProbeInFlight === thisPromise) {
        connectionProbeInFlight = null;
      }
    }
  };

  const thisPromise = runProbe();
  connectionProbeInFlight = thisPromise;
  return thisPromise;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentAuth = isFirebaseConfigured() ? getFirebaseAuth() : null;
  const currentUser = currentAuth?.currentUser ?? null;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      out[k] = stripUndefinedDeep(v);
    }
    return out as T;
  }
  return value;
}

function boundStringList(items: string[], maxItems: number): string[] {
  return items
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxItems)
    .map((item) => item.slice(0, 200));
}

function boundObjectRecord(
  record: Record<string, string>,
  maxKeys: number
): Record<string, string> {
  const out: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(record)) {
    if (count >= maxKeys) break;
    if (typeof k === 'string' && typeof v === 'string' && k.trim() && v.trim()) {
      out[k.slice(0, 120)] = v.slice(0, 120);
      count += 1;
    }
  }
  return out;
}

function buildMutableAccountPayload(
  email: string | null | undefined,
  snapshot: UserAccountSnapshot
): Record<string, unknown> {
  const clean = sanitizeAccountSnapshot(snapshot);
  const clampedPlaybackRate =
    typeof clean.playbackRate === 'number' && Number.isFinite(clean.playbackRate)
      ? Math.min(2.5, Math.max(0.5, clean.playbackRate))
      : 0.95;

  return stripUndefinedDeep({
    email: (email || '').trim().toLowerCase().slice(0, 254),
    clientUpdatedAt: (clean.updatedAt || new Date().toISOString()).slice(0, 40),
    customVocab: clean.customVocab.slice(0, 2000),
    customVocabCategories: boundStringList(clean.customVocabCategories, 200),
    vocabCategoryOverrides: boundObjectRecord(clean.vocabCategoryOverrides, 5000),
    customSlangs: clean.customSlangs.slice(0, 1000),
    customVerbs: clean.customVerbs.slice(0, 500),
    customGrammar: clean.customGrammar.slice(0, 500),
    customStories: clean.customStories.slice(0, 500),
    hiddenVocabIds: boundStringList(clean.hiddenVocabIds, 2000),
    hiddenSlangIds: boundStringList(clean.hiddenSlangIds, 1000),
    hiddenGrammarIds: boundStringList(clean.hiddenGrammarIds, 500),
    hiddenStoryIds: boundStringList(clean.hiddenStoryIds, 500),
    learnedVocabIds: boundStringList(clean.learnedVocabIds, 5000),
    learnedSlangIds: boundStringList(clean.learnedSlangIds, 2000),
    learnedVerbInfinitives: boundStringList(clean.learnedVerbInfinitives, 1000),
    savedDialogues: clean.savedDialogues.slice(0, 500),
    savedAiChats: clean.savedAiChats.slice(0, 500),
    savedClips: clean.savedClips.slice(0, 500),
    savedWritings: clean.savedWritings.slice(0, 500),
    mistakes: clean.mistakes.slice(0, 2000),
    stats: {
      xp: Math.min(10000000, Math.max(0, Number(clean.stats.xp) || 0)),
      streakDays: Math.min(100000, Math.max(0, Number(clean.stats.streakDays) || 0)),
      gamesCompleted: Math.min(1000000, Math.max(0, Number(clean.stats.gamesCompleted) || 0)),
      completedLessons: boundStringList(clean.stats.completedLessons, 1000),
      awardedGrammarIds: boundStringList(clean.stats.awardedGrammarIds ?? [], 1000),
      currentLevel: clean.stats.currentLevel ?? 'A1',
    },
    theme: clean.theme === 'dark' ? 'dark' : 'light',
    uiLanguage:
      clean.uiLanguage === 'en' || clean.uiLanguage === 'es' ? clean.uiLanguage : 'fa',
    playbackRate: clampedPlaybackRate,
    mascot:
      clean.mascot === 'fox' || clean.mascot === 'dragon' ? clean.mascot : 'owl',
  });
}

export async function ensureFirebaseUserProfile(fbUser: FirebaseUser): Promise<void> {
  if (!isFirebaseConfigured()) return;
  const { db } = getFirebaseServices();
  const profilePath = `users/${fbUser.uid}`;
  const profileRef = doc(db, 'users', fbUser.uid);
  const displayName = (fbUser.displayName || 'کاربر Lingua Quest').trim().slice(0, 80);
  const photoURL = (fbUser.photoURL || '').trim().slice(0, 500);

  if (!confirmedProfileUids.has(fbUser.uid)) {
    let exists = false;
    try {
      const existingSnap = await getDoc(profileRef);
      exists = existingSnap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, profilePath);
    }

    if (!exists) {
      try {
        await setDoc(profileRef, {
          uid: fbUser.uid,
          displayName,
          photoURL,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        confirmedProfileUids.add(fbUser.uid);
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, profilePath);
      }
    }
    confirmedProfileUids.add(fbUser.uid);
  }

  try {
    await updateDoc(profileRef, {
      displayName,
      photoURL,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, profilePath);
  }
}

export async function fetchFirebaseAccountData(
  fbUser: FirebaseUser
): Promise<UserAccountSnapshot | null> {
  if (!isFirebaseConfigured()) return null;
  await ensureFirebaseUserProfile(fbUser);
  const { db } = getFirebaseServices();
  const accountPath = `users/${fbUser.uid}/private/accountData`;
  const accountRef = doc(db, 'users', fbUser.uid, 'private', 'accountData');
  try {
    const snap = await getDoc(accountRef);
    if (!snap.exists()) {
      confirmedAccountDocUids.delete(fbUser.uid);
      return null;
    }
    confirmedAccountDocUids.add(fbUser.uid);
    const data = snap.data() as Record<string, unknown>;
    return sanitizeAccountSnapshot({
      ...data,
      updatedAt:
        typeof data.clientUpdatedAt === 'string' && data.clientUpdatedAt.trim()
          ? data.clientUpdatedAt
          : new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, accountPath);
  }
}

export async function saveFirebaseAccountData(
  fbUser: FirebaseUser,
  snapshot: UserAccountSnapshot
): Promise<{ ok: boolean; updatedAt: string }> {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured.');
  }
  await ensureFirebaseUserProfile(fbUser);
  const { db } = getFirebaseServices();
  const accountPath = `users/${fbUser.uid}/private/accountData`;
  const accountRef = doc(db, 'users', fbUser.uid, 'private', 'accountData');
  const mutablePayload = buildMutableAccountPayload(fbUser.email, snapshot);

  let docExists = confirmedAccountDocUids.has(fbUser.uid);
  if (!docExists) {
    try {
      const existingSnap = await getDoc(accountRef);
      docExists = existingSnap.exists();
      if (docExists) {
        confirmedAccountDocUids.add(fbUser.uid);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, accountPath);
    }
  }

  if (!docExists) {
    try {
      await setDoc(accountRef, {
        ...mutablePayload,
        ownerId: fbUser.uid,
        version: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      confirmedAccountDocUids.add(fbUser.uid);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, accountPath);
    }
  } else {
    try {
      await updateDoc(accountRef, {
        ...mutablePayload,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, accountPath);
    }
  }

  return {
    ok: true,
    updatedAt: String(mutablePayload.clientUpdatedAt || new Date().toISOString()),
  };
}

export function clearFirebaseSessionCache(): void {
  confirmedProfileUids.clear();
  confirmedAccountDocUids.clear();
}
