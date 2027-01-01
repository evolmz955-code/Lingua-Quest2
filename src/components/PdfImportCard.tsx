import React, { useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { CheckCircle2, FileUp, Loader2, AlertCircle } from 'lucide-react';
import type { UiLanguage } from '../types';
import { fileToBase64, safeFetchJson } from '../utils/audioPlayer';
import { getUiStrings } from '../utils/i18n';
import { playSfx } from '../utils/soundEffects';
import { getApiBaseUrl } from '../utils/apiBase';

function validItemsCount(items: unknown[]): number {
  return items.filter((item) =>
    Boolean(
      item &&
      typeof item === 'object' &&
      typeof (item as Record<string, unknown>).es === 'string' &&
      String((item as Record<string, unknown>).es).trim() &&
      typeof (item as Record<string, unknown>).fa === 'string' &&
      String((item as Record<string, unknown>).fa).trim()
    )
  ).length;
}

interface PdfImportCardProps {
  targetModule: 'vocab' | 'slang' | 'grammar' | 'library';
  availableCategories?: string[];
  title?: string;
  description?: string;
  buttonLabel?: string;
  extraBody?: Record<string, unknown>;
  uiLang?: UiLanguage;
  extraAction?: React.ReactNode;
  children?: React.ReactNode;
  flat?: boolean;
  compact?: boolean;
  fullWidth?: boolean;
  onImported: (payload: unknown) => number | void;
}

export const PdfImportCard: React.FC<PdfImportCardProps> = ({
  targetModule,
  availableCategories = [],
  title = '',
  description = '',
  buttonLabel,
  extraBody,
  uiLang = 'fa',
  extraAction,
  children,
  flat = false,
  compact = false,
  fullWidth = false,
  onImported,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const t = getUiStrings(uiLang);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const lowerName = file.name.toLowerCase();
    let isPdf = lowerName.endsWith('.pdf') || file.type === 'application/pdf';
    const isTxt =
      lowerName.endsWith('.txt') ||
      lowerName.endsWith('.md') ||
      file.type.startsWith('text/');

    if (!isPdf && !isTxt && (!file.type || file.type === 'application/octet-stream')) {
      try {
        const head = await file.slice(0, 8).text();
        if (head.startsWith('%PDF-')) {
          isPdf = true;
        }
      } catch {
        // Ignore slice errors and fall back to extension/MIME validation
      }
    }

    if (!isPdf && !isTxt) {
      playSfx('wrong');
      setMessage({
        type: 'error',
        text:
          uiLang === 'fa'
            ? 'لطفاً فقط فایل PDF، TXT یا Markdown (MD) انتخاب کنید.'
            : uiLang === 'es'
              ? 'Selecciona únicamente un archivo PDF, TXT o MD.'
              : 'Please select a PDF, TXT, or Markdown file.',
      });
      e.target.value = '';
      return;
    }
    if (file.size === 0 && !Capacitor.isNativePlatform()) {
      setMessage({ type: 'error', text: uiLang === 'fa' ? 'فایل انتخاب‌شده خالی است؛ فایل دیگری را انتخاب کن.' : 'The selected file is empty. Choose another file.' });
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

    if (Capacitor.isNativePlatform() && !getApiBaseUrl()) {
      setMessage({
        type: 'error',
        text: uiLang === 'fa'
          ? 'ابتدا آدرس سرور را در بخش تنظیمات (آیکون چرخ‌دنده بالا) ← اتصال به سرور هوش مصنوعی وارد و ذخیره کن.'
          : uiLang === 'es'
            ? 'Configura primero la URL del servidor en Ajustes.'
            : 'Set the API server URL in Settings before importing a PDF.',
      });
      e.target.value = '';
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      const fileBase64 = await fileToBase64(file);
      const resolvedMime = isTxt
        ? 'text/plain'
        : isPdf
          ? 'application/pdf'
          : file.type || 'application/pdf';
      const data = await safeFetchJson<Record<string, unknown>>(
        '/api/import-pdf',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetModule,
            fileBase64,
            mimeType: resolvedMime,
            fileName: file.name,
            ...(extraBody ?? {}),
            ...(targetModule === 'vocab' ? { existingCategories: availableCategories } : {}),
          }),
        },
        'پردازش فایل ناموفق بود.'
      );
      let inferredCount = 0;
      if (targetModule === 'vocab' || targetModule === 'slang') {
        if (!Array.isArray(data.items) || data.items.length === 0) {
          throw new Error('از فایل هیچ واژه یا اصطلاح معتبری استخراج نشد.');
        }
        inferredCount = validItemsCount(data.items);
      } else if (targetModule === 'grammar') {
        if (
          typeof data.titleFa !== 'string' || !data.titleFa.trim() ||
          !Array.isArray(data.examples) || data.examples.length === 0 ||
          !Array.isArray(data.rules) || data.rules.length === 0
        ) {
          throw new Error('ساختار درس گرامر کامل نیست؛ فایل واضح‌تری انتخاب کن یا آن را به TXT تبدیل کن.');
        }
        inferredCount = 1;
      } else {
        if (
          typeof data.titleEs !== 'string' || !data.titleEs.trim() ||
          !Array.isArray(data.paragraphs) || data.paragraphs.length === 0 ||
          !data.paragraphs.every((item) => Boolean(
            item && typeof item.es === 'string' && item.es.trim() &&
            typeof item.fa === 'string' && item.fa.trim()
          ))
        ) {
          throw new Error('از فایل، داستان دوزبانهٔ معتبری ساخته نشد. PDF باید متن قابل انتخاب داشته باشد؛ نسخهٔ TXT آن را هم می‌توانی وارد کنی.');
        }
        inferredCount = 1;
      }
      const acceptedCount = onImported(data);
      const itemCount = typeof acceptedCount === 'number' ? acceptedCount : inferredCount;
      if (itemCount <= 0) throw new Error('محتوای جدیدی برای افزودن پیدا نشد؛ همه موارد قبلاً در برنامه وجود دارند.');
      const skippedCount = Math.max(0, inferredCount - itemCount);
      playSfx('fanfare');
      setMessage({
        type: 'success',
        text:
          uiLang === 'fa'
            ? `فایل «${file.name}» پردازش شد؛ ${itemCount} مورد جدید اضافه شد${skippedCount ? ` و ${skippedCount} مورد تکراری رد شد.` : '.'}`
            : uiLang === 'es'
              ? `"${file.name}" procesado: ${itemCount} elemento(s) nuevo(s) añadido(s)${skippedCount ? `; ${skippedCount} duplicado(s) omitido(s).` : '.'}`
              : `"${file.name}" processed: ${itemCount} new item(s) added${skippedCount ? `; ${skippedCount} duplicate(s) skipped.` : '.'}`,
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
    <div
      className={
        flat
          ? fullWidth
            ? 'w-full space-y-2'
            : 'w-auto shrink-0 space-y-2'
          : 'rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-5 shadow-xs space-y-3'
      }
    >
      <div
        className={
          flat ? (fullWidth ? 'w-full' : 'w-auto') : 'flex flex-col sm:flex-row sm:items-center justify-between gap-4'
        }
      >
        {(title || description) && (
          <div className="space-y-1">
            {title && (
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {description}
              </p>
            )}
          </div>
        )}
        <div className={flat ? (fullWidth ? 'flex flex-row items-center gap-2 w-full' : 'flex flex-row items-center gap-2 w-auto') : 'flex flex-row items-center gap-2 shrink-0'}>
          <input
            ref={inputRef}
            type="file"
            accept={Capacitor.isNativePlatform() ? '*/*' : '.pdf,application/pdf,.txt,text/plain,.md,text/markdown'}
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
            className={`inline-flex items-center justify-center gap-1 rounded-xl bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-400 dark:text-slate-950 text-white font-semibold transition-colors whitespace-nowrap disabled:opacity-60 ${
              flat
                ? compact
                  ? `${fullWidth ? 'w-full min-h-[34px] px-1.5 sm:px-2.5 text-[10.5px] sm:text-[11px]' : 'min-h-[32px] px-2.5 text-[11px]'} py-1`
                  : 'w-full min-h-[40px] px-3 sm:px-4 py-2 text-xs'
                : 'shrink-0 min-h-[40px] px-3 sm:px-4 py-2 text-xs'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className={`${compact ? 'h-3 w-3' : 'h-4 w-4'} animate-spin`} />
                <span>{t.common.buildingFromPdf}</span>
              </>
            ) : (
              <>
                <FileUp className={`${compact ? 'h-3 w-3' : 'h-4 w-4'} shrink-0`} />
                <span className="truncate">{buttonLabel || t.common.uploadPdfBtn}</span>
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
