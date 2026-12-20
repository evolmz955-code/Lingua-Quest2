import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CirclePlus,
  Layers,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CefrLevel,
  MistakeCategory,
  MistakeEntry,
  NewMistakeInput,
  UiLanguage,
} from '../types';
import { getUiStrings } from '../utils/i18n';
import {
  buildMistakeStats,
  extractSpanishSpeakText,
  filterMistakes,
  getMistakeCategoryLabel,
  getMistakeTextDir,
  isPureSpanishMistakeText,
  MISTAKE_CATEGORIES,
  resolveMistakeSpeakTarget,
  validateManualMistakeDraft,
  type MistakeStatusFilter,
} from '../utils/mistakeLog';
import { normalizeClientErrorMessage, safeFetchJson } from '../utils/audioPlayer';
import { playSfx } from '../utils/soundEffects';
import { ClickableSpanishText, type TapWordHandler } from '../components/ClickableSpanishText';
import { SpeakButton } from '../components/SpeakButton';

interface AutoCorrectResponse {
  correctedText: string;
  explanationFa: string;
  ruleTipFa: string;
  suggestedCategory: MistakeCategory;
  suggestedLevel: CefrLevel;
}

interface MistakesViewProps {
  uiLang: UiLanguage;
  mistakes: MistakeEntry[];
  onAddMistake: (input: NewMistakeInput) => void;
  onUpdateMistake?: (id: string, patch: Partial<MistakeEntry>) => void;
  onToggleReviewed: (id: string) => void;
  onDeleteMistake: (id: string) => void;
  onClearReviewed: () => void;
  onClearAll: () => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

const LEVELS: Array<'' | CefrLevel> = ['', 'A1', 'A2', 'B1', 'B2'];

function formatShortDate(iso: string, uiLang: UiLanguage): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(
      uiLang === 'fa' ? 'fa-IR' : uiLang === 'es' ? 'es-ES' : 'en-US',
      { month: 'short', day: 'numeric' }
    ).format(date);
  } catch {
    return '';
  }
}

