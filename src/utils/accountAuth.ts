import { Capacitor } from '@capacitor/core';
import type { User as FirebaseUser } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import type { UiLanguage } from '../types';
import type { UserAccountSnapshot } from './accountSync';
import { apiFetch, getApiBaseUrl } from './apiBase';

type FirebaseDeps = {
  authMod: typeof import('firebase/auth');
  clientMod: typeof import('./firebaseClient');
};

let firebaseDepsPromise: Promise<FirebaseDeps> | null = null;
function loadFirebaseDeps(): Promise<FirebaseDeps> {
  if (!firebaseDepsPromise) {
    firebaseDepsPromise = Promise.all([
      import('firebase/auth'),
      import('./firebaseClient'),
    ]).then(([authMod, clientMod]) => ({ authMod, clientMod }));
  }
  return firebaseDepsPromise;
}

function isFirebaseConfigPresent(): boolean {
  return Boolean(
    firebaseConfig &&
      typeof firebaseConfig.projectId === 'string' &&
      firebaseConfig.projectId &&
      firebaseConfig.projectId !== 'remixed-project-id' &&
      typeof firebaseConfig.apiKey === 'string' &&
      firebaseConfig.apiKey
  );
}

export type AccountProviderKind = 'firebase' | 'server';

export interface AccountUserSummary {
  uid: string;
  email: string | null;
  displayName: string | null;
  provider?: AccountProviderKind;
}

class ClientAccountError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

// Keep any Bearer fallback token strictly in JS memory (never in localStorage/sessionStorage).
let memoryBearerToken: string | null = null;
let activeFirebaseUser: FirebaseUser | null = null;
let activeServerUser: AccountUserSummary | null = null;
const authListeners = new Set<(user: AccountUserSummary | null) => void>();

function toFirebaseSummary(fbUser: FirebaseUser): AccountUserSummary {
  return {
    uid: fbUser.uid,
    email: fbUser.email ?? null,
    displayName: fbUser.displayName ?? null,
    provider: 'firebase',
  };
}

function getEffectiveAccountUser(): AccountUserSummary | null {
  if (activeFirebaseUser) return toFirebaseSummary(activeFirebaseUser);
  if (activeServerUser) return activeServerUser;
  return null;
}

function emitEffectiveAuthState(): void {
  const effective = getEffectiveAccountUser();
  authListeners.forEach((listener) => {
    try {
      listener(effective);
    } catch {
      // ignore listener errors
    }
  });
}

export function isFirebaseCloudAvailable(): boolean {
  return typeof window !== 'undefined' && isFirebaseConfigPresent();
}

export function isServerAuthAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  if (Capacitor.isNativePlatform() && !getApiBaseUrl()) {
    return false;
  }
  return true;
}

export function isAccountAuthConfigured(): boolean {
  return isFirebaseCloudAvailable() || isServerAuthAvailable();
}

