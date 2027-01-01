import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import pandaMascotImg from '../assets/images/character_vocab_panda_1797662854084.jpg';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  FolderPlus,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import type {
  CefrLevel,
  SlangItem,
  UiLanguage,
  VerbEntry,
  VerbTenseKey,
  VocabItem,
} from '../types';
import { DEFAULT_VOCAB_CATEGORIES } from '../data/curriculum';
import { classifyVocabularyEntry, inferVocabularyCategory, resolveNeutralVocabCategory } from '../utils/vocabCategorizer';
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
import { normalizeSpanishEntry } from '../utils/contentDedup';

interface VocabViewProps {
  uiLang: UiLanguage;
  vocab: VocabItem[];
  slangs: SlangItem[];
  verbs: VerbEntry[];
  learnedVocabIds: string[];
  learnedSlangIds: string[];
  learnedVerbInfinitives: string[];
  hiddenCount: number;
  customCategories?: string[];
  onAddCategory?: (name: string) => void;
  onChangeVocabCategory?: (vocabId: string, category: string) => void;
  onToggleLearnedVocab: (id: string) => void;
  onToggleLearnedSlang: (id: string) => void;
  onToggleLearnedVerb: (infinitive: string) => void;
  onImportVocabItems: (items: VocabItem[]) => number | void;
  onAddSlangItem: (item: SlangItem) => void;
  onAddVerbEntry: (entry: VerbEntry) => void;
  onDeleteVerbEntry?: (infinitive: string) => void;
  onDeleteVocab: (id: string) => void;
  onDeleteSlang: (id: string) => void;
  onRestoreDefaults: () => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

type VerbTenseOption = { key: VerbTenseKey; label: Record<UiLanguage, string> };
type VerbTenseGroup = {
  id: string;
  label: Record<UiLanguage, string>;
  items: VerbTenseOption[];
};

// These are 15 selectable verb forms: 7 indicative tenses,
// 2 conditional forms, 4 subjunctive tenses, and 2 imperative forms.
const TENSE_GROUPS: VerbTenseGroup[] = [
  {
    id: 'indicativo',
    label: { fa: 'وجه اخباری (Indicativo)', en: 'Indicative', es: 'Indicativo' },
    items: [
      { key: 'Presente', label: { fa: 'حال ساده (Presente)', en: 'Present (Presente)', es: 'Presente' } },
      { key: 'Pretérito Indefinido', label: { fa: 'گذشته ساده (Indefinido)', en: 'Preterite (Indefinido)', es: 'Pretérito Indefinido' } },
      { key: 'Pretérito Imperfecto', label: { fa: 'گذشته توصیفی/عادتی (Imperfecto)', en: 'Imperfect (Imperfecto)', es: 'Pretérito Imperfecto' } },
      { key: 'Futuro Simple', label: { fa: 'آینده ساده (Futuro)', en: 'Future (Futuro)', es: 'Futuro Simple' } },
      { key: 'Pretérito Perfecto', label: { fa: 'گذشته نقلی (Perfecto)', en: 'Present perfect (Perfecto)', es: 'Pretérito Perfecto' } },
      { key: 'Pretérito Pluscuamperfecto', label: { fa: 'گذشته بعید (Pluscuamperfecto)', en: 'Past perfect (Pluscuamperfecto)', es: 'Pretérito Pluscuamperfecto' } },
      { key: 'Futuro Perfecto', label: { fa: 'آینده کامل (Futuro Perfecto)', en: 'Future perfect', es: 'Futuro Perfecto' } },
    ],
  },
  {
    id: 'condicional',
    label: { fa: 'وجه شرطی (Condicional)', en: 'Conditional', es: 'Condicional' },
    items: [
      { key: 'Condicional Simple', label: { fa: 'شرطی ساده (Condicional)', en: 'Conditional (Condicional)', es: 'Condicional Simple' } },
      { key: 'Condicional Perfecto', label: { fa: 'شرطی کامل (Condicional Perfecto)', en: 'Conditional perfect', es: 'Condicional Perfecto' } },
    ],
  },
  {
    id: 'subjuntivo',
    label: { fa: 'وجه التزامی', en: 'Subjunctive', es: 'Subjuntivo' },
    items: [
      { key: 'Presente de Subjuntivo', label: { fa: 'حال التزامی', en: 'Present subjunctive', es: 'Presente de Subjuntivo' } },
      { key: 'Pretérito Perfecto de Subjuntivo', label: { fa: 'گذشته نقلی التزامی', en: 'Present perfect subjunctive', es: 'Pretérito Perfecto de Subjuntivo' } },
      { key: 'Imperfecto de Subjuntivo', label: { fa: 'گذشته التزامی', en: 'Imperfect subjunctive', es: 'Imperfecto de Subjuntivo' } },
      { key: 'Pluscuamperfecto de Subjuntivo', label: { fa: 'گذشته بعید التزامی', en: 'Past perfect subjunctive', es: 'Pluscuamperfecto de Subjuntivo' } },
    ],
  },
  {
    id: 'imperativo',
    label: { fa: 'وجه امری', en: 'Imperative', es: 'Imperativo' },
    items: [
      { key: 'Imperativo', label: { fa: 'امر مثبت', en: 'Affirmative imperative', es: 'Imperativo afirmativo' } },
      { key: 'Imperativo negativo', label: { fa: 'امر منفی', en: 'Negative imperative', es: 'Imperativo negativo' } },
    ],
  },
];

const TENSES: VerbTenseOption[] = TENSE_GROUPS.flatMap((group) => group.items);

export const VocabView: React.FC<VocabViewProps> = ({
  uiLang,
  vocab,
  slangs,
  verbs,
  learnedVocabIds,
  learnedSlangIds,
  learnedVerbInfinitives,
  hiddenCount,
  customCategories = [],
  onAddCategory,
  onChangeVocabCategory,
  onToggleLearnedVocab,
  onToggleLearnedSlang,
  onToggleLearnedVerb,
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
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [learnedFilter, setLearnedFilter] = useState<'all' | 'learned' | 'unlearned'>('all');
  const [query, setQuery] = useState('');

  // Manual Add Word / Slang Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [addKind, setAddKind] = useState<'word' | 'slang'>('word');
  const [newEs, setNewEs] = useState('');
  const [newFa, setNewFa] = useState('');
  const [newPron, setNewPron] = useState('');
  const [newLevel, setNewLevel] = useState<CefrLevel>('A2');
  const [newCategory, setNewCategory] = useState<string>('اسم‌ها');
  const [newExampleEs, setNewExampleEs] = useState('');
  const [newExampleFa, setNewExampleFa] = useState('');
  const [autoFillingEntry, setAutoFillingEntry] = useState(false);
  const manualEditedRef = useRef<{
    fa?: boolean;
    pron?: boolean;
    exampleEs?: boolean;
    exampleFa?: boolean;
    category?: boolean;
    level?: boolean;
  }>({});
  const serverSuggestedCategoryRef = useRef<string | null>(null);
  const autoFillSeqRef = useRef(0);
  const conjugateSeqRef = useRef(0);
  const verbManualEditedRef = useRef<{
    translationFa?: boolean;
    exampleEs?: boolean;
    exampleFa?: boolean;
  }>({});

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
  const [visibleVocabLimit, setVisibleVocabLimit] = useState(36);
  const [visibleSlangLimit, setVisibleSlangLimit] = useState(36);
  const [visibleVerbLimit, setVisibleVerbLimit] = useState(36);
  const vocabLoadMoreRef = useRef<HTMLDivElement | null>(null);
  const verbBoxRef = useRef<HTMLDivElement | null>(null);

  const learnedVocabSet = useMemo(() => new Set(learnedVocabIds), [learnedVocabIds]);
  const learnedSlangSet = useMemo(() => new Set(learnedSlangIds), [learnedSlangIds]);
  const learnedVerbSet = useMemo(
    () => new Set(learnedVerbInfinitives.map((v) => v.trim().toLowerCase())),
    [learnedVerbInfinitives]
  );

  const isVocabLearned = (id: string) => learnedVocabSet.has(id);
  const isSlangLearned = (id: string) => learnedSlangSet.has(id);
  const isVerbLearned = (infinitive: string) => learnedVerbSet.has(infinitive.trim().toLowerCase());

  const allCategories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    const pushUnique = (raw?: string) => {
      const clean = (raw || '').trim();
      if (!clean || seen.has(clean)) return;
      seen.add(clean);
      list.push(clean);
    };
    for (const c of DEFAULT_VOCAB_CATEGORIES) pushUnique(c);
    for (const c of customCategories) pushUnique(c);
    for (const item of vocab) pushUnique(item.category);
    return list;
  }, [customCategories, vocab]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of vocab) {
      if (levelFilter !== 'ALL' && item.level !== levelFilter) continue;
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [vocab, levelFilter]);