export const MistakesView: React.FC<MistakesViewProps> = ({
  uiLang,
  mistakes,
  onAddMistake,
  onUpdateMistake,
  onToggleReviewed,
  onDeleteMistake,
  onClearReviewed,
  onClearAll,
  onTapWord,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);
  const isFa = uiLang === 'fa';
  const isEs = uiLang === 'es';

  const [statusFilter, setStatusFilter] = useState<MistakeStatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<MistakeCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Manual entry form state
  const [formOpen, setFormOpen] = useState(false);
  const [draftWrong, setDraftWrong] = useState('');
  const [draftCorrected, setDraftCorrected] = useState('');
  const [draftCategory, setDraftCategory] = useState<MistakeCategory>('external');
  const [draftLevel, setDraftLevel] = useState<'' | CefrLevel>('');
  const [draftSource, setDraftSource] = useState('');
  const [draftExplanation, setDraftExplanation] = useState('');
  const [draftRuleTip, setDraftRuleTip] = useState('');
  const [formErrors, setFormErrors] = useState<Partial<Record<'wrongText' | 'correctedText', string>>>({});
  const [autoCorrectingForm, setAutoCorrectingForm] = useState(false);
  const [autoCorrectError, setAutoCorrectError] = useState<string | null>(null);
  const [autoCorrectingId, setAutoCorrectingId] = useState<string | null>(null);
  const [justAddedMsg, setJustAddedMsg] = useState<string | null>(null);
  const [expandedDeepIds, setExpandedDeepIds] = useState<Record<string, boolean>>({});
  const [deepNotesById, setDeepNotesById] = useState<
    Record<string, { explanationFa: string; ruleTipFa?: string }>
  >({});

  // Flashcard review mode
  const [reviewQueueIds, setReviewQueueIds] = useState<string[] | null>(null);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewRevealed, setReviewRevealed] = useState(false);

  // Inline confirm for bulk clear
  const [confirmClearMode, setConfirmClearMode] = useState<'reviewed' | 'all' | null>(null);

  const stats = useMemo(() => buildMistakeStats(mistakes), [mistakes]);

  const filteredMistakes = useMemo(
    () =>
      filterMistakes(mistakes, {
        category: categoryFilter,
        status: statusFilter,
        query: searchQuery,
      }),
    [mistakes, categoryFilter, statusFilter, searchQuery]
  );

  const reviewQueue = useMemo(() => {
    if (!reviewQueueIds) return [];
    const byId = new Map(mistakes.map((m) => [m.id, m]));
    return reviewQueueIds.map((id) => byId.get(id)).filter(Boolean) as MistakeEntry[];
  }, [reviewQueueIds, mistakes]);

  const currentReviewItem = reviewQueue[reviewIndex] || null;

  const startFlashcardReview = () => {
    const pendingFromFiltered = filteredMistakes.filter((m) => !m.reviewed);
    const source =
      pendingFromFiltered.length > 0
        ? pendingFromFiltered
        : filteredMistakes.length > 0
          ? filteredMistakes
          : mistakes.filter((m) => !m.reviewed);
    if (source.length === 0) return;
    playSfx('pop');
    setReviewQueueIds(source.map((m) => m.id));
    setReviewIndex(0);
    setReviewRevealed(false);
  };

  const closeFlashcardReview = () => {
    setReviewQueueIds(null);
    setReviewIndex(0);
    setReviewRevealed(false);
  };

  const handleReviewMark = (markReviewed: boolean) => {
    if (!currentReviewItem) return;
    if (markReviewed && !currentReviewItem.reviewed) {
      onToggleReviewed(currentReviewItem.id);
      playSfx('correct');
    } else if (!markReviewed && currentReviewItem.reviewed) {
      onToggleReviewed(currentReviewItem.id);
      playSfx('pop');
    } else {
      playSfx(markReviewed ? 'correct' : 'pop');
    }

    if (reviewIndex + 1 < reviewQueue.length) {
      setReviewIndex((prev) => prev + 1);
      setReviewRevealed(false);
    } else {
      playSfx('fanfare');
      closeFlashcardReview();
    }
  };

  const requestAutoCorrection = async (payload: {
    wrongText: string;
    correctedHint?: string;
    context?: string;
    level?: string;
    category?: string;
  }): Promise<AutoCorrectResponse> => {
    return safeFetchJson<AutoCorrectResponse>(
      '/api/mistakes/correct',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      isFa ? 'خطا در اصلاح خودکار اشکال' : 'Failed to auto-correct mistake'
    );
  };

  const handleAutoFillManualForm = async () => {
    const cleanWrong = draftWrong.trim();
    if (!cleanWrong) {
      setFormErrors({
        wrongText: isFa
          ? 'اول شکل اشتباه را بنویسید تا به صورت خودکار اصلاح شود.'
          : isEs
            ? 'Escribe primero el error.'
            : 'Enter the incorrect text first.',
      });
      playSfx('wrong');
      return;
    }
    setAutoCorrectingForm(true);
    setAutoCorrectError(null);
    setFormErrors({});
    try {
      const res = await requestAutoCorrection({
        wrongText: cleanWrong,
        correctedHint: draftCorrected.trim() || undefined,
        context: draftSource.trim() || undefined,
        level: draftLevel || undefined,
        category: draftCategory,
      });
      setDraftCorrected(res.correctedText || '');
      if (!draftExplanation.trim() && res.explanationFa) {
        setDraftExplanation(res.explanationFa);
      }
      if (!draftRuleTip.trim() && res.ruleTipFa) {
        setDraftRuleTip(res.ruleTipFa);
      }
      if (!draftLevel && res.suggestedLevel) {
        setDraftLevel(res.suggestedLevel);
      }
      if (draftCategory === 'external' && res.suggestedCategory) {
        setDraftCategory(res.suggestedCategory);
      }
      playSfx('correct');
    } catch (err) {
      playSfx('wrong');
      setAutoCorrectError(
        normalizeClientErrorMessage(
          err,
          isFa ? 'اصلاح خودکار انجام نشد؛ دوباره تلاش کنید.' : 'Auto-correction failed.'
        )
      );
    } finally {
      setAutoCorrectingForm(false);
    }
  };

  const handleToggleDeeperExplanation = async (item: MistakeEntry) => {
    const needsFill = !item.correctedText?.trim() || !item.explanationFa?.trim();
    const cached = deepNotesById[item.id];
    const isCurrentlyOpen = Boolean(expandedDeepIds[item.id]);

    // If we already fetched a deeper explanation for this card, just toggle show/hide!
    if (!needsFill && cached) {
      playSfx('pop');
      setExpandedDeepIds((prev) => ({ ...prev, [item.id]: !isCurrentlyOpen }));
      return;
    }

    if (autoCorrectingId) return;
    setAutoCorrectingId(item.id);
    try {
      const res = await requestAutoCorrection({
        wrongText: item.wrongText,
        correctedHint: item.correctedText || undefined,
        context: item.promptContext || item.sourceLabel || undefined,
        level: item.level,
        category: item.category,
      });

      if (needsFill && onUpdateMistake) {
        onUpdateMistake(item.id, {
          correctedText: res.correctedText || item.correctedText || item.wrongText,
          explanationFa: item.explanationFa?.trim() || res.explanationFa || '',
          ruleTipFa: item.ruleTipFa?.trim() || res.ruleTipFa || undefined,
          level: item.level || res.suggestedLevel,
        });
      }

      if (res.explanationFa?.trim() || res.ruleTipFa?.trim()) {
        setDeepNotesById((prev) => ({
          ...prev,
          [item.id]: {
            explanationFa: res.explanationFa?.trim() || '',
            ruleTipFa: res.ruleTipFa?.trim() || undefined,
          },
        }));
        setExpandedDeepIds((prev) => ({ ...prev, [item.id]: true }));
      }
      playSfx('correct');
    } catch (err) {
      playSfx('wrong');
      onAudioError(
        normalizeClientErrorMessage(
          err,
          isFa ? 'دریافت توضیح کامل‌تر انجام نشد.' : 'Could not load deeper explanation.'
        )
      );
    } finally {
      setAutoCorrectingId(null);
    }
  };

  const handleSubmitManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (autoCorrectingForm) return;
    const result = validateManualMistakeDraft(
      {
        wrongText: draftWrong,
        correctedText: draftCorrected,
        category: draftCategory,
        level: draftLevel,
        sourceLabel: draftSource,
        explanationFa: draftExplanation,
        ruleTipFa: draftRuleTip,
      },
      uiLang
    );
    if (!result.valid) {
      setFormErrors(result.errors);
      playSfx('wrong');
      return;
    }

    let finalCorrected = draftCorrected.trim();
    let finalExplanation = draftExplanation.trim();
    let finalRuleTip = draftRuleTip.trim();
    let finalCategory = draftCategory;
    let finalLevel: CefrLevel | undefined = draftLevel || undefined;

    if (!finalCorrected || !finalExplanation) {
      setAutoCorrectingForm(true);
      setAutoCorrectError(null);
      try {
        const res = await requestAutoCorrection({
          wrongText: draftWrong.trim(),
          correctedHint: finalCorrected || undefined,
          context: draftSource.trim() || undefined,
          level: draftLevel || undefined,
          category: draftCategory,
        });
        if (!finalCorrected) finalCorrected = res.correctedText.trim();
        if (!finalExplanation) finalExplanation = res.explanationFa.trim();
        if (!finalRuleTip && res.ruleTipFa) finalRuleTip = res.ruleTipFa.trim();
        if (!finalLevel && res.suggestedLevel) finalLevel = res.suggestedLevel;
        if (finalCategory === 'external' && res.suggestedCategory) {
          finalCategory = res.suggestedCategory;
        }
      } catch (err) {
        setAutoCorrectingForm(false);
        playSfx('wrong');
        setAutoCorrectError(
          normalizeClientErrorMessage(
            err,
            isFa
              ? 'اصلاح خودکار موقتاً در دسترس نبود. می‌توانید شکل صحیح را دستی بنویسید یا دوباره تلاش کنید.'
              : 'Auto-correction failed. Please enter the correction manually or retry.'
          )
        );
        return;
      } finally {
        setAutoCorrectingForm(false);
      }
    }

    onAddMistake({
      wrongText: draftWrong.trim(),
      correctedText: finalCorrected || draftWrong.trim(),
      category: finalCategory,
      level: finalLevel,
      sourceLabel:
        draftSource.trim() ||
        (isFa ? 'ثبت دستی' : isEs ? 'Registro manual' : 'Manual entry'),
      explanationFa: finalExplanation,
      ruleTipFa: finalRuleTip || undefined,
      isManual: true,
      reviewed: false,
    });

    setDraftWrong('');
    setDraftCorrected('');
    setDraftSource('');
    setDraftExplanation('');
    setDraftRuleTip('');
    setDraftLevel('');
    setDraftCategory('external');
    setFormErrors({});
    setAutoCorrectError(null);
    setFormOpen(false);
    setJustAddedMsg(
      isFa
        ? 'اشکال جدید همراه با شکل صحیح در دفتر اشکالات ذخیره شد.'
        : isEs
          ? 'Error y corrección guardados en el cuaderno.'
          : 'Mistake and correction saved to your notebook.'
    );
    playSfx('correct');
    window.setTimeout(() => setJustAddedMsg(null), 3800);
  };

  const copy = {
    addBtn: isFa ? 'ثبت اشکال جدید' : isEs ? 'Añadir error' : 'Add mistake',
    startReview: isFa ? 'شروع مرور فلش‌کارت' : isEs ? 'Repasar tarjetas' : 'Start flashcard review',
    filterAll: isFa ? 'همه' : isEs ? 'Todos' : 'All',
    filterPending: isFa ? 'نیاز به مرور' : isEs ? 'Por repasar' : 'To review',
    filterReviewed: isFa ? 'مرورشده' : isEs ? 'Repasados' : 'Reviewed',
    allCategories: isFa ? 'همه دسته‌ها' : isEs ? 'Todas las categorías' : 'All categories',
    searchPlaceholder: isFa
      ? 'جستجو در جمله اسپانیایی، اصلاح یا توضیح فارسی...'
      : isEs
        ? 'Buscar error, corrección o explicación...'
        : 'Search Spanish text, correction or note...',
    clearReviewed: isFa ? 'حذف مرورشده‌ها' : isEs ? 'Borrar repasados' : 'Clear reviewed',
    clearAll: isFa ? 'پاک کردن همه' : isEs ? 'Borrar todo' : 'Clear all',
    confirmYes: isFa ? 'بله، حذف کن' : isEs ? 'Sí, borrar' : 'Yes, delete',
    cancel: isFa ? 'انصراف' : isEs ? 'Cancelar' : 'Cancel',
    markReviewed: isFa ? 'مرورشده' : isEs ? 'Repasado' : 'Mark reviewed',
    markPending: isFa ? 'برگشت به مرور' : isEs ? 'Repasar de nuevo' : 'Needs review',
    deleteLabel: isFa ? 'حذف اشکال' : isEs ? 'Eliminar error' : 'Delete mistake',
    wrongLabel: isFa ? 'شکل اشتباه' : isEs ? 'Forma incorrecta' : 'Incorrect form',
    correctLabel: isFa ? 'شکل صحیح' : isEs ? 'Forma correcta' : 'Corrected form',
    correctOptionalLabel: isFa
      ? 'شکل صحیح (خالی بگذارید تا خودکار نوشته شود)'
      : isEs
        ? 'Forma correcta (auto si se deja vacío)'
        : 'Corrected form (auto-filled if empty)',
    autoCorrectBtn: isFa ? 'اصلاح و تکمیل خودکار' : isEs ? 'Autocorregir' : 'Auto-correct',
    autoCorrectingBtn: isFa ? 'در حال اصلاح...' : isEs ? 'Corrigiendo...' : 'Correcting...',
    manualTitle: isFa
      ? 'ثبت دستی اشکال (شکل صحیح و توضیح فارسی به صورت خودکار ساخته می‌شود)'
      : isEs
        ? 'Registrar un error externo (corrección automática)'
        : 'Add an external mistake (auto-corrected)',
    categoryLabel: isFa ? 'دسته‌بندی' : isEs ? 'Categoría' : 'Category',
    levelLabel: isFa ? 'سطح (اختیاری)' : isEs ? 'Nivel (opcional)' : 'Level (optional)',
    noLevel: isFa ? 'بدون سطح' : isEs ? 'Sin nivel' : 'No level',
    sourceLabel: isFa ? 'منبع یا موقعیت (اختیاری)' : isEs ? 'Fuente o contexto (opcional)' : 'Source / context (optional)',
    sourcePlaceholder: isFa ? 'مثلاً کلاس زبان، فیلم، دفترچه...' : isEs ? 'Ej. clase, libro, serie...' : 'e.g. class, book, movie...',
    explanationLabel: isFa ? 'توضیح یا معنی فارسی (اختیاری)' : isEs ? 'Explicación (opcional)' : 'Explanation (optional)',
    explanationPlaceholder: isFa
      ? 'چرا این شکل اشتباه بوده یا ترجمه صحیح آن چیست؟'
      : isEs
        ? '¿Por qué era incorrecto o qué significa?'
        : 'Why was it wrong or what does it mean?',
    ruleTipLabel: isFa ? 'نکته کلیدی یا قانون (اختیاری)' : isEs ? 'Regla clave (opcional)' : 'Rule tip (optional)',
    ruleTipPlaceholder: isFa ? 'مثلاً با gustar از ضمیر غیرمستقیم استفاده می‌شود' : isEs ? 'Ej. regla breve para recordar' : 'Short grammar or usage reminder',
    saveEntry: isFa ? 'ذخیره در دفتر اشکالات' : isEs ? 'Guardar error' : 'Save mistake',
    emptyTitle: isFa ? 'هنوز اشکالی ثبت نشده است' : isEs ? 'Aún no hay errores guardados' : 'No mistakes logged yet',
    emptyDesc: isFa
      ? 'هر پاسخ نادرست در گرامر، بازی‌ها، رایتینگ، مکالمه، تماس صوتی یا درک مطلب به صورت خودکار اینجا ذخیره می‌شود. همچنین می‌توانید اشکالات خارج از برنامه را همین حالا دستی اضافه کنید.'
      : isEs
        ? 'Cada fallo en gramática, juegos, escritura, conversación o lectura se guardará aquí automáticamente. También puedes añadir errores externos manualmente.'
        : 'Any wrong answer in grammar, games, writing, conversation, live calls or reading is captured automatically here. You can also log external mistakes manually.',
    noResultsTitle: isFa ? 'اشکالی با این فیلتر پیدا نشد' : isEs ? 'Sin resultados para este filtro' : 'No matching mistakes',
    resetFilters: isFa ? 'پاک کردن فیلترها' : isEs ? 'Limpiar filtros' : 'Reset filters',
    showAnswer: isFa ? 'نمایش پاسخ صحیح و توضیح' : isEs ? 'Ver corrección y explicación' : 'Reveal correction & note',
    gotIt: isFa ? 'یاد گرفتم (مرورشده)' : isEs ? 'Lo sé (repasado)' : 'Got it (reviewed)',
    repeatLater: isFa ? 'نیاز به تکرار دارد' : isEs ? 'Repasar luego' : 'Needs more practice',
    manualBadge: isFa ? 'ثبت دستی' : isEs ? 'Manual' : 'Manual',
  };

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <section className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl sm:text-2xl font-extrabold text-purple-950 dark:text-white tracking-tight min-w-0">
              {t.sections.mistakesTitle}
            </h2>
            {mistakes.length > 0 && !confirmClearMode && (
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {stats.reviewed > 0 && (
                  <button
                    type="button"
                    onClick={() => setConfirmClearMode('reviewed')}
                    className="min-h-[36px] rounded-xl border border-purple-200 dark:border-purple-800 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 whitespace-nowrap"
                  >
                    {copy.clearReviewed}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmClearMode('all')}
                  className="min-h-[36px] rounded-xl border border-rose-200 dark:border-rose-800/80 px-3 py-1 text-[11px] sm:text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 whitespace-nowrap"
                >
                  {copy.clearAll}
                </button>
              </div>
            )}
          </div>

          {confirmClearMode && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/30 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
              <span>
                {confirmClearMode === 'all'
                  ? isFa
                    ? `همه ${stats.total} اشکال پاک شوند؟`
                    : `Delete all ${stats.total} mistakes?`
                  : isFa
                    ? `${stats.reviewed} اشکال مرورشده حذف شوند؟`
                    : `Delete ${stats.reviewed} reviewed mistakes?`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (confirmClearMode === 'all') onClearAll();
                    else onClearReviewed();
                    setConfirmClearMode(null);
                    closeFlashcardReview();
                    playSfx('pop');
                  }}
                  className="min-h-[34px] rounded-xl bg-rose-600 hover:bg-rose-700 px-3 text-xs font-bold text-white"
                >
                  {copy.confirmYes}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearMode(null)}
                  className="min-h-[34px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs font-semibold text-slate-700 dark:text-purple-200"
                >
                  {copy.cancel}
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed max-w-2xl">
              {t.sections.mistakesSub}
            </p>
            <div className="grid grid-cols-2 gap-2 w-full lg:w-auto lg:flex lg:items-center shrink-0">
              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setFormOpen((prev) => !prev);
                  setFormErrors({});
                }}
                className="inline-flex min-h-[44px] w-full lg:w-auto items-center justify-center gap-1.5 rounded-2xl border border-purple-300/90 dark:border-purple-700 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/60 dark:hover:bg-purple-900/60 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-purple-900 dark:text-purple-100 transition-colors whitespace-nowrap"
              >
                {formOpen ? <X className="h-4 w-4 shrink-0" /> : <CirclePlus className="h-4 w-4 shrink-0" />}
                <span className="truncate">{formOpen ? copy.cancel : copy.addBtn}</span>
              </button>
              <button
                type="button"
                disabled={mistakes.length === 0}
                onClick={startFlashcardReview}
                className="inline-flex min-h-[44px] w-full lg:w-auto items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-l from-purple-700 via-fuchsia-600 to-purple-800 hover:opacity-95 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-sm disabled:opacity-45 disabled:cursor-not-allowed transition-opacity whitespace-nowrap"
              >
                <Layers className="h-4 w-4 shrink-0" />
                <span className="truncate">{copy.startReview}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Controls (full-width 3-column status bar + category + search) */}
        {mistakes.length > 0 && (
          <div className="pt-3 border-t border-purple-100 dark:border-purple-900/60">
            <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
              {/* Status tabs: 3 equal-width columns spanning full width */}
              <div className="grid grid-cols-3 w-full lg:w-auto lg:min-w-[340px] rounded-xl border border-purple-200 dark:border-purple-800/70 bg-purple-50/60 dark:bg-[#120C23] p-0.5 gap-1">
                {(
                  [
                    { id: 'all', label: `${copy.filterAll} (${stats.total})` },
                    { id: 'pending', label: `${copy.filterPending} (${stats.pending})` },
                    { id: 'reviewed', label: `${copy.filterReviewed} (${stats.reviewed})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`min-h-[34px] w-full min-w-0 rounded-lg px-1.5 sm:px-3 py-1 text-[11px] sm:text-xs font-bold tabular-nums transition-colors flex items-center justify-center ${
                      statusFilter === tab.id
                        ? 'bg-purple-700 text-white dark:bg-purple-500 dark:text-slate-950 shadow-sm'
                        : 'text-purple-900 dark:text-purple-200 hover:bg-purple-100/70 dark:hover:bg-purple-900/40'
                    }`}
                  >
                    <span className="truncate">{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Category select */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as MistakeCategory | 'all')}
                aria-label={copy.categoryLabel}
                className="min-h-[36px] py-1.5 rounded-xl border border-purple-200 dark:border-purple-800/80 bg-[#FCFAFF] dark:bg-[#120C23] px-3 text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">{copy.allCategories}</option>
                {MISTAKE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.labels[uiLang]} ({stats.byCategory[cat.id]})
                  </option>
                ))}
              </select>

              {/* Search input */}
              <div className="relative flex-1 min-w-0">
                <Search
                  className={`h-4 w-4 text-slate-400 pointer-events-none absolute top-1/2 -translate-y-1/2 ${
                    isFa ? 'right-3.5' : 'left-3.5'
                  }`}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className={`w-full min-h-[36px] rounded-xl border border-purple-200 dark:border-purple-800/80 bg-[#FCFAFF] dark:bg-[#120C23] py-1.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                    isFa ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'
                  }`}
                />
              </div>
            </div>
          </div>
        )}

        {justAddedMsg && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/35 px-4 py-2.5 text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-100">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{justAddedMsg}</span>
          </div>
        )}
      </section>

      {/* Manual Entry Form */}
      {formOpen && (
        <section className="rounded-3xl border border-purple-300/80 dark:border-purple-700/70 bg-white dark:bg-[#17112E] p-5 sm:p-6 shadow-sm">
          <form onSubmit={handleSubmitManual} className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-purple-950 dark:text-white flex items-center gap-2">
                <CirclePlus className="h-4.5 w-4.5 text-purple-700 dark:text-amber-300" />
                <span>{copy.manualTitle}</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-rose-700 dark:text-rose-300">
                  {copy.wrongLabel} *
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={draftWrong}
                  onChange={(e) => {
                    setDraftWrong(e.target.value);
                    if (formErrors.wrongText) setFormErrors((prev) => ({ ...prev, wrongText: undefined }));
                  }}
                  placeholder="Yo gusto el café"
                  className={`font-es w-full min-h-[44px] rounded-2xl border bg-[#FCFAFF] dark:bg-[#120C23] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                    formErrors.wrongText
                      ? 'border-rose-500'
                      : 'border-purple-200 dark:border-purple-800/80'
                  }`}
                />
                {formErrors.wrongText && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {formErrors.wrongText}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  {copy.correctOptionalLabel}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={draftCorrected}
                  onChange={(e) => {
                    setDraftCorrected(e.target.value);
                    if (formErrors.correctedText) {
                      setFormErrors((prev) => ({ ...prev, correctedText: undefined }));
                    }
                  }}
                  placeholder={isFa ? 'اختیاری — مثلا Me gusta el café' : 'Me gusta el café'}
                  className={`font-es w-full min-h-[44px] rounded-2xl border bg-[#FCFAFF] dark:bg-[#120C23] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                    formErrors.correctedText
                      ? 'border-rose-500'
                      : 'border-purple-200 dark:border-purple-800/80'
                  }`}
                />
                {formErrors.correctedText && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {formErrors.correctedText}
                  </p>
                )}
              </div>
            </div>

            {autoCorrectError && (
              <div className="flex items-center gap-2 rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/35 px-3.5 py-2.5 text-xs font-semibold text-rose-800 dark:text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{autoCorrectError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-purple-900 dark:text-purple-100">
                  {copy.categoryLabel}
                </label>
                <select
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value as MistakeCategory)}
                  className="w-full min-h-[44px] rounded-2xl border border-purple-200 dark:border-purple-800/80 bg-[#FCFAFF] dark:bg-[#120C23] px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {MISTAKE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.labels[uiLang]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-purple-900 dark:text-purple-100">
                  {copy.levelLabel}
                </label>
                <select
                  value={draftLevel}
                  onChange={(e) => setDraftLevel(e.target.value as '' | CefrLevel)}
                  className="w-full min-h-[44px] rounded-2xl border border-purple-200 dark:border-purple-800/80 bg-[#FCFAFF] dark:bg-[#120C23] px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {LEVELS.map((lvl) => (
                    <option key={lvl || 'none'} value={lvl}>
                      {lvl || copy.noLevel}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-purple-900 dark:text-purple-100">
                  {copy.sourceLabel}
                </label>
                <input
                  type="text"
                  value={draftSource}
                  onChange={(e) => setDraftSource(e.target.value)}
                  placeholder={copy.sourcePlaceholder}
                  className="w-full min-h-[44px] rounded-2xl border border-purple-200 dark:border-purple-800/80 bg-[#FCFAFF] dark:bg-[#120C23] px-3.5 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-purple-900 dark:text-purple-100">
                  {copy.explanationLabel}
                </label>
                <textarea
                  rows={2}
                  value={draftExplanation}
                  onChange={(e) => setDraftExplanation(e.target.value)}
                  placeholder={copy.explanationPlaceholder}
                  className="w-full rounded-2xl border border-purple-200 dark:border-purple-800/80 bg-[#FCFAFF] dark:bg-[#120C23] px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-purple-900 dark:text-purple-100">
                  {copy.ruleTipLabel}
                </label>
                <textarea
                  rows={2}
                  value={draftRuleTip}
                  onChange={(e) => setDraftRuleTip(e.target.value)}
                  placeholder={copy.ruleTipPlaceholder}
                  className="w-full rounded-2xl border border-purple-200 dark:border-purple-800/80 bg-[#FCFAFF] dark:bg-[#120C23] px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <button
                type="button"
                disabled={autoCorrectingForm}
                onClick={() => void handleAutoFillManualForm()}
                className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border border-purple-300 dark:border-purple-700 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/60 dark:hover:bg-purple-900/60 px-4 text-xs sm:text-sm font-bold text-purple-900 dark:text-amber-200 disabled:opacity-55 transition-colors"
              >
                {autoCorrectingForm ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>{autoCorrectingForm ? copy.autoCorrectingBtn : copy.autoCorrectBtn}</span>
              </button>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2">
                <button
                  type="button"
                  disabled={autoCorrectingForm}
                  onClick={() => {
                    setFormOpen(false);
                    setFormErrors({});
                    setAutoCorrectError(null);
                  }}
                  className="min-h-[44px] w-full sm:w-auto rounded-2xl border border-purple-200 dark:border-purple-800 px-4 text-xs sm:text-sm font-semibold text-slate-700 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 disabled:opacity-55"
                >
                  {copy.cancel}
                </button>
                <button
                  type="submit"
                  disabled={autoCorrectingForm}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-purple-700 to-fuchsia-600 px-5 text-xs sm:text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
                >
                  {autoCorrectingForm && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{autoCorrectingForm ? copy.autoCorrectingBtn : copy.saveEntry}</span>
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* Flashcard Review Mode */}
      {currentReviewItem && (
        <section className="rounded-3xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-[#1B1330] p-5 sm:p-6 shadow-md space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-purple-900 dark:text-amber-200">
              <BookOpenCheck className="h-4.5 w-4.5" />
              <span>{copy.startReview}</span>
              <span className="text-slate-400 dark:text-purple-400">·</span>
              <span className="tabular-nums">
                {reviewIndex + 1} / {reviewQueue.length}
              </span>
            </div>
            <button
              type="button"
              onClick={closeFlashcardReview}
              aria-label={copy.cancel}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-purple-200 dark:border-purple-800 text-slate-600 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-purple-950/50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-2xl border border-purple-200/80 dark:border-purple-800/70 bg-[#FCFAFF] dark:bg-[#120C23] p-5 sm:p-6 space-y-4">
            <div className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-purple-300/80 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{getMistakeCategoryLabel(currentReviewItem.category, uiLang)}</span>
              <span>·</span>
              <span>{currentReviewItem.sourceLabel}</span>
              {currentReviewItem.level && (
                <>
                  <span>·</span>
                  <span>{currentReviewItem.level}</span>
                </>
              )}
              {currentReviewItem.repeatCount > 1 && (
                <>
                  <span>·</span>
                  <span className="tabular-nums font-semibold text-rose-700 dark:text-rose-300">
                    ×{currentReviewItem.repeatCount}
                  </span>
                </>
              )}
            </div>

            {currentReviewItem.promptContext && (() => {
              const promptIsEs = isPureSpanishMistakeText(currentReviewItem.promptContext);
              return promptIsEs ? (
                <div dir="ltr" className="pb-3 border-b border-purple-200/80 dark:border-purple-800/70 flex items-center gap-2.5 min-w-0">
                  <SpeakButton
                    text={currentReviewItem.promptContext}
                    voiceName="Aoede"
                    compact
                    onError={onAudioError}
                  />
                  <p
                    dir="ltr"
                    lang="es"
                    className="font-es text-lg sm:text-xl font-extrabold text-purple-950 dark:text-white break-words text-left min-w-0"
                  >
                    <ClickableSpanishText
                      text={currentReviewItem.promptContext}
                      onTapWord={onTapWord}
                      sourceLabel={currentReviewItem.sourceLabel}
                    />
                  </p>
                </div>
              ) : (
                <p
                  dir={getMistakeTextDir(currentReviewItem.promptContext)}
                  className="rounded-xl bg-purple-50/60 dark:bg-[#1E1638] px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-purple-100 leading-relaxed"
                >
                  {currentReviewItem.promptContext}
                </p>
              );
            })()}

            <div className="space-y-1">
              <p className="text-[11px] font-bold text-rose-700 dark:text-rose-300">{copy.wrongLabel}</p>
              {(() => {
                const wrongDir = getMistakeTextDir(currentReviewItem.wrongText);
                return (
                  <p
                    dir={wrongDir}
                    lang={wrongDir === 'ltr' ? 'es' : undefined}
                    className={`${wrongDir === 'ltr' ? 'font-es' : ''} text-lg sm:text-xl font-bold text-rose-800 dark:text-rose-200 line-through decoration-rose-400/80 text-start break-words`}
                  >
                    {currentReviewItem.wrongText}
                  </p>
                );
              })()}
            </div>

            {!reviewRevealed ? (
              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setReviewRevealed(true);
                }}
                className="w-full min-h-[48px] rounded-2xl border border-dashed border-purple-400 dark:border-purple-600 bg-purple-50/70 dark:bg-purple-950/35 text-sm font-bold text-purple-900 dark:text-purple-100 hover:bg-purple-100 dark:hover:bg-purple-900/45 transition-colors"
              >
                {copy.showAnswer}
              </button>
            ) : (
              <div className="space-y-3 pt-2 border-t border-purple-200/80 dark:border-purple-800/70">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {(() => {
                    const correctIsEs = isPureSpanishMistakeText(currentReviewItem.correctedText);
                    const correctSpeak = extractSpanishSpeakText(currentReviewItem.correctedText);
                    const correctDir = getMistakeTextDir(currentReviewItem.correctedText);
                    return (
                      <>
                        <div className="space-y-1 min-w-0 flex-1">
                          <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                            {copy.correctLabel}
                          </p>
                          <p
                            dir={correctDir}
                            lang={correctDir === 'ltr' ? 'es' : undefined}
                            className={`${correctDir === 'ltr' ? 'font-es' : ''} text-lg sm:text-xl font-extrabold text-emerald-800 dark:text-emerald-200 text-start break-words`}
                          >
                            {correctIsEs ? (
                              <ClickableSpanishText
                                text={currentReviewItem.correctedText}
                                onTapWord={onTapWord}
                                sourceLabel={currentReviewItem.sourceLabel}
                              />
                            ) : (
                              currentReviewItem.correctedText
                            )}
                          </p>
                        </div>
                        {correctSpeak && (
                          <SpeakButton
                            text={correctSpeak}
                            voiceName="Aoede"
                            label={isFa ? 'تلفظ' : isEs ? 'Pronunciar' : 'Speak'}
                            compact
                            onError={onAudioError}
                          />
                        )}
                      </>
                    );
                  })()}
                </div>

                {currentReviewItem.explanationFa && (
                  <p dir="rtl" className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-purple-100 break-words [unicode-bidi:plaintext]">
                    {currentReviewItem.explanationFa}
                  </p>
                )}

                {currentReviewItem.ruleTipFa && (
                  <p dir="rtl" className="text-xs leading-relaxed text-purple-800 dark:text-amber-200 bg-purple-50/80 dark:bg-purple-950/40 rounded-xl px-3 py-2 border border-purple-200/70 dark:border-purple-800/60 break-words [unicode-bidi:plaintext]">
                    {currentReviewItem.ruleTipFa}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={reviewIndex === 0}
                onClick={() => {
                  setReviewIndex((prev) => Math.max(0, prev - 1));
                  setReviewRevealed(false);
                }}
                aria-label={isFa ? 'قبلی' : 'Previous'}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-100 disabled:opacity-35"
              >
                {isFa ? <ChevronRight className="h-4.5 w-4.5" /> : <ChevronLeft className="h-4.5 w-4.5" />}
              </button>
              <button
                type="button"
                disabled={reviewIndex + 1 >= reviewQueue.length}
                onClick={() => {
                  setReviewIndex((prev) => Math.min(reviewQueue.length - 1, prev + 1));
                  setReviewRevealed(false);
                }}
                aria-label={isFa ? 'بعدی' : 'Next'}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-100 disabled:opacity-35"
              >
                {isFa ? <ChevronLeft className="h-4.5 w-4.5" /> : <ChevronRight className="h-4.5 w-4.5" />}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleReviewMark(false)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/35 px-4 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-100 hover:bg-amber-100 dark:hover:bg-amber-900/45"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{copy.repeatLater}</span>
              </button>
              <button
                type="button"
                onClick={() => handleReviewMark(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 px-4 text-xs sm:text-sm font-bold text-white"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{copy.gotIt}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* List or Empty States */}
      {mistakes.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-purple-300/90 dark:border-purple-700/70 bg-white dark:bg-[#17112E] p-8 sm:p-10 text-center space-y-4">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-amber-300">
            <BookOpenCheck className="h-7 w-7" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white">
              {copy.emptyTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
              {copy.emptyDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-purple-700 to-fuchsia-600 px-5 text-xs sm:text-sm font-bold text-white shadow-sm hover:opacity-95"
          >
            <CirclePlus className="h-4 w-4" />
            <span>{copy.addBtn}</span>
          </button>
        </section>
      ) : filteredMistakes.length === 0 ? (
        <section className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-8 text-center space-y-3">
          <p className="text-sm font-bold text-purple-950 dark:text-white">{copy.noResultsTitle}</p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setCategoryFilter('all');
              setSearchQuery('');
            }}
            className="min-h-[42px] rounded-xl border border-purple-300 dark:border-purple-700 px-4 text-xs font-bold text-purple-800 dark:text-purple-100 hover:bg-purple-50 dark:hover:bg-purple-950/40"
          >
            {copy.resetFilters}
          </button>
        </section>
      ) : (
        <div className="space-y-3">
          {filteredMistakes.map((item) => {
            const dateText = formatShortDate(item.lastSeenAt || item.createdAt, uiLang);
            return (
              <article
                key={item.id}
                className={`rounded-3xl border p-4 sm:p-5 transition-colors space-y-3 ${
                  item.reviewed
                    ? 'border-emerald-200/80 dark:border-emerald-800/50 bg-emerald-50/25 dark:bg-[#151A28]'
                    : 'border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E]'
                }`}
              >
                {/* Top metadata line (quiet inline text, zero static pills) */}
                <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-purple-300/80 min-w-0 flex-1">
                    <span className="font-bold text-purple-900 dark:text-purple-100">
                      {getMistakeCategoryLabel(item.category, uiLang)}
                    </span>
                    {item.sourceLabel && (
                      <>
                        <span>·</span>
                        <span className="break-words">{item.sourceLabel}</span>
                      </>
                    )}
                    {item.level && (
                      <>
                        <span>·</span>
                        <span className="shrink-0">{item.level}</span>
                      </>
                    )}
                    {item.isManual &&
                      item.sourceLabel?.trim() !== copy.manualBadge && (
                        <>
                          <span>·</span>
                          <span className="shrink-0">{copy.manualBadge}</span>
                        </>
                      )}
                    {item.repeatCount > 1 && (
                      <>
                        <span>·</span>
                        <span className="tabular-nums font-bold text-rose-700 dark:text-rose-300 shrink-0">
                          ×{item.repeatCount}
                        </span>
                      </>
                    )}
                    {dateText && (
                      <>
                        <span>·</span>
                        <span className="tabular-nums shrink-0">{dateText}</span>
                      </>
                    )}
                  </div>

                  {/* Status label with icon + text (never hue-only) */}
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold shrink-0 whitespace-nowrap ${
                      item.reviewed
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {item.reviewed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{item.reviewed ? copy.filterReviewed : copy.filterPending}</span>
                  </span>
                </div>

                {/* Prompt + Wrong -> Corrected inside one unified comparison box */}
                <div className="rounded-2xl border border-purple-100 dark:border-purple-900/70 bg-[#FCFAFF] dark:bg-[#120C23] p-3.5 space-y-3 min-w-0">
                  {item.promptContext && (() => {
                    const promptIsEs = isPureSpanishMistakeText(item.promptContext);
                    return promptIsEs ? (
                      <div
                        dir="ltr"
                        className="pb-2.5 border-b border-purple-100 dark:border-purple-900/60 flex items-start justify-between gap-2.5 min-w-0"
                      >
                        <p
                          dir="ltr"
                          lang="es"
                          className="font-es text-sm sm:text-base font-extrabold text-purple-950 dark:text-white break-words text-left flex-1 min-w-0 leading-relaxed"
                        >
                          <ClickableSpanishText
                            text={item.promptContext}
                            onTapWord={onTapWord}
                            sourceLabel={item.sourceLabel}
                          />
                        </p>
                        <div className="shrink-0">
                          <SpeakButton
                            text={item.promptContext}
                            voiceName="Aoede"
                            compact
                            onError={onAudioError}
                          />
                        </div>
                      </div>
                    ) : (
                      <p
                        dir={getMistakeTextDir(item.promptContext)}
                        className="pb-2.5 border-b border-purple-100 dark:border-purple-900/60 text-xs sm:text-sm font-semibold text-slate-700 dark:text-purple-100 leading-relaxed text-start break-words [unicode-bidi:plaintext]"
                      >
                        {item.promptContext}
                      </p>
                    );
                  })()}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
                    {(() => {
                      const wrongDir = getMistakeTextDir(item.wrongText);
                      const correctIsEs = isPureSpanishMistakeText(item.correctedText);
                      const correctSpeak = extractSpanishSpeakText(item.correctedText);
                      const correctDir = getMistakeTextDir(item.correctedText);
                      return (
                        <>
                          <div className="space-y-1 min-w-0">
                            <p className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                              {copy.wrongLabel}
                            </p>
                            <p
                              dir={wrongDir}
                              lang={wrongDir === 'ltr' ? 'es' : undefined}
                              className={`${wrongDir === 'ltr' ? 'font-es text-left' : 'text-start'} text-sm sm:text-base font-semibold text-rose-800 dark:text-rose-200 line-through decoration-rose-400/80 break-words leading-relaxed`}
                            >
                              {item.wrongText}
                            </p>
                          </div>
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 min-w-0">
                              <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                                {copy.correctLabel}
                              </p>
                              {correctSpeak && (
                                <div className="shrink-0">
                                  <SpeakButton
                                    text={correctSpeak}
                                    voiceName="Aoede"
                                    compact
                                    onError={onAudioError}
                                  />
                                </div>
                              )}
                            </div>
                            <p
                              dir={correctDir}
                              lang={correctDir === 'ltr' ? 'es' : undefined}
                              className={`${correctDir === 'ltr' ? 'font-es text-left' : 'text-start'} text-sm sm:text-base font-bold text-emerald-800 dark:text-emerald-200 break-words leading-relaxed`}
                            >
                              {correctIsEs ? (
                                <ClickableSpanishText
                                  text={item.correctedText}
                                  onTapWord={onTapWord}
                                  sourceLabel={item.sourceLabel}
                                />
                              ) : (
                                item.correctedText
                              )}
                            </p>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>

                {/* Concise Explanation & Rule tip */}
                {(item.explanationFa || item.ruleTipFa) && (
                  <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed min-w-0">
                    {item.explanationFa && (
                      <p
                        dir="rtl"
                        className="text-slate-700 dark:text-purple-100 break-words [unicode-bidi:plaintext]"
                      >
                        {item.explanationFa}
                      </p>
                    )}
                    {item.ruleTipFa && (
                      <p
                        dir="rtl"
                        className="text-xs text-purple-800 dark:text-amber-200 bg-purple-50/75 dark:bg-purple-950/35 rounded-xl px-3 py-2 border border-purple-200/70 dark:border-purple-800/60 break-words [unicode-bidi:plaintext]"
                      >
                        {item.ruleTipFa}
                      </p>
                    )}
                  </div>
                )}

                {/* Collapsible Deeper Explanation Panel (shown/hidden on click) */}
                {expandedDeepIds[item.id] && deepNotesById[item.id] && (
                  <div className="rounded-2xl border border-purple-200/80 dark:border-purple-700/60 bg-purple-50/60 dark:bg-[#1B1336] p-3.5 space-y-2 text-xs sm:text-sm leading-relaxed">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-purple-800 dark:text-amber-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{isFa ? 'توضیح کامل‌تر' : isEs ? 'Explicación detallada' : 'Detailed Explanation'}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpandedDeepIds((prev) => ({ ...prev, [item.id]: false }))}
                        className="text-[11px] font-semibold text-purple-700 dark:text-purple-200 hover:underline inline-flex items-center gap-1"
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                        <span>{isFa ? 'پنهان کردن' : isEs ? 'Ocultar' : 'Hide'}</span>
                      </button>
                    </div>
                    {deepNotesById[item.id].explanationFa && (
                      <p dir="rtl" className="text-slate-700 dark:text-purple-100 break-words [unicode-bidi:plaintext]">
                        {deepNotesById[item.id].explanationFa}
                      </p>
                    )}
                    {deepNotesById[item.id].ruleTipFa && (
                      <p dir="rtl" className="text-xs text-purple-900 dark:text-amber-200 bg-white/80 dark:bg-[#130D26] rounded-xl px-3 py-2 border border-purple-200/70 dark:border-purple-800/50 break-words [unicode-bidi:plaintext]">
                        {deepNotesById[item.id].ruleTipFa}
                      </p>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-between gap-2 pt-1">
                  {(() => {
                    const speakTarget = resolveMistakeSpeakTarget(item);
                    const needsFill = !item.correctedText?.trim() || !item.explanationFa?.trim();
                    const isDeepOpen = Boolean(expandedDeepIds[item.id] && deepNotesById[item.id]);
                    return (
                      <>
                        {speakTarget && (
                          <div className="w-full sm:w-auto min-w-0 [&>button]:w-full sm:[&>button]:w-auto [&>button]:justify-center [&>button]:min-h-[40px]">
                            <SpeakButton
                              text={speakTarget}
                              voiceName="Aoede"
                              label={isFa ? 'تلفظ' : isEs ? 'Pronunciar' : 'Speak'}
                              compact
                              onError={onAudioError}
                            />
                          </div>
                        )}
                        <button
                          type="button"
                          disabled={autoCorrectingId === item.id}
                          onClick={() => void handleToggleDeeperExplanation(item)}
                          aria-expanded={isDeepOpen}
                          className={`inline-flex min-h-[40px] w-full sm:w-auto min-w-0 items-center justify-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-xs font-bold disabled:opacity-55 transition-colors whitespace-nowrap ${
                            !speakTarget ? 'col-span-2 sm:col-span-1' : ''
                          } ${
                            isDeepOpen
                              ? 'border-purple-500 bg-purple-700 text-white dark:border-amber-400/70 dark:bg-purple-800/80 dark:text-amber-100'
                              : 'border-purple-300 dark:border-purple-700 bg-purple-50 dark:bg-purple-950/50 text-purple-900 dark:text-amber-200 hover:bg-purple-100 dark:hover:bg-purple-900/50'
                          }`}
                        >
                          {autoCorrectingId === item.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                          ) : isDeepOpen ? (
                            <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                          ) : deepNotesById[item.id] ? (
                            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Sparkles className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span className="truncate">
                            {autoCorrectingId === item.id
                              ? copy.autoCorrectingBtn
                              : needsFill
                                ? isFa
                                  ? 'تکمیل خودکار'
                                  : copy.autoCorrectBtn
                                : isDeepOpen
                                  ? isFa
                                    ? 'بستن توضیح'
                                    : isEs
                                      ? 'Ocultar'
                                      : 'Hide note'
                                  : isFa
                                    ? 'توضیح کامل‌تر'
                                    : isEs
                                      ? 'Explicar más'
                                      : 'Explain more'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playSfx(item.reviewed ? 'pop' : 'correct');
                            onToggleReviewed(item.id);
                          }}
                          className={`inline-flex min-h-[40px] w-full sm:w-auto min-w-0 items-center justify-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                            item.reviewed
                              ? 'border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200 hover:bg-amber-50 dark:hover:bg-amber-950/35'
                              : 'border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/35'
                          }`}
                        >
                          {item.reviewed ? (
                            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span className="truncate">{item.reviewed ? copy.markPending : copy.markReviewed}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('pop');
                            onDeleteMistake(item.id);
                          }}
                          aria-label={copy.deleteLabel}
                          className="inline-flex min-h-[40px] w-full sm:w-auto min-w-0 items-center justify-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-800/80 px-2.5 sm:px-3 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors whitespace-nowrap"
                        >
                          <Trash2 className="h-3.5 w-3.5 shrink-0" />
                          <span>{isFa ? 'حذف' : isEs ? 'Eliminar' : 'Delete'}</span>
                        </button>
                      </>
                    );
                  })()}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
