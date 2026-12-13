import React, { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, LogIn, LogOut, ShieldCheck, Sparkles, UserRound, X } from 'lucide-react';
import type { UiLanguage } from '../types';
import {
  LocalAccountError,
  loginLocalAccount,
  registerLocalAccount,
  type LocalAccount,
} from '../utils/localAccount';

interface AccountModalProps {
  isOpen: boolean;
  uiLang: UiLanguage;
  account: LocalAccount | null;
  onClose: () => void;
  onAuthenticated: (account: LocalAccount) => void;
  onLogout: () => void;
}

type AccountMode = 'login' | 'register';

const copy = {
  fa: {
    title: 'حساب کاربری',
    subtitle: 'پروفایل شخصی Lingua Quest',
    local: 'حساب این دستگاه',
    localDescription: 'اطلاعات ورود به‌صورت محلی روی همین دستگاه نگهداری می‌شود.',
    welcome: 'خوش برگشتی',
    signedIn: 'حساب تو روی این دستگاه فعاله.',
    signIn: 'ورود',
    signUp: 'ساخت حساب',
    displayName: 'نام نمایشی',
    email: 'ایمیل',
    password: 'رمز عبور',
    confirmPassword: 'تکرار رمز عبور',
    loginAction: 'ورود به حساب',
    registerAction: 'ساخت حساب و ورود',
    logout: 'خروج از حساب',
    close: 'بستن',
    note: 'ورودت برای دفعات بعد ذخیره می‌شود و لازم نیست هر بار برنامه را باز می‌کنی دوباره وارد شوی. این حساب فعلاً روی همین دستگاه است؛ همگام‌سازی ابری و بازیابی رمز با ایمیل هنوز فعال نیست.',
    required: 'نام نمایشی را وارد کن.',
    invalidEmail: 'آدرس ایمیل معتبر نیست.',
    weakPassword: 'رمز عبور باید حداقل ۸ کاراکتر باشد.',
    passwordMismatch: 'تکرار رمز عبور با رمز اصلی یکی نیست.',
    exists: 'با این ایمیل قبلاً حساب ساخته شده است؛ وارد شو.',
    missing: 'حسابی با این ایمیل پیدا نشد. ابتدا حساب بساز.',
    wrongPassword: 'رمز عبور درست نیست.',
    crypto: 'مرورگر امن دستگاه از قابلیت رمزنگاری لازم پشتیبانی نمی‌کند.',
    storage: 'ذخیره‌سازی دستگاه در دسترس نیست. فضای خالی دستگاه را بررسی کن.',
    generic: 'مشکلی پیش آمد. دوباره تلاش کن.',
    createHint: 'با ساخت حساب، ورود روی همین دستگاه حفظ می‌شود.',
    loginHint: 'بعد از ورود، نشستت روی همین دستگاه باقی می‌ماند.',
    accountReady: 'حساب با موفقیت ساخته شد.',
    loggedIn: 'با موفقیت وارد شدی.',
    memberSince: 'عضو از',
  },
  en: {
    title: 'Account',
    subtitle: 'Your Lingua Quest profile',
    local: 'This-device account',
    localDescription: 'Your sign-in details are stored locally on this device.',
    welcome: 'Welcome back',
    signedIn: 'Your account is active on this device.',
    signIn: 'Sign in',
    signUp: 'Create account',
    displayName: 'Display name',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm password',
    loginAction: 'Sign in',
    registerAction: 'Create account & sign in',
    logout: 'Sign out',
    close: 'Close',
    note: 'Your sign-in is remembered, so you will not need to log in every time you open the app. This account is currently stored on this device; cloud sync and email password recovery are not enabled yet.',
    required: 'Enter a display name.',
    invalidEmail: 'Enter a valid email address.',
    weakPassword: 'Password must be at least 8 characters.',
    passwordMismatch: 'The passwords do not match.',
    exists: 'An account already exists for this email. Please sign in.',
    missing: 'No account was found for this email. Create an account first.',
    wrongPassword: 'That password is not correct.',
    crypto: 'This device browser does not support the required secure cryptography.',
    storage: 'Device storage is unavailable. Check your available storage.',
    generic: 'Something went wrong. Please try again.',
    createHint: 'Create an account to keep your sign-in on this device.',
    loginHint: 'Your session will remain saved on this device.',
    accountReady: 'Your account has been created.',
    loggedIn: 'You are signed in.',
    memberSince: 'Member since',
  },
  es: {
    title: 'Cuenta',
    subtitle: 'Tu perfil de Lingua Quest',
    local: 'Cuenta de este dispositivo',
    localDescription: 'Tus datos de acceso se guardan localmente en este dispositivo.',
    welcome: '¡Qué bueno verte!',
    signedIn: 'Tu cuenta está activa en este dispositivo.',
    signIn: 'Iniciar sesión',
    signUp: 'Crear cuenta',
    displayName: 'Nombre visible',
    email: 'Correo electrónico',
    password: 'Contraseña',
    confirmPassword: 'Confirmar contraseña',
    loginAction: 'Iniciar sesión',
    registerAction: 'Crear cuenta e iniciar sesión',
    logout: 'Cerrar sesión',
    close: 'Cerrar',
    note: 'Tu sesión se recuerda y no tendrás que iniciar sesión cada vez que abras la app. Por ahora, esta cuenta se guarda en este dispositivo; la sincronización en la nube y la recuperación por correo todavía no están activadas.',
    required: 'Introduce un nombre visible.',
    invalidEmail: 'Introduce un correo válido.',
    weakPassword: 'La contraseña debe tener al menos 8 caracteres.',
    passwordMismatch: 'Las contraseñas no coinciden.',
    exists: 'Ya existe una cuenta con este correo. Inicia sesión.',
    missing: 'No se encontró una cuenta con este correo. Crea una cuenta primero.',
    wrongPassword: 'La contraseña no es correcta.',
    crypto: 'El navegador de este dispositivo no admite la criptografía segura necesaria.',
    storage: 'El almacenamiento del dispositivo no está disponible.',
    generic: 'Ha ocurrido un error. Inténtalo de nuevo.',
    createHint: 'Crea una cuenta para conservar tu sesión en este dispositivo.',
    loginHint: 'Tu sesión permanecerá guardada en este dispositivo.',
    accountReady: 'Tu cuenta se ha creado correctamente.',
    loggedIn: 'Has iniciado sesión.',
    memberSince: 'Miembro desde',
  },
};

