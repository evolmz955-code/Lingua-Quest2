import React, { useMemo, useRef, useState } from 'react';
import rabbitImage from '../assets/images/mascot_rabbit_vocab_1796706762220.jpg';
import {
  Bookmark,
  BookmarkCheck,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CefrLevel,
  SlangItem,
  UiLanguage,
  VaultWord,
  VerbEntry,
  VerbTenseKey,
  VocabItem,
} from '../types';
import { safeFetchJson } from '../utils/audioPlayer';
import { getUiStrings } from '../utils/i18n';
import { playSfx } from '../utils/soundEffects';
import {
  buildOfflineVerbEntry,
  buildVerbTenseExample,
  conjugateSpanishOffline,
} from '../utils/spanishConjugator';
import {
  ClickableSpanishText,
  type TapWordHandler,
} from '../components/ClickableSpanishText';
import { SpeakButton } from '../components/SpeakButton';
import { PdfImportCard } from '../components/PdfImportCard';

interface VocabViewProps {
  uiLang: UiLanguage;
  vocab: VocabItem[];
  slangs: SlangItem[];
  verbs: VerbEntry[];
  vault: VaultWord[];
  hiddenCount: number;
  onSaveToVault: (entry: Omit<VaultWord, 'id' | 'mastered' | 'savedAt'>) => void;
  onImportVocabItems: (items: VocabItem[]) => void;
  onAddSlangItem: (item: SlangItem) => void;
  onAddVerbEntry: (entry: VerbEntry) => void;
  onDeleteVerbEntry?: (infinitive: string) => void;
  onDeleteVocab: (id: string) => void;
  onDeleteSlang: (id: string) => void;
  onRestoreDefaults: () => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

const TENSES: Array<{ key: VerbTenseKey; label: Record<UiLanguage, string> }> = [
  {
    key: 'Presente',
    label: { fa: 'حال ساده (Presente)', en: 'Present (Presente)', es: 'Presente' },
  },
  {
    key: 'Pretérito Indefinido',
    label: { fa: 'گذشته ساده (Indefinido)', en: 'Preterite (Indefinido)', es: 'Pretérito Indefinido' },
  },
  {
    key: 'Pretérito Imperfecto',
    label: { fa: 'گذشته استمراری (Imperfecto)', en: 'Imperfect (Imperfecto)', es: 'Pretérito Imperfecto' },
  },
  {
    key: 'Futuro Simple',
    label: { fa: 'آینده ساده (Futuro)', en: 'Future (Futuro)', es: 'Futuro Simple' },
  },
  {
    key: 'Condicional Simple',
    label: { fa: 'شرطی ساده (Condicional)', en: 'Conditional (Condicional)', es: 'Condicional Simple' },
  },
  {
    key: 'Pretérito Perfecto',
    label: { fa: 'ماضی نقلی (Perfecto)', en: 'Present Perfect (Perfecto)', es: 'Pretérito Perfecto' },
  },
  {
    key: 'Presente de Subjuntivo',
    label: { fa: 'وجه‌التزامی (Subjuntivo)', en: 'Subjunctive (Subjuntivo)', es: 'Subjuntivo' },
  },
  {
    key: 'Imperativo',
    label: { fa: 'امری (Imperativo)', en: 'Imperative (Imperativo)', es: 'Imperativo' },
  },
];

export const VocabView: React.FC<VocabViewProps> = ({
  uiLang,
  vocab,
  slangs,
  verbs,
  vault,
  hiddenCount,
  onSaveToVault,
  onImportVocabItems,
  onAddSlangItem,
  onAddVerbEntry,
  onDeleteVerbEntry,
  onDeleteVocab,
  onDeleteSlang,
  onRestoreDefaults,
  onTapWord,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);
  const [subTab, setSubTab] = useState<'words' | 'slang' | 'verbs'>('words');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [query, setQuery] = useState('');

  // Manual Add Word / Slang Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [addKind, setAddKind] = useState<'word' | 'slang'>('word');
  const [newEs, setNewEs] = useState('');
  const [newFa, setNewFa] = useState('');
  const [newPron, setNewPron] = useState('');
  const [newLevel, setNewLevel] = useState<CefrLevel>('A2');
  const [newExampleEs, setNewExampleEs] = useState('');
  const [newExampleFa, setNewExampleFa] = useState('');

  // Verb Conjugator state
  const [selectedVerbIdx, setSelectedVerbIdx] = useState(0);
  const [selectedTense, setSelectedTense] = useState<VerbTenseKey>('Presente');
  const [customVerbInput, setCustomVerbInput] = useState('');
  const [customVerbEntry, setCustomVerbEntry] = useState<VerbEntry | null>(null);
  const [conjugating, setConjugating] = useState(false);
  const [conjugateError, setConjugateError] = useState<string | null>(null);
  const [verbQuery, setVerbQuery] = useState('');
  const [slangQuery, setSlangQuery] = useState('');
  const [rabbitHop, setRabbitHop] = useState(false);
  const verbBoxRef = useRef<HTMLDivElement | null>(null);

  const isSavedInVault = (esWord: string) =>
    vault.some((v) => v.es.toLowerCase() === esWord.toLowerCase());

  const filteredVocab = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vocab.filter((item) => {
      if (levelFilter !== 'ALL' && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.es.toLowerCase().includes(q) ||
        item.fa.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [vocab, levelFilter, query]);

  const filteredSlangs = useMemo(() => {
    const q = slangQuery.trim().toLowerCase();
    if (!q) return slangs;
    return slangs.filter(
      (s: SlangItem) =>
        s.es.toLowerCase().includes(q) ||
        s.fa.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q)
    );
  }, [slangs, slangQuery]);

  const filteredVerbs = useMemo(() => {
    const q = verbQuery.trim().toLowerCase();
    if (!q) return verbs;
    return verbs.filter(
      (v) =>
        v.infinitive.toLowerCase().includes(q) ||
        v.translationFa.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q)
    );
  }, [verbs, verbQuery]);

  const safeVerbIdx = selectedVerbIdx < verbs.length ? selectedVerbIdx : 0;
  const activeVerb = customVerbEntry || verbs[safeVerbIdx] || verbs[0];
  const activeForms = activeVerb.tenses[selectedTense] || [];
  const activeVerbExample = useMemo(
    () => buildVerbTenseExample(activeVerb, selectedTense),
    [activeVerb, selectedTense]
  );
  const isActiveVerbSaved = verbs.some(
    (v) => v.infinitive.toLowerCase() === activeVerb.infinitive.toLowerCase()
  );

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEs.trim() || !newFa.trim()) return;
    playSfx('save');
    if (addKind === 'slang') {
      onAddSlangItem({
        id: `custom-sl-${Date.now()}`,
        es: newEs.trim(),
        fa: newFa.trim(),
        pronunciation: newPron.trim() || 'تلفظ اسپانیا با دکمه صدا',
        region: 'اسپانیا (افزوده‌شده)',
        exampleEs: newExampleEs.trim() || newEs.trim(),
        exampleFa: newExampleFa.trim() || newFa.trim(),
        isCustom: true,
      });
      setSubTab('slang');
    } else {
      onImportVocabItems([
        {
          id: `custom-v-${Date.now()}`,
          es: newEs.trim(),
          fa: newFa.trim(),
          pronunciation: newPron.trim() || 'تلفظ اسپانیا (es-ES)',
          level: newLevel,
          category: 'واژه‌های من',
          exampleEs: newExampleEs.trim() || `${newEs.trim()} en una frase cotidiana.`,
          exampleFa: newExampleFa.trim() || newFa.trim(),
          isCustom: true,
        },
      ]);
    }
    setNewEs('');
    setNewFa('');
    setNewPron('');
    setNewExampleEs('');
    setNewExampleFa('');
    setShowAddForm(false);
  };

  const handleCustomConjugate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customVerbInput.trim().toLowerCase();
    if (!cleaned) return;
    setConjugateError(null);

    const offlineForms = conjugateSpanishOffline(cleaned, selectedTense);
    if (offlineForms.length > 0) {
      playSfx('correct');
      const localEntry = buildOfflineVerbEntry(cleaned, `فعل ${cleaned}`);
      setCustomVerbEntry(localEntry);
    } else {
      playSfx('wrong');
      setConjugateError('لطفاً مصدر فعل اسپانیایی را کامل وارد کنید (پایان‌یافته به -ar، -er یا -ir).');
      return;
    }

    setConjugating(true);
    try {
      const data = await safeFetchJson<{
        translationFa?: string;
        forms?: VerbEntry['tenses']['Presente'];
        exampleEs?: string;
        exampleFa?: string;
      }>(
        '/api/conjugate',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ verb: cleaned, tense: selectedTense }),
        },
        'خطا در صرف فعل'
      );
      if (Array.isArray(data.forms)) {
        setCustomVerbEntry((prev) => {
          const base = prev || buildOfflineVerbEntry(cleaned, data.translationFa || cleaned);
          const nextExampleSentences =
            data.exampleEs && data.exampleFa
              ? {
                  ...base.exampleSentences,
                  [selectedTense]: { es: data.exampleEs, fa: data.exampleFa },
                }
              : base.exampleSentences;
          return {
            ...base,
            translationFa: data.translationFa || base.translationFa,
            tenses: {
              ...base.tenses,
              [selectedTense]: data.forms!,
            },
            exampleSentences: nextExampleSentences,
          };
        });
      }
    } catch {
      // Keep offline 8-tense table smoothly
    } finally {
      setConjugating(false);
    }
  };

  return (
    <div className="space-y-2">
      <section className="rounded-3xl border border-purple-300/80 dark:border-purple-700/60 bg-gradient-to-br from-[#FDFBFF] via-[#F7F0FF] to-[#FFF7E8] dark:from-[#16102D] dark:via-[#1E143D] dark:to-[#291746] p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setRabbitHop(true);
                setTimeout(() => setRabbitHop(false), 500);
              }}
              aria-label={uiLang === 'fa' ? 'خرگوش واژه‌چین' : 'Word-Collector Rabbit'}
              className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/90 dark:border-amber-400/60 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/50 cursor-pointer transition-transform hover:scale-105"
            >
              <img
                src={rabbitImage}
                alt={uiLang === 'fa' ? 'خرگوش واژه‌چین' : 'Word-Collector Rabbit'}
                className={`h-full w-full rounded-xl object-cover ${
                  rabbitHop ? 'animate-mascot-hop' : 'animate-mascot-float'
                }`}
              />
              <Sparkles className="h-4 w-4 text-amber-500 absolute -top-1.5 -right-1.5 animate-sparkle pointer-events-none" />
            </button>

            <div className="space-y-1 min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug [text-wrap:balance]">
                {t.sections.vocabTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                {t.sections.vocabSub}
              </p>
            </div>
          </div>

          {subTab !== 'verbs' && (
            <div className="grid grid-cols-2 gap-2.5 w-full lg:w-auto lg:flex lg:flex-row lg:items-center shrink-0">
              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setAddKind(subTab === 'slang' ? 'slang' : 'word');
                  setShowAddForm((s) => !s);
                }}
                className="min-h-[40px] w-full lg:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:opacity-95 text-white px-3 sm:px-4 py-2 text-xs font-semibold shadow-2xs whitespace-nowrap"
              >
                {showAddForm ? <X className="h-3.5 w-3.5 shrink-0" /> : <Plus className="h-3.5 w-3.5 shrink-0" />}
                <span className="truncate">
                  {showAddForm
                    ? uiLang === 'fa'
                      ? 'بستن فرم'
                      : 'Close'
                    : subTab === 'slang'
                      ? uiLang === 'fa'
                        ? 'افزودن اسلنگ'
                        : uiLang === 'es'
                          ? 'Añadir argot'
                          : 'Add Slang'
                      : uiLang === 'fa'
                        ? 'افزودن واژه'
                        : uiLang === 'es'
                          ? 'Añadir palabra'
                          : 'Add Word'}
                </span>
              </button>

              <PdfImportCard
                targetModule={subTab === 'slang' ? 'slang' : 'vocab'}
                uiLang={uiLang}
                flat={true}
                onImported={(payload) => {
                  if (subTab === 'slang') {
                    const data = payload as { items?: Array<Omit<SlangItem, 'id'>> };
                    if (Array.isArray(data.items) && data.items.length > 0) {
                      data.items
                        .slice()
                        .reverse()
                        .forEach((item, idx) => {
                          onAddSlangItem({
                            ...item,
                            id: `custom-sl-${Date.now()}-${idx}`,
                            region: item.region || 'اسپانیا (PDF)',
                            isCustom: true,
                          });
                        });
                    }
                  } else {
                    const data = payload as { items?: Array<Omit<VocabItem, 'id'>> };
                    if (Array.isArray(data.items) && data.items.length > 0) {
                      const mapped: VocabItem[] = data.items.map((item, idx) => ({
                        ...item,
                        level: (['A1', 'A2', 'B1', 'B2'].includes(item.level) ? item.level : 'A2') as CefrLevel,
                        id: `custom-v-${Date.now()}-${idx}`,
                        isCustom: true,
                      }));
                      onImportVocabItems(mapped);
                    }
                  }
                }}
              />

              {hiddenCount > 0 && (
                <button
                  type="button"
                  onClick={onRestoreDefaults}
                  className="col-span-2 lg:col-span-1 min-h-[40px] w-full lg:w-auto inline-flex items-center justify-center gap-1 rounded-xl border border-purple-300 dark:border-purple-700 bg-white/95 dark:bg-[#1E1638] px-3 py-2 text-xs font-semibold text-purple-800 dark:text-amber-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{uiLang === 'fa' ? `بازیابی (${hiddenCount})` : `Restore (${hiddenCount})`}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      <div className="space-y-2">
        <div className="relative w-full">
          <Search
            className={`h-4 w-4 text-purple-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
              t.dir === 'rtl' ? 'right-3.5' : 'left-3.5'
            }`}
          />
          <input
            type="search"
            value={subTab === 'words' ? query : subTab === 'slang' ? slangQuery : verbQuery}
            onChange={(e) => {
              const val = e.target.value;
              if (subTab === 'words') setQuery(val);
              else if (subTab === 'slang') setSlangQuery(val);
              else setVerbQuery(val);
            }}
            placeholder={
              subTab === 'words'
                ? uiLang === 'fa'
                  ? 'جستجوی واژه اسپانیایی یا معنی فارسی...'
                  : 'Search Spanish or Persian...'
                : subTab === 'slang'
                  ? uiLang === 'fa'
                    ? 'جستجو در اسلنگ‌ها...'
                    : uiLang === 'es'
                      ? 'Buscar argot...'
                      : 'Search slang...'
                  : uiLang === 'fa'
                    ? 'جستجو در افعال...'
                    : uiLang === 'es'
                      ? 'Buscar verbo...'
                      : 'Search verbs...'
            }
            aria-label={t.tabs.vocab[subTab]}
            className={`appearance-none w-full min-h-[42px] py-2 leading-normal rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] text-sm text-slate-900 dark:text-slate-100 ${
              t.dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
          />
        </div>

        <div className="w-full">
          <div className="grid grid-cols-[1fr_1.15fr_0.85fr] sm:grid-cols-3 gap-1 p-1 rounded-xl bg-purple-100/80 dark:bg-[#221942] w-full">
            {(
              [
                { id: 'words', label: t.tabs.vocab.words },
                { id: 'slang', label: t.tabs.vocab.slang },
                { id: 'verbs', label: t.tabs.vocab.verbs },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setSubTab(item.id);
                  if (item.id === 'verbs') {
                    setShowAddForm(false);
                  } else {
                    setAddKind(item.id === 'slang' ? 'slang' : 'word');
                  }
                }}
                className={`min-h-[36px] w-full px-1.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors flex items-center justify-center text-center whitespace-nowrap ${
                  subTab === item.id
                    ? 'bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 shadow-xs'
                    : 'text-slate-700 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleManualAdd}
          className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/50 dark:bg-[#1E1638] p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs sm:text-sm font-bold text-purple-950 dark:text-white">
              {addKind === 'slang'
                ? uiLang === 'fa'
                  ? 'افزودن اصطلاح اسپانیایی'
                  : 'Add Custom Slang'
                : uiLang === 'fa'
                  ? 'افزودن واژه یا اصطلاح دلخواه'
                  : 'Add Custom Entry'}
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#17112E] border border-purple-200/70 dark:border-purple-800">
              <button
                type="button"
                onClick={() => setAddKind('word')}
                className={`min-h-[30px] px-2.5 rounded-lg text-xs font-semibold ${
                  addKind === 'word'
                    ? 'bg-purple-700 text-white'
                    : 'text-slate-600 dark:text-purple-200/70'
                }`}
              >
                {t.tabs.vocab.words}
              </button>
              <button
                type="button"
                onClick={() => setAddKind('slang')}
                className={`min-h-[30px] px-2.5 rounded-lg text-xs font-semibold ${
                  addKind === 'slang'
                    ? 'bg-amber-600 text-white'
                    : 'text-slate-600 dark:text-purple-200/70'
                }`}
              >
                {t.tabs.vocab.slang}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <input
              type="text"
              dir="ltr"
              required
              value={newEs}
              onChange={(e) => setNewEs(e.target.value)}
              placeholder={
                addKind === 'slang'
                  ? 'اصطلاح اسپانیایی (مثلاً: ¡Qué guay!)'
                  : 'واژه یا اصطلاح اسپانیایی (مثلاً: quedar)'
              }
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs sm:text-sm font-es text-slate-900 dark:text-white"
            />
            <input
              type="text"
              required
              value={newFa}
              onChange={(e) => setNewFa(e.target.value)}
              placeholder="معنی فارسی"
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={newPron}
                onChange={(e) => setNewPron(e.target.value)}
                placeholder="تلفظ اسپانیا (اختیاری)"
                className="flex-1 min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              {addKind === 'word' && (
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value as CefrLevel)}
                  aria-label="سطح واژه"
                  className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-2 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="A1">A1</option>
                  <option value="A2">A2</option>
                  <option value="B1">B1</option>
                  <option value="B2">B2</option>
                </select>
              )}
            </div>
            <input
              type="text"
              dir="ltr"
              value={newExampleEs}
              onChange={(e) => setNewExampleEs(e.target.value)}
              placeholder="جمله مثال اسپانیایی (اختیاری)"
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs sm:text-sm font-es text-slate-900 dark:text-white sm:col-span-2"
            />
            <input
              type="text"
              value={newExampleFa}
              onChange={(e) => setNewExampleFa(e.target.value)}
              placeholder="ترجمه فارسی مثال (اختیاری)"
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="min-h-[38px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-4 py-1.5 text-xs font-semibold"
          >
            {t.common.save}
          </button>
        </form>
      )}

      {subTab === 'words' && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-[1.45fr_1fr_1fr_1fr_1fr] sm:inline-grid sm:grid-cols-[auto_repeat(4,minmax(44px,1fr))] gap-1 p-0.5 rounded-xl bg-purple-100/80 dark:bg-[#221942] w-full sm:w-auto">
            {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setLevelFilter(lvl);
                }}
                className={`min-h-[28px] w-full px-2 sm:px-3 py-0.5 rounded-lg text-[11px] font-semibold transition-colors flex items-center justify-center text-center whitespace-nowrap ${
                  levelFilter === lvl
                    ? 'bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 shadow-xs'
                    : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
                }`}
              >
                {lvl === 'ALL' ? t.common.allLevels : lvl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredVocab.map((item) => {
              const saved = isSavedInVault(item.es);
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 space-y-2.5"
                >
                  <div className="space-y-1">
                    <p className="text-[11px] text-slate-500 dark:text-purple-300/80">
                      {item.level} · {item.category}
                      {item.isCustom ? ' · +' : ''}
                    </p>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm sm:text-base font-semibold text-purple-700 dark:text-amber-300 flex-1 min-w-0">
                        {item.fa}
                      </p>
                      <div dir="ltr" className="flex items-center gap-2 shrink-0 max-w-[58%]">
                        <SpeakButton text={item.es} compact onError={onAudioError} />
                        <h3 className="font-es text-base sm:text-lg font-bold text-purple-950 dark:text-white text-left break-words">
                          <ClickableSpanishText
                            text={item.es}
                            onTapWord={onTapWord}
                            sourceLabel={t.tabs.vocab.words}
                          />
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-purple-50/60 dark:bg-[#1E1638] p-3 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p dir="ltr" className="font-es text-xs sm:text-sm text-slate-800 dark:text-purple-100 leading-relaxed">
                        <ClickableSpanishText
                          text={item.exampleEs}
                          onTapWord={onTapWord}
                          sourceLabel={t.tabs.vocab.words}
                        />
                      </p>
                      <SpeakButton text={item.exampleEs} compact onError={onAudioError} />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-purple-300/80">
                      {item.exampleFa}
                    </p>
                  </div>

                  <div className="pt-0.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={saved}
                      onClick={() =>
                        onSaveToVault({
                          es: item.es,
                          fa: item.fa,
                          pronunciation: item.pronunciation,
                          exampleEs: item.exampleEs,
                          exampleFa: item.exampleFa,
                          source: `${item.category} (${item.level})`,
                        })
                      }
                      className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                        saved
                          ? 'bg-gradient-to-r from-purple-100 to-amber-100 text-purple-900 border border-purple-300 dark:from-purple-900/60 dark:to-amber-900/40 dark:text-amber-300 dark:border-amber-500/50'
                          : 'bg-purple-100/70 hover:bg-purple-200/70 dark:bg-[#221942] dark:hover:bg-purple-900/60 text-purple-900 dark:text-purple-100'
                      }`}
                    >
                      {saved ? (
                        <>
                          <BookmarkCheck className="h-4 w-4" />
                          <span>{t.common.savedInVault}</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-4 w-4" />
                          <span>{t.common.saveInVault}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteVocab(item.id)}
                      aria-label={`حذف ${item.es}`}
                      className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'slang' && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredSlangs.map((item) => {
              const saved = isSavedInVault(item.es);
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm sm:text-base font-semibold text-purple-700 dark:text-amber-300 flex-1 min-w-0">
                      {item.fa}
                    </p>
                    <div dir="ltr" className="flex items-center gap-2 shrink-0 max-w-[58%]">
                      <SpeakButton text={item.es} compact onError={onAudioError} />
                      <h3 className="font-es text-base sm:text-lg font-bold text-purple-950 dark:text-white text-left break-words">
                        <ClickableSpanishText
                          text={item.es}
                          onTapWord={onTapWord}
                          sourceLabel={t.tabs.vocab.slang}
                        />
                      </h3>
                    </div>
                  </div>

                  <div className="rounded-xl bg-purple-50/60 dark:bg-[#1E1638] p-3 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p dir="ltr" className="font-es text-xs sm:text-sm text-slate-800 dark:text-purple-100">
                        <ClickableSpanishText
                          text={item.exampleEs}
                          onTapWord={onTapWord}
                          sourceLabel={t.tabs.vocab.slang}
                        />
                      </p>
                      <SpeakButton text={item.exampleEs} compact onError={onAudioError} />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-purple-300/80">{item.exampleFa}</p>
                  </div>

                  <div className="pt-0.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={saved}
                      onClick={() =>
                        onSaveToVault({
                          es: item.es,
                          fa: item.fa,
                          pronunciation: item.pronunciation,
                          exampleEs: item.exampleEs,
                          exampleFa: item.exampleFa,
                          source: `Slang (${item.region})`,
                        })
                      }
                      className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                        saved
                          ? 'bg-gradient-to-r from-purple-100 to-amber-100 text-purple-900 border border-purple-300 dark:from-purple-900/60 dark:to-amber-900/40 dark:text-amber-300 dark:border-amber-500/50'
                          : 'bg-purple-100/70 hover:bg-purple-200/70 dark:bg-[#221942] dark:hover:bg-purple-900/60 text-purple-900 dark:text-purple-100'
                      }`}
                    >
                      {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                      <span>{saved ? t.common.savedInVault : t.common.saveInVault}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteSlang(item.id)}
                      aria-label={`حذف ${item.es}`}
                      className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'verbs' && (
        <div className="space-y-3.5">
          {/* Conjugation Box */}
          <div
            ref={verbBoxRef}
            className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5"
          >
            <form
              onSubmit={handleCustomConjugate}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
            >
              <div className="sm:col-span-5 space-y-1">
                <label
                  htmlFor="verb-infinitive-input"
                  className="block text-[11px] font-semibold text-slate-600 dark:text-purple-300/80"
                >
                  {uiLang === 'fa'
                    ? 'فعل اسپانیایی (مصدر)'
                    : uiLang === 'es'
                      ? 'Verbo en infinitivo'
                      : 'Spanish verb infinitive'}
                </label>
                <input
                  id="verb-infinitive-input"
                  type="text"
                  dir="ltr"
                  value={customVerbInput}
                  onChange={(e) => setCustomVerbInput(e.target.value)}
                  placeholder="escribir, viajar, hablar..."
                  aria-label="Custom Spanish verb"
                  className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3.5 text-sm font-es text-slate-900 dark:text-white"
                />
              </div>

              <div className="sm:col-span-5 space-y-1">
                <label
                  htmlFor="verb-tense-select"
                  className="block text-[11px] font-semibold text-slate-600 dark:text-purple-300/80"
                >
                  {uiLang === 'fa'
                    ? 'زمان صرف فعل'
                    : uiLang === 'es'
                      ? 'Tiempo verbal'
                      : 'Verb tense'}
                </label>
                <select
                  id="verb-tense-select"
                  aria-label={uiLang === 'fa' ? 'زمان صرف فعل' : 'Verb tense'}
                  value={selectedTense}
                  onChange={(e) => {
                    playSfx('pop');
                    setSelectedTense(e.target.value as VerbTenseKey);
                  }}
                  className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3 text-xs sm:text-sm font-semibold text-purple-950 dark:text-white"
                >
                  {TENSES.map((tense) => (
                    <option key={tense.key} value={tense.key}>
                      {tense.label[uiLang]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={conjugating}
                  className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 text-xs font-semibold whitespace-nowrap"
                >
                  {conjugating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  <span>{uiLang === 'fa' ? 'صرف فعل' : uiLang === 'es' ? 'Conjugar' : 'Conjugate'}</span>
                </button>
              </div>
            </form>

            {conjugateError && (
              <p className="text-sm text-red-600 dark:text-red-400">{conjugateError}</p>
            )}

            <div className="pt-3 border-t border-purple-200/70 dark:border-purple-800/60 flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-purple-950 dark:text-white">
                  <span className="font-es text-purple-700 dark:text-amber-300">
                    <ClickableSpanishText
                      text={activeVerb.infinitive}
                      onTapWord={onTapWord}
                      sourceLabel={t.tabs.vocab.verbs}
                    />
                  </span>{' '}
                  — {activeVerb.translationFa}
                </h2>
                <p className="text-xs text-slate-500 dark:text-purple-300/80">
                  {activeVerb.type} · {TENSES.find((x) => x.key === selectedTense)?.label[uiLang]}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {customVerbEntry && !isActiveVerbSaved ? (
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('save');
                      onAddVerbEntry({ ...customVerbEntry, isCustom: true });
                      setCustomVerbEntry(null);
                      setSelectedVerbIdx(0);
                    }}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-700 to-amber-600 text-white px-3.5 py-1.5 text-xs font-semibold"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>
                      {uiLang === 'fa'
                        ? 'ذخیره در افعال من'
                        : uiLang === 'es'
                          ? 'Guardar verbo'
                          : 'Save Verb'}
                    </span>
                  </button>
                ) : customVerbEntry && isActiveVerbSaved ? (
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('save');
                      onAddVerbEntry({ ...customVerbEntry, isCustom: true });
                      const idx = verbs.findIndex(
                        (v) =>
                          v.infinitive.toLowerCase() === customVerbEntry.infinitive.toLowerCase()
                      );
                      setCustomVerbEntry(null);
                      if (idx >= 0) setSelectedVerbIdx(0);
                    }}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-amber-400/70 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 px-3 py-1.5 text-xs font-semibold"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    <span>
                      {uiLang === 'fa'
                        ? 'به‌روزرسانی فعل ذخیره‌شده'
                        : uiLang === 'es'
                          ? 'Actualizar guardado'
                          : 'Update Saved'}
                    </span>
                  </button>
                ) : null}

                <SpeakButton
                  text={activeVerb.infinitive}
                  label={t.common.pronounce}
                  onError={onAudioError}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeForms.map((row) => (
                <div
                  key={`${row.pronoun}-${row.form}`}
                  className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/50 dark:bg-[#1E1638]/80 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <span className="font-es text-xs text-slate-500 dark:text-purple-300/80 block">
                      {row.pronoun}
                    </span>
                    <p className="font-es text-base font-bold text-purple-950 dark:text-white">
                      {row.form !== '—' ? (
                        <ClickableSpanishText
                          text={row.form}
                          onTapWord={onTapWord}
                          sourceLabel={`${activeVerb.infinitive} (${selectedTense})`}
                        />
                      ) : (
                        row.form
                      )}
                    </p>
                    <p className="text-xs font-medium text-purple-700 dark:text-amber-300">
                      {row.translationFa}
                    </p>
                  </div>
                  {row.form !== '—' && (
                    <SpeakButton
                      text={
                        selectedTense === 'Imperativo'
                          ? row.form
                          : `${row.pronoun.split('/')[0]} ${row.form}`
                      }
                      compact
                      onError={onAudioError}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Single Example Sentence for Active Tense */}
            <div
              data-testid="verb-tense-example"
              className="rounded-2xl border border-amber-300/70 dark:border-amber-600/40 bg-gradient-to-r from-purple-50/80 via-white to-amber-50/70 dark:from-[#211842] dark:via-[#1B1336] dark:to-[#241A33] p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-purple-800 dark:text-amber-300">
                  {uiLang === 'fa'
                    ? `جمله مثال در زمان ${TENSES.find((x) => x.key === selectedTense)?.label.fa || selectedTense}`
                    : uiLang === 'es'
                      ? `Ejemplo en ${selectedTense}`
                      : `Example sentence (${selectedTense})`}
                </span>
                <SpeakButton
                  text={activeVerbExample.es}
                  compact
                  onError={onAudioError}
                />
              </div>
              <p dir="ltr" className="font-es text-sm sm:text-base font-semibold text-purple-950 dark:text-white">
                <ClickableSpanishText
                  text={activeVerbExample.es}
                  onTapWord={onTapWord}
                  sourceLabel={`${activeVerb.infinitive} (${selectedTense})`}
                />
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/90">
                {activeVerbExample.fa}
              </p>
            </div>
          </div>

          {/* Saved & Essential Verbs Grid */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                {uiLang === 'fa'
                  ? 'افعال ذخیره‌شده و پرکاربرد'
                  : uiLang === 'es'
                    ? 'Verbos guardados y esenciales'
                    : 'Saved & Essential Verbs'}
                <span className="text-xs font-medium text-slate-500 dark:text-purple-300/80 ms-2 tabular-nums">
                  · {filteredVerbs.length}
                </span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredVerbs.map((v) => {
                const isSelected =
                  !customVerbEntry &&
                  activeVerb.infinitive.toLowerCase() === v.infinitive.toLowerCase();
                const savedVault = isSavedInVault(v.infinitive);

                const selectVerb = () => {
                  playSfx('pop');
                  const idx = verbs.findIndex(
                    (item) =>
                      item.infinitive.toLowerCase() === v.infinitive.toLowerCase()
                  );
                  setCustomVerbEntry(null);
                  if (idx >= 0) setSelectedVerbIdx(idx);
                  setCustomVerbInput(v.infinitive);
                  verbBoxRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                  });
                };

                return (
                  <article
                    key={v.infinitive}
                    className={`rounded-2xl border p-2.5 flex flex-col justify-between gap-1.5 transition-all ${
                      isSelected
                        ? 'border-purple-600 dark:border-amber-400 bg-purple-50/70 dark:bg-[#221942] ring-2 ring-purple-500/20 shadow-sm'
                        : 'border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] hover:border-purple-400 dark:hover:border-purple-600'
                    }`}
                  >
                    <div className="space-y-1">
                      <p className="text-[10px] leading-tight font-medium text-slate-500 dark:text-purple-300/80">
                        {v.type}
                        {v.isCustom ? ` · ${uiLang === 'fa' ? 'ذخیره‌شده' : 'Saved'}` : ''}
                      </p>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={selectVerb}
                          className="text-start text-xs sm:text-sm font-semibold text-purple-800 dark:text-amber-300 cursor-pointer flex-1 min-w-0 truncate"
                        >
                          {v.translationFa}
                        </button>
                        <div dir="ltr" className="flex items-center gap-1.5 shrink-0">
                          <SpeakButton
                            text={v.infinitive}
                            compact
                            onError={onAudioError}
                          />
                          <button
                            type="button"
                            onClick={selectVerb}
                            className="font-es text-lg sm:text-xl font-extrabold text-purple-950 dark:text-white cursor-pointer hover:text-purple-700 dark:hover:text-amber-300 leading-none"
                          >
                            {v.infinitive}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 pt-1.5 border-t border-purple-100 dark:border-purple-800/50">
                      <button
                        type="button"
                        onClick={selectVerb}
                        className="text-[11px] font-semibold text-purple-700 dark:text-amber-300 hover:underline"
                      >
                        {isSelected
                          ? uiLang === 'fa'
                            ? 'فعال بالا ✓'
                            : 'Active ✓'
                          : uiLang === 'fa'
                            ? 'نمایش صرف'
                            : 'Conjugate'}
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onSaveToVault({
                              es: v.infinitive,
                              fa: v.translationFa,
                              pronunciation: v.type,
                              exampleEs: buildVerbTenseExample(v, selectedTense).es,
                              exampleFa: buildVerbTenseExample(v, selectedTense).fa,
                              source: t.tabs.vocab.verbs,
                            })
                          }
                          aria-label={savedVault ? t.common.savedInVault : `${t.common.saveInVault} ${v.infinitive}`}
                          className={`min-h-[28px] inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                            savedVault
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                              : 'bg-purple-50 dark:bg-[#221942] text-purple-700 dark:text-purple-200 hover:bg-purple-100'
                          }`}
                        >
                          {savedVault ? (
                            <BookmarkCheck className="h-3 w-3" />
                          ) : (
                            <Bookmark className="h-3 w-3" />
                          )}
                          <span>{savedVault ? (uiLang === 'fa' ? 'گنجینه' : 'Saved') : (uiLang === 'fa' ? 'ذخیره' : 'Save')}</span>
                        </button>

                        {v.isCustom && onDeleteVerbEntry && (
                          <button
                            type="button"
                            onClick={() => onDeleteVerbEntry(v.infinitive)}
                            aria-label={`حذف ${v.infinitive}`}
                            className="min-h-[28px] min-w-[28px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
