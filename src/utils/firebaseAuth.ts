import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type Auth,
  type User,
} from 'firebase/auth';

export interface AccountUserSummary {
  uid: string;
  email: string | null;
  displayName: string | null;
}

const firebaseConfig: FirebaseOptions = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export function isAccountAuthConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey?.trim() &&
    firebaseConfig.authDomain?.trim() &&
    firebaseConfig.projectId?.trim() &&
    firebaseConfig.appId?.trim()
  );
}

let authInstance: Auth | null = null;

function getAccountAuth(): Auth {
  if (!isAccountAuthConfigured()) {
    throw new Error('Firebase Authentication is not configured.');
  }
  if (authInstance) return authInstance;

  const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  try {
    // LOCAL persistence survives app/browser restarts. IndexedDB is preferred,
    // with localStorage as a fallback for embedded mobile webviews.
    authInstance = initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    });
  } catch (error) {
    // Another module may already have initialized Firebase Auth for this app.
    authInstance = getAuth(app);
  }
  return authInstance;
}

function toSummary(user: User | null): AccountUserSummary | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
  };
}

export function observeAccountAuth(
  onChange: (user: AccountUserSummary | null) => void,
  onError?: (error: Error) => void
): () => void {
  if (!isAccountAuthConfigured()) {
    onChange(null);
    return () => undefined;
  }
  try {
    return onAuthStateChanged(
      getAccountAuth(),
      (user) => onChange(toSummary(user)),
      (error) => onError?.(error)
    );
  } catch (error) {
    onError?.(error instanceof Error ? error : new Error(String(error)));
    return () => undefined;
  }
}

export async function createAccount(
  email: string,
  password: string,
  displayName: string
): Promise<AccountUserSummary> {
  const credential = await createUserWithEmailAndPassword(
    getAccountAuth(),
    email.trim().toLowerCase(),
    password
  );
  const cleanName = displayName.trim();
  if (cleanName) {
    await updateProfile(credential.user, { displayName: cleanName });
  }
  return toSummary(credential.user)!;
}

export async function signInToAccount(email: string, password: string): Promise<AccountUserSummary> {
  const credential = await signInWithEmailAndPassword(
    getAccountAuth(),
    email.trim().toLowerCase(),
    password
  );
  return toSummary(credential.user)!;
}

export async function sendAccountPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(getAccountAuth(), email.trim().toLowerCase());
}

export async function signOutAccount(): Promise<void> {
  if (!isAccountAuthConfigured()) return;
  await signOut(getAccountAuth());
}

export function accountErrorMessage(error: unknown, lang: 'fa' | 'en' | 'es'): string {
  const code =
    typeof error === 'object' && error && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const fa: Record<string, string> = {
    'auth/email-already-in-use': 'این ایمیل قبلاً ثبت شده است. وارد حساب شو.',
    'auth/invalid-email': 'آدرس ایمیل معتبر نیست.',
    'auth/weak-password': 'رمز عبور باید حداقل ۶ کاراکتر باشد.',
    'auth/user-not-found': 'حسابی با این ایمیل پیدا نشد.',
    'auth/wrong-password': 'رمز عبور درست نیست.',
    'auth/invalid-credential': 'ایمیل یا رمز عبور اشتباه است.',
    'auth/too-many-requests': 'تلاش‌های زیادی انجام شده؛ کمی بعد دوباره امتحان کن.',
    'auth/network-request-failed': 'اتصال اینترنت برقرار نیست یا سرویس پاسخ نمی‌دهد.',
    'auth/operation-not-allowed': 'ورود با ایمیل و رمز در Firebase فعال نشده است.',
    'auth/configuration-not-found': 'تنظیمات Firebase کامل نیست.',
  };
  const en: Record<string, string> = {
    'auth/email-already-in-use': 'This email is already registered. Sign in instead.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/weak-password': 'Use a password with at least 6 characters.',
    'auth/user-not-found': 'No account was found for this email.',
    'auth/wrong-password': 'The password is incorrect.',
    'auth/invalid-credential': 'The email or password is incorrect.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/network-request-failed': 'Network connection failed. Check your internet connection.',
    'auth/operation-not-allowed': 'Email/password sign-in is not enabled in Firebase.',
    'auth/configuration-not-found': 'Firebase configuration is incomplete.',
  };
  const es: Record<string, string> = {
    'auth/email-already-in-use': 'Este correo ya está registrado. Inicia sesión.',
    'auth/invalid-email': 'Introduce un correo electrónico válido.',
    'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
    'auth/user-not-found': 'No se encontró una cuenta con ese correo.',
    'auth/wrong-password': 'La contraseña no es correcta.',
    'auth/invalid-credential': 'El correo o la contraseña no son correctos.',
    'auth/too-many-requests': 'Demasiados intentos. Prueba más tarde.',
    'auth/network-request-failed': 'No se pudo conectar. Comprueba tu conexión.',
    'auth/operation-not-allowed': 'Activa el acceso con correo y contraseña en Firebase.',
    'auth/configuration-not-found': 'La configuración de Firebase está incompleta.',
  };
  const maps = lang === 'fa' ? fa : lang === 'es' ? es : en;
  return maps[code] || (
    lang === 'fa'
      ? 'ورود انجام نشد. تنظیمات حساب یا اتصال اینترنت را بررسی کن.'
      : lang === 'es'
        ? 'No se pudo iniciar sesión. Revisa la configuración o la conexión.'
        : 'Could not complete the account request. Check the configuration or connection.'
  );
}
