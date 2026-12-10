import React, { useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { CheckCircle2, FileUp, Loader2, AlertCircle } from 'lucide-react';
import type { UiLanguage } from '../types';
import { fileToBase64, safeFetchJson } from '../utils/audioPlayer';
import { getUiStrings } from '../utils/i18n';
import { playSfx } from '../utils/soundEffects';
import { getApiBaseUrl } from '../utils/apiBase';

interface PdfImportCardProps {
  targetModule: 'vocab' | 'grammar' | 'library';
  title: string;
  description: string;
  uiLang?: UiLanguage;
  extraAction?: React.ReactNode;
  children?: React.ReactNode;
  onImported: (payload: unknown) => void;
}

export const PdfImportCard: React.FC<PdfImportCardProps> = ({
  targetModule,
  title,
  description,
  uiLang = 'fa',
  extraAction,
  children,
  onImported,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const t = getUiStrings(uiLang);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (Capacitor.isNativePlatform() && !getApiBaseUrl()) {
      setMessage({
        type: 'error',
        text: uiLang === 'fa'
          ? 'برای پردازش فایل باید ابتدا آدرس سرور آنلاین را در بخش «استودیو صوتی ← اتصال به سرور» ذخیره کنی. پردازش PDF به اتصال Gemini نیاز دارد.'
          : uiLang === 'es'
            ? 'Configura primero la URL del servidor en Estudio de audio. El procesamiento de PDF requiere conexión con Gemini.'
            : 'First save the online API server URL in Audio Studio → Server connection. PDF processing requires Gemini.',
      });
      e.target.value = '';
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      playSfx('wrong');
      setMessage({
        type: 'error',
        text:
          uiLang === 'fa'
            ? 'حجم فایل باید کمتر از ۱۵ مگابایت باشد.'
            : uiLang === 'es'
              ? 'El archivo debe pesar menos de 15 MB.'
              : 'File size must be under 15 MB.',
      });
      e.target.value = '';
      return;
    }

    setLoading(true);
    setMessage(null);
    try {
      const fileBase64 = await fileToBase64(file);
      const lowerName = file.name.toLowerCase();
      const resolvedMime = lowerName.endsWith('.txt')
        ? 'text/plain'
        : lowerName.endsWith('.pdf')
          ? 'application/pdf'
          : file.type || 'application/pdf';
      const data = await safeFetchJson(
        '/api/import-pdf',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetModule,
            fileBase64,
            mimeType: resolvedMime,
            fileName: file.name,
          }),
        },
        'پردازش فایل ناموفق بود.'
      );
      onImported(data);
      playSfx('fanfare');
      setMessage({
        type: 'success',
        text:
          uiLang === 'fa'
            ? `فایل «${file.name}» با موفقیت پردازش و به برنامه اضافه شد.`
            : uiLang === 'es'
              ? `"${file.name}" procesado y añadido correctamente.`
              : `"${file.name}" was processed and added.`,
      });
    } catch (err) {
      playSfx('wrong');
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'خطا در بارگذاری فایل PDF',
      });
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-5 shadow-xs space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto shrink-0">
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf,.txt,text/plain"
            onChange={handleFileChange}
            aria-hidden="true"
            tabIndex={-1}
            className="sr-only"
            id={`pdf-upload-${targetModule}`}
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              playSfx('pop');
              inputRef.current?.click();
            }}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-400 dark:text-slate-950 text-white px-3 sm:px-4 py-2 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{t.common.buildingFromPdf}</span>
              </>
            ) : (
              <>
                <FileUp className="h-4 w-4 shrink-0" />
                <span>{t.common.uploadPdfBtn}</span>
              </>
            )}
          </button>
          {extraAction}
        </div>
      </div>

      {children}

      {message && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium ${
            message.type === 'success'
              ? 'bg-purple-50 text-purple-900 border border-purple-300 dark:bg-purple-950/60 dark:text-amber-200 dark:border-purple-700'
              : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/50 dark:text-red-200 dark:border-red-800'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-purple-700 dark:text-amber-300" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}
    </div>
  );
};