function getErrorMessage(error: unknown, uiLang: UiLanguage, labels: (typeof copy)['fa']): string {
  if (!(error instanceof LocalAccountError)) return labels.generic;
  const messages: Record<LocalAccountError['code'], string> = {
    INVALID_EMAIL: labels.invalidEmail,
    MISSING_NAME: labels.required,
    WEAK_PASSWORD: labels.weakPassword,
    PASSWORD_MISMATCH: labels.passwordMismatch,
    ACCOUNT_EXISTS: labels.exists,
    ACCOUNT_NOT_FOUND: labels.missing,
    WRONG_PASSWORD: labels.wrongPassword,
    CRYPTO_UNAVAILABLE: labels.crypto,
    STORAGE_UNAVAILABLE: labels.storage,
  };
  return messages[error.code] || labels.generic;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  uiLang,
  account,
  onClose,
  onAuthenticated,
  onLogout,
}) => {
  const labels = copy[uiLang];
  const [mode, setMode] = useState<AccountMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setNotice('');
    setPassword('');
    setConfirmPassword('');
  }, [isOpen, account]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, busy, onClose]);

  if (!isOpen) return null;

  const isFa = uiLang === 'fa';
  const direction = isFa ? 'rtl' : 'ltr';

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const nextAccount =
        mode === 'register'
          ? await registerLocalAccount({ displayName, email, password, confirmPassword })
          : await loginLocalAccount(email, password);
      onAuthenticated(nextAccount);
      setNotice(mode === 'register' ? labels.accountReady : labels.loggedIn);
      setPassword('');
      setConfirmPassword('');
    } catch (submitError) {
      setError(getErrorMessage(submitError, uiLang, labels));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#090517]/75 backdrop-blur-sm p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
        dir={direction}
        className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-[28px] border border-amber-300/60 dark:border-purple-600/70 bg-gradient-to-br from-[#FFFCF7] via-[#F7F0FF] to-[#FFF4E4] dark:from-[#17102E] dark:via-[#21143D] dark:to-[#28172D] p-5 sm:p-6 shadow-2xl"
      >
        <div className="pointer-events-none absolute inset-2.5 rounded-[21px] border border-amber-300/35 dark:border-amber-300/15" />
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-purple-700 via-fuchsia-600 to-amber-500 text-white flex items-center justify-center shadow-md shrink-0">
              {account ? <BadgeCheck className="h-6 w-6" /> : <UserRound className="h-6 w-6" />}
            </div>
            <div className="min-w-0">
              <h2 id="account-modal-title" className="text-lg font-extrabold text-purple-950 dark:text-white">
                {labels.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-purple-200/75">{labels.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label={labels.close}
            className="h-9 w-9 shrink-0 inline-flex items-center justify-center rounded-xl border border-purple-200 dark:border-purple-700 bg-white/80 dark:bg-[#1B1431] text-purple-800 dark:text-purple-100 disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative z-10 mt-5 rounded-2xl border border-amber-300/60 dark:border-amber-500/30 bg-white/70 dark:bg-black/15 p-3.5 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300 mt-0.5" />
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-purple-950 dark:text-amber-200">{labels.local}</p>
            <p className="mt-1 text-[11px] leading-5 text-slate-600 dark:text-purple-100/75">{labels.localDescription}</p>
          </div>
        </div>

        {account ? (
          <div className="relative z-10 mt-5 space-y-4">
            <div className="rounded-2xl border border-purple-200 dark:border-purple-700/70 bg-white/75 dark:bg-[#1B1431]/90 p-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-700 to-fuchsia-600 text-white flex items-center justify-center text-lg font-extrabold">
                  {account.displayName.slice(0, 1).toLocaleUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-purple-950 dark:text-white">{labels.welcome}, {account.displayName}</p>
                  <p dir="ltr" className="text-xs text-slate-500 dark:text-purple-200/70 truncate">{account.email}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                <BadgeCheck className="h-4 w-4" />
                <span>{labels.signedIn}</span>
              </div>
            </div>
            <p className="text-[11px] leading-5 text-slate-600 dark:text-purple-200/75">{labels.note}</p>
            <button
              type="button"
              onClick={onLogout}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50/80 dark:bg-red-950/30 px-4 text-sm font-bold text-red-700 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-950/50"
            >
              <LogOut className="h-4 w-4" />
              {labels.logout}
            </button>
          </div>
        ) : (
          <div className="relative z-10 mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-purple-100/80 dark:bg-[#120C25] p-1">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); setNotice(''); }}
                className={`min-h-[40px] rounded-lg text-xs font-extrabold transition-colors ${mode === 'login' ? 'bg-white dark:bg-[#2B1D4B] text-purple-950 dark:text-white shadow-sm' : 'text-purple-700 dark:text-purple-200'}`}
              >
                {labels.signIn}
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(''); setNotice(''); }}
                className={`min-h-[40px] rounded-lg text-xs font-extrabold transition-colors ${mode === 'register' ? 'bg-white dark:bg-[#2B1D4B] text-purple-950 dark:text-white shadow-sm' : 'text-purple-700 dark:text-purple-200'}`}
              >
                {labels.signUp}
              </button>
            </div>

            <p className="text-[11px] leading-5 text-slate-600 dark:text-purple-200/75">
              {mode === 'register' ? labels.createHint : labels.loginHint}
            </p>

            <form onSubmit={(event) => void handleSubmit(event)} className="space-y-3">
              {mode === 'register' && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-purple-950 dark:text-purple-100">{labels.displayName}</span>
                  <input
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    autoComplete="nickname"
                    maxLength={40}
                    required
                    className="w-full min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-700 bg-white/90 dark:bg-[#130D25] px-3 text-sm text-purple-950 dark:text-white focus:outline-2 focus:outline-purple-500"
                  />
                </label>
              )}

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-purple-950 dark:text-purple-100">{labels.email}</span>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  inputMode="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  required
                  className="w-full min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-700 bg-white/90 dark:bg-[#130D25] px-3 text-sm text-purple-950 dark:text-white focus:outline-2 focus:outline-purple-500"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-purple-950 dark:text-purple-100">{labels.password}</span>
                <input
                  type="password"
                  dir="ltr"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  minLength={mode === 'register' ? 8 : undefined}
                  required
                  className="w-full min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-700 bg-white/90 dark:bg-[#130D25] px-3 text-sm text-purple-950 dark:text-white focus:outline-2 focus:outline-purple-500"
                />
              </label>

              {mode === 'register' && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-purple-950 dark:text-purple-100">{labels.confirmPassword}</span>
                  <input
                    type="password"
                    dir="ltr"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="w-full min-h-[44px] rounded-xl border border-purple-200 dark:border-purple-700 bg-white/90 dark:bg-[#130D25] px-3 text-sm text-purple-950 dark:text-white focus:outline-2 focus:outline-purple-500"
                  />
                </label>
              )}

              {error && (
                <p role="alert" className="rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs leading-5 text-red-700 dark:text-red-200">
                  {error}
                </p>
              )}
              {notice && (
                <p role="status" className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2 text-xs leading-5 text-emerald-700 dark:text-emerald-200">
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[47px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-700 via-violet-600 to-amber-600 text-white px-4 text-sm font-extrabold shadow-md hover:brightness-105 disabled:opacity-50"
              >
                {mode === 'register' ? <Sparkles className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
                {busy ? '…' : mode === 'register' ? labels.registerAction : labels.loginAction}
              </button>
            </form>

            <p className="text-[10px] leading-5 text-slate-500 dark:text-purple-300/65">{labels.note}</p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="relative z-10 mt-5 w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-700 bg-white/60 dark:bg-[#1B1431]/70 text-xs font-bold text-purple-800 dark:text-purple-100"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          {labels.close}
        </button>
      </section>
    </div>
  );
};