  const filteredVocab = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vocab.filter((item) => {
      if (levelFilter !== 'ALL' && item.level !== levelFilter) return false;
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) return false;
      const learned = learnedVocabSet.has(item.id);
      if (learnedFilter === 'learned' && !learned) return false;
      if (learnedFilter === 'unlearned' && learned) return false;
      if (!q) return true;
      return (
        item.es.toLowerCase().includes(q) ||
        item.fa.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [vocab, levelFilter, categoryFilter, learnedFilter, learnedVocabSet, query]);

  const filteredSlangs = useMemo(() => {
    const q = slangQuery.trim().toLowerCase();
    return slangs.filter((s: SlangItem) => {
      const learned = learnedSlangSet.has(s.id);
      if (learnedFilter === 'learned' && !learned) return false;
      if (learnedFilter === 'unlearned' && learned) return false;
      if (!q) return true;
      return (
        s.es.toLowerCase().includes(q) ||
        s.fa.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q)
      );
    });
  }, [slangs, slangQuery, learnedFilter, learnedSlangSet]);

  const filteredVerbs = useMemo(() => {
    const q = verbQuery.trim().toLowerCase();
    return verbs.filter((v) => {
      const key = v.infinitive.trim().toLowerCase();
      const learned = learnedVerbSet.has(key);
      if (learnedFilter === 'learned' && !learned) return false;
      if (learnedFilter === 'unlearned' && learned) return false;
      if (!q) return true;
      return (
        v.infinitive.toLowerCase().includes(q) ||
        v.translationFa.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q)
      );
    });
  }, [verbs, verbQuery, learnedFilter, learnedVerbSet]);

  useEffect(() => {
    setVisibleVocabLimit(36);
  }, [levelFilter, categoryFilter, learnedFilter, query, subTab]);

  useEffect(() => {
    setVisibleSlangLimit(36);
  }, [learnedFilter, slangQuery, subTab]);

  useEffect(() => {
    setVisibleVerbLimit(36);
  }, [learnedFilter, verbQuery, subTab]);

  useEffect(() => {
    const el = vocabLoadMoreRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        if (subTab === 'words') {
          setVisibleVocabLimit((n) => (n < filteredVocab.length ? n + 36 : n));
        } else if (subTab === 'slang') {
          setVisibleSlangLimit((n) => (n < filteredSlangs.length ? n + 36 : n));
        } else {
          setVisibleVerbLimit((n) => (n < filteredVerbs.length ? n + 36 : n));
        }
      },
      { rootMargin: '400px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [
    subTab,
    filteredVocab.length,
    filteredSlangs.length,
    filteredVerbs.length,
    visibleVocabLimit,
    visibleSlangLimit,
    visibleVerbLimit,
  ]);

  const visibleVocab = useMemo(
    () => filteredVocab.slice(0, visibleVocabLimit),
    [filteredVocab, visibleVocabLimit]
  );
  const visibleSlangs = useMemo(
    () => filteredSlangs.slice(0, visibleSlangLimit),
    [filteredSlangs, visibleSlangLimit]
  );
  const visibleVerbs = useMemo(
    () => filteredVerbs.slice(0, visibleVerbLimit),
    [filteredVerbs, visibleVerbLimit]
  );

  const safeVerbIdx = selectedVerbIdx < verbs.length ? selectedVerbIdx : 0;
  const activeVerb: VerbEntry | null = customVerbEntry || verbs[safeVerbIdx] || verbs[0] || null;
  const activeForms = activeVerb ? activeVerb.tenses[selectedTense] || [] : [];
  const activeVerbExample = useMemo(
    () =>
      activeVerb
        ? buildVerbTenseExample(activeVerb, selectedTense)
        : { es: '', fa: '' },
    [activeVerb, selectedTense]
  );
  const isActiveVerbSaved = activeVerb
    ? verbs.some((v) => v.infinitive.toLowerCase() === activeVerb.infinitive.toLowerCase())
    : false;

  const runManualAutoFill = useCallback(
    async (textEsRaw: string, kind: 'word' | 'slang', force = false) => {
      const cleanedEs = textEsRaw.trim();
      if (cleanedEs.length < 2) return;
      const seq = ++autoFillSeqRef.current;
      setAutoFillingEntry(true);
      try {
        const data = await safeFetchJson<{
          fa?: string;
          pronunciation?: string;
          exampleEs?: string;
          exampleFa?: string;
          suggestedCategory?: string;
          suggestedLevel?: CefrLevel;
        }>(
          '/api/auto-fill-entry',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              kind,
              textEs: cleanedEs,
              ...(kind === 'word' ? { existingCategories: allCategories } : {}),
            }),
          },
          ''
        );
        if (seq !== autoFillSeqRef.current) return;
        const edited = manualEditedRef.current;
        if (data.fa && (force || !edited.fa)) setNewFa(data.fa);
        if (data.pronunciation && (force || !edited.pron)) setNewPron(data.pronunciation);
        if (data.exampleEs && (force || !edited.exampleEs)) setNewExampleEs(data.exampleEs);
        if (data.exampleFa && (force || !edited.exampleFa)) setNewExampleFa(data.exampleFa);
        if (kind === 'word') {
          const rawServerCat = data.suggestedCategory?.trim() || null;
          serverSuggestedCategoryRef.current = rawServerCat;
          if (!edited.category) {
            setNewCategory(
              classifyVocabularyEntry({
                es: cleanedEs,
                fa: data.fa || '',
                serverCategory: rawServerCat,
                availableCategories: allCategories,
              })
            );
          }
          if (
            data.suggestedLevel &&
            ['A1', 'A2', 'B1', 'B2'].includes(data.suggestedLevel) &&
            (force || !edited.level)
          ) {
            setNewLevel(data.suggestedLevel);
          }
        }
      } catch {
        // Non-blocking: keep user's current manual inputs intact
      } finally {
        if (seq === autoFillSeqRef.current) {
          setAutoFillingEntry(false);
        }
      }
    },
    [allCategories]
  );

  // Keep the category in sync with the word being entered. A manual category choice always wins.
  useEffect(() => {
    if (!showAddForm || addKind !== 'word' || manualEditedRef.current.category) return;
    setNewCategory(
      classifyVocabularyEntry({
        es: newEs,
        fa: newFa,
        serverCategory: serverSuggestedCategoryRef.current,
        availableCategories: allCategories,
      })
    );
  }, [showAddForm, addKind, newEs, newFa, allCategories]);

  // Automatic lookup ONLY while manually adding words or slang (never triggers on PDF/file import).
  // Invalidate in-flight responses when the form closes or the source word changes.
  useEffect(() => {
    if (!showAddForm) {
      autoFillSeqRef.current += 1;
      setAutoFillingEntry(false);
      return;
    }
    const trimmed = newEs.trim();
    if (trimmed.length < 2) {
      autoFillSeqRef.current += 1;
      setAutoFillingEntry(false);
      return;
    }
    if (manualEditedRef.current.fa && manualEditedRef.current.exampleEs) return;
    const timer = window.setTimeout(() => {
      void runManualAutoFill(trimmed, addKind, false);
    }, 650);
    return () => {
      window.clearTimeout(timer);
      autoFillSeqRef.current += 1;
    };
  }, [showAddForm, newEs, addKind, runManualAutoFill]);

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCategoryName.trim();
    if (!clean) return;
    playSfx('save');
    onAddCategory?.(clean);
    setCategoryFilter(clean);
    setNewCategory(clean);
    setNewCategoryName('');
    setShowNewCatInput(false);
  };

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
      const chosenCat = manualEditedRef.current.category && allCategories.includes(newCategory.trim())
        ? newCategory.trim()
        : classifyVocabularyEntry({
            es: newEs,
            fa: newFa,
            serverCategory: serverSuggestedCategoryRef.current,
            availableCategories: allCategories,
          });
      onAddCategory?.(chosenCat);
      onImportVocabItems([
        {
          id: `custom-v-${Date.now()}`,
          es: newEs.trim(),
          fa: newFa.trim(),
          pronunciation: newPron.trim() || 'تلفظ اسپانیا (es-ES)',
          level: newLevel,
          category: chosenCat,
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
    setNewCategory(resolveNeutralVocabCategory(allCategories, 'اسم‌ها'));
    manualEditedRef.current = {};
    serverSuggestedCategoryRef.current = null;
    setShowAddForm(false);
  };

  const handleCustomConjugate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customVerbInput.trim().toLowerCase();
    if (!cleaned) return;
    const conjSeq = ++conjugateSeqRef.current;
    setConjugateError(null);
    verbManualEditedRef.current = {};

    const offlineForms = conjugateSpanishOffline(cleaned, selectedTense);
    if (offlineForms.length > 0) {
      playSfx('correct');
      const localEntry = buildOfflineVerbEntry(cleaned, `فعل ${cleaned}`);
      setCustomVerbEntry(localEntry);
    } else {
      playSfx('wrong');
      setConjugating(false);
      setConjugateError('لطفاً مصدر فعل اسپانیایی را کامل وارد کنید (پایان‌یافته به -ar، -er، -ir یا -se برای افعال انعکاسی).');
      return;
    }

    setConjugating(true);
    try {
      const [conjRes, autoRes] = await Promise.allSettled([
        safeFetchJson<{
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
        ),
        safeFetchJson<{
          fa?: string;
          exampleEs?: string;
          exampleFa?: string;
        }>(
          '/api/auto-fill-entry',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ kind: 'verb', textEs: cleaned, tense: selectedTense }),
          },
          ''
        ),
      ]);

      if (conjSeq !== conjugateSeqRef.current) return;

      const conj = conjRes.status === 'fulfilled' ? conjRes.value : {};
      const auto = autoRes.status === 'fulfilled' ? autoRes.value : {};

      const isPlaceholderFa = (val?: string) =>
        !val || !val.trim() || val.trim().startsWith('فعل اسپانیایی') || val.trim() === `فعل ${cleaned}`;
      const bestFa = !isPlaceholderFa(conj.translationFa)
        ? conj.translationFa!.trim()
        : auto.fa?.trim() || '';
      const bestExampleEs = conj.exampleEs?.trim() || auto.exampleEs?.trim() || '';
      const bestExampleFa = conj.exampleFa?.trim() || auto.exampleFa?.trim() || '';

      setCustomVerbEntry((prev) => {
        const base = prev || buildOfflineVerbEntry(cleaned, bestFa || cleaned);
        const edited = verbManualEditedRef.current;
        const nextExampleSentences =
          bestExampleEs && !edited.exampleEs && !edited.exampleFa
            ? {
                ...base.exampleSentences,
                [selectedTense]: {
                  es: bestExampleEs,
                  fa: bestExampleFa || bestFa || cleaned,
                },
              }
            : base.exampleSentences;
        return {
          ...base,
          translationFa: !edited.translationFa && bestFa ? bestFa : base.translationFa,
          tenses: Array.isArray(conj.forms)
            ? {
                ...base.tenses,
                [selectedTense]: conj.forms,
              }
            : base.tenses,
          exampleSentences: nextExampleSentences,
        };
      });
    } catch {
      // Keep offline table smoothly
    } finally {
      if (conjSeq === conjugateSeqRef.current) {
        setConjugating(false);
      }
    }
  };

  const activeLearnedCount =
    subTab === 'words'
      ? learnedVocabIds.length
      : subTab === 'slang'
        ? learnedSlangIds.length
        : learnedVerbInfinitives.length;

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
              aria-label={uiLang === 'fa' ? 'پاندای سرخ واژه‌چین' : 'Word-Collector Red Panda'}
              className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/90 dark:border-amber-400/60 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/50 cursor-pointer transition-transform hover:scale-105"
            >
              <img
                src={pandaMascotImg}
                alt={uiLang === 'fa' ? 'پاندای سرخ واژه‌چین' : 'Word-Collector Red Panda'}
                referrerPolicy="no-referrer"
                className={`h-full w-full rounded-xl object-cover ${
                  rabbitHop ? 'animate-mascot-hop' : 'animate-mascot-float'
                }`}
              />
              <Sparkles className="h-4 w-4 text-amber-500 absolute -top-1.5 -right-1.5 animate-sparkle pointer-events-none" />
            </button>

            <div className="space-y-1.5 min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug [text-wrap:balance]">
                {t.sections.vocabTitle}
              </h1>
              {subTab !== 'verbs' && (
                <div className="grid grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] gap-1.5 sm:gap-2 pt-1 w-full">
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('pop');
                      setAddKind(subTab === 'slang' ? 'slang' : 'word');
                      manualEditedRef.current = {};
                      serverSuggestedCategoryRef.current = null;
                      if (!showAddForm) {
                        setNewCategory(
                          inferVocabularyCategory(newEs, allCategories, newFa) ||
                            resolveNeutralVocabCategory(allCategories, 'اسم‌ها')
                        );
                      }
                      setShowAddForm((s) => !s);
                    }}
                    className="w-full min-h-[34px] inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:opacity-95 text-white px-2 sm:px-2.5 py-1 text-[10.5px] sm:text-[11px] font-semibold shadow-2xs whitespace-nowrap"
                  >
                    {showAddForm ? <X className="h-3 w-3 shrink-0" /> : <Plus className="h-3 w-3 shrink-0" />}
                    <span className="truncate">
                      {showAddForm
                        ? uiLang === 'fa'
                          ? 'بستن'
                          : 'Close'
                        : subTab === 'slang'
                          ? uiLang === 'fa'
                            ? 'افزودن اسلنگ'
                            : 'Add Slang'
                          : uiLang === 'fa'
                            ? 'افزودن واژه'
                            : 'Add Word'}
                    </span>
                  </button>

                  <PdfImportCard
                    targetModule={subTab === 'slang' ? 'slang' : 'vocab'}
                    availableCategories={allCategories}
                    uiLang={uiLang}
                    flat={true}
                    compact={true}
                    fullWidth={true}
                    onImported={(payload) => {
                      const data = payload as { items?: Array<Record<string, string>> };
                      const validItems = Array.isArray(data.items)
                        ? data.items.filter((item) =>
                            Boolean(
                              item &&
                              typeof item.es === 'string' && item.es.trim() &&
                              typeof item.fa === 'string' && item.fa.trim()
                            )
                          )
                        : [];
                      if (validItems.length === 0) {
                        throw new Error('هیچ واژه یا اصطلاح معتبر و دارای معنی برای افزودن پیدا نشد.');
                      }
                      const batchId = Date.now();
                      if (subTab === 'slang') {
                        const seen = new Set(slangs.map((item) => normalizeSpanishEntry(item.es)));
                        const uniqueItems = validItems.filter((item) => {
                          const key = normalizeSpanishEntry(item.es);
                          if (!key || seen.has(key)) return false;
                          seen.add(key);
                          return true;
                        });
                        uniqueItems.slice().reverse().forEach((item, idx) => {
                          onAddSlangItem({
                            es: item.es.trim(),
                            fa: item.fa.trim(),
                            pronunciation: item.pronunciation?.trim() || 'تلفظ اسپانیا (es-ES)',
                            region: item.region?.trim() || 'اسپانیا (PDF)',
                            exampleEs: item.exampleEs?.trim() || item.es.trim(),
                            exampleFa: item.exampleFa?.trim() || item.fa.trim(),
                            id: 'custom-sl-' + batchId + '-' + idx,
                            isCustom: true,
                          });
                        });
                        if (uniqueItems.length === 0) {
                          throw new Error('همه اصطلاحات این فایل قبلاً در برنامه ذخیره شده‌اند.');
                        }
                        return uniqueItems.length;
                      }

                      const seen = new Set(vocab.map((item) => normalizeSpanishEntry(item.es)));
                      const uniqueItems = validItems.filter((item) => {
                        const key = normalizeSpanishEntry(item.es);
                        if (!key || seen.has(key)) return false;
                        seen.add(key);
                        return true;
                      });
                      const mapped: VocabItem[] = uniqueItems.map((item, idx) => ({
                        es: item.es.trim(),
                        fa: item.fa.trim(),
                        pronunciation: item.pronunciation?.trim() || 'تلفظ اسپانیا (es-ES)',
                        level: (['A1', 'A2', 'B1', 'B2'].includes(item.level) ? item.level : 'A2') as CefrLevel,
                        category: classifyVocabularyEntry({
                          es: item.es,
                          fa: item.fa,
                          serverCategory: item.category,
                          availableCategories: allCategories,
                        }),
                        exampleEs: item.exampleEs?.trim() || item.es.trim(),
                        exampleFa: item.exampleFa?.trim() || item.fa.trim(),
                        id: 'custom-v-' + batchId + '-' + idx,
                        isCustom: true,
                      }));
                      if (mapped.length === 0) {
                        throw new Error('همه واژه‌های این فایل قبلاً در برنامه ذخیره شده‌اند.');
                      }
                      const acceptedCount = onImportVocabItems(mapped);
                      return typeof acceptedCount === 'number' ? acceptedCount : mapped.length;
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Sub-tabs: Words / Slang / Verbs */}
          <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-0.5 rounded-xl bg-purple-100/85 dark:bg-[#221942] border border-purple-200/80 dark:border-purple-700/60 shrink-0 w-full lg:w-auto">
            {(
              [
                {
                  id: 'words',
                  label: t.tabs.vocab.words,
                  shortFa: 'واژگان',
                  count: vocab.length,
                },
                {
                  id: 'slang',
                  label: t.tabs.vocab.slang,
                  shortFa: 'اسلنگ‌ها',
                  count: slangs.length,
                },
                {
                  id: 'verbs',
                  label: t.tabs.vocab.verbs,
                  shortFa: 'صرف افعال',
                  count: verbs.length,
                },
              ] as const
            ).map((tab) => {
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    setSubTab(tab.id);
                    if (tab.id === 'verbs') setShowAddForm(false);
                  }}
                  className={`min-w-0 min-h-[30px] px-1.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap inline-flex items-center justify-center gap-1 sm:gap-1.5 overflow-hidden ${
                    active
                      ? 'bg-gradient-to-l from-purple-700 to-fuchsia-600 text-white shadow-xs'
                      : 'text-purple-900 dark:text-purple-200/85 hover:bg-white/70 dark:hover:bg-purple-900/50'
                  }`}
                >
                  <span className="sm:hidden truncate">{uiLang === 'fa' ? tab.shortFa : tab.label}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span
                    className={`shrink-0 text-[9.5px] sm:text-[10px] tabular-nums px-1.5 py-0.5 rounded-md font-bold leading-none ${
                      active
                        ? 'bg-white/25 text-white'
                        : 'bg-purple-200/75 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Learned status filter bar shared across Words, Slang & Verbs */}
        <div className="mt-2 pt-2 border-t border-purple-200/70 dark:border-purple-800/50 flex items-center gap-2">
          <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-0.5 rounded-xl bg-purple-100/80 dark:bg-[#221942] border border-purple-200/80 dark:border-purple-700/60 w-full sm:w-auto">
            {(
              [
                { id: 'all', label: uiLang === 'fa' ? 'همه موارد' : 'All', shortFa: 'همه' },
                { id: 'learned', label: uiLang === 'fa' ? '✓ یادگرفته‌شده' : '✓ Learned', shortFa: '✓ یادگرفته‌شده' },
                { id: 'unlearned', label: uiLang === 'fa' ? 'جدید / باقی‌مانده' : 'Remaining', shortFa: 'باقی‌مانده' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setLearnedFilter(opt.id);
                }}
                className={`min-h-[28px] px-1.5 sm:px-2.5 py-0.5 rounded-lg text-[10.5px] sm:text-[11px] font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 text-center ${
                  learnedFilter === opt.id
                    ? 'bg-purple-700 text-white shadow-2xs'
                    : 'text-purple-900 dark:text-purple-200/85 hover:bg-purple-200/60 dark:hover:bg-purple-900/50'
                }`}
              >
                <span className="sm:hidden">{uiLang === 'fa' ? opt.shortFa : opt.label}</span>
                <span className="hidden sm:inline">{opt.label}</span>
                {opt.id === 'learned' && (
                  <span
                    className={`text-[10px] tabular-nums px-1.5 py-0.5 rounded-md font-bold leading-none ${
                      learnedFilter === opt.id
                        ? 'bg-white/25 text-white'
                        : 'bg-purple-200/80 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200'
                    }`}
                  >
                    {activeLearnedCount}
                  </span>
                )}
              </button>
            ))}
          </div>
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
            className={`appearance-none w-full min-h-[36px] py-1.5 leading-normal rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] text-sm text-slate-900 dark:text-slate-100 ${
              t.dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
          />
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleManualAdd}
          className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/50 dark:bg-[#1E1638] p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h2 className="text-xs sm:text-sm font-bold text-purple-950 dark:text-white">
                {addKind === 'slang'
                  ? uiLang === 'fa'
                    ? 'افزودن اصطلاح اسپانیایی (با تکمیل خودکار معنی و مثال)'
                    : 'Add Custom Slang (Auto-Fill)'
                  : uiLang === 'fa'
                    ? 'افزودن واژه دلخواه (با تکمیل خودکار معنی و مثال)'
                    : 'Add Custom Word (Auto-Fill)'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-purple-300/80">
                {uiLang === 'fa'
                  ? 'کلمه یا اصطلاح اسپانیایی را بنویسید تا معنی و مثال خودکار آماده شود؛ هر فیلد را می‌توانید ویرایش کنید.'
                  : 'Type the Spanish term to auto-fill translation & example; you can freely edit any field.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={autoFillingEntry || newEs.trim().length < 2}
                onClick={() => {
                  playSfx('pop');
                  void runManualAutoFill(newEs, addKind, true);
                }}
                className="min-h-[32px] inline-flex items-center gap-1.5 rounded-xl border border-amber-300/90 dark:border-amber-600/60 bg-amber-50 dark:bg-amber-950/40 px-2.5 text-[11px] font-bold text-amber-800 dark:text-amber-200 disabled:opacity-50"
              >
                {autoFillingEntry ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5" />
                )}
                <span>
                  {autoFillingEntry
                    ? uiLang === 'fa'
                      ? 'در حال تولید...'
                      : 'Generating...'
                    : uiLang === 'fa'
                      ? 'تولید خودکار معنی و مثال'
                      : 'Auto-fill'}
                </span>
              </button>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#17112E] border border-purple-200/70 dark:border-purple-800">
                <button
                  type="button"
                  onClick={() => {
                    setAddKind('word');
                    manualEditedRef.current = {};
                  }}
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
                  onClick={() => {
                    setAddKind('slang');
                    manualEditedRef.current = {};
                  }}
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <input
              type="text"
              dir="ltr"
              required
              value={newEs}
              onChange={(e) => {
                serverSuggestedCategoryRef.current = null;
                setNewEs(e.target.value);
              }}
              placeholder={
                addKind === 'slang'
                  ? 'اصطلاح اسپانیایی (مثلاً: ¡Qué guay!)'
                  : 'واژه یا اصطلاح اسپانیایی (مثلاً: el queso)'
              }
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs sm:text-sm font-es text-slate-900 dark:text-white"
            />
            <input
              type="text"
              required
              value={newFa}
              onChange={(e) => {
                manualEditedRef.current.fa = true;
                setNewFa(e.target.value);
              }}
              placeholder="معنی فارسی (تکمیل خودکار / قابل ویرایش)"
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={newPron}
                onChange={(e) => {
                  manualEditedRef.current.pron = true;
                  setNewPron(e.target.value);
                }}
                placeholder="تلفظ اسپانیا (خودکار / اختیاری)"
                className="flex-1 min-w-0 min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              {addKind === 'word' && (
                <select
                  value={newLevel}
                  onChange={(e) => {
                    manualEditedRef.current.level = true;
                    setNewLevel(e.target.value as CefrLevel);
                  }}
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

            {addKind === 'word' && (
              <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
                <label
                  htmlFor="manual-vocab-category"
                  className="text-[11px] font-bold text-purple-900 dark:text-purple-200 whitespace-nowrap"
                >
                  {uiLang === 'fa' ? 'دسته‌بندی:' : 'Category:'}
                </label>
                <select
                  id="manual-vocab-category"
                  value={newCategory}
                  onChange={(e) => {
                    manualEditedRef.current.category = true;
                    setNewCategory(e.target.value);
                  }}
                  className="min-h-[38px] flex-1 sm:max-w-xs rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  {allCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <input
              type="text"
              dir="ltr"
              value={newExampleEs}
              onChange={(e) => {
                manualEditedRef.current.exampleEs = true;
                setNewExampleEs(e.target.value);
              }}
              placeholder="جمله مثال اسپانیایی (تکمیل خودکار / قابل ویرایش)"
              className="min-h-[40px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs sm:text-sm font-es text-slate-900 dark:text-white sm:col-span-2"
            />
            <input
              type="text"
              value={newExampleFa}
              onChange={(e) => {
                manualEditedRef.current.exampleFa = true;
                setNewExampleFa(e.target.value);
              }}
              placeholder="ترجمه فارسی مثال (تکمیل خودکار / قابل ویرایش)"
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

          {/* Vocabulary Categories Filter Row (ONLY visible in Words sub-tab, right below CEFR levels) */}
          <div
            data-testid="vocab-category-filter-bar"
            className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-white/80 dark:bg-[#17112E]/85 p-1.5 space-y-1.5"
          >
            <div className="flex items-center gap-1.5">
              <div className="flex-1 min-w-0 flex items-center gap-1 overflow-x-auto no-scrollbar sm:flex-wrap sm:overflow-visible">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('pop');
                    setCategoryFilter('ALL');
                  }}
                  className={`min-h-[26px] shrink-0 px-2 py-0.5 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                    categoryFilter === 'ALL'
                      ? 'bg-purple-700 text-white border-purple-700 shadow-2xs'
                      : 'bg-purple-50/70 dark:bg-[#221942] text-purple-900 dark:text-purple-200 border-purple-200/80 dark:border-purple-700/70 hover:bg-purple-100'
                  }`}
                >
                  {uiLang === 'fa' ? 'همه دسته‌ها' : 'All Categories'}
                </button>

                {allCategories.map((cat) => {
                  const count = categoryCounts[cat] || 0;
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        playSfx('pop');
                        setCategoryFilter(cat);
                      }}
                      className={`min-h-[26px] shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-purple-700 text-white border-purple-700 shadow-2xs'
                          : 'bg-purple-50/70 dark:bg-[#221942] text-purple-900 dark:text-purple-200 border-purple-200/80 dark:border-purple-700/70 hover:bg-purple-100'
                      }`}
                    >
                      <span>{cat}</span>
                      {count > 0 && (
                        <span
                          className={`text-[10px] tabular-nums px-1 rounded ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-purple-200/70 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200'
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setShowNewCatInput((s) => !s);
                }}
                className="min-h-[26px] shrink-0 inline-flex items-center gap-1 rounded-lg border border-purple-300/80 dark:border-purple-700 bg-purple-50 dark:bg-[#221942] px-2 py-0.5 text-[11px] font-semibold text-purple-800 dark:text-purple-200 hover:bg-purple-100 whitespace-nowrap"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                <span>{uiLang === 'fa' ? 'دسته جدید' : 'New Category'}</span>
              </button>
            </div>

            {showNewCatInput && (
              <form onSubmit={handleCreateCategory} className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder={uiLang === 'fa' ? 'نام دسته‌بندی جدید (مثلاً: سفر و فرودگاه)...' : 'New category name...'}
                  className="flex-1 min-h-[32px] rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#1E1638] px-3 text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="min-h-[32px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-3 text-xs font-semibold whitespace-nowrap"
                >
                  {uiLang === 'fa' ? 'افزودن دسته' : 'Add'}
                </button>
              </form>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {visibleVocab.map((item) => {
              const learned = isVocabLearned(item.id);
              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
                    learned
                      ? 'border-emerald-400/80 dark:border-emerald-600/70 bg-emerald-50/35 dark:bg-[#13242B]/70'
                      : 'border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-[11px] text-slate-500 dark:text-purple-300/80">
                        {item.level} · {item.category}
                        {item.isCustom ? ' · +' : ''}
                      </p>
                    </div>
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



                  <div className="pt-0.5 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onToggleLearnedVocab(item.id)}
                        aria-pressed={learned}
                        className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors ${
                          learned
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                            : 'bg-white dark:bg-[#221942] border-emerald-300 dark:border-emerald-700/70 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                        }`}
                      >
                        {learned ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <Check className="h-4 w-4 shrink-0" />}
                        <span>
                          {learned
                            ? uiLang === 'fa'
                              ? 'یاد گرفتم ✓'
                              : 'Learned ✓'
                            : uiLang === 'fa'
                              ? 'یاد گرفتم'
                              : 'Mark Learned'}
                        </span>
                      </button>
                    </div>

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
          {filteredVocab.length > visibleVocab.length && (
            <div ref={vocabLoadMoreRef} className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleVocabLimit((n) => n + 36)}
                className="min-h-[38px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-4 py-1.5 text-xs font-bold text-purple-800 dark:text-amber-300 hover:border-purple-400"
              >
                {uiLang === 'fa'
                  ? `نمایش واژه‌های بیشتر (${filteredVocab.length - visibleVocab.length})`
                  : `Show more (${filteredVocab.length - visibleVocab.length})`}
              </button>
            </div>
          )}
        </div>
      )}

      {subTab === 'slang' && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {visibleSlangs.map((item) => {
              const learned = isSlangLearned(item.id);
              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
                    learned
                      ? 'border-emerald-400/80 dark:border-emerald-600/70 bg-emerald-50/35 dark:bg-[#13242B]/70'
                      : 'border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E]'
                  }`}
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

                  <div className="pt-0.5 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onToggleLearnedSlang(item.id)}
                        aria-pressed={learned}
                        className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors ${
                          learned
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                            : 'bg-white dark:bg-[#221942] border-emerald-300 dark:border-emerald-700/70 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                        }`}
                      >
                        {learned ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <Check className="h-4 w-4 shrink-0" />}
                        <span>
                          {learned
                            ? uiLang === 'fa'
                              ? 'یاد گرفتم ✓'
                              : 'Learned ✓'
                            : uiLang === 'fa'
                              ? 'یاد گرفتم'
                              : 'Mark Learned'}
                        </span>
                      </button>
                    </div>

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
          {filteredSlangs.length > visibleSlangs.length && (
            <div ref={vocabLoadMoreRef} className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleSlangLimit((n) => n + 36)}
                className="min-h-[38px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-4 py-1.5 text-xs font-bold text-purple-800 dark:text-amber-300 hover:border-purple-400"
              >
                {uiLang === 'fa'
                  ? `نمایش اصطلاحات بیشتر (${filteredSlangs.length - visibleSlangs.length})`
                  : `Show more (${filteredSlangs.length - visibleSlangs.length})`}
              </button>
            </div>
          )}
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
                    ? 'وجه و ساختار فعل'
                    : uiLang === 'es'
                      ? 'Modo y forma verbal'
                      : 'Verb mood and form'}
                </label>
                <select
                  id="verb-tense-select"
                  aria-label={uiLang === 'fa' ? 'وجه و ساختار فعل' : 'Verb mood and form'}
                  value={selectedTense}
                  onChange={(e) => {
                    playSfx('pop');
                    setSelectedTense(e.target.value as VerbTenseKey);
                  }}
                  className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3 text-xs sm:text-sm font-semibold text-purple-950 dark:text-white"
                >
                  {TENSE_GROUPS.map((group) => (
                    <optgroup key={group.id} label={group.label[uiLang]}>
                      {group.items.map((tense) => (
                        <option key={tense.key} value={tense.key}>
                          {tense.label[uiLang]}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-500 dark:text-purple-300/75">
                  {uiLang === 'fa'
                    ? 'این فهرست ۱۵ صورت را در چهار گروه جدا می‌کند: ۷ زمان اخباری، ۲ صورت شرطی، ۴ زمان التزامی و ۲ صورت امری. زمان‌های تاریخی یا بسیار نادر مثل Futuro de Subjuntivo، Futuro Perfecto de Subjuntivo و Pretérito Anterior در فهرست نیستند.'
                    : uiLang === 'es'
                      ? 'Son 15 formas en cuatro grupos: 7 indicativas, 2 condicionales, 4 subjuntivas y 2 imperativas. No se incluyen formas históricas o muy poco frecuentes como el futuro de subjuntivo, el futuro perfecto de subjuntivo y el pretérito anterior.'
                      : 'These are 15 forms in four groups: 7 indicative, 2 conditional, 4 subjunctive and 2 imperative. Historical or very rare forms such as the future subjunctive, future perfect subjunctive and preterite anterior are excluded.'}
                </p>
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

            {customVerbEntry && (
              <div
                data-testid="custom-verb-auto-editor"
                className="rounded-2xl border border-amber-300/80 dark:border-amber-600/50 bg-amber-50/60 dark:bg-[#211842]/80 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <p className="text-xs font-bold text-purple-950 dark:text-amber-200">
                    {uiLang === 'fa'
                      ? 'معنی فارسی و جمله مثال فعل (تکمیل خودکار / قابل ویرایش پیش از ذخیره):'
                      : 'Verb meaning & example (auto-filled, editable before saving):'}
                  </p>
                  {conjugating && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      {uiLang === 'fa' ? 'در حال دریافت معنی و مثال...' : 'Fetching...'}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    aria-label={uiLang === 'fa' ? 'معنی فارسی فعل' : 'Verb Persian meaning'}
                    value={customVerbEntry.translationFa}
                    onChange={(e) => {
                      verbManualEditedRef.current.translationFa = true;
                      const val = e.target.value;
                      setCustomVerbEntry((prev) => (prev ? { ...prev, translationFa: val } : prev));
                    }}
                    placeholder="معنی فارسی فعل"
                    className="min-h-[38px] rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#17112E] px-3 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    aria-label={uiLang === 'fa' ? 'جمله مثال اسپانیایی فعل' : 'Verb Spanish example'}
                    value={customVerbEntry.exampleSentences?.[selectedTense]?.es ?? activeVerbExample.es}
                    onChange={(e) => {
                      verbManualEditedRef.current.exampleEs = true;
                      const val = e.target.value;
                      setCustomVerbEntry((prev) =>
                        prev
                          ? {
                              ...prev,
                              exampleSentences: {
                                ...prev.exampleSentences,
                                [selectedTense]: {
                                  es: val,
                                  fa:
                                    prev.exampleSentences?.[selectedTense]?.fa ??
                                    activeVerbExample.fa,
                                },
                              },
                            }
                          : prev
                      );
                    }}
                    placeholder="جمله مثال اسپانیایی"
                    className="min-h-[38px] rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#17112E] px-3 text-xs font-es text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    aria-label={uiLang === 'fa' ? 'ترجمه فارسی مثال فعل' : 'Verb example Persian translation'}
                    value={customVerbEntry.exampleSentences?.[selectedTense]?.fa ?? activeVerbExample.fa}
                    onChange={(e) => {
                      verbManualEditedRef.current.exampleFa = true;
                      const val = e.target.value;
                      setCustomVerbEntry((prev) =>
                        prev
                          ? {
                              ...prev,
                              exampleSentences: {
                                ...prev.exampleSentences,
                                [selectedTense]: {
                                  es:
                                    prev.exampleSentences?.[selectedTense]?.es ??
                                    activeVerbExample.es,
                                  fa: val,
                                },
                              },
                            }
                          : prev
                      );
                    }}
                    placeholder="ترجمه فارسی مثال"
                    className="min-h-[38px] rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#17112E] px-3 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}

            {activeVerb && (
            <>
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

                <button
                  type="button"
                  onClick={() => onToggleLearnedVerb(activeVerb.infinitive)}
                  aria-pressed={isVerbLearned(activeVerb.infinitive)}
                  className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors ${
                    isVerbLearned(activeVerb.infinitive)
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                      : 'bg-white dark:bg-[#221942] border-emerald-300 dark:border-emerald-700/70 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                  }`}
                >
                  {isVerbLearned(activeVerb.infinitive) ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <Check className="h-4 w-4 shrink-0" />
                  )}
                  <span>
                    {isVerbLearned(activeVerb.infinitive)
                      ? uiLang === 'fa'
                        ? 'یاد گرفتم ✓'
                        : 'Learned ✓'
                      : uiLang === 'fa'
                        ? 'یاد گرفتم'
                        : 'Mark Learned'}
                  </span>
                </button>

                <SpeakButton
                  text={activeVerb.infinitive}
                  label={t.common.pronounce}
                  onError={onAudioError}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeForms.map((row, rowIndex) => {
                const isImperative = selectedTense === 'Imperativo' || selectedTense === 'Imperativo negativo';
                const displayedPronoun = isImperative
                  ? ['—', 'tú', 'usted', 'nosotros', 'vosotros', 'ustedes'][rowIndex]
                  : row.pronoun;
                return (
                <div
                  key={`${row.pronoun}-${row.form}`}
                  className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/50 dark:bg-[#1E1638]/80 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <span className="font-es text-xs text-slate-500 dark:text-purple-300/80 block">
                      {displayedPronoun}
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
                        isImperative
                          ? row.form
                          : `${row.pronoun.split('/')[0]} ${row.form}`
                      }
                      compact
                      onError={onAudioError}
                    />
                  )}
                </div>
              );
              })}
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
            </>
            )}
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
              {visibleVerbs.map((v) => {
                const isSelected =
                  !customVerbEntry &&
                  Boolean(activeVerb) &&
                  activeVerb!.infinitive.toLowerCase() === v.infinitive.toLowerCase();
                const learnedVerb = isVerbLearned(v.infinitive);

                const selectVerb = () => {
                  playSfx('pop');
                  conjugateSeqRef.current += 1;
                  setConjugating(false);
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
                        : learnedVerb
                          ? 'border-emerald-400/80 dark:border-emerald-600/70 bg-emerald-50/35 dark:bg-[#13242B]/70'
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
                          onClick={() => onToggleLearnedVerb(v.infinitive)}
                          aria-pressed={learnedVerb}
                          aria-label={learnedVerb ? 'یاد گرفته‌شده' : `نشان‌گذاری یادگیری ${v.infinitive}`}
                          className={`min-h-[28px] inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold border transition-colors ${
                            learnedVerb
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white dark:bg-[#221942] border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                          <span>{learnedVerb ? (uiLang === 'fa' ? 'یادگرفته ✓' : 'Done') : (uiLang === 'fa' ? 'یادگرفتم' : 'Learn')}</span>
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
            {filteredVerbs.length > visibleVerbs.length && (
              <div ref={vocabLoadMoreRef} className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleVerbLimit((n) => n + 36)}
                  className="min-h-[38px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-4 py-1.5 text-xs font-bold text-purple-800 dark:text-amber-300 hover:border-purple-400"
                >
                  {uiLang === 'fa'
                    ? `نمایش افعال بیشتر (${filteredVerbs.length - visibleVerbs.length})`
                    : `Show more (${filteredVerbs.length - visibleVerbs.length})`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
