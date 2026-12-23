import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  LogIn,
  LogOut,
  Mail,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
  UserCheck,
  UserPlus,
  UserRound,
  X,
} from 'lucide-react';
import {
  accountErrorMessage,
  changeAccountPassword,
  createAccount,
  isAccountAuthConfigured,
  isFirebaseCloudAvailable,
  isServerAuthAvailable,
  signInToAccount,
  signInWithGoogleAccount,
  updateAccountDisplayName,
  type AccountUserSummary,
} from '../utils/accountAuth';
import {
  createAccountBackupPayload,
  parseAccountBackupPayload,
  type UserAccountSnapshot,
} from '../utils/accountSync';
import type { UiLanguage } from '../types';

type AccountMode = 'signin' | 'signup';

interface AccountModalProps {
  isOpen: boolean;
  uiLang: UiLanguage;
  authReady: boolean;
  user: AccountUserSummary | null;
  onClose: () => void;
  onOpenSettings?: () => void;
  onGetBackupSnapshot?: () => UserAccountSnapshot;
  onImportBackupSnapshot?: (snapshot: UserAccountSnapshot) => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  uiLang,
  authReady,
  user,
  onClose,
  onOpenSettings,
  onGetBackupSnapshot,
  onImportBackupSnapshot,
  onSignOut,
}) => {
  const backupFileInputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<AccountMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [editName, setEditName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showManagePanel, setShowManagePanel] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const isFa = uiLang === 'fa';
  const isEs = uiLang === 'es';
  const configured = isAccountAuthConfigured();
  const cloudAvailable = isFirebaseCloudAvailable();
  const serverAvailable = isServerAuthAvailable();
  const isFirebaseUser = user?.provider === 'firebase';
  const dir = isFa ? 'rtl' : 'ltr';

  useEffect(() => {
    if (!isOpen) return;
    setMessage(null);
    setPassword('');
    setConfirmPassword('');
    setCurrentPassword('');
    setNewPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowManagePanel(false);
    setMode('signin');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setEditName(user?.displayName || '');
  }, [isOpen, user?.displayName]);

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
    signin: isFa ? 'ورود به حساب' : isEs ? 'Iniciar sesión' : 'Sign in',
    signup: isFa ? 'ساخت حساب' : isEs ? 'Crear cuenta' : 'Create account',
    email: isFa ? 'ایمیل' : isEs ? 'Correo electrónico' : 'Email',
    password: isFa ? 'رمز عبور' : isEs ? 'Contraseña' : 'Password',
    name: isFa ? 'نام نمایشی' : isEs ? 'Nombre' : 'Display name',
    confirm: isFa ? 'تکرار رمز عبور' : isEs ? 'Repite la contraseña' : 'Confirm password',
    signout: isFa ? 'خروج از حساب' : isEs ? 'Cerrar sesión' : 'Sign out',
    submit:
      mode === 'signin'
        ? isFa
          ? 'ورود'
          : isEs
            ? 'Entrar'
            : 'Sign in'
        : isFa
          ? 'ساخت حساب و ورود'
          : isEs
            ? 'Crear cuenta e iniciar sesión'
            : 'Create account & sign in',
  };

  const switchMode = (next: AccountMode) => {
    setMode(next);
    setMessage(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleGoogleSignIn = async () => {
    if (busy || !cloudAvailable) return;
    setBusy(true);
    setMessage(null);
    try {
      await signInWithGoogleAccount();
      onClose();
    } catch (error) {
      setMessage({ kind: 'error', text: accountErrorMessage(error, uiLang) });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    if (!serverAvailable) {
      setMessage({
        kind: 'error',
        text: isFa
          ? 'برای ورود با ایمیل و رمز در نسخه موبایل، ابتدا آدرس سرور را در تنظیمات ذخیره کن.'
          : 'Set your server URL in Settings first for email/password sign-in on mobile.',
      });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      if (mode === 'signin') {
        await signInToAccount(email, password);
        onClose();
      } else {
        if (password.length < 6) {
          setMessage({
            kind: 'error',
            text: isFa ? 'رمز عبور باید حداقل ۶ کاراکتر باشد.' : 'Use at least 6 characters for the password.',
          });
          return;
        }
        if (password !== confirmPassword) {
          setMessage({
            kind: 'error',
            text: isFa
              ? 'رمزهای عبور یکسان نیستند.'
              : isEs
                ? 'Las contraseñas no coinciden.'
                : 'Passwords do not match.',
          });
          return;
        }
        await createAccount(email, password, name);
        onClose();
      }
    } catch (error) {
      const baseText = accountErrorMessage(error, uiLang);
      const errCode =
        typeof error === 'object' && error && 'code' in error
          ? String((error as { code?: unknown }).code || '')
          : '';
      const hint =
        mode === 'signin' && errCode === 'auth/invalid-credential'
          ? isFa
            ? ' (اگر برنامه را آپدیت یا آدرس سرور جدید وارد کرده‌ای، سرور جدید هنوز این حساب را ندارد؛ کافی است از تب «ساخت حساب» با همین ایمیل دوباره ثبت‌نام کنی تا واژه‌ها و پیشرفت ذخیره‌شده روی گوشی خودکار حفظ و منتقل شود.)'
            : isEs
              ? ' (Si actualizaste la app con una nueva URL de servidor, regístrate de nuevo en «Crear cuenta» con el mismo correo para conservar tus palabras y progreso.)'
              : ' (If you updated the app or switched to a new server URL, create the account again using the same email—your saved device words and progress will stay preserved.)'
          : '';
      setMessage({ kind: 'error', text: `${baseText}${hint}` });
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateName = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || !editName.trim()) return;
    setBusy(true);
    setMessage(null);
    try {
      await updateAccountDisplayName(editName);
      setMessage({
        kind: 'success',
        text: isFa ? 'نام نمایشی با موفقیت به‌روزرسانی شد.' : isEs ? 'Nombre actualizado.' : 'Display name updated.',
      });
    } catch (error) {
      setMessage({ kind: 'error', text: accountErrorMessage(error, uiLang) });
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    if (newPassword.length < 6) {
      setMessage({
        kind: 'error',
        text: isFa ? 'رمز عبور جدید باید حداقل ۶ کاراکتر باشد.' : 'New password must be at least 6 characters.',
      });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      await changeAccountPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setMessage({
        kind: 'success',
        text: isFa
          ? 'رمز عبور با موفقیت تغییر کرد.'
          : isEs
            ? 'Contraseña actualizada correctamente.'
            : 'Password updated successfully.',
      });
    } catch (error) {
      setMessage({ kind: 'error', text: accountErrorMessage(error, uiLang) });
    } finally {
      setBusy(false);
    }
  };

  const handleExportBackup = () => {
    if (!onGetBackupSnapshot) return;
    try {
      const payload = createAccountBackupPayload(onGetBackupSnapshot(), user?.email);
      const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `lingua-quest-backup-${stamp}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage({
        kind: 'success',
        text: isFa
          ? 'فایل پشتیبان واژگان و پیشرفت آماده و ذخیره شد.'
          : 'Backup file downloaded successfully.',
      });
    } catch {
      setMessage({
        kind: 'error',
        text: isFa ? 'خطا در ساخت فایل پشتیبان.' : 'Could not create backup file.',
      });
    }
  };

  const handleImportBackupChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !onImportBackupSnapshot) return;
    setBusy(true);
    setMessage(null);
    try {
      const text = await file.text();
      const parsed = parseAccountBackupPayload(text);
      await onImportBackupSnapshot(parsed);
      setMessage({
        kind: 'success',
        text: isFa
          ? 'پشتیبان با موفقیت بازیابی و با اطلاعات فعلی ترکیب شد.'
          : 'Backup restored and merged cleanly.',
      });
    } catch (error) {
      setMessage({
        kind: 'error',
        text: error instanceof Error ? error.message : 'خطا در بازیابی فایل پشتیبان.',
      });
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
      setMessage({
        kind: 'success',
        text: isFa
          ? 'از حساب خارج شدی. می‌توانی همچنان مهمان از برنامه استفاده کنی.'
          : 'You are signed out. You can keep using the app as a guest.',
      });
    } catch (error) {
      setMessage({ kind: 'error', text: accountErrorMessage(error, uiLang) });
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'w-full min-h-[46px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white/95 dark:bg-[#100A24] px-3 text-sm text-purple-950 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500';
  const buttonClass =
    'min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#080316]/65 backdrop-blur-sm px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-5"
      dir={dir}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="lq-account-title"
        className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-[28px] border border-purple-300/70 dark:border-purple-700/70 bg-gradient-to-br from-[#FFFCFF] via-[#F5EEFF] to-[#EFE4FF] dark:from-[#17102D] dark:via-[#1F1439] dark:to-[#10091F] p-5 sm:p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label={copy.close}
          className="absolute top-4 end-4 min-h-[42px] min-w-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white/80 dark:bg-[#21163D] text-purple-800 dark:text-purple-200 inline-flex items-center justify-center"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 pe-11">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-purple-700 via-fuchsia-600 to-amber-500 text-white inline-flex items-center justify-center shadow-md">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 id="lq-account-title" className="text-lg font-extrabold text-purple-950 dark:text-white">
              {copy.title}
            </h2>
            <p className="text-[11px] text-slate-600 dark:text-purple-200/80">
              {isFa
                ? 'همگام‌سازی امن ابری و حفظ اطلاعات روی دستگاه در تمام نسخه‌ها.'
                : isEs
                  ? 'Sincronización en la nube segura y respaldo en este dispositivo.'
                  : 'Secure cloud sync with automatic on-device protection.'}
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
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-purple-700 to-fuchsia-600 text-white flex items-center justify-center shrink-0">
                <UserRound className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-purple-950 dark:text-white truncate">
                  {user.displayName || (isFa ? 'عضو Lingua Quest' : 'Lingua Quest member')}
                </p>
                <p className="text-xs text-slate-600 dark:text-purple-200/80 truncate" dir="ltr">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/70 bg-emerald-50/80 dark:bg-emerald-950/30 p-3 flex items-start gap-2 text-xs leading-relaxed text-emerald-900 dark:text-emerald-200">
              {isFirebaseUser ? (
                <Cloud className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>
                {isFirebaseUser
                  ? isFa
                    ? 'حساب ابری گوگل فعال است؛ اطلاعات شما در فضای ابری ذخیره می‌شود و حتی با ریپابلیش یا تغییر آدرس سرور هرگز پاک نمی‌شود.'
                    : isEs
                      ? 'Cuenta en la nube de Google activa; tus datos permanecen guardados incluso al cambiar la URL del servidor.'
                      : 'Google Cloud account is active; your data persists permanently across app updates and server changes.'
                  : isFa
                    ? 'حساب فعال است و ورود بعدی خودکار انجام می‌شود؛ تا وقتی خارج نشوی، نشست شما حفظ می‌ماند.'
                    : 'Your account is active and stays signed in automatically until you sign out.'}
              </span>
            </div>

            <div className="rounded-2xl border border-amber-200/80 dark:border-amber-900/70 bg-amber-50/80 dark:bg-amber-950/25 p-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
              {isFa
                ? 'تمامی واژه‌های ذخیره‌شده، اشکالات، داستان‌ها و پیشرفت شما به‌طور خودکار در حساب کاربری همگام‌سازی و ذخیره می‌شود و با خروج و ورود دوباره از بین نمی‌رود.'
                : isEs
                  ? 'Tus palabras guardadas, errores, historias y progreso se sincronizan automáticamente con tu cuenta y no se pierden al cerrar o volver a iniciar sesión.'
                  : 'Your saved words, mistakes, stories, and progress sync automatically with your account and remain preserved across sign-out and sign-in.'}
            </div>

            {!isFirebaseUser && (
              <button
                type="button"
                onClick={() => {
                  setShowManagePanel((v) => !v);
                  setMessage(null);
                }}
                className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white/80 dark:bg-[#1E1538] text-xs font-bold text-purple-800 dark:text-amber-300 inline-flex items-center justify-center gap-2"
              >
                <UserCheck className="h-4 w-4" />
                <span>
                  {showManagePanel
                    ? isFa
                      ? 'بستن مدیریت پروفایل و رمز'
                      : 'Hide profile & security'
                    : isFa
                      ? 'ویرایش نام و تغییر رمز عبور'
                      : isEs
                        ? 'Editar perfil y contraseña'
                        : 'Edit name & change password'}
                </span>
              </button>
            )}

            {!isFirebaseUser && showManagePanel && (
              <div className="space-y-4 rounded-2xl border border-purple-200/80 dark:border-purple-800/70 bg-white/75 dark:bg-[#120B27]/80 p-3.5">
                <form onSubmit={handleUpdateName} className="space-y-2">
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-purple-950 dark:text-purple-100">
                      {copy.name}
                    </span>
                    <div className="flex gap-2">
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        required
                        maxLength={60}
                        className={inputClass}
                      />
                      <button
                        type="submit"
                        disabled={busy || !editName.trim()}
                        className="min-h-[46px] px-3.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shrink-0 disabled:opacity-50"
                      >
                        {isFa ? 'ذخیره' : 'Save'}
                      </button>
                    </div>
                  </label>
                </form>

                <form
                  onSubmit={handleChangePassword}
                  className="space-y-2.5 pt-2.5 border-t border-purple-200/70 dark:border-purple-800/60"
                >
                  <p className="text-xs font-bold text-purple-950 dark:text-purple-100 flex items-center gap-1.5">
                    <KeyRound className="h-3.5 w-3.5 text-purple-600 dark:text-amber-300" />
                    <span>{isFa ? 'تغییر رمز عبور' : isEs ? 'Cambiar contraseña' : 'Change password'}</span>
                  </p>
                  <div className="relative" dir="ltr">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder={isFa ? 'رمز عبور فعلی' : 'Current password'}
                      autoComplete="current-password"
                      required
                      dir="ltr"
                      className={inputClass + ' pr-11'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword((v) => !v)}
                      aria-label={showCurrentPassword ? (isFa ? 'مخفی کردن رمز' : 'Hide password') : (isFa ? 'نمایش رمز' : 'Show password')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] rounded-lg text-purple-500 hover:bg-purple-100/70 dark:hover:bg-purple-900/40 inline-flex items-center justify-center"
                    >
                      {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="relative" dir="ltr">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={isFa ? 'رمز عبور جدید (حداقل ۶ کاراکتر)' : 'New password (min 6 chars)'}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      dir="ltr"
                      className={inputClass + ' pr-11'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((v) => !v)}
                      aria-label={showNewPassword ? (isFa ? 'مخفی کردن رمز' : 'Hide password') : (isFa ? 'نمایش رمز' : 'Show password')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] rounded-lg text-purple-500 hover:bg-purple-100/70 dark:hover:bg-purple-900/40 inline-flex items-center justify-center"
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full min-h-[42px] rounded-xl border border-purple-300 dark:border-purple-700 bg-purple-50 dark:bg-purple-950/60 text-xs font-bold text-purple-900 dark:text-amber-200"
                  >
                    {isFa ? 'ثبت رمز جدید' : 'Update password'}
                  </button>
                </form>
              </div>
            )}

            {message && (
              <p
                role="status"
                aria-live="polite"
                className={
                  'rounded-xl p-3 text-xs leading-relaxed flex items-center gap-2 ' +
                  (message.kind === 'error'
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200')
                }
              >
                {message.kind === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                <span>{message.text}</span>
              </p>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              disabled={busy}
              className={buttonClass + ' w-full bg-gradient-to-r from-rose-600 to-fuchsia-700 text-white'}
            >
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
              {copy.signout}
            </button>
          </div>
        ) : !configured ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/90 dark:bg-amber-950/30 p-4 space-y-2.5">
              <p className="font-bold text-amber-950 dark:text-amber-100">
                {isFa
                  ? 'برای ورود در نسخه موبایل، آدرس سرور لازم است.'
                  : 'Connect your server URL to sign in on mobile.'}
              </p>
              <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                {isFa
                  ? 'اگر می‌خواهی با حساب کاربری وارد شوی، از بخش تنظیمات آدرس سرور برنامه را وارد کن؛ در غیر این صورت می‌توانی بدون حساب از تمام بخش‌ها استفاده کنی.'
                  : 'Open Settings to save your backend server URL, or continue using all learning features as a guest.'}
              </p>
              {onOpenSettings && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="min-h-[42px] w-full rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2"
                >
                  <Settings className="h-4 w-4" />
                  <span>{isFa ? 'باز کردن تنظیمات سرور' : 'Open Server Settings'}</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {cloudAvailable && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={busy}
                  className={
                    buttonClass +
                    ' w-full border border-emerald-300/90 dark:border-emerald-700/70 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md hover:brightness-105'
                  }
                >
                  {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Cloud className="h-4 w-4" />}
                  <span>
                    {isFa
                      ? 'ورود با گوگل (ذخیره دائمی ابری)'
                      : isEs
                        ? 'Entrar con Google (nube permanente)'
                        : 'Continue with Google (Cloud Sync)'}
                  </span>
                </button>
                <p className="text-[11px] text-center text-emerald-800 dark:text-emerald-300/90 leading-relaxed">
                  {isFa
                    ? 'اطلاعات شما با حساب گوگل پس از آپدیت، ریپابلیش و تغییر سرور همیشه محفوظ می‌ماند.'
                    : 'Your words & progress stay synced across all app updates and server URLs.'}
                </p>
                {serverAvailable && (
                  <div className="relative py-1 flex items-center gap-2 text-[11px] text-slate-400 dark:text-purple-300/60">
                    <span className="flex-1 h-px bg-purple-200 dark:bg-purple-800/70" />
                    <span>{isFa ? 'یا حساب ایمیل و رمز روی سرور' : isEs ? 'o con correo y contraseña' : 'or server email account'}</span>
                    <span className="flex-1 h-px bg-purple-200 dark:bg-purple-800/70" />
                  </div>
                )}
              </div>
            )}

            {serverAvailable ? (
              <>
                <div className="grid grid-cols-2 gap-2 rounded-2xl border border-purple-200 dark:border-purple-800 bg-white/60 dark:bg-[#120B27]/60 p-1">
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className={
                      buttonClass +
                      ' ' +
                      (mode === 'signin'
                        ? 'bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white'
                        : 'text-purple-800 dark:text-purple-200')
                    }
                  >
                    <LogIn className="h-4 w-4" />
                    {copy.signin}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className={
                      buttonClass +
                      ' ' +
                      (mode === 'signup'
                        ? 'bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white'
                        : 'text-purple-800 dark:text-purple-200')
                    }
                  >
                    <UserPlus className="h-4 w-4" />
                    {copy.signup}
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
              {mode === 'signup' && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-purple-950 dark:text-purple-100">
                    {copy.name}
                  </span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    required
                    maxLength={60}
                    className={inputClass}
                  />
                </label>
              )}

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-purple-950 dark:text-purple-100">
                  {copy.email}
                </span>
                <span className="relative block" dir="ltr">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                    dir="ltr"
                    className={inputClass + ' pl-10'}
                    placeholder="name@example.com"
                  />
                </span>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-purple-950 dark:text-purple-100">
                  {copy.password}
                </span>
                <span className="relative block" dir="ltr">
                  <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    required
                    minLength={6}
                    dir="ltr"
                    className={inputClass + ' pl-10 pr-11'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? (isFa ? 'مخفی کردن رمز' : 'Hide password') : (isFa ? 'نمایش رمز' : 'Show password')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] rounded-lg text-purple-500 hover:bg-purple-100/70 dark:hover:bg-purple-900/40 inline-flex items-center justify-center"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </span>
              </label>

              {mode === 'signup' && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-purple-950 dark:text-purple-100">
                    {copy.confirm}
                  </span>
                  <span className="relative block" dir="ltr">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      dir="ltr"
                      className={inputClass + ' pr-11'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      aria-label={showConfirmPassword ? (isFa ? 'مخفی کردن رمز' : 'Hide password') : (isFa ? 'نمایش رمز' : 'Show password')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] rounded-lg text-purple-500 hover:bg-purple-100/70 dark:hover:bg-purple-900/40 inline-flex items-center justify-center"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </span>
                </label>
              )}

              {message && (
                <p
                  role="alert"
                  aria-live="polite"
                  className={
                    'rounded-xl p-3 text-xs leading-relaxed ' +
                    (message.kind === 'error'
                      ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200')
                  }
                >
                  {message.text}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className={
                  buttonClass +
                  ' w-full bg-gradient-to-r from-purple-700 via-fuchsia-600 to-amber-500 text-white shadow-md'
                }
              >
                {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                {copy.submit}
              </button>
            </form>
              </>
            ) : (
              <div className="space-y-3">
                {message && (
                  <p
                    role="alert"
                    aria-live="polite"
                    className={
                      'rounded-xl p-3 text-xs leading-relaxed ' +
                      (message.kind === 'error'
                        ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
                        : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200')
                    }
                  >
                    {message.text}
                  </p>
                )}
                {onOpenSettings && (
                  <div className="rounded-2xl border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/90 dark:bg-amber-950/30 p-3 space-y-2">
                    <p className="text-[11px] leading-relaxed text-amber-900 dark:text-amber-200">
                      {isFa
                        ? 'برای ورود با ایمیل/رمز سرور در موبایل، آدرس سرور را در تنظیمات وارد کن.'
                        : 'To use server email/password sign-in on mobile, save your server URL in Settings.'}
                    </p>
                    <button
                      type="button"
                      onClick={onOpenSettings}
                      className="min-h-[38px] w-full rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2"
                    >
                      <Settings className="h-4 w-4" />
                      <span>{isFa ? 'تنظیمات سرور' : 'Server Settings'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <p className="text-[11px] text-center text-slate-500 dark:text-purple-300/80">
              {isFa
                ? 'می‌توانی بدون ساخت حساب هم از برنامه استفاده کنی.'
                : isEs
                  ? 'También puedes usar la aplicación sin crear una cuenta.'
                  : 'You can also use the app without creating an account.'}
            </p>
          </div>
        )}

        {authReady && (onGetBackupSnapshot || onImportBackupSnapshot) && (
          <div className="mt-4 pt-3.5 border-t border-purple-200/70 dark:border-purple-800/60 space-y-2">
            <input
              ref={backupFileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportBackupChange}
              className="hidden"
            />
            <div className="grid grid-cols-2 gap-2">
              {onGetBackupSnapshot && (
                <button
                  type="button"
                  onClick={handleExportBackup}
                  disabled={busy}
                  className="min-h-[38px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white/80 dark:bg-[#1E1538] px-3 text-[11px] font-bold text-purple-900 dark:text-purple-100 inline-flex items-center justify-center gap-1.5 hover:bg-purple-50 dark:hover:bg-purple-900/40"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" />
                  <span>{isFa ? 'خروجی پشتیبان' : 'Export backup'}</span>
                </button>
              )}
              {onImportBackupSnapshot && (
                <button
                  type="button"
                  onClick={() => backupFileInputRef.current?.click()}
                  disabled={busy}
                  className="min-h-[38px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white/80 dark:bg-[#1E1538] px-3 text-[11px] font-bold text-purple-900 dark:text-purple-100 inline-flex items-center justify-center gap-1.5 hover:bg-purple-50 dark:hover:bg-purple-900/40"
                >
                  <Upload className="h-3.5 w-3.5 shrink-0" />
                  <span>{isFa ? 'بازیابی پشتیبان' : 'Restore backup'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {!user && (
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="mt-3 w-full min-h-[42px] rounded-xl text-xs font-bold text-purple-700 dark:text-purple-200 hover:bg-purple-100/70 dark:hover:bg-purple-900/30"
          >
            {copy.guest}
          </button>
        )}
      </section>
    </div>
  );
};
