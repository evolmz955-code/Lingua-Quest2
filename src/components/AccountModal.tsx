import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, KeyRound, LoaderCircle, LockKeyhole, LogIn, LogOut, Mail, ShieldCheck, Sparkles, UserPlus, UserRound, X } from 'lucide-react';
import {
  accountErrorMessage,
  createAccount,
  isAccountAuthConfigured,
  sendAccountPasswordReset,
  signInToAccount,
  type AccountUserSummary,
} from '../utils/firebaseAuth';
import type { UiLanguage } from '../types';

type AccountMode = 'signin' | 'signup' | 'reset';

interface AccountModalProps {
  isOpen: boolean;
  uiLang: UiLanguage;
  authReady: boolean;
  user: AccountUserSummary | null;
  onClose: () => void;
  onSignOut: () => Promise<void>;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  uiLang,
  authReady,
  user,
  onClose,
  onSignOut,
}) => {
  const [mode, setMode] = useState<AccountMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const isFa = uiLang === 'fa';
  const isEs = uiLang === 'es';
  const configured = isAccountAuthConfigured();
  const dir = isFa ? 'rtl' : 'ltr';

  useEffect(() => {
    if (!isOpen) return;
    setMessage(null);
    setPassword('');
    setConfirmPassword('');
    setMode('signin');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, busy, onClose]);

  if (!isOpen) return null;

  const copy = {
    title: isFa ? 'حساب کاربری Lingua Quest' : isEs ? 'Cuenta de Lingua Quest' : 'Lingua Quest account',
    close: isFa ? 'بستن' : isEs ? 'Cerrar' : 'Close',
    guest: isFa ? 'ادامه به‌عنوان مهمان' : isEs ? 'Continuar como invitado' : 'Continue as guest',
    account: isFa ? 'حساب من' : isEs ? 'Mi cuenta' : 'My account',
    signin: isFa ? 'ورود به حساب' : isEs ? 'Iniciar sesión' : 'Sign in',
    signup: isFa ? 'ساخت حساب' : isEs ? 'Crear cuenta' : 'Create account',
    reset: isFa ? 'بازیابی رمز عبور' : isEs ? 'Recuperar contraseña' : 'Reset password',
    email: isFa ? 'ایمیل' : isEs ? 'Correo electrónico' : 'Email',
    password: isFa ? 'رمز عبور' : isEs ? 'Contraseña' : 'Password',
    name: isFa ? 'نام نمایشی' : isEs ? 'Nombre' : 'Display name',
    confirm: isFa ? 'تکرار رمز عبور' : isEs ? 'Repite la contraseña' : 'Confirm password',
    signout: isFa ? 'خروج از حساب' : isEs ? 'Cerrar sesión' : 'Sign out',
    submit: mode === 'signin' ? (isFa ? 'ورود' : isEs ? 'Entrar' : 'Sign in')
      : mode === 'signup' ? (isFa ? 'ساخت حساب و ورود' : isEs ? 'Crear cuenta e iniciar sesión' : 'Create account & sign in')
      : (isFa ? 'ارسال لینک بازیابی' : isEs ? 'Enviar enlace de recuperación' : 'Send reset link'),
  };

  const switchMode = (next: AccountMode) => {
    setMode(next);
    setMessage(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    if (!configured) {
      setMessage({ kind: 'error', text: isFa ? 'تنظیمات Firebase هنوز وارد نشده است.' : 'Firebase is not configured yet.' });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      if (mode === 'signin') {
        await signInToAccount(email, password);
        onClose();
      } else if (mode === 'signup') {
        if (password.length < 6) {
          setMessage({ kind: 'error', text: isFa ? 'رمز عبور باید حداقل ۶ کاراکتر باشد.' : 'Use at least 6 characters for the password.' });
          return;
        }
        if (password !== confirmPassword) {
          setMessage({ kind: 'error', text: isFa ? 'رمزهای عبور یکسان نیستند.' : isEs ? 'Las contraseñas no coinciden.' : 'Passwords do not match.' });
          return;
        }
        await createAccount(email, password, name);
        onClose();
      } else {
        await sendAccountPasswordReset(email);
        setMessage({
          kind: 'success',
          text: isFa ? 'لینک بازیابی به ایمیلت ارسال شد.' : isEs ? 'Enviamos un enlace de recuperación a tu correo.' : 'A password reset link has been sent to your email.',
        });
      }
    } catch (error) {
      setMessage({ kind: 'error', text: accountErrorMessage(error, uiLang) });
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await onSignOut();
      setMode('signin');
      setPassword('');
      setMessage({ kind: 'success', text: isFa ? 'از حساب خارج شدی. می‌توانی همچنان مهمان از برنامه استفاده کنی.' : 'You are signed out. You can keep using the app as a guest.' });
    } catch (error) {
      setMessage({ kind: 'error', text: accountErrorMessage(error, uiLang) });
    } finally {
      setBusy(false);
    }
  };

  const inputClass = 'w-full min-h-[46px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white/95 dark:bg-[#100A24] px-3 text-sm text-purple-950 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500';
  const buttonClass = 'min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#080316]/65 backdrop-blur-sm p-3 sm:p-5" dir={dir}>
      <section role="dialog" aria-modal="true" aria-labelledby="lq-account-title" className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-[28px] border border-purple-300/70 dark:border-purple-700/70 bg-gradient-to-br from-[#FFFCFF] via-[#F5EEFF] to-[#EFE4FF] dark:from-[#17102D] dark:via-[#1F1439] dark:to-[#10091F] p-5 sm:p-6 shadow-2xl">
        <button type="button" onClick={onClose} disabled={busy} aria-label={copy.close} className="absolute top-4 right-4 min-h-[42px] min-w-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white/80 dark:bg-[#21163D] text-purple-800 dark:text-purple-200 inline-flex items-center justify-center">
          <X className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-3 pe-11">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-purple-700 via-fuchsia-600 to-amber-500 text-white inline-flex items-center justify-center shadow-md">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 id="lq-account-title" className="text-lg font-extrabold text-purple-950 dark:text-white">{copy.title}</h2>
            <p className="text-[11px] text-slate-600 dark:text-purple-200/80">
              {isFa ? 'ورود را یک‌بار انجام بده؛ برنامه نشست را روی همین دستگاه نگه می‌دارد.' : isEs ? 'Inicia sesión una vez; la sesión se conserva en este dispositivo.' : 'Sign in once; your session stays saved on this device.'}
            </p>
          </div>
        </div>

        {!authReady ? (
          <div className="py-12 flex items-center justify-center gap-3 text-sm text-purple-800 dark:text-purple-200">
            <LoaderCircle className="h-5 w-5 animate-spin" />
            {isFa ? 'در حال بررسی حساب...' : 'Checking account…'}
          </div>
        ) : user ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-purple-200/80 dark:border-purple-700/70 bg-white/70 dark:bg-[#120B27]/70 p-4 flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-purple-700 to-fuchsia-600 text-white flex items-center justify-center">
                <UserRound className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-purple-950 dark:text-white truncate">{user.displayName || (isFa ? 'عضو Lingua Quest' : 'Lingua Quest member')}</p>
                <p className="text-xs text-slate-600 dark:text-purple-200/80 truncate" dir="ltr">{user.email}</p>
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/70 bg-emerald-50/80 dark:bg-emerald-950/30 p-3 flex items-start gap-2 text-xs leading-relaxed text-emerald-900 dark:text-emerald-200">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{isFa ? 'حساب فعال است و ورود بعدی خودکار انجام می‌شود؛ تا وقتی خودت خارج نشوی یا نشست امنیتی باطل نشود، رمز دوباره نمی‌خواهد.' : 'Your account is active. The app restores this session automatically until you sign out or the session is revoked.'}</span>
            </div>
            <div className="rounded-2xl border border-amber-200/80 dark:border-amber-900/70 bg-amber-50/80 dark:bg-amber-950/25 p-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
              {isFa ? 'پیشرفت فعلی برنامه همچنان روی همین دستگاه ذخیره می‌شود؛ ورود به‌تنهایی هنوز همگام‌سازی بین دستگاه‌ها را فعال نمی‌کند.' : 'Learning progress is still stored on this device. Signing in alone does not yet sync progress across devices.'}
            </div>
            {message && <p role="status" aria-live="polite" className="text-xs leading-relaxed text-emerald-800 dark:text-emerald-200">{message.text}</p>}
            <button type="button" onClick={handleSignOut} disabled={busy} className={buttonClass + ' w-full bg-gradient-to-r from-rose-600 to-fuchsia-700 text-white'}>
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
              {copy.signout}
            </button>
          </div>
        ) : !configured ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/90 dark:bg-amber-950/30 p-4 space-y-2">
              <p className="font-bold text-amber-950 dark:text-amber-100">{isFa ? 'ورود اختیاری آماده است؛ اتصال Firebase هنوز تنظیم نشده.' : 'Optional sign-in is ready, but Firebase is not configured yet.'}</p>
              <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                {isFa ? 'برای فعال شدن ساخت حساب و ورود واقعی، مقادیر VITE_FIREBASE_API_KEY، VITE_FIREBASE_AUTH_DOMAIN، VITE_FIREBASE_PROJECT_ID و VITE_FIREBASE_APP_ID را به متغیرهای محیطی زمان ساخت اضافه کن و Email/Password را در Firebase فعال کن.' : 'Add VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID and VITE_FIREBASE_APP_ID to build-time environment variables, then enable Email/Password in Firebase Authentication.'}
              </p>
            </div>
            <button type="button" onClick={onClose} className={buttonClass + ' w-full bg-gradient-to-r from-purple-700 via-fuchsia-600 to-amber-500 text-white'}>
              {copy.guest}
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-purple-200 dark:border-purple-800 bg-white/60 dark:bg-[#120B27]/60 p-1">
              <button type="button" onClick={() => switchMode('signin')} className={buttonClass + ' ' + (mode === 'signin' ? 'bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white' : 'text-purple-800 dark:text-purple-200')}>
                <LogIn className="h-4 w-4" />{copy.signin}
              </button>
              <button type="button" onClick={() => switchMode('signup')} className={buttonClass + ' ' + (mode === 'signup' ? 'bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white' : 'text-purple-800 dark:text-purple-200')}>
                <UserPlus className="h-4 w-4" />{copy.signup}
              </button>
            </div>
            {mode === 'reset' && (
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-purple-950 dark:text-white">{copy.reset}</p>
                <button type="button" onClick={() => switchMode('signin')} className="text-xs font-bold text-purple-700 dark:text-amber-300">{copy.signin}</button>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === 'signup' && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-purple-950 dark:text-purple-100">{copy.name}</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required maxLength={60} className={inputClass} />
                </label>
              )}
              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-purple-950 dark:text-purple-100">{copy.email}</span>
                <span className="relative block">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-400" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required dir="ltr" className={inputClass + ' ps-10'} placeholder="name@example.com" />
                </span>
              </label>
              {mode !== 'reset' && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-purple-950 dark:text-purple-100">{copy.password}</span>
                  <span className="relative block">
                    <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-400" />
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={6} dir="ltr" className={inputClass + ' ps-10'} />
                  </span>
                </label>
              )}
              {mode === 'signup' && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-purple-950 dark:text-purple-100">{copy.confirm}</span>
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" required minLength={6} dir="ltr" className={inputClass} />
                </label>
              )}
              {message && (
                <p role="alert" aria-live="polite" className={'rounded-xl p-3 text-xs leading-relaxed ' + (message.kind === 'error' ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200' : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200')}>
                  {message.text}
                </p>
              )}
              <button type="submit" disabled={busy} className={buttonClass + ' w-full bg-gradient-to-r from-purple-700 via-fuchsia-600 to-amber-500 text-white shadow-md'}>
                {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : mode === 'reset' ? <KeyRound className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                {copy.submit}
              </button>
            </form>
            {mode === 'signin' && (
              <button type="button" onClick={() => switchMode('reset')} className="w-full text-center text-xs font-bold text-purple-700 dark:text-amber-300 hover:underline">
                {isFa ? 'رمز عبور را فراموش کرده‌ام' : 'Forgot your password?'}
              </button>
            )}
            <p className="text-[11px] text-center text-slate-500 dark:text-purple-300/80">
              {isFa ? 'می‌توانی بدون ساخت حساب هم از برنامه استفاده کنی.' : isEs ? 'También puedes usar la aplicación sin crear una cuenta.' : 'You can also use the app without creating an account.'}
            </p>
          </div>
        )}

        <button type="button" onClick={onClose} disabled={busy} className="mt-4 w-full min-h-[42px] rounded-xl text-xs font-bold text-purple-700 dark:text-purple-200 hover:bg-purple-100/70 dark:hover:bg-purple-900/30">
          {copy.guest}
        </button>
      </section>
    </div>
  );
};
