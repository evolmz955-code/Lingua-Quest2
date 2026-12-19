import { Capacitor } from '@capacitor/core';
import type { UiLanguage } from '../types';
import type { UserAccountSnapshot } from './accountSync';
import { apiFetch, getApiBaseUrl } from './apiBase';

export interface AccountUserSummary {
  uid: string;
  email: string | null;
  displayName: string | null;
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
const authListeners = new Set<(user: AccountUserSummary | null) => void>();

function emitAuthState(user: AccountUserSummary | null): void {
  authListeners.forEach((listener) => {
    try {
      listener(user);
    } catch {
      // ignore listener errors
    }
  });
}

export function isAccountAuthConfigured(): boolean {
  if (typeof window === 'undefined') return true;
  if (Capacitor.isNativePlatform() && !getApiBaseUrl()) {
    return false;
  }
  return true;
}

async function authFetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  if (!isAccountAuthConfigured()) {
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
  if (!isAccountAuthConfigured()) {
    memoryBearerToken = null;
    emitAuthState(null);
    return null;
  }
  const data = await authFetchJson<{ user: AccountUserSummary | null }>('/api/auth/me', {
    method: 'GET',
  });
  const user = data.user ?? null;
  if (!user) memoryBearerToken = null;
  emitAuthState(user);
  return user;
}

export function observeAccountAuth(
  onChange: (user: AccountUserSummary | null) => void,
  onError?: (error: Error) => void
): () => void {
  authListeners.add(onChange);
  void refreshAccountSession().catch((err) => {
    onChange(null);
    onError?.(err instanceof Error ? err : new Error(String(err)));
  });

  const onBaseChanged = () => {
    void refreshAccountSession().catch(() => undefined);
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('lq-api-base-changed', onBaseChanged);
  }

  return () => {
    authListeners.delete(onChange);
    if (typeof window !== 'undefined') {
      window.removeEventListener('lq-api-base-changed', onBaseChanged);
    }
  };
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
  emitAuthState(data.user);
  return data.user;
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
  emitAuthState(data.user);
  return data.user;
}

export async function updateAccountDisplayName(
  displayName: string
): Promise<AccountUserSummary> {
  const data = await authFetchJson<{ user: AccountUserSummary }>('/api/auth/profile', {
    method: 'POST',
    body: JSON.stringify({ displayName: displayName.trim() }),
  });
  emitAuthState(data.user);
  return data.user;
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
  emitAuthState(data.user);
  return data.user;
}

export async function fetchAccountAppData(): Promise<UserAccountSnapshot | null> {
  if (!isAccountAuthConfigured()) return null;
  const res = await authFetchJson<{ data: UserAccountSnapshot | null }>('/api/account/data', {
    method: 'GET',
  });
  return res.data ?? null;
}

export async function saveAccountAppData(
  snapshot: UserAccountSnapshot
): Promise<{ ok: boolean; updatedAt: string }> {
  return authFetchJson<{ ok: boolean; updatedAt: string }>('/api/account/data', {
    method: 'PUT',
    body: JSON.stringify({ data: snapshot }),
  });
}

export async function signOutAccount(): Promise<void> {
  try {
    if (isAccountAuthConfigured()) {
      await authFetchJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
    }
  } finally {
    memoryBearerToken = null;
    emitAuthState(null);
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
