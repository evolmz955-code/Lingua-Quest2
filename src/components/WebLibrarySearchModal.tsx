import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  BookOpen,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Feather,
  Globe,
  HelpCircle,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import type { AcademicCoverCategory, CefrLevel, StoryItem, UiLanguage } from '../types';
import { ACADEMIC_COVER_CATEGORY_META } from '../data/scientificLiteraryTexts';
import {
  buildStoryItemFromWebExtract,
  isSafeHttpUrl,
  normalizeSummaryPercent,
  WEB_LIBRARY_TOPIC_PRESETS,
  WEB_SUMMARY_PERCENT_OPTIONS,
  type WebLibrarySearchKind,
  type WebLibrarySearchResult,
  type WebSearchCitation,
  type WebSummaryPercent,
} from '../utils/webLibraryLogic';
import { safeFetchJson } from '../utils/audioPlayer';
import { getApiBaseUrl } from '../utils/apiBase';
import { playSfx } from '../utils/soundEffects';

interface WebLibrarySearchModalProps {
  isOpen: boolean;
  uiLang: UiLanguage;
  initialKind: WebLibrarySearchKind;
  initialLevel: CefrLevel;
  academicCoverImages: Record<AcademicCoverCategory, string>;
  academicPlateHasPaperMargin: Record<AcademicCoverCategory, boolean>;
  savedSourceUrls: Set<string>;
  onSaveItem: (item: StoryItem) => void;
  onClose: () => void;
  onError?: (msg: string) => void;
}

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];

interface PreviewBundle {
  item: StoryItem;
  summaryPercent: WebSummaryPercent;
  summaryEngine: 'original' | 'ai' | 'extractive';
  originalWordCount: number;
  displayedWordCount: number;
  wasTruncated: boolean;
}