async function authFetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  if (!isServerAuthAvailable()) {
    throw new ClientAccountError(
      'auth/server-unconfigured',
      'ابتدا آدرس سرور را در بخش تنظیمات ذخیره کن.'
    );
  }
  const headers = new Headers(init?.headers || {});
  headers.set('X-Requested-With', 'LinguaQuest');
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryBearerToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${memoryBearerToken}`);
  }

  let res: Response;
  try {
    res = await apiFetch(path, {
      ...init,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ClientAccountError(
      'auth/network-request-failed',
      'اتصال اینترنت برقرار نیست یا سرور پاسخ نمی‌دهد.'
    );
  }

  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    code?: string;
  } & T;

  if (!res.ok) {
    throw new ClientAccountError(
      data.code || `http/${res.status}`,
      data.error || 'خطا در ارتباط با سرویس حساب کاربری.'
    );
  }
  return data;
}

export async function refreshAccountSession(): Promise<AccountUserSummary | null> {
  if (isFirebaseCloudAvailable()) {
    const { clientMod } = await loadFirebaseDeps();
    const fbAuth = clientMod.getFirebaseAuth();
    if (fbAuth.currentUser) {
      activeFirebaseUser = fbAuth.currentUser;
      emitEffectiveAuthState();
      return toFirebaseSummary(fbAuth.currentUser);
    }
  }
  if (!isServerAuthAvailable()) {
    memoryBearerToken = null;
    activeServerUser = null;
    emitEffectiveAuthState();
    return null;
  }
  const data = await authFetchJson<{ user: AccountUserSummary | null }>('/api/auth/me', {
    method: 'GET',
  });
  const user = data.user ? { ...data.user, provider: 'server' as const } : null;
  activeServerUser = user;
  if (!user) memoryBearerToken = null;
  emitEffectiveAuthState();
  return getEffectiveAccountUser();
}

export function observeAccountAuth(
  onChange: (user: AccountUserSummary | null) => void,
  onError?: (error: Error) => void
): () => void {
  authListeners.add(onChange);

  let disposed = false;
  let serverReady = !isServerAuthAvailable();
  const maybeEmit = () => {
    if (serverReady) {
      onChange(getEffectiveAccountUser());
    }
  };

  let unsubFirebase: (() => void) | null = null;
  let firebaseTimer: number | null = null;
  if (isFirebaseCloudAvailable()) {
    firebaseTimer = window.setTimeout(() => {
      firebaseTimer = null;
      if (disposed) return;
      void loadFirebaseDeps()
        .then(({ authMod, clientMod }) => {
          if (disposed) return;
          const fbAuth = clientMod.getFirebaseAuth();
          unsubFirebase = authMod.onAuthStateChanged(
            fbAuth,
            (fbUser) => {
              const hadFbUser = Boolean(activeFirebaseUser);
              activeFirebaseUser = fbUser;
              if (fbUser) {
                void clientMod.testConnection();
              }
              if (fbUser || hadFbUser) {
                emitEffectiveAuthState();
              }
            },
            (error) => {
              onError?.(error instanceof Error ? error : new Error(String(error)));
            }
          );
        })
        .catch((error) => {
          if (!disposed) {
            onError?.(error instanceof Error ? error : new Error(String(error)));
          }
        });
    }, 150);
  }

  if (isServerAuthAvailable()) {
    void authFetchJson<{ user: AccountUserSummary | null }>('/api/auth/me', {
      method: 'GET',
    })
      .then((data) => {
        activeServerUser = data.user ? { ...data.user, provider: 'server' as const } : null;
        if (!activeServerUser) memoryBearerToken = null;
        serverReady = true;
        maybeEmit();
      })
      .catch((err) => {
        activeServerUser = null;
        serverReady = true;
        maybeEmit();
        if (!activeFirebaseUser) {
          onError?.(err instanceof Error ? err : new Error(String(err)));
        }
      });
  } else {
    maybeEmit();
  }

  const onBaseChanged = () => {
    void refreshAccountSession().catch(() => undefined);
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('lq-api-base-changed', onBaseChanged);
  }

  return () => {
    disposed = true;
    if (firebaseTimer !== null) {
      window.clearTimeout(firebaseTimer);
      firebaseTimer = null;
    }
    authListeners.delete(onChange);
    unsubFirebase?.();
    if (typeof window !== 'undefined') {
      window.removeEventListener('lq-api-base-changed', onBaseChanged);
    }
  };
}

export async function signInWithGoogleAccount(): Promise<AccountUserSummary> {
  if (!isFirebaseCloudAvailable()) {
    throw new ClientAccountError(
      'auth/cloud-unavailable',
      'ورود ابری گوگل هنوز روی این نسخه فعال نشده است.'
    );
  }
  const { authMod, clientMod } = await loadFirebaseDeps();
  const fbAuth = clientMod.getFirebaseAuth();
  const provider = clientMod.getGoogleAuthProvider();
  const credential = await authMod.signInWithPopup(fbAuth, provider);
  activeFirebaseUser = credential.user;
  void clientMod.testConnection();
  emitEffectiveAuthState();
  return toFirebaseSummary(credential.user);
}

export async function createAccount(
  email: string,
  password: string,
  displayName: string
): Promise<AccountUserSummary> {
  const data = await authFetchJson<{ user: AccountUserSummary; token?: string }>(
    '/api/auth/register',
    {
      method: 'POST',
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
        displayName: displayName.trim(),
      }),
    }
  );
  memoryBearerToken = data.token || null;
  activeServerUser = { ...data.user, provider: 'server' };
  emitEffectiveAuthState();
  return activeServerUser;
}

export async function signInToAccount(
  email: string,
  password: string
): Promise<AccountUserSummary> {
  const data = await authFetchJson<{ user: AccountUserSummary; token?: string }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    }
  );
  memoryBearerToken = data.token || null;
  activeServerUser = { ...data.user, provider: 'server' };
  emitEffectiveAuthState();
  return activeServerUser;
}

export async function updateAccountDisplayName(
  displayName: string
): Promise<AccountUserSummary> {
  const data = await authFetchJson<{ user: AccountUserSummary }>('/api/auth/profile', {
    method: 'POST',
    body: JSON.stringify({ displayName: displayName.trim() }),
  });
  activeServerUser = { ...data.user, provider: 'server' };
  emitEffectiveAuthState();
  return activeServerUser;
}

export async function changeAccountPassword(
  currentPassword: string,
  newPassword: string
): Promise<AccountUserSummary> {
  const data = await authFetchJson<{ user: AccountUserSummary; token?: string }>(
    '/api/auth/change-password',
    {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }
  );
  memoryBearerToken = data.token || null;
  activeServerUser = { ...data.user, provider: 'server' };
  emitEffectiveAuthState();
  return activeServerUser;
}

export async function fetchAccountAppData(): Promise<UserAccountSnapshot | null> {
  if (isFirebaseCloudAvailable() && activeFirebaseUser) {
    const { clientMod } = await loadFirebaseDeps();
    return clientMod.fetchFirebaseAccountData(activeFirebaseUser);
  }
  if (!isServerAuthAvailable()) return null;
  const res = await authFetchJson<{ data: UserAccountSnapshot | null }>('/api/account/data', {
    method: 'GET',
  });
  return res.data ?? null;
}

export async function saveAccountAppData(
  snapshot: UserAccountSnapshot
): Promise<{ ok: boolean; updatedAt: string }> {
  if (isFirebaseCloudAvailable() && activeFirebaseUser) {
    const { clientMod } = await loadFirebaseDeps();
    return clientMod.saveFirebaseAccountData(activeFirebaseUser, snapshot);
  }
  return authFetchJson<{ ok: boolean; updatedAt: string }>('/api/account/data', {
    method: 'PUT',
    body: JSON.stringify({ data: snapshot }),
  });
}

export async function signOutAccount(): Promise<void> {
  try {
    if (isFirebaseCloudAvailable()) {
      const { authMod, clientMod } = await loadFirebaseDeps();
      const fbAuth = clientMod.getFirebaseAuth();
      if (fbAuth.currentUser) {
        await authMod.signOut(fbAuth);
      }
      clientMod.clearFirebaseSessionCache();
      activeFirebaseUser = null;
    }
    if (isServerAuthAvailable() && activeServerUser) {
      await authFetchJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }).catch(
        () => undefined
      );
    }
  } finally {
    memoryBearerToken = null;
    activeServerUser = null;
    emitEffectiveAuthState();
  }
}

export function accountErrorMessage(error: unknown, lang: UiLanguage): string {
  const code =
    typeof error === 'object' && error && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const fa: Record<string, string> = {
    'auth/email-already-in-use': 'این ایمیل قبلاً ثبت شده است. وارد حساب شو.',
    'auth/invalid-email': 'آدرس ایمیل معتبر نیست.',
    'auth/weak-password': 'رمز عبور باید بین ۶ تا ۱۲۸ کاراکتر باشد.',
    'auth/wrong-password': 'رمز عبور فعلی درست نیست.',
    'auth/invalid-credential': 'ایمیل یا رمز عبور اشتباه است.',
    'auth/invalid-name': 'نام نمایشی معتبر وارد کن.',
    'auth/too-many-requests': 'تلاش‌های زیادی انجام شده؛ کمی بعد دوباره امتحان کن.',
    'auth/network-request-failed': 'اتصال اینترنت برقرار نیست یا سرور پاسخ نمی‌دهد.',
    'auth/server-unconfigured': 'ابتدا آدرس سرور را در تنظیمات (آیکون چرخ‌دنده) وارد و ذخیره کن.',
    'auth/unauthorized': 'نشست شما منقضی شده است؛ دوباره وارد حساب شو.',
    'auth/popup-blocked': 'مرورگر پنجره ورود گوگل را مسدود کرده است؛ اجازه باز شدن پاپ‌آپ را بده و دوباره تلاش کن.',
    'auth/popup-closed-by-user': 'پنجره ورود گوگل بسته شد.',
    'auth/cancelled-popup-request': 'درخواست ورود قبلی لغو شد؛ دوباره امتحان کن.',
    'auth/unauthorized-domain': 'این دامنه هنوز در فهرست دامنه‌های مجاز Firebase ثبت نشده است.',
    'auth/operation-not-allowed': 'این روش ورود در تنظیمات Firebase فعال نیست.',
    unavailable: 'در حال حاضر دسترسی به سرویس ابری ممکن نیست؛ لطفاً اتصال اینترنت یا VPN را بررسی کن.',
  };
  const en: Record<string, string> = {
    'auth/email-already-in-use': 'This email is already registered. Sign in instead.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/weak-password': 'Use a password between 6 and 128 characters.',
    'auth/wrong-password': 'The current password is incorrect.',
    'auth/invalid-credential': 'The email or password is incorrect.',
    'auth/invalid-name': 'Enter a valid display name.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/network-request-failed': 'Network connection failed. Check your internet connection.',
    'auth/server-unconfigured': 'Set your server URL in Settings first to sign in on mobile.',
    'auth/unauthorized': 'Your session has expired. Please sign in again.',
    'auth/popup-blocked': 'Pop-up was blocked by the browser. Allow pop-ups and try again.',
    'auth/popup-closed-by-user': 'Google sign-in window was closed.',
    'auth/cancelled-popup-request': 'Previous sign-in request was cancelled. Try again.',
    'auth/unauthorized-domain': 'This domain is not authorized for Firebase sign-in yet.',
    'auth/operation-not-allowed': 'This sign-in method is not enabled in Firebase.',
    unavailable: 'Cloud sync service is currently unreachable. Check your connection and try again.',
  };
  const es: Record<string, string> = {
    'auth/email-already-in-use': 'Este correo ya está registrado. Inicia sesión.',
    'auth/invalid-email': 'Introduce un correo electrónico válido.',
    'auth/weak-password': 'Usa una contraseña de entre 6 y 128 caracteres.',
    'auth/wrong-password': 'La contraseña actual no es correcta.',
    'auth/invalid-credential': 'El correo o la contraseña no son correctos.',
    'auth/invalid-name': 'Introduce un nombre válido.',
    'auth/too-many-requests': 'Demasiados intentos. Prueba más tarde.',
    'auth/network-request-failed': 'No se pudo conectar. Comprueba tu conexión.',
    'auth/server-unconfigured': 'Configura la URL del servidor en Ajustes para iniciar sesión.',
    'auth/unauthorized': 'Tu sesión expiró. Vuelve a iniciar sesión.',
    'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo de nuevo.',
    'auth/popup-closed-by-user': 'Se cerró la ventana de inicio de sesión de Google.',
    'auth/cancelled-popup-request': 'Se canceló la solicitud anterior. Inténtalo de nuevo.',
    'auth/unauthorized-domain': 'Este dominio aún no está autorizado en Firebase.',
    'auth/operation-not-allowed': 'Este método de acceso no está habilitado en Firebase.',
    unavailable: 'No se pudo conectar con la nube ahora mismo. Comprueba tu conexión e inténtalo de nuevo.',
  };
  const maps = lang === 'fa' ? fa : lang === 'es' ? es : en;
  if (maps[code]) return maps[code];
  if (error instanceof Error && error.message && lang === 'fa') {
    return error.message;
  }
  return lang === 'fa'
    ? 'ورود انجام نشد. اطلاعات یا اتصال اینترنت را بررسی کن.'
    : lang === 'es'
      ? 'No se pudo completar la solicitud. Revisa los datos o la conexión.'
      : 'Could not complete the account request. Check your details or connection.';
}
