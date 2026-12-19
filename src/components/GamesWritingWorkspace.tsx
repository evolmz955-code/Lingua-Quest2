import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  CheckCircle2,
  FileCheck2,
  History,
  Loader2,
  PenLine,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import type {
  CefrLevel,
  NewMistakeInput,
  UiLanguage,
  WritingEvaluationResult,
  WritingPromptData,
  SavedWritingEntry,
} from '../types';
import { normalizeClientErrorMessage, safeFetchJson } from '../utils/audioPlayer';
import { playSfx } from '../utils/soundEffects';
import { loadStorage, saveStorage, STORAGE_KEYS } from '../utils/storage';
import { ClickableSpanishText, type TapWordHandler } from './ClickableSpanishText';
import { SpeakButton } from './SpeakButton';

interface GamesWritingWorkspaceProps {
  uiLang: UiLanguage;
  learnedWords: Array<{ es: string; fa: string }>;
  learnedGrammar: Array<{ titleFa: string; titleEs: string; summaryFa?: string }>;
  hasUserLearnedItems: boolean;
  onEarnXp: (xp: number) => void;
  onLogMistakes?: (items: NewMistakeInput[]) => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

const WRITING_ACCENTS = ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'];

function countSpanishSentences(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  const segments = cleaned
    .split(/[.!?؟\n]+/)
    .map((s) => s.trim())
    .filter((s) => /[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]{2,}/.test(s));
  return Math.max(segments.length, cleaned.split(/\s+/).length >= 3 ? 1 : 0);
}

function isWordLikelyUsedInDraft(wordEs: string, draft: string): boolean {
  const cleanDraft = draft
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const cleanWord = wordEs
    .trim()
    .toLowerCase()
    .replace(/^[¡¿]+|[!?.,]+$/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (!cleanWord || !cleanDraft) return false;
  if (cleanDraft.includes(cleanWord)) return true;
  // Also allow regular verb stem match (e.g., hablar -> habl)
  if (/(ar|er|ir)$/.test(cleanWord) && cleanWord.length >= 4) {
    const stem = cleanWord.slice(0, -2);
    return cleanDraft.includes(stem);
  }
  return false;
}

export const GamesWritingWorkspace: React.FC<GamesWritingWorkspaceProps> = ({
  uiLang,
  learnedWords,
  learnedGrammar,
  hasUserLearnedItems,
  onEarnXp,
  onLogMistakes,
  onTapWord,
  onAudioError,
}) => {
  const [level, setLevel] = useState<CefrLevel>('A2');
  const [topicSeed, setTopicSeed] = useState(0);
  const [promptLoading, setPromptLoading] = useState(false);
  const [promptError, setPromptError] = useState<string | null>(null);
  const [promptData, setPromptData] = useState<WritingPromptData | null>(null);

  const [draft, setDraft] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<WritingEvaluationResult | null>(null);
  const [savedWritings, setSavedWritings] = useState<SavedWritingEntry[]>(() =>
    loadStorage<SavedWritingEntry[]>(STORAGE_KEYS.savedWritings, [])
  );
  const [savedFingerprint, setSavedFingerprint] = useState<string | null>(null);
  const [awardedForCurrentPrompt, setAwardedForCurrentPrompt] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const skipNextTopicReloadRef = useRef(false);
  const currentFingerprint = evaluation && promptData
    ? JSON.stringify([draft, promptData.topicTitleFa, evaluation.score, evaluation.correctedVersionEs])
    : null;
  const currentAlreadySaved = Boolean(currentFingerprint && savedFingerprint === currentFingerprint);

  useEffect(() => {
    saveStorage(STORAGE_KEYS.savedWritings, savedWritings);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('lq-saved-writings-changed'));
    }
  }, [savedWritings]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onHydrated = () => {
      setSavedWritings(loadStorage<SavedWritingEntry[]>(STORAGE_KEYS.savedWritings, []));
    };
    window.addEventListener('lq-account-data-hydrated', onHydrated);
    return () => window.removeEventListener('lq-account-data-hydrated', onHydrated);
  }, []);

  const handleSaveWriting = () => {
    if (!promptData || !evaluation || !draft.trim() || currentAlreadySaved) return;
    const entry: SavedWritingEntry = {
      id: `writing-${Date.now()}`,
      createdAt: new Date().toISOString(),
      topicTitleFa: promptData.topicTitleFa,
      topicTitleEs: promptData.topicTitleEs,
      level: promptData.level || level,
      promptData,
      originalText: draft,
      evaluation,
    };
    setSavedWritings((previous) => [entry, ...previous]);
    setSavedFingerprint(currentFingerprint);
    playSfx('correct');
  };

  const handleOpenSavedWriting = (entry: SavedWritingEntry) => {
    setPromptData(entry.promptData);
    if (level !== entry.level) {
      skipNextTopicReloadRef.current = true;
      setLevel(entry.level);
    }
    setDraft(entry.originalText);
    setEvaluation(entry.evaluation);
    setEvalError(null);
    setSavedFingerprint(JSON.stringify([entry.originalText, entry.topicTitleFa, entry.evaluation.score, entry.evaluation.correctedVersionEs]));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadTopic = useCallback(
    async (targetLevel: CefrLevel, nextSeed: number) => {
      setPromptLoading(true);
      setPromptError(null);
      setEvaluation(null);
      setSavedFingerprint(null);
      setEvalError(null);
      setAwardedForCurrentPrompt(false);
      try {
        const res = await safeFetchJson<WritingPromptData>(
          '/api/writing/prompt',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              level: targetLevel,
              learnedWords: learnedWords.slice(0, 20),
              learnedGrammar: learnedGrammar.slice(0, 12),
              seed: nextSeed,
            }),
          },
          'خطا در دریافت موضوع رایتینگ'
        );
        setPromptData(res);
        setDraft('');
      } catch (err) {
        setPromptError(normalizeClientErrorMessage(err, 'خطا در ساخت موضوع رایتینگ.'));
      } finally {
        setPromptLoading(false);
      }
    },
    [learnedWords, learnedGrammar]
  );

  useEffect(() => {
    if (skipNextTopicReloadRef.current) {
      skipNextTopicReloadRef.current = false;
      return;
    }
    void loadTopic(level, topicSeed);
    // Only reload automatically when level or manual topicSeed changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, topicSeed]);

  const sentenceEstimate = useMemo(() => countSpanishSentences(draft), [draft]);
  const wordCount = useMemo(
    () => draft.trim().split(/\s+/).filter(Boolean).length,
    [draft]
  );

  const insertTextAtCursor = (snippet: string) => {
    playSfx('pop');
    const el = textareaRef.current;
    if (!el) {
      setDraft((prev) => prev + snippet);
      return;
    }
    const start = el.selectionStart ?? draft.length;
    const end = el.selectionEnd ?? draft.length;
    const next = draft.slice(0, start) + snippet + draft.slice(end);
    setDraft(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptData || draft.trim().length < 6 || evaluating) return;
    playSfx('pop');
    setEvaluating(true);
    setEvalError(null);
    try {
      const result = await safeFetchJson<WritingEvaluationResult>(
        '/api/writing/evaluate',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userText: draft.trim(),
            level: promptData.level || level,
            topicTitleFa: promptData.topicTitleFa,
            minSentences: promptData.minSentences,
            maxSentences: promptData.maxSentences,
            targetWords: promptData.targetWords.map((w) => w.es),
            targetGrammarTitle: `${promptData.targetGrammar.titleEs} (${promptData.targetGrammar.titleFa})`,
          }),
        },
        'تحلیل متن رایتینگ ناموفق بود.'
      );
      setEvaluation(result);
      setSavedFingerprint(null);
      if (onLogMistakes && Array.isArray(result.mistakes) && result.mistakes.length > 0) {
        onLogMistakes(
          result.mistakes
            .filter((m) => m && (m.original?.trim() || m.corrected?.trim()))
            .map((m) => ({
              wrongText: (m.original || '').trim(),
              correctedText: (m.corrected || '').trim(),
              category: 'writing' as const,
              sourceLabel: promptData.topicTitleFa || 'رایتینگ هوشمند',
              explanationFa: (m.explanationFa || '').trim(),
              ruleTipFa: m.typeFa?.trim() || undefined,
              level: promptData.level || level,
            }))
        );
      }
      if (!awardedForCurrentPrompt) {
        setAwardedForCurrentPrompt(true);
        onEarnXp(result.xpEarned || 50);
      }
      playSfx(result.score >= 70 ? 'fanfare' : 'correct');
    } catch (err) {
      playSfx('wrong');
      setEvalError(normalizeClientErrorMessage(err, 'امکان بررسی متن وجود نداشت. دوباره تلاش کنید.'));
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Level & Controls Card */}
      <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-extrabold text-purple-950 dark:text-white flex items-center gap-2">
              <PenLine className="h-4.5 w-4.5 text-purple-700 dark:text-amber-300" />
              <span>
                {uiLang === 'fa'
                  ? 'تمرین رایتینگ اسپانیایی با مربی هوشمند'
                  : 'AI Spanish Writing Coach'}
              </span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-purple-200/80 leading-relaxed">
              {hasUserLearnedItems
                ? uiLang === 'fa'
                  ? `براساس ${learnedWords.length} واژه/فعل و ${learnedGrammar.length} درس گرامرِ تیک‌خورده شما موضوع و واژگان هدف ساخته می‌شود.`
                  : `Tailored from your ${learnedWords.length} learned words/verbs and ${learnedGrammar.length} grammar topics.`
                : uiLang === 'fa'
                  ? 'نکته: اگر در بخش واژگان، اسلنگ‌ها، افعال یا گرامر تیک «یاد گرفتم» بزنید، موضوعات دقیقاً از همان‌ها ساخته می‌شوند.'
                  : 'Tip: Tick learned items in Vocab & Grammar so writing prompts focus specifically on them.'}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-purple-100/80 dark:bg-[#221942]">
              {(['A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    setLevel(lvl);
                  }}
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold transition-colors ${
                    level === lvl
                      ? 'bg-purple-700 text-white shadow-2xs'
                      : 'text-purple-900 dark:text-purple-200/80 hover:bg-white/60 dark:hover:bg-purple-900/40'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={promptLoading}
              onClick={() => {
                playSfx('pop');
                setTopicSeed((s) => s + 1);
              }}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white px-3.5 text-xs font-bold shadow-2xs"
            >
              {promptLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>{uiLang === 'fa' ? 'موضوع جدید' : 'New Topic'}</span>
            </button>
          </div>
        </div>
      </div>

      {promptLoading && !promptData ? (
        <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-8 flex flex-col items-center justify-center gap-3 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-purple-700 dark:text-amber-300" />
          <p className="text-xs sm:text-sm font-semibold text-purple-950 dark:text-purple-100">
            {uiLang === 'fa'
              ? 'در حال طراحی موضوع و کلمات متناسب با سطح شما...'
              : 'Generating your personalized Spanish writing prompt...'}
          </p>
        </div>
      ) : promptError ? (
        <div className="rounded-2xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 flex items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-red-700 dark:text-red-300">{promptError}</p>
          <button
            type="button"
            onClick={() => void loadTopic(level, topicSeed + 1)}
            className="min-h-[38px] rounded-xl bg-white dark:bg-[#1E1638] border border-red-300 px-3 text-xs font-bold text-red-700 dark:text-red-200"
          >
            {uiLang === 'fa' ? 'تلاش مجدد' : 'Retry'}
          </button>
        </div>
      ) : promptData ? (
        <>
          {/* Assignment Mission Card */}
          <section className="rounded-3xl border border-purple-300/80 dark:border-purple-700/60 bg-gradient-to-br from-[#FDFBFF] via-[#F6EEFF] to-[#FFF6E5] dark:from-[#17112E] dark:via-[#1F153E] dark:to-[#27183B] p-4 sm:p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  <span className="text-purple-700 dark:text-amber-300">
                    CEFR {promptData.level}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-amber-700 dark:text-amber-300 tabular-nums">
                    {uiLang === 'fa'
                      ? `تعداد جمله مورد نیاز: ${promptData.minSentences} تا ${promptData.maxSentences} جمله`
                      : `Target length: ${promptData.minSentences}–${promptData.maxSentences} sentences`}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug">
                  {promptData.topicTitleFa}
                </h2>
                <div className="flex items-center gap-2 flex-wrap">
                  <p dir="ltr" className="font-es text-sm font-bold text-purple-800 dark:text-amber-200">
                    <ClickableSpanishText
                      text={promptData.topicTitleEs}
                      onTapWord={onTapWord}
                      sourceLabel={uiLang === 'fa' ? 'تمرین رایتینگ' : 'Writing'}
                    />
                  </p>
                  <SpeakButton text={promptData.topicTitleEs} compact onError={onAudioError} />
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-purple-100/90 leading-relaxed">
              {promptData.instructionsFa}
            </p>

            {/* Target Words */}
            <div className="space-y-2 pt-2 border-t border-purple-200/70 dark:border-purple-800/60">
              <p className="text-xs font-bold text-purple-900 dark:text-amber-200">
                {uiLang === 'fa'
                  ? 'کلمات پیشنهادی برای استفاده در متن (برای شنیدن یا بررسی معنی لمس کنید):'
                  : 'Required/Target Words to include:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {promptData.targetWords.map((tw) => {
                  const usedNow = isWordLikelyUsedInDraft(tw.es, draft);
                  return (
                    <div
                      key={tw.es}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                        usedNow
                          ? 'bg-emerald-100/90 dark:bg-emerald-950/55 border-emerald-400 dark:border-emerald-600 text-emerald-900 dark:text-emerald-200'
                          : 'bg-white/95 dark:bg-[#17112E] border-purple-200 dark:border-purple-800 text-purple-950 dark:text-purple-100'
                      }`}
                    >
                      {usedNow && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-300 shrink-0" />}
                      <span dir="ltr" className="font-es font-bold">
                        <ClickableSpanishText
                          text={tw.es}
                          onTapWord={onTapWord}
                          sourceLabel={uiLang === 'fa' ? 'واژه هدف رایتینگ' : 'Writing Target'}
                        />
                      </span>
                      <span className="text-slate-500 dark:text-purple-300/80">
                        ({tw.fa})
                      </span>
                      <SpeakButton text={tw.es} compact onError={onAudioError} />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Target Grammar Rule */}
            <div className="rounded-2xl bg-white/85 dark:bg-[#17112E]/90 border border-purple-200/80 dark:border-purple-800/70 p-3.5 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-purple-800 dark:text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {uiLang === 'fa' ? 'گرامر هدف:' : 'Target Grammar:'} {promptData.targetGrammar.titleFa}
                  </span>
                </span>
                <span dir="ltr" className="font-es text-[11px] font-bold text-slate-500 dark:text-purple-300/80">
                  {promptData.targetGrammar.titleEs}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-purple-200/85 leading-relaxed">
                {promptData.targetGrammar.tipFa}
              </p>
            </div>
          </section>

          {/* Draft Editor */}
          <form
            onSubmit={handleEvaluate}
            className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="writing-practice-textarea"
                className="text-xs sm:text-sm font-bold text-purple-950 dark:text-white"
              >
                {uiLang === 'fa' ? 'متن اسپانیایی خود را اینجا بنویسید:' : 'Write your Spanish response:'}
              </label>

              <div className="flex items-center gap-3 text-xs font-semibold tabular-nums">
                <span
                  className={
                    sentenceEstimate >= promptData.minSentences
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-slate-500 dark:text-purple-300/80'
                  }
                >
                  {uiLang === 'fa'
                    ? `جمله‌ها: ${sentenceEstimate} (هدف ${promptData.minSentences}–${promptData.maxSentences})`
                    : `Sentences: ${sentenceEstimate} (${promptData.minSentences}–${promptData.maxSentences})`}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500 dark:text-purple-300/80">
                  {wordCount} {uiLang === 'fa' ? 'واژه' : 'words'}
                </span>
              </div>
            </div>

            <textarea
              id="writing-practice-textarea"
              ref={textareaRef}
              dir="ltr"
              rows={6}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={promptData.starterHintEs || 'Escribe aquí tus frases en español...'}
              className="w-full rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#120D24] p-4 font-es text-sm sm:text-base text-purple-950 dark:text-white leading-relaxed focus:outline-2 focus:outline-purple-600"
            />

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
                {WRITING_ACCENTS.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => insertTextAtCursor(ch)}
                    className="min-h-[38px] min-w-[38px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-[#1E1638] font-es text-sm font-bold text-purple-900 dark:text-purple-100 hover:border-purple-500"
                  >
                    {ch}
                  </button>
                ))}
                {promptData.starterHintEs && !draft.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('pop');
                      setDraft(promptData.starterHintEs.replace(/\.\.\.\s*$/, ' '));
                      textareaRef.current?.focus();
                    }}
                    className="min-h-[38px] inline-flex items-center gap-1 rounded-xl border border-amber-300 dark:border-amber-700/70 bg-amber-50/80 dark:bg-amber-950/40 px-3 text-xs font-bold text-amber-800 dark:text-amber-200"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>{uiLang === 'fa' ? 'شروع پیشنهادی' : 'Starter'}</span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={evaluating || draft.trim().length < 6}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-700 via-violet-600 to-amber-600 hover:opacity-95 disabled:opacity-45 text-white px-5 py-2 text-xs sm:text-sm font-bold shadow-sm"
              >
                {evaluating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{uiLang === 'fa' ? 'در حال بررسی دقیق...' : 'Evaluating...'}</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>{uiLang === 'fa' ? 'بررسی و اصلاح ایرادها' : 'Check Writing'}</span>
                  </>
                )}
              </button>
            </div>

            {evalError && (
              <div className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{evalError}</span>
              </div>
            )}
          </form>

          {/* AI Evaluation Result */}
          {evaluation && (
            <section className="rounded-3xl border border-emerald-300/80 dark:border-emerald-700/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-purple-200/70 dark:border-purple-800/60">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-amber-500 text-white flex items-center justify-center font-extrabold text-lg tabular-nums shadow-xs shrink-0">
                    {evaluation.score}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-purple-950 dark:text-white flex items-center gap-1.5">
                      <FileCheck2 className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        {uiLang === 'fa' ? 'گزارش تصحیح رایتینگ شما' : 'Writing Evaluation Report'}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-purple-300/80 tabular-nums">
                      {uiLang === 'fa'
                        ? `نمره ${evaluation.score} از ۱۰۰ · ${evaluation.sentenceCount} جمله · +${evaluation.xpEarned} XP`
                        : `Score ${evaluation.score}/100 · ${evaluation.sentenceCount} sentences · +${evaluation.xpEarned} XP`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSaveWriting}
                  disabled={currentAlreadySaved}
                  className="min-h-[40px] inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 text-xs font-bold text-emerald-800 dark:text-emerald-200 disabled:opacity-60"
                >
                  <BookmarkPlus className="h-4 w-4" />
                  {currentAlreadySaved
                    ? (uiLang === 'fa' ? 'ذخیره شد' : 'Saved')
                    : (uiLang === 'fa' ? 'ذخیره این رایتینگ' : 'Save writing')}
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-purple-100 leading-relaxed">
                {evaluation.overallFeedbackFa}
              </p>

              {/* Grammar & Target Words Check */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-purple-50/70 dark:bg-[#1E1638] border border-purple-200/70 dark:border-purple-800/60 p-3.5 space-y-1.5">
                  <p className="text-xs font-bold text-purple-900 dark:text-amber-300 flex items-center gap-1.5">
                    {evaluation.grammarApplied ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    )}
                    <span>{uiLang === 'fa' ? 'بررسی گرامر هدف' : 'Grammar Check'}</span>
                  </p>
                  <p className="text-xs text-slate-600 dark:text-purple-200/85 leading-relaxed">
                    {evaluation.grammarFeedbackFa}
                  </p>
                </div>

                <div className="rounded-2xl bg-purple-50/70 dark:bg-[#1E1638] border border-purple-200/70 dark:border-purple-800/60 p-3.5 space-y-2">
                  <p className="text-xs font-bold text-purple-900 dark:text-amber-300">
                    {uiLang === 'fa' ? 'کلمات هدف به‌کاررفته:' : 'Target Words Detected:'}
                  </p>
                  {evaluation.usedTargetWords.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5" dir="ltr">
                      {evaluation.usedTargetWords.map((w, idx) => (
                        <span
                          key={`${w}-${idx}`}
                          className="rounded-lg bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 px-2.5 py-0.5 font-es text-xs font-bold text-emerald-800 dark:text-emerald-200"
                        >
                          ✓ {w}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-purple-300/80">
                      {uiLang === 'fa'
                        ? 'در این متن هنوز از کلمات پیشنهادی بالا استفاده نشده است.'
                        : 'None of the target words were detected yet.'}
                    </p>
                  )}
                </div>
              </div>

              {/* Mistakes Breakdown */}
              <div className="space-y-2.5">
                <h4 className="text-sm font-bold text-purple-950 dark:text-white">
                  {uiLang === 'fa' ? 'ایرادها و اصلاح‌های دقیق' : 'Mistakes & Corrections'}
                </h4>
                {evaluation.mistakes.length === 0 ? (
                  <div className="rounded-2xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30 p-3.5 text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                    {uiLang === 'fa'
                      ? 'فوق‌العاده است! هیچ خطای مهمی در متن شما پیدا نشد.'
                      : 'Awesome! No significant errors found in your text.'}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {evaluation.mistakes.map((m, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/40 dark:bg-[#23142B] p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                            {m.typeFa}
                          </span>
                          <SpeakButton text={m.corrected} compact onError={onAudioError} />
                        </div>
                        <p dir="ltr" className="font-es text-xs text-rose-700 dark:text-rose-300 line-through">
                          {m.original}
                        </p>
                        <p dir="ltr" className="font-es text-sm font-bold text-emerald-700 dark:text-emerald-300">
                          <ClickableSpanishText
                            text={m.corrected}
                            onTapWord={onTapWord}
                            sourceLabel={uiLang === 'fa' ? 'اصلاح رایتینگ' : 'Writing Fix'}
                          />
                        </p>
                        <p className="text-xs text-slate-700 dark:text-purple-100/90 leading-relaxed">
                          {m.explanationFa}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Polished Full Rewrite */}
              <div className="rounded-2xl border border-amber-300/80 dark:border-amber-600/50 bg-gradient-to-br from-purple-50/80 via-white to-amber-50/70 dark:from-[#1D1539] dark:via-[#17112E] dark:to-[#241A33] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-purple-900 dark:text-amber-300">
                    {uiLang === 'fa'
                      ? 'نسخه اصلاح‌شده و طبیعی به اسپانیایی اسپانیا (es-ES):'
                      : 'Natural Corrected Castilian Version:'}
                  </span>
                  <SpeakButton
                    text={evaluation.correctedVersionEs}
                    label={uiLang === 'fa' ? 'شنیدن متن اصلاح‌شده' : 'Listen'}
                    compact
                    onError={onAudioError}
                  />
                </div>
                <p dir="ltr" className="font-es text-sm sm:text-base font-bold text-purple-950 dark:text-white leading-relaxed">
                  <ClickableSpanishText
                    text={evaluation.correctedVersionEs}
                    onTapWord={onTapWord}
                    sourceLabel={uiLang === 'fa' ? 'متن اصلاح‌شده رایتینگ' : 'Corrected Writing'}
                  />
                </p>
                {evaluation.correctedTranslationFa && (
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/85 pt-1 border-t border-purple-200/60 dark:border-purple-800/50">
                    {evaluation.correctedTranslationFa}
                  </p>
                )}
              </div>
            </section>
          )}

          <section className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-purple-950 dark:text-white">
                <History className="h-4 w-4 text-purple-700 dark:text-amber-300" />
                {uiLang === 'fa' ? 'دفترچه رایتینگ‌های ذخیره‌شده' : 'Saved Writing Journal'}
              </h3>
              <span className="text-[11px] text-slate-500 dark:text-purple-300/80">{savedWritings.length}</span>
            </div>
            {savedWritings.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-purple-300/80">
                {uiLang === 'fa' ? 'بعد از بررسی متن، روی «ذخیره این رایتینگ» بزن تا متن اصلی، اصلاح‌شده و تمام توضیحات در اینجا بمانند.' : 'Save an evaluated writing to keep the original, corrected version and full feedback here.'}
              </p>
            ) : (
              <div className="space-y-2">
                {savedWritings.map((entry) => (
                  <div key={entry.id} className="flex items-center gap-2 rounded-2xl border border-purple-200/70 dark:border-purple-800/60 bg-purple-50/50 dark:bg-[#1E1638] p-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-purple-950 dark:text-white">{entry.topicTitleFa}</p>
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-purple-300/80">
                        {entry.level} · {entry.evaluation.score}/100 · {new Date(entry.createdAt).toLocaleDateString(uiLang === 'fa' ? 'fa-IR' : 'en-GB')}
                      </p>
                    </div>
                    <button type="button" onClick={() => handleOpenSavedWriting(entry)} className="min-h-[36px] rounded-lg bg-purple-700 px-3 text-[11px] font-bold text-white">
                      {uiLang === 'fa' ? 'بازکردن' : 'Open'}
                    </button>
                    <button type="button" aria-label={uiLang === 'fa' ? 'حذف رایتینگ ذخیره‌شده' : 'Delete saved writing'} onClick={() => setSavedWritings((previous) => previous.filter((item) => item.id !== entry.id))} className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-300">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
};