function StoryPreviewCover({ result }: { result: WebLibrarySearchResult }) {
  const paletteMap: Record<CefrLevel, string> = {
    A1: 'from-[#2A194E] via-[#412470] to-[#1A1033]',
    A2: 'from-[#1D2452] via-[#3A286E] to-[#141736]',
    B1: 'from-[#2F1A4B] via-[#592A64] to-[#1E1032]',
    B2: 'from-[#1F1738] via-[#4A2048] to-[#3B211E]',
  };
  return (
    <div
      className={`relative w-full h-full bg-gradient-to-br ${paletteMap[result.level]} p-2.5 flex flex-col justify-between text-white overflow-hidden`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-[10px] font-bold tracking-wide text-amber-300/95">
          {result.level}
        </span>
        <BookOpen className="h-3.5 w-3.5 text-purple-200/80 shrink-0" />
      </div>
      <div className="space-y-1">
        <span className="block text-[9px] font-medium text-amber-200/85 line-clamp-1">
          {result.disciplineFa}
        </span>
        <p dir="ltr" className="font-display-es text-[11px] font-extrabold leading-tight text-white line-clamp-3 text-left">
          {result.titleEs}
        </p>
      </div>
    </div>
  );
}

export const WebLibrarySearchModal: React.FC<WebLibrarySearchModalProps> = ({
  isOpen,
  uiLang,
  initialKind,
  initialLevel,
  academicCoverImages,
  academicPlateHasPaperMargin,
  savedSourceUrls,
  onSaveItem,
  onClose,
  onError,
}) => {
  const isRtl = uiLang === 'fa';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [kind, setKind] = useState<WebLibrarySearchKind>(initialKind);
  const [level, setLevel] = useState<CefrLevel>(initialLevel);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [importingId, setImportingId] = useState<string | null>(null);
  const [searchError, setSearchError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<WebLibrarySearchResult[]>([]);
  const [citations, setCitations] = useState<WebSearchCitation[]>([]);

  // Dedicated bilingual preview page state
  const [previewResult, setPreviewResult] = useState<WebLibrarySearchResult | null>(null);
  const [previewBundle, setPreviewBundle] = useState<PreviewBundle | null>(null);
  const [summaryPercent, setSummaryPercent] = useState<WebSummaryPercent>(100);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const [showTranslation, setShowTranslation] = useState(true);
  const previewCacheRef = useRef<Map<string, PreviewBundle>>(new Map());
  const previewRequestIdRef = useRef(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previewItem = previewBundle?.item ?? null;

  useEffect(() => {
    if (!isOpen) return;
    setKind(initialKind);
    setLevel(initialLevel);
    setSearchError('');
    setPreviewResult(null);
    setPreviewBundle(null);
    setSummaryPercent(100);
    setPreviewError('');
    setPreviewLoading(false);
    setTimeout(() => inputRef.current?.focus(), 60);
  }, [isOpen, initialKind, initialLevel]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (previewResult) {
        previewRequestIdRef.current += 1;
        setPreviewResult(null);
        setPreviewBundle(null);
        setPreviewError('');
        setPreviewLoading(false);
        return;
      }
      if (!importingId) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, importingId, previewResult, onClose]);

  const activePresets = useMemo(
    () => WEB_LIBRARY_TOPIC_PRESETS.filter((preset) => preset.kind === kind),
    [kind]
  );

  if (!isOpen) return null;

  const ensureServerConfigured = () => {
    if (Capacitor.isNativePlatform() && !getApiBaseUrl()) {
      throw new Error(
        uiLang === 'fa'
          ? 'برای جستجوی اینترنتی در نسخه اندروید، ابتدا آدرس سرور HTTPS را در تنظیمات ذخیره کن.'
          : 'Configure the HTTPS server URL in Settings first.'
      );
    }
  };

  const fetchBilingualExtract = async (
    result: WebLibrarySearchResult,
    pct: WebSummaryPercent = 100
  ): Promise<PreviewBundle> => {
    const safePct = normalizeSummaryPercent(pct);
    const cacheKey = `${result.sourceUrl || result.titleEs}::${result.level}::${result.kind}::${safePct}`;
    const cached = previewCacheRef.current.get(cacheKey);
    if (cached) return cached;

    ensureServerConfigured();
    const extracted = await safeFetchJson<Record<string, unknown>>(
      '/api/library/web-import',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleEs: result.titleEs,
          titleFa: result.titleFa,
          summaryFa: result.summaryFa,
          excerptEs: result.excerptEs,
          sourceUrl: result.sourceUrl,
          sourceName: result.sourceName,
          level: result.level,
          kind: result.kind,
          summaryMode: safePct,
          disciplineFa: result.disciplineFa,
          disciplineEs: result.disciplineEs,
        }),
      },
      uiLang === 'fa'
        ? 'دریافت و تبدیل این متن به نسخهٔ دوزبانه انجام نشد.'
        : 'Could not import and adapt this text.'
    );
    const storyItem = buildStoryItemFromWebExtract({
      extracted,
      searchResult: result,
    });
    const fallbackWordCount = storyItem.paragraphs
      .map((p) => p.es)
      .join(' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    const bundle: PreviewBundle = {
      item: storyItem,
      summaryPercent: safePct,
      summaryEngine:
        extracted.summaryEngine === 'ai' || extracted.summaryEngine === 'extractive'
          ? extracted.summaryEngine
          : 'original',
      originalWordCount:
        typeof extracted.originalWordCount === 'number' && extracted.originalWordCount > 0
          ? extracted.originalWordCount
          : fallbackWordCount,
      displayedWordCount:
        typeof extracted.displayedWordCount === 'number' && extracted.displayedWordCount > 0
          ? extracted.displayedWordCount
          : fallbackWordCount,
      wasTruncated: Boolean(extracted.wasTruncated),
    };
    previewCacheRef.current.set(cacheKey, bundle);
    return bundle;
  };

  const runSearch = async (overrideQuery?: string, overrideKind?: WebLibrarySearchKind, overrideLevel?: CefrLevel) => {
    const cleanQuery = (overrideQuery ?? query).trim();
    const targetKind = overrideKind ?? kind;
    const targetLevel = overrideLevel ?? level;
    if (cleanQuery.length < 2) {
      setSearchError(
        uiLang === 'fa'
          ? 'لطفاً حداقل ۲ حرف برای موضوع یا عنوان موردنظر وارد کن.'
          : 'Please enter at least 2 characters to search.'
      );
      return;
    }

    playSfx('pop');
    setQuery(cleanQuery);
    setSearching(true);
    setSearchError('');
    setHasSearched(true);
    setPreviewResult(null);
    setPreviewBundle(null);
    setSummaryPercent(100);
    setPreviewError('');
    try {
      ensureServerConfigured();
      const data = await safeFetchJson<{
        results?: WebLibrarySearchResult[];
        citations?: WebSearchCitation[];
        error?: string;
      }>(
        '/api/library/web-search',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: cleanQuery,
            level: targetLevel,
            kind: targetKind,
          }),
        },
        uiLang === 'fa'
          ? 'جستجو در منابع اسپانیایی وب انجام نشد. اتصال سرور را بررسی کن.'
          : 'Web search failed. Check your server connection.'
      );
      setResults(Array.isArray(data.results) ? data.results : []);
      setCitations(Array.isArray(data.citations) ? data.citations : []);
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : uiLang === 'fa'
            ? 'جستجوی اینترنتی ناموفق بود.'
            : 'Web search failed.';
      setSearchError(msg);
      setResults([]);
      setCitations([]);
      onError?.(msg);
    } finally {
      setSearching(false);
    }
  };

  const handleOpenPreview = async (
    result: WebLibrarySearchResult,
    requestedPct: WebSummaryPercent = 100
  ) => {
    playSfx('pop');
    const safePct = normalizeSummaryPercent(requestedPct);
    const reqId = previewRequestIdRef.current + 1;
    previewRequestIdRef.current = reqId;
    setPreviewResult(result);
    setSummaryPercent(safePct);
    setPreviewError('');
    setShowTranslation(true);

    const cacheKey = `${result.sourceUrl || result.titleEs}::${result.level}::${result.kind}::${safePct}`;
    const cached = previewCacheRef.current.get(cacheKey);
    if (cached) {
      setPreviewBundle(cached);
      setPreviewLoading(false);
      return;
    }

    setPreviewLoading(true);
    try {
      const bundle = await fetchBilingualExtract(result, safePct);
      if (previewRequestIdRef.current !== reqId) return;
      setPreviewBundle(bundle);
    } catch (error) {
      if (previewRequestIdRef.current !== reqId) return;
      const msg =
        error instanceof Error
          ? error.message
          : uiLang === 'fa'
            ? 'دریافت متن کامل و ترجمه فارسی ناموفق بود.'
            : 'Failed to load bilingual preview.';
      setPreviewError(msg);
      onError?.(msg);
    } finally {
      if (previewRequestIdRef.current === reqId) {
        setPreviewLoading(false);
      }
    }
  };

  const handleBackToResults = () => {
    playSfx('pop');
    previewRequestIdRef.current += 1;
    setPreviewResult(null);
    setPreviewBundle(null);
    setSummaryPercent(100);
    setPreviewError('');
    setPreviewLoading(false);
  };

  const handleSaveFromPreview = () => {
    if (!previewItem) return;
    playSfx('save');
    onSaveItem(previewItem);
  };

  const handleQuickSave = async (result: WebLibrarySearchResult, event: React.MouseEvent) => {
    event.stopPropagation();
    if (importingId) return;
    playSfx('pop');
    setImportingId(result.id);
    setSearchError('');
    try {
      const bundle = await fetchBilingualExtract(result, 100);
      playSfx('save');
      onSaveItem(bundle.item);
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : uiLang === 'fa'
            ? 'ذخیرهٔ این متن ناموفق بود.'
            : 'Failed to save this text.';
      setSearchError(msg);
      onError?.(msg);
    } finally {
      setImportingId(null);
    }
  };

  const heading = previewResult
    ? uiLang === 'fa'
      ? 'پیش‌نمایش متن و ترجمه'
      : uiLang === 'es'
        ? 'Vista previa bilingüe'
        : 'Bilingual Preview'
    : uiLang === 'fa'
      ? 'جستجوی گسترده در وب اسپانیایی'
      : uiLang === 'es'
        ? 'Búsqueda web para la biblioteca'
        : 'Web Library Discovery';
  const subtitle = previewResult
    ? uiLang === 'fa'
      ? 'متن زیر دقیقاً همان محتوایی است که با زدن «ذخیره در کتابخانه» به مجموعه شما اضافه می‌شود.'
      : uiLang === 'es'
        ? 'Revisa el texto completo y la traducción antes de guardarlo en tu biblioteca.'
        : 'Review the full text and Persian translation before saving it to your library.'
    : uiLang === 'fa'
      ? 'جستجوی آزاد در کل وب اسپانیایی (مجلات علمی، رسانه‌ها، سایت‌های ادبی، گوتنبرگ و آرشیوهای باز) — روی هر نتیجه بزن تا متن کامل با ترجمه را پیش از ذخیره ببینی.'
      : uiLang === 'es'
        ? 'Busca en toda la web en español y pulsa en cualquier resultado para ver el texto traducido antes de guardarlo.'
        : 'Search across the open Spanish web and click any result to preview the translated text before saving.';

  const previewIsAlreadySaved = Boolean(previewResult?.sourceUrl && savedSourceUrls.has(previewResult.sourceUrl));
  const previewCoverCategory = previewResult?.coverCategory;
  const previewCoverMeta = previewCoverCategory ? ACADEMIC_COVER_CATEGORY_META[previewCoverCategory] : null;
  const previewHasSafeUrl = isSafeHttpUrl(previewItem?.sourceUrl || previewResult?.sourceUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-0 sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget && !importingId) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        dir={isRtl ? 'rtl' : 'ltr'}
        className="w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-4xl bg-white dark:bg-[#16102B] sm:rounded-3xl border border-purple-200/80 dark:border-purple-800/70 shadow-2xl flex flex-col overflow-hidden"
      >
        <header className="px-4 pt-[calc(0.9rem+env(safe-area-inset-top))] pb-3.5 sm:px-6 sm:py-4 border-b border-purple-200/70 dark:border-purple-800/60 bg-gradient-to-l from-purple-50/90 via-white to-amber-50/70 dark:from-[#211542] dark:via-[#16102B] dark:to-[#241838] flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            {previewResult ? (
              <button
                type="button"
                onClick={handleBackToResults}
                aria-label={uiLang === 'fa' ? 'بازگشت به نتایج' : 'Back to results'}
                className="h-10 w-10 rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#1E1638] text-purple-800 dark:text-amber-300 flex items-center justify-center shrink-0 hover:bg-purple-50 dark:hover:bg-[#2A1F4B]"
              >
                <BackIcon className="h-5 w-5" />
              </button>
            ) : (
              <span className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-700 to-fuchsia-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Globe className="h-5 w-5" />
              </span>
            )}
            <div className="min-w-0 space-y-0.5">
              <h2 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug">
                {heading}
              </h2>
              <p className="text-xs text-slate-600 dark:text-purple-200/80 leading-relaxed">
                {subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={Boolean(importingId)}
            onClick={onClose}
            aria-label={uiLang === 'fa' ? 'بستن جستجو' : 'Close search'}
            className="min-h-[40px] min-w-[40px] shrink-0 inline-flex items-center justify-center rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#1E1638] text-slate-600 dark:text-purple-200 hover:text-purple-950 dark:hover:text-white disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {previewResult ? (
          /* ================= DEDICATED BILINGUAL PREVIEW PAGE ================= */
          <>
            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-4">
              {/* Summary & cover header card */}
              <div className="rounded-2xl border border-purple-200/80 dark:border-purple-800/70 bg-gradient-to-l from-purple-50/70 via-white to-amber-50/40 dark:from-[#20163E] dark:via-[#1B1335] dark:to-[#241838] p-3.5 sm:p-5 flex gap-3.5 sm:gap-5">
                <div className="w-20 sm:w-28 aspect-[3/4] shrink-0 self-start overflow-hidden rounded-xl border border-purple-200/80 dark:border-purple-700 bg-slate-900 shadow-xs">
                  {previewCoverCategory ? (
                    <img
                      src={academicCoverImages[previewCoverCategory]}
                      alt={previewItem?.titleFa || previewResult.titleFa}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${
                        academicPlateHasPaperMargin[previewCoverCategory] ? 'scale-[1.08]' : ''
                      }`}
                    />
                  ) : (
                    <StoryPreviewCover result={previewResult} />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-purple-300/85">
                    <span dir="ltr">{previewResult.level}</span> ·{' '}
                    {previewItem?.disciplineFa || previewResult.disciplineFa} ·{' '}
                    {uiLang === 'fa'
                      ? `${previewItem?.readingMinutes || previewResult.readingMinutes} دقیقه`
                      : `${previewItem?.readingMinutes || previewResult.readingMinutes} min`} ·{' '}
                    <span dir="ltr">{previewResult.sourceName}</span>
                    {previewCoverMeta && uiLang === 'fa' ? ` · جلد: ${previewCoverMeta.labelFa}` : ''}
                  </p>
                  <h3
                    dir="ltr"
                    className="font-display-es text-base sm:text-xl font-extrabold text-purple-950 dark:text-white leading-snug text-start"
                  >
                    {previewItem?.titleEs || previewResult.titleEs}
                  </h3>
                  <p className="text-sm font-bold text-purple-700 dark:text-amber-300 leading-snug">
                    {previewItem?.titleFa || previewResult.titleFa}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-100/85 leading-relaxed">
                    {previewItem?.summaryFa || previewResult.summaryFa}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1.5">
                    {previewHasSafeUrl && (
                      <a
                        href={previewItem?.sourceUrl || previewResult.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 dark:text-amber-300 hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span>{uiLang === 'fa' ? 'مشاهده منبع اصلی' : 'View original source'}</span>
                      </a>
                    )}
                    {previewItem && (
                      <button
                        type="button"
                        onClick={() => setShowTranslation((prev) => !prev)}
                        className="min-h-[32px] px-3 rounded-lg border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#16102B] text-xs font-bold text-purple-800 dark:text-purple-100 inline-flex items-center gap-1.5 hover:border-purple-400"
                      >
                        {showTranslation ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        <span>
                          {showTranslation
                            ? (uiLang === 'fa' ? 'پنهان کردن ترجمه' : 'Hide translation')
                            : (uiLang === 'fa' ? 'نمایش ترجمه' : 'Show translation')}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* User-controlled Summarization Strip (20% to 100%) matching Suggested Topics */}
              <div className="space-y-2">
                <div
                  role="group"
                  aria-label={uiLang === 'fa' ? 'انتخاب درصد متن کامل یا خلاصه‌سازی از ۲۰ تا ۱۰۰ درصد' : 'Summary percentage'}
                  className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar"
                >
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-purple-300/80 whitespace-nowrap shrink-0">
                    <Sparkles className="h-3.5 w-3.5 text-purple-600 dark:text-amber-300 shrink-0" />
                    <span>
                      {uiLang === 'fa'
                        ? 'میزان خلاصه‌سازی:'
                        : uiLang === 'es'
                          ? 'Resumen:'
                          : 'Summary:'}
                    </span>
                  </span>
                  {WEB_SUMMARY_PERCENT_OPTIONS.map((pct) => {
                    const isActive = summaryPercent === pct;
                    return (
                      <button
                        key={pct}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => void handleOpenPreview(previewResult, pct)}
                        className={`min-h-[30px] px-3 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'border-purple-700 bg-purple-700 text-white dark:border-amber-400 dark:bg-amber-400 dark:text-[#16102B]'
                            : 'border-purple-200/90 dark:border-purple-800 bg-white dark:bg-[#16102B] text-purple-800 dark:text-purple-100 hover:border-purple-400 dark:hover:border-amber-400/70'
                        }`}
                      >
                        {pct === 100
                          ? (uiLang === 'fa' ? 'کامل (۱۰۰٪)' : '100%')
                          : (uiLang === 'fa' ? `${pct.toLocaleString('fa-IR')}٪` : `${pct}%`)}
                      </button>
                    );
                  })}
                </div>

                {previewBundle && !previewLoading && (
                  <p className="text-[11px] font-medium text-slate-600 dark:text-purple-200/85">
                    {previewBundle.summaryPercent === 100
                      ? uiLang === 'fa'
                        ? `نمایش متن کامل اصلی: ${previewBundle.displayedWordCount.toLocaleString('fa-IR')} کلمه · ${previewItem?.paragraphs.length.toLocaleString('fa-IR')} بند (بدون خلاصه‌سازی)${previewBundle.wasTruncated ? ' — این کتاب بسیار طولانی است و بخش آغازین آن بارگذاری شد.' : ''}`
                        : `Full original text: ${previewBundle.displayedWordCount} words · ${previewItem?.paragraphs.length} paragraphs`
                      : uiLang === 'fa'
                        ? `${previewBundle.summaryEngine === 'ai' ? 'بازنویسی روان هوشمند' : 'خلاصهٔ پیوسته رایگان'}: ${previewBundle.displayedWordCount.toLocaleString('fa-IR')} کلمه از ${previewBundle.originalWordCount.toLocaleString('fa-IR')} کلمه اصلی (${Math.max(1, Math.round((previewBundle.displayedWordCount / Math.max(1, previewBundle.originalWordCount)) * 100)).toLocaleString('fa-IR')}٪)`
                        : `${previewBundle.summaryEngine === 'ai' ? 'Smooth AI rewrite' : 'Free cohesive summary'}: ${previewBundle.displayedWordCount} of ${previewBundle.originalWordCount} words`}
                  </p>
                )}
              </div>

              {previewLoading && (
                <div className="py-12 flex flex-col items-center justify-center gap-3 text-center rounded-2xl border border-dashed border-purple-200 dark:border-purple-800/80 bg-purple-50/40 dark:bg-[#1C1436]/50">
                  <Loader2 className="h-8 w-8 animate-spin text-purple-700 dark:text-amber-300" />
                  <div className="space-y-1 max-w-md px-4">
                    <p className="text-sm font-bold text-purple-950 dark:text-white">
                      {summaryPercent === 100
                        ? (uiLang === 'fa'
                            ? `در حال دریافت متن کامل و ترجمه فارسی از ${previewResult.sourceName}...`
                            : `Loading full text and translation from ${previewResult.sourceName}...`)
                        : (uiLang === 'fa'
                            ? `در حال بازنویسی روان (${summaryPercent.toLocaleString('fa-IR')}٪) و ترجمه فارسی...`
                            : `Rewriting smoothly (~${summaryPercent}%) and translating...`)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-purple-300/80">
                      {summaryPercent === 100
                        ? (uiLang === 'fa'
                            ? 'تمام بندهای واقعی داستان/مقاله بدون کوتاه‌سازی همراه با ترجمه فارسی آماده می‌شوند.'
                            : 'Preparing every original paragraph with Persian translation.')
                        : (uiLang === 'fa'
                            ? 'داستان یا مقاله به‌صورت پیوسته و روان همراه با ترجمه دقیق فارسی بازنویسی می‌شود.'
                            : 'Preparing a cohesive rewritten edition with Persian translation.')}
                    </p>
                  </div>
                </div>
              )}

              {!previewLoading && previewError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/35 px-4 py-4 text-xs sm:text-sm text-rose-800 dark:text-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <span>{previewError}</span>
                  <button
                    type="button"
                    onClick={() => void handleOpenPreview(previewResult, summaryPercent)}
                    className="min-h-[36px] px-3.5 rounded-xl bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{uiLang === 'fa' ? 'تلاش مجدد' : 'Retry'}</span>
                  </button>
                </div>
              )}

              {!previewLoading && previewItem && (
                <div className="space-y-4">
                  {/* Full bilingual paragraphs */}
                  <section className="space-y-3" aria-label={uiLang === 'fa' ? 'متن کامل دوزبانه' : 'Full bilingual text'}>
                    {previewItem.paragraphs.map((para, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-purple-200/75 dark:border-purple-800/70 bg-white dark:bg-[#1C1436] p-4 sm:p-5 space-y-2.5 shadow-2xs"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="text-[11px] font-bold text-purple-500 dark:text-amber-300/80 pt-1 shrink-0 tabular-nums">
                            {idx + 1}
                          </span>
                          <p
                            dir="ltr"
                            className="flex-1 font-es text-sm sm:text-[15.5px] leading-8 text-slate-900 dark:text-purple-50 text-left"
                          >
                            {para.es}
                          </p>
                        </div>
                        {showTranslation && (
                          <p className="pt-2.5 border-t border-purple-100 dark:border-purple-900/60 text-xs sm:text-sm leading-7 text-slate-600 dark:text-purple-200/90">
                            {para.fa}
                          </p>
                        )}
                      </div>
                    ))}
                  </section>

                  {/* Glossary */}
                  {previewItem.glossary.length > 0 && (
                    <section className="rounded-2xl border border-purple-200/75 dark:border-purple-800/70 bg-purple-50/50 dark:bg-[#1B1334] p-4 space-y-2.5">
                      <h4 className="text-xs sm:text-sm font-extrabold text-purple-950 dark:text-white">
                        {uiLang === 'fa' ? 'واژه‌نامه کلیدی این متن' : 'Key Glossary'}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {previewItem.glossary.map((entry, idx) => (
                          <div
                            key={`${entry.word}-${idx}`}
                            className="rounded-xl bg-white dark:bg-[#16102B] border border-purple-100 dark:border-purple-800/60 px-3 py-2 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p dir="ltr" className="font-display-es text-xs sm:text-sm font-bold text-purple-900 dark:text-amber-300 text-left truncate">
                                {entry.word}
                              </p>
                              {entry.pronunciation && (
                                <p className="text-[11px] text-slate-400 dark:text-purple-300/70 truncate">
                                  {entry.pronunciation}
                                </p>
                              )}
                            </div>
                            <span className="text-xs font-semibold text-slate-700 dark:text-purple-100 shrink-0">
                              {entry.meaningFa}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Comprehension quiz readiness */}
                  {previewItem.readingQuestions && previewItem.readingQuestions.length > 0 && (
                    <section className="rounded-2xl border border-amber-200/80 dark:border-amber-700/50 bg-amber-50/60 dark:bg-[#241A2E] p-4 space-y-2">
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-300">
                        <HelpCircle className="h-4 w-4 shrink-0" />
                        <span>
                          {uiLang === 'fa'
                            ? `${previewItem.readingQuestions.length} سؤال درک مطلب همراه این متن ذخیره می‌شود`
                            : `${previewItem.readingQuestions.length} comprehension questions included`}
                        </span>
                      </div>
                      <ul className="space-y-1 text-xs text-slate-700 dark:text-purple-100/85 list-disc list-inside">
                        {previewItem.readingQuestions.map((q) => (
                          <li key={q.id}>{q.questionFa}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>
              )}
            </div>

            {/* Sticky footer CTA */}
            <footer className="px-4 pt-3 pb-[calc(0.9rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-3.5 border-t border-purple-200/70 dark:border-purple-800/60 bg-white dark:bg-[#16102B] flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={handleBackToResults}
                className="min-h-[42px] px-4 rounded-xl border border-purple-200 dark:border-purple-700 bg-purple-50/70 dark:bg-[#1E1638] text-xs sm:text-sm font-bold text-purple-900 dark:text-purple-100 inline-flex items-center gap-1.5 hover:bg-purple-100 dark:hover:bg-[#2A1F4B]"
              >
                <BackIcon className="h-4 w-4" />
                <span>{uiLang === 'fa' ? 'بازگشت به نتایج' : 'Back to results'}</span>
              </button>

              <button
                type="button"
                disabled={previewLoading || !previewItem}
                onClick={handleSaveFromPreview}
                className={`min-h-[42px] px-5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors disabled:opacity-55 ${
                  previewIsAlreadySaved
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:opacity-95 text-white'
                }`}
              >
                {previewIsAlreadySaved ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>
                  {previewIsAlreadySaved
                    ? (uiLang === 'fa' ? 'باز کردن در کتابخانه' : 'Open in library')
                    : (uiLang === 'fa' ? 'ذخیره در کتابخانه' : 'Save to library')}
                </span>
              </button>
            </footer>
          </>
        ) : (
          /* ================= SEARCH & DIVERSE WEB RESULTS VIEW ================= */
          <>
            <div className="px-4 py-3.5 sm:px-6 border-b border-purple-100 dark:border-purple-900/60 bg-slate-50/70 dark:bg-[#1B1334]/70 space-y-3 shrink-0">
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5">
                <div
                  role="tablist"
                  aria-label={uiLang === 'fa' ? 'نوع متن' : 'Content type'}
                  className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-purple-100/80 dark:bg-[#231942]"
                >
                  {([
                    { key: 'story', fa: 'داستان', es: 'Cuento', en: 'Story', Icon: BookOpen },
                    { key: 'scientific', fa: 'مقاله علمی', es: 'Científico', en: 'Scientific', Icon: Atom },
                    { key: 'literary', fa: 'متن ادبی', es: 'Literario', en: 'Literary', Icon: Feather },
                  ] as const).map(({ key, fa, es, en, Icon }) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={kind === key}
                      onClick={() => {
                        playSfx('pop');
                        setKind(key);
                      }}
                      className={`min-h-[36px] px-2 rounded-lg text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                        kind === key
                          ? 'bg-white dark:bg-[#16102B] text-purple-900 dark:text-amber-300 shadow-xs'
                          : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-950 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{uiLang === 'fa' ? fa : uiLang === 'es' ? es : en}</span>
                    </button>
                  ))}
                </div>

                <div
                  role="group"
                  aria-label={uiLang === 'fa' ? 'سطح زبان' : 'CEFR level'}
                  className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-purple-100/80 dark:bg-[#231942] sm:min-w-[200px]"
                >
                  {LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      aria-pressed={level === lvl}
                      onClick={() => {
                        playSfx('pop');
                        setLevel(lvl);
                      }}
                      className={`min-h-[36px] px-2.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                        level === lvl
                          ? 'bg-white dark:bg-[#16102B] text-purple-900 dark:text-amber-300 shadow-xs'
                          : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-950 dark:hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void runSearch();
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <div className="relative flex-1">
                  <Search
                    className={`h-4 w-4 text-purple-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                      isRtl ? 'right-3.5' : 'left-3.5'
                    }`}
                  />
                  <input
                    ref={inputRef}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={
                      kind === 'scientific'
                        ? (uiLang === 'fa' ? 'مثلاً: سیاه‌چاله‌ها، مغز و حافظه، انرژی خورشیدی...' : 'e.g. black holes, memory, solar energy...')
                        : kind === 'literary'
                          ? (uiLang === 'fa' ? 'مثلاً: فدریکو گارسیا لورکا، سروانتس، شعر اسپانیایی...' : 'e.g. Lorca, Cervantes, Spanish poetry...')
                          : (uiLang === 'fa' ? 'مثلاً: داستان کوتاه سفر، معمای مادرید، افسانه...' : 'e.g. train trip, mystery in Madrid, fable...')
                    }
                    className={`w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#16102B] text-sm text-slate-900 dark:text-white ${
                      isRtl ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching || Boolean(importingId)}
                  className="min-h-[42px] px-5 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:opacity-95 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
                  <span>
                    {searching
                      ? (uiLang === 'fa' ? 'در حال جستجو...' : 'Searching...')
                      : (uiLang === 'fa' ? 'جستجو در وب' : uiLang === 'es' ? 'Buscar' : 'Search web')}
                  </span>
                </button>
              </form>

              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-purple-300/80 whitespace-nowrap shrink-0">
                  {uiLang === 'fa' ? 'موضوع‌های پیشنهادی:' : 'Suggested:'}
                </span>
                {activePresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={searching || Boolean(importingId)}
                    onClick={() => void runSearch(uiLang === 'fa' ? preset.queryFa : preset.queryEs, preset.kind, level)}
                    className="min-h-[30px] px-2.5 py-1 rounded-lg border border-purple-200/90 dark:border-purple-800 bg-white dark:bg-[#16102B] text-[11px] font-semibold text-purple-800 dark:text-purple-100 hover:border-purple-400 dark:hover:border-amber-400/70 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    {uiLang === 'fa' ? preset.queryFa : preset.queryEs}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-4">
              {searchError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/35 px-4 py-3 text-xs sm:text-sm text-rose-800 dark:text-rose-200 leading-relaxed flex items-start justify-between gap-3"
                >
                  <span>{searchError}</span>
                  <button
                    type="button"
                    onClick={() => setSearchError('')}
                    className="shrink-0 font-bold px-1.5 hover:opacity-75"
                    aria-label={uiLang === 'fa' ? 'بستن پیام خطا' : 'Dismiss'}
                  >
                    ×
                  </button>
                </div>
              )}

              {searching && (
                <div className="py-10 flex flex-col items-center justify-center gap-3 text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-purple-700 dark:text-amber-300" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-purple-950 dark:text-white">
                      {uiLang === 'fa'
                        ? `در حال جستجو در سراسر وب اسپانیایی برای سطح ${level}...`
                        : `Searching across the Spanish web for level ${level}...`}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-purple-300/80">
                      {uiLang === 'fa'
                        ? 'مقالات، داستان‌ها و منابع متنوع از سایت‌های علمی، ادبی و آموزشی گردآوری می‌شوند.'
                        : 'Gathering diverse articles, stories, and literary texts from open Spanish sites.'}
                    </p>
                  </div>
                </div>
              )}

              {!searching && !hasSearched && results.length === 0 && (
                <div className="py-8 px-4 text-center space-y-2.5 max-w-lg mx-auto">
                  <Globe className="h-9 w-9 mx-auto text-purple-600/80 dark:text-amber-300/80" />
                  <p className="text-sm font-bold text-purple-950 dark:text-white">
                    {uiLang === 'fa'
                      ? 'موضوع موردنظرت را بنویس یا یکی از پیشنهادهای بالا را بزن'
                      : 'Enter a topic or pick a suggested preset above'}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-purple-200/75 leading-relaxed">
                    {uiLang === 'fa'
                      ? 'نتایج از دامنه‌های متنوع وب اسپانیایی (رسانه‌های علمی، ژورنال‌های دانشگاهی DOAJ، گوتنبرگ، سایت‌های ادبی و داستانی و دانشنامه‌ها) بدون محدودیت سهمیه پیدا می‌شوند. با کلیک روی هر نتیجه، متن کامل و ترجمه فارسی آن در صفحه پیش‌نمایش باز می‌شود تا پیش از ذخیره کامل مطالعه‌اش کنی.'
                      : 'Discovers readings across diverse Spanish sites (journals, magazines, Project Gutenberg, literature blogs, and encyclopedias). Click any result to open its full bilingual preview before saving.'}
                  </p>
                </div>
              )}

              {!searching && hasSearched && results.length === 0 && !searchError && (
                <div className="py-10 text-center space-y-2">
                  <p className="text-sm font-bold text-purple-950 dark:text-white">
                    {uiLang === 'fa'
                      ? 'نتیجه‌ای برای این موضوع پیدا نشد.'
                      : 'No matching resources found.'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-purple-300/80">
                    {uiLang === 'fa'
                      ? 'عبارت را کوتاه‌تر کن یا یکی از موضوع‌های پیشنهادی را امتحان کن.'
                      : 'Try a shorter query or select one of the topic presets.'}
                  </p>
                </div>
              )}

              {!searching && results.length > 0 && (
                <div className="space-y-3">
                  {results.map((result) => {
                    const isAlreadySaved = Boolean(result.sourceUrl && savedSourceUrls.has(result.sourceUrl));
                    const isImporting = importingId === result.id;
                    const coverCategory = result.coverCategory;
                    const coverMeta = coverCategory ? ACADEMIC_COVER_CATEGORY_META[coverCategory] : null;
                    const hasSafeUrl = isSafeHttpUrl(result.sourceUrl);

                    return (
                      <article
                        key={result.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => void handleOpenPreview(result)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            void handleOpenPreview(result);
                          }
                        }}
                        className="group cursor-pointer rounded-2xl border border-purple-200/80 dark:border-purple-800/70 bg-white dark:bg-[#1C1436] p-3 sm:p-4 flex gap-3 sm:gap-4 shadow-2xs hover:border-purple-500 dark:hover:border-amber-400/70 hover:bg-purple-50/30 dark:hover:bg-[#221842] focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
                      >
                        <div className="w-20 sm:w-24 aspect-[3/4] shrink-0 self-start overflow-hidden rounded-xl border border-purple-200/70 dark:border-purple-800 bg-slate-900">
                          {coverCategory ? (
                            <img
                              src={academicCoverImages[coverCategory]}
                              alt={result.titleFa}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover group-hover:scale-[1.03] transition-transform ${
                                academicPlateHasPaperMargin[coverCategory] ? 'scale-[1.08]' : ''
                              }`}
                            />
                          ) : (
                            <StoryPreviewCover result={result} />
                          )}
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <p className="text-[11px] font-medium text-slate-500 dark:text-purple-300/80 line-clamp-1">
                              <span dir="ltr">{result.level}</span> · {result.disciplineFa} ·{' '}
                              {uiLang === 'fa' ? `${result.readingMinutes} دقیقه` : `${result.readingMinutes} min`} ·{' '}
                              <span dir="ltr" className="font-semibold text-purple-700/90 dark:text-amber-300/90">{result.sourceName}</span>
                              {coverMeta && uiLang === 'fa' ? (
                                <span className="hidden sm:inline"> · جلد: {coverMeta.labelFa}</span>
                              ) : null}
                            </p>
                            <h3
                              dir="ltr"
                              className="font-display-es text-sm sm:text-base font-extrabold text-purple-950 dark:text-white group-hover:text-purple-700 dark:group-hover:text-amber-300 leading-snug text-left line-clamp-2 transition-colors"
                            >
                              {result.titleEs}
                            </h3>
                            {result.titleFa.trim().toLowerCase() !== result.titleEs.trim().toLowerCase() && (
                              <p className={`text-xs sm:text-sm font-bold text-purple-700 dark:text-amber-300 leading-snug line-clamp-1 ${isRtl ? 'text-right' : 'text-left'}`}>
                                {result.titleFa}
                              </p>
                            )}
                            <p className="text-xs text-slate-600 dark:text-purple-100/80 leading-relaxed line-clamp-2">
                              {result.summaryFa}
                            </p>
                            <p
                              dir="ltr"
                              className="font-es text-[11px] italic text-slate-500 dark:text-purple-300/75 leading-relaxed line-clamp-2 text-start pt-0.5"
                            >
                              “{result.excerptEs}”
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-purple-100/80 dark:border-purple-900/60">
                            {hasSafeUrl ? (
                              <a
                                href={result.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(event) => event.stopPropagation()}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-purple-200 hover:text-purple-700 dark:hover:text-amber-300 hover:underline whitespace-nowrap"
                              >
                                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                                <span>{uiLang === 'fa' ? 'منبع اصلی' : 'Source'}</span>
                              </a>
                            ) : (
                              <span className="text-[11px] text-slate-400">
                                {result.sourceName}
                              </span>
                            )}

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  void handleOpenPreview(result);
                                }}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl border border-purple-200 dark:border-purple-700 bg-purple-50 dark:bg-[#231942] hover:bg-purple-100 dark:hover:bg-[#2E2154] text-purple-800 dark:text-purple-100 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>{uiLang === 'fa' ? 'مشاهده متن و ترجمه' : 'Preview'}</span>
                              </button>

                              <button
                                type="button"
                                disabled={isAlreadySaved || Boolean(importingId)}
                                onClick={(event) => void handleQuickSave(result, event)}
                                className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                                  isAlreadySaved
                                    ? 'border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 cursor-default'
                                    : 'bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white'
                                }`}
                              >
                                {isImporting ? (
                                  <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    <span>{uiLang === 'fa' ? 'ذخیره...' : 'Saving...'}</span>
                                  </>
                                ) : isAlreadySaved ? (
                                  <>
                                    <Check className="h-3.5 w-3.5" />
                                    <span>{uiLang === 'fa' ? 'ذخیره شده' : 'Saved'}</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3.5 w-3.5" />
                                    <span>{uiLang === 'fa' ? 'ذخیره' : 'Save'}</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}

                  {citations.length > 0 && (
                    <div className="pt-2 border-t border-purple-200/70 dark:border-purple-800/60 space-y-1.5">
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-purple-300/80">
                        {uiLang === 'fa' ? 'منابع واقعی یافت‌شده از سراسر وب:' : 'Verified web sources:'}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                        {citations.slice(0, 8).map((cite) => (
                          <a
                            key={cite.url}
                            href={cite.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-purple-700 dark:text-amber-300 hover:underline max-w-full"
                          >
                            <ExternalLink className="h-3 w-3 shrink-0" />
                            <span className="truncate max-w-[220px]">{cite.title || cite.url}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
