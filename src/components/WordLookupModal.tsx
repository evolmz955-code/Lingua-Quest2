import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Check,
  Flame,
  GraduationCap,
  Loader2,
  X,
} from 'lucide-react';
import type {
  SlangItem,
  UiLanguage,
  VaultWord,
  VerbEntry,
  VocabItem,
  WordLookupResult,
} from '../types';
import { getUiStrings } from '../utils/i18n';
import { playSfx } from '../utils/soundEffects';
import { buildOfflineVerbEntry, conjugateSpanishOffline } from '../utils/spanishConjugator';
import { safeFetchJson } from '../utils/audioPlayer';
import { SpeakButton } from './SpeakButton';

interface WordLookupModalProps {
  uiLang: UiLanguage;
  loading: boolean;
  error: string | null;
  wordInfo: WordLookupResult | null;
  sourceLabel: string;
  vault: VaultWord[];
  vocab: VocabItem[];
  slangs: SlangItem[];
  verbs: VerbEntry[];
  onClose: () => void;
  onSaveToVault: (entry: Omit<VaultWord, 'id' | 'mastered' | 'savedAt'>) => void;
  onAddToVocab: (item: VocabItem) => void;
  onAddToSlang: (item: SlangItem) => void;
  onAddToVerbs: (entry: VerbEntry) => void;
  onAudioError: (msg: string) => void;
}

