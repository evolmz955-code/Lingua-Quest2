import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { installApiFetchRouting } from './utils/apiBase';
import './index.css';

declare global {
  interface Window {
    __lqBooted?: boolean;
    __lqBootWatchdog?: number;
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Lingua Quest runtime error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen flex items-center justify-center p-6 bg-[#EBE0FB] dark:bg-[#0B0718] text-[#1B1230] dark:text-[#F6F3FF]"
        >
          <div className="max-w-md w-full rounded-3xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-[#17112E] p-6 shadow-xl text-center space-y-4">
            <h1 className="text-lg font-extrabold text-purple-950 dark:text-white">
              خطایی در اجرای برنامه رخ داد
            </h1>
            <p className="text-sm text-slate-600 dark:text-purple-200/85 leading-relaxed">
              ممکن است داده‌های ذخیره شده با نسخه جدید ناسازگار شده باشند. می‌توانید صفحه را دوباره باز کنید یا حافظه موقت برنامه را بازنشانی کنید.
            </p>
            {this.state.message && (
              <p dir="ltr" className="text-xs font-mono text-purple-800 dark:text-amber-300 bg-purple-50 dark:bg-purple-950/60 rounded-xl p-2.5 break-words">
                {this.state.message}
              </p>
            )}
            <div className="flex items-center justify-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  try {
                    window.localStorage.clear();
                  } catch {
                    // ignore
                  }
                  window.location.reload();
                }}
                className="rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-4 py-2.5 text-xs font-bold shadow-xs"
              >
                بازنشانی حافظه و اجرای مجدد
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-xl border border-purple-300 dark:border-purple-700 bg-purple-50 dark:bg-purple-950/50 text-purple-900 dark:text-purple-100 px-4 py-2.5 text-xs font-bold"
              >
                بارگذاری مجدد
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

installApiFetchRouting();

const rootEl = document.getElementById('root');
if (rootEl) {
  window.__lqBooted = true;
  if (window.__lqBootWatchdog) {
    window.clearTimeout(window.__lqBootWatchdog);
    window.__lqBootWatchdog = undefined;
  }
  createRoot(rootEl).render(
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  );
}