export const WordLookupModal: React.FC<WordLookupModalProps> = ({
  uiLang,
  loading,
  error,
  wordInfo,
  sourceLabel,
  vault,
  vocab,
  slangs,
  verbs,
  onClose,
  onSaveToVault,
  onAddToVocab,
  onAddToSlang,
  onAddToVerbs,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);
  const [addingVerb, setAddingVerb] = useState(false);
  const [verbHintInput, setVerbHintInput] = useState('');
  const [verbInlineMsg, setVerbInlineMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!wordInfo) return;
    const candidate = (wordInfo.lemma || wordInfo.word || '').trim().toLowerCase();
    setVerbHintInput(candidate);
    setVerbInlineMsg(null);
  }, [wordInfo]);

  useEffect(() => {
    if (!wordInfo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [wordInfo, onClose]);

  if (!wordInfo) return null;

  const ready =
    !loading &&
    !error &&
    Boolean(wordInfo.persianMeaning) &&
    wordInfo.persianMeaning !== '...';

  const targetEsLower = wordInfo.word.trim().toLowerCase();
  const targetLemmaLower = (wordInfo.lemma || wordInfo.word).trim().toLowerCase();

  const inVault = vault.some(
    (v) => v.es.toLowerCase() === targetEsLower || v.es.toLowerCase() === targetLemmaLower
  );
  const inVocab = vocab.some(
    (v) => v.es.toLowerCase() === targetEsLower || v.es.toLowerCase() === targetLemmaLower
  );
  const inSlang = slangs.some(
    (s) => s.es.toLowerCase() === targetEsLower || s.es.toLowerCase() === targetLemmaLower
  );
  const resolvedVerbCandidate = verbHintInput.trim().toLowerCase();
  const isInfinitiveCandidate =
    resolvedVerbCandidate.length >= 3 && /(ar|er|ir)$/.test(resolvedVerbCandidate);
  const inVerbs = verbs.some(
    (v) =>
      v.infinitive.toLowerCase() === resolvedVerbCandidate ||
      v.infinitive.toLowerCase() === targetLemmaLower
  );

  const handleAddVerbAction = async () => {
    if (!ready || inVerbs) return;
    const candidate = resolvedVerbCandidate;
    if (!/(ar|er|ir)$/.test(candidate)) {
      playSfx('wrong');
      setVerbInlineMsg(
        uiLang === 'fa'
          ? 'مصدر فعل باید به -ar، -er یا -ir ختم شود (مثلاً: hablar).'
          : 'Infinitive must end in -ar, -er, or -ir.'
      );
      return;
    }

    const forms = conjugateSpanishOffline(candidate, 'Presente');
    if (forms.length === 0) {
      playSfx('wrong');
      return;
    }

    setVerbInlineMsg(null);
    setAddingVerb(true);
    let entry = buildOfflineVerbEntry(candidate, wordInfo.persianMeaning);
    try {
      const data = await safeFetchJson<{
        translationFa?: string;
        forms?: VerbEntry['tenses']['Presente'];
      }>(
        '/api/conjugate',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ verb: candidate, tense: 'Presente' }),
        },
        'خطا در صرف فعل'
      );
      if (data.translationFa) {
        entry = {
          ...entry,
          translationFa: data.translationFa,
          tenses: Array.isArray(data.forms)
            ? { ...entry.tenses, Presente: data.forms }
            : entry.tenses,
        };
      }
    } catch {
      // Keep crisp 8-tense Castilian offline table
    } finally {
      setAddingVerb(false);
    }

    playSfx('save');
    onAddToVerbs(entry);
    setVerbInlineMsg(
      uiLang === 'fa'
        ? `فعل «${candidate}» با ۸ زمان صرف به بخش افعال اضافه شد.`
        : `Added "${candidate}" to Verbs.`
    );
  };

  return (
    <div
      role="dialog"
      aria-label="Word Lookup"
      className="fixed bottom-20 lg:bottom-6 left-3 right-3 sm:left-auto sm:right-6 sm:w-[420px] max-h-[75vh] overflow-y-auto z-[70] rounded-3xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-[#17112E] shadow-2xl p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-medium text-purple-700/80 dark:text-amber-300/80">
            {wordInfo.partOfSpeech}
            {wordInfo.lemma && wordInfo.lemma !== wordInfo.word ? ` · ${wordInfo.lemma}` : ''}
          </span>
          <div className="flex items-baseline gap-2 mt-0.5 flex-wrap">
            <h3 dir="ltr" className="font-es text-lg font-bold text-purple-950 dark:text-white">
              {wordInfo.word}
            </h3>
            <SpeakButton
              text={wordInfo.word}
              compact
              onError={onAudioError}
            />
          </div>
        </div>
        <button
          type="button"
          aria-label={uiLang === 'fa' ? 'بستن' : 'Close'}
          onClick={onClose}
          className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:bg-purple-50 dark:hover:bg-purple-900/40"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-purple-700 dark:text-amber-300 py-1">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>{uiLang === 'fa' ? 'در حال دریافت ترجمه...' : 'Translating...'}</span>
        </div>
      ) : error ? (
        <p className="text-xs sm:text-sm text-red-600 dark:text-red-400">{error}</p>
      ) : (
        <p className="text-sm sm:text-base font-bold text-purple-800 dark:text-amber-300">
          {wordInfo.persianMeaning}
        </p>
      )}

      {wordInfo.exampleEs && (
        <div className="rounded-xl bg-purple-50/75 dark:bg-[#1E1638] border border-purple-200/60 dark:border-purple-800/60 p-3 space-y-1">
          <p dir="ltr" className="font-es text-xs text-slate-700 dark:text-purple-100 leading-relaxed">
            {wordInfo.exampleEs}
          </p>
          {wordInfo.exampleFa && (
            <p className="text-xs text-slate-600 dark:text-purple-300/85">
              {wordInfo.exampleFa}
            </p>
          )}
        </div>
      )}

      {/* Save / Categorize Action Grid */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          disabled={inVault || !ready}
          onClick={() =>
            onSaveToVault({
              es: wordInfo.word,
              lemma: wordInfo.lemma,
              fa: wordInfo.persianMeaning,
              pronunciation: wordInfo.pronunciation,
              partOfSpeech: wordInfo.partOfSpeech,
              exampleEs: wordInfo.exampleEs,
              exampleFa: wordInfo.exampleFa,
              source: sourceLabel || 'Lingua Quest',
            })
          }
          className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
            inVault
              ? 'bg-purple-100 text-purple-800 border border-purple-300 dark:bg-purple-900/60 dark:text-amber-300 dark:border-amber-500/50'
              : 'bg-gradient-to-r from-purple-700 to-amber-600 hover:opacity-95 text-white shadow-2xs disabled:opacity-45'
          }`}
        >
          {inVault ? <BookmarkCheck className="h-4 w-4 shrink-0" /> : <Bookmark className="h-4 w-4 shrink-0" />}
          <span className="truncate">{inVault ? t.common.savedInVault : t.common.saveInVault}</span>
        </button>

        <button
          type="button"
          disabled={inVocab || !ready}
          onClick={() => {
            playSfx('save');
            onAddToVocab({
              id: `lookup-v-${Date.now()}`,
              es: wordInfo.lemma || wordInfo.word,
              fa: wordInfo.persianMeaning,
              pronunciation: wordInfo.pronunciation || 'تلفظ اسپانیا',
              level: 'A2',
              category: sourceLabel || 'واژه‌های منتخب',
              exampleEs: wordInfo.exampleEs || wordInfo.word,
              exampleFa: wordInfo.exampleFa || wordInfo.persianMeaning,
              isCustom: true,
            });
          }}
          className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold whitespace-nowrap border transition-colors ${
            inVocab
              ? 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-900/60 dark:text-amber-300 dark:border-amber-500/50'
              : 'bg-purple-50 hover:bg-purple-100 dark:bg-[#221942] dark:hover:bg-purple-900/60 border-purple-300 dark:border-purple-700 text-purple-900 dark:text-purple-100 disabled:opacity-45'
          }`}
        >
          {inVocab ? <Check className="h-4 w-4 shrink-0" /> : <BookOpen className="h-4 w-4 shrink-0" />}
          <span className="truncate">
            {inVocab
              ? uiLang === 'fa'
                ? 'در واژگان هست'
                : 'In Vocab'
              : uiLang === 'fa'
                ? '+ بخش واژگان'
                : '+ Vocab'}
          </span>
        </button>

        <button
          type="button"
          disabled={inSlang || !ready}
          onClick={() => {
            playSfx('save');
            onAddToSlang({
              id: `lookup-sl-${Date.now()}`,
              es: wordInfo.word,
              fa: wordInfo.persianMeaning,
              pronunciation: wordInfo.pronunciation || 'تلفظ اسپانیا',
              region: 'اسپانیا (es-ES)',
              exampleEs: wordInfo.exampleEs || wordInfo.word,
              exampleFa: wordInfo.exampleFa || wordInfo.persianMeaning,
              isCustom: true,
            });
          }}
          className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold whitespace-nowrap border transition-colors ${
            inSlang
              ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-600/50'
              : 'bg-amber-50/80 hover:bg-amber-100 dark:bg-[#271B3B] dark:hover:bg-amber-950/50 border-amber-300 dark:border-amber-700/70 text-amber-900 dark:text-amber-200 disabled:opacity-45'
          }`}
        >
          {inSlang ? <Check className="h-4 w-4 shrink-0" /> : <Flame className="h-4 w-4 shrink-0" />}
          <span className="truncate">
            {inSlang
              ? uiLang === 'fa'
                ? 'در اسلنگ‌ها هست'
                : 'In Slang'
              : uiLang === 'fa'
                ? '+ بخش اسلنگ‌ها'
                : '+ Slang'}
          </span>
        </button>

        <button
          type="button"
          disabled={inVerbs || !ready || addingVerb}
          onClick={() => void handleAddVerbAction()}
          className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold whitespace-nowrap border transition-colors ${
            inVerbs
              ? 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-900/60 dark:text-amber-300 dark:border-amber-500/50'
              : isInfinitiveCandidate
                ? 'bg-fuchsia-50 hover:bg-fuchsia-100 dark:bg-[#261642] dark:hover:bg-purple-900/60 border-fuchsia-300 dark:border-purple-700 text-purple-900 dark:text-purple-100 disabled:opacity-45'
                : 'bg-white dark:bg-[#1E1638] border-purple-200 dark:border-purple-800 text-slate-600 dark:text-purple-200 disabled:opacity-45'
          }`}
        >
          {addingVerb ? (
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
          ) : inVerbs ? (
            <Check className="h-4 w-4 shrink-0" />
          ) : (
            <GraduationCap className="h-4 w-4 shrink-0" />
          )}
          <span className="truncate">
            {inVerbs
              ? uiLang === 'fa'
                ? 'در افعال هست'
                : 'In Verbs'
              : uiLang === 'fa'
                ? '+ بخش افعال'
                : '+ Verbs'}
          </span>
        </button>
      </div>

      {!isInfinitiveCandidate && ready && !inVerbs && (
        <div className="flex items-center gap-1.5 pt-0.5">
          <input
            type="text"
            dir="ltr"
            value={verbHintInput}
            onChange={(e) => setVerbHintInput(e.target.value)}
            placeholder="infinitivo (-ar/-er/-ir)"
            aria-label="Verb infinitive"
            className="flex-1 min-h-[34px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-2.5 text-xs font-es text-purple-950 dark:text-white"
          />
          <span className="text-[10px] text-slate-500 dark:text-purple-300/80 whitespace-nowrap">
            {uiLang === 'fa' ? 'مصدر برای ثبت فعل' : 'Verb root'}
          </span>
        </div>
      )}

      {verbInlineMsg && (
        <p className="text-[11px] font-medium text-purple-800 dark:text-amber-300">
          {verbInlineMsg}
        </p>
      )}
    </div>
  );
};
