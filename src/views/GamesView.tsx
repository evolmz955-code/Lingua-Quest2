import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Eraser,
  Gamepad2,
  Grid2x2,
  Grid3x3,
  Headphones,
  HelpCircle,
  Keyboard,
  Layers,
  Lightbulb,
  Image as ImageIcon,
  Apple,
  House,
  Dog,
  Loader2,
  PenLine,
  Puzzle,
  RotateCcw,
  SearchCheck,
  Sparkles,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type {
  CefrLevel,
  GameQuizItem,
  GrammarLesson,
  MascotId,
  NewMistakeInput,
  SlangItem,
  UiLanguage,
  VerbEntry,
  VocabItem,
} from '../types';
import { GRAMMAR_DEEP_DIVE } from '../data/grammarDeepDive';
import { EXTENDED_GRAMMAR_DEEP_DIVE } from '../data/grammarExtended';
import { getUiStrings } from '../utils/i18n';
import { playSfx } from '../utils/soundEffects';
import { apiFetch } from '../utils/apiBase';
import {
  buildExamDeck,
  buildGameDeck,
  buildMatchPairs,
  buildScrambleItems,
  checkTypedAnswer,
  scoreGameRound,
  seededShuffle,
  type GrammarDeepDivePoolEntry,
} from '../utils/linguaLogic';
import {
  buildSpanishCrosswordPuzzle,
  buildWordSudokuPuzzle,
  CROSSWORD_COL_OPTIONS,
  DEFAULT_CROSSWORD_COLS,
  getSudokuConflicts,
  normalizeSpanishCrosswordLetter,
  type CrosswordDirection,
} from '../utils/wordPuzzleLogic';
import {
  ClickableSpanishText,
  type TapWordHandler,
} from '../components/ClickableSpanishText';
import { GamesWritingWorkspace } from '../components/GamesWritingWorkspace';
import { CreativeGamesPanel } from '../components/CreativeGamesPanel';
import { SpeakButton } from '../components/SpeakButton';
import { PictureWordGame } from '../components/PictureWordGame';
import { CertificationExamWorkspace } from '../components/CertificationExamWorkspace';
import { ListeningExamGame } from '../components/ListeningExamGame';
import foxMascotImg from '../assets/images/character_explorer_fox_1797662853502.jpg';

const ALL_GRAMMAR_DEEP_DIVE: Record<string, GrammarDeepDivePoolEntry> = {
  ...GRAMMAR_DEEP_DIVE,
  ...EXTENDED_GRAMMAR_DEEP_DIVE,
};

interface GamesViewProps {
  uiLang: UiLanguage;
  vocab: VocabItem[];
  savedVocab: VocabItem[];
  slangs: SlangItem[];
  grammar: GrammarLesson[];
  verbs: VerbEntry[];
  learnedVocabIds: string[];
  learnedSlangIds: string[];
  learnedVerbInfinitives: string[];
  completedLessons: string[];
  mascot: MascotId;
  onEarnXp: (xp: number) => void;
  onSaveWord: (item: VocabItem) => number | void;
  onLogMistake?: (item: NewMistakeInput) => void;
  onLogMistakes?: (items: NewMistakeInput[]) => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

type GameMode =
  | 'mixed'
  | 'vocab'
  | 'cloze'
  | 'typing'
  | 'scramble'
  | 'listening'
  | 'grammar'
  | 'verb'
  | 'match'
  | 'sudoku'
  | 'crossword'
  | 'writing'
  | 'detective'
  | 'blitz'
  | 'quest'
  | 'exam'
  | 'picture'
  | 'certification'
  | 'dele_listening';

const ACCENT_CHARS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü'];

const SEEN_GAMES_STORAGE_KEY = 'lq_games_seen_ids_v1';
const CROSSWORD_COLS_STORAGE_KEY = 'lq_crossword_cols_v1';

function loadSavedCrosswordCols(): number {
  if (typeof window === 'undefined') return DEFAULT_CROSSWORD_COLS;
  try {
    const raw = window.localStorage.getItem(CROSSWORD_COLS_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : NaN;
    if ((CROSSWORD_COL_OPTIONS as readonly number[]).includes(parsed)) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_CROSSWORD_COLS;
}

function saveCrosswordCols(cols: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CROSSWORD_COLS_STORAGE_KEY, String(cols));
  } catch {
    // ignore storage quota errors
  }
}

function loadSeenGameIds(): Record<string, string[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(SEEN_GAMES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

function saveSeenGameIds(map: Record<string, string[]>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SEEN_GAMES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

function nextFreshSeed(prev = 0): number {
  const jitter = Math.floor(Math.random() * 89999) + 1000;
  return ((prev * 37 + (Date.now() % 97531) + jitter) % 2147483000) || 1;
}

export const GamesView: React.FC<GamesViewProps> = ({
  uiLang,
  vocab,
  savedVocab,
  slangs,
  grammar,
  verbs,
  learnedVocabIds,
  learnedSlangIds,
  learnedVerbInfinitives,
  completedLessons,
  onEarnXp,
  onSaveWord,
  onLogMistake,
  onLogMistakes,
  onTapWord,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);
  const [activeGameOpen, setActiveGameOpen] = useState(false);
  const [mode, setMode] = useState<GameMode>('mixed');
  const [onlyLearnedMode, setOnlyLearnedMode] = useState(false);
  const [roundSeed, setRoundSeed] = useState(() => nextFreshSeed(1));
  const [seenSnapshot, setSeenSnapshot] = useState<Record<string, string[]>>(() => loadSeenGameIds());
  const seenStoreRef = useRef<Record<string, string[]>>(seenSnapshot);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [cwCols, setCwCols] = useState<number>(() => loadSavedCrosswordCols());
  const [finished, setFinished] = useState(false);
  const [foxHop, setFoxHop] = useState(false);

  const learnedSlangAsVocab = useMemo<VocabItem[]>(
    () =>
      slangs
        .filter((s) => learnedSlangIds.includes(s.id))
        .map((s) => ({
          id: `sl-${s.id}`,
          es: s.es,
          fa: s.fa,
          pronunciation: s.pronunciation,
          level: 'B1',
          category: 'اصطلاح اسپانیا',
          exampleEs: s.exampleEs,
          exampleFa: s.exampleFa,
        })),
    [slangs, learnedSlangIds]
  );

  const learnedVocabItems = useMemo(
    () => vocab.filter((v) => learnedVocabIds.includes(v.id)),
    [vocab, learnedVocabIds]
  );

  const learnedWordPool = useMemo(
    () => [...learnedVocabItems, ...learnedSlangAsVocab],
    [learnedVocabItems, learnedSlangAsVocab]
  );

  const learnedVerbPool = useMemo(() => {
    const set = new Set(learnedVerbInfinitives.map((v) => v.toLowerCase()));
    return verbs.filter((v) => set.has(v.infinitive.toLowerCase()));
  }, [verbs, learnedVerbInfinitives]);

  const learnedGrammarPool = useMemo(
    () => grammar.filter((g) => completedLessons.includes(g.id)),
    [grammar, completedLessons]
  );

  const totalLearnedCount =
    learnedWordPool.length + learnedVerbPool.length + learnedGrammarPool.length;
  const hasLearnedItems = totalLearnedCount > 0;
  const effectiveOnlyLearned = onlyLearnedMode && hasLearnedItems;

  const effectiveVocab = useMemo(() => {
    const rest = vocab.filter((v) => !learnedVocabIds.includes(v.id));
    if (effectiveOnlyLearned && learnedWordPool.length > 0) {
      if (learnedWordPool.length >= 4) return learnedWordPool;
      return [...learnedWordPool, ...rest.slice(0, 6 - learnedWordPool.length)];
    }
    return learnedWordPool.length > 0 ? [...learnedWordPool, ...rest] : vocab;
  }, [vocab, learnedVocabIds, learnedWordPool, effectiveOnlyLearned]);

  const effectiveVerbs = useMemo(() => {
    const learnedSet = new Set(learnedVerbInfinitives.map((v) => v.toLowerCase()));
    const rest = verbs.filter((v) => !learnedSet.has(v.infinitive.toLowerCase()));
    if (effectiveOnlyLearned && learnedVerbPool.length > 0) {
      return learnedVerbPool;
    }
    return learnedVerbPool.length > 0 ? [...learnedVerbPool, ...rest] : verbs;
  }, [verbs, learnedVerbInfinitives, learnedVerbPool, effectiveOnlyLearned]);

  const effectiveGrammar = useMemo(() => {
    const rest = grammar.filter((g) => !completedLessons.includes(g.id));
    if (effectiveOnlyLearned && learnedGrammarPool.length > 0) {
      return learnedGrammarPool;
    }
    return learnedGrammarPool.length > 0 ? [...learnedGrammarPool, ...rest] : grammar;
  }, [grammar, completedLessons, learnedGrammarPool, effectiveOnlyLearned]);

  const writingLearnedWords = useMemo(() => {
    const seen = new Set<string>();
    const items: Array<{ es: string; fa: string }> = [];
    const pushItem = (es: string, fa: string) => {
      const k = es.trim().toLowerCase();
      if (!k || seen.has(k)) return;
      seen.add(k);
      items.push({ es: es.trim(), fa: fa.trim() });
    };
    for (const w of learnedWordPool) pushItem(w.es, w.fa);
    for (const v of learnedVerbPool) pushItem(v.infinitive, v.translationFa);
    if (items.length < 6) {
      for (const w of vocab.slice(0, 12)) pushItem(w.es, w.fa);
    }
    return items;
  }, [learnedWordPool, learnedVerbPool, vocab]);

  const writingLearnedGrammar = useMemo(() => {
    const source = learnedGrammarPool.length > 0 ? learnedGrammarPool : grammar.slice(0, 6);
    return source.map((g) => ({
      titleFa: g.titleFa,
      titleEs: g.titleEs,
      summaryFa: g.summaryFa,
    }));
  }, [learnedGrammarPool, grammar]);

  // Typing Challenge State
  const [typedInput, setTypedInput] = useState('');
  const [typingResult, setTypingResult] = useState<'idle' | 'exact' | 'relaxed' | 'wrong'>('idle');

  // Sentence Scramble State
  const [chosenTileIndices, setChosenTileIndices] = useState<number[]>([]);
  const [scrambleState, setScrambleState] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Word Match state
  const matchPairs = useMemo(
    () => buildMatchPairs(effectiveVocab, 6, roundSeed, seenSnapshot.match),
    [effectiveVocab, roundSeed, seenSnapshot.match]
  );
  const shuffledFa = useMemo(() => {
    const arr = [...matchPairs];
    return arr.sort((a, b) => a.fa.localeCompare(b.fa));
  }, [matchPairs]);
  const [selectedEsId, setSelectedEsId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchErrorPair, setMatchErrorPair] = useState<string | null>(null);
  const [matchMistakes, setMatchMistakes] = useState(0);

  // Word Sudoku state (keyed by puzzle id to avoid stale frame mismatches)
  const sudokuPuzzle = useMemo(
    () =>
      buildWordSudokuPuzzle(
        effectiveVocab,
        effectiveVerbs,
        roundSeed,
        effectiveOnlyLearned || hasLearnedItems,
        seenSnapshot.sudoku ?? []
      ),
    [effectiveVocab, effectiveVerbs, roundSeed, effectiveOnlyLearned, hasLearnedItems, seenSnapshot.sudoku]
  );
  const cloneSudokuGivens = (givens: (number | null)[][]) =>
    givens.map((row) => [...row]);
  const [sudokuState, setSudokuState] = useState<{
    puzzleId: string;
    board: (number | null)[][];
  }>(() => ({
    puzzleId: sudokuPuzzle.id,
    board: cloneSudokuGivens(sudokuPuzzle.givens),
  }));
  const sudokuBoard = useMemo(
    () =>
      sudokuState.puzzleId === sudokuPuzzle.id
        ? sudokuState.board
        : cloneSudokuGivens(sudokuPuzzle.givens),
    [sudokuState, sudokuPuzzle]
  );
  const setSudokuBoard = (
    updater:
      | (number | null)[][]
      | ((prev: (number | null)[][]) => (number | null)[][])
  ) => {
    setSudokuState((prev) => {
      const base =
        prev.puzzleId === sudokuPuzzle.id
          ? prev.board
          : cloneSudokuGivens(sudokuPuzzle.givens);
      const nextBoard = typeof updater === 'function' ? updater(base) : updater;
      return { puzzleId: sudokuPuzzle.id, board: nextBoard };
    });
  };
  const [selectedSudokuCell, setSelectedSudokuCell] = useState<[number, number] | null>(null);
  const [sudokuSolved, setSudokuSolved] = useState(false);
  const [sudokuStatusMsg, setSudokuStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    setSudokuState({
      puzzleId: sudokuPuzzle.id,
      board: cloneSudokuGivens(sudokuPuzzle.givens),
    });
    let firstEmpty: [number, number] | null = null;
    for (let r = 0; r < 4 && !firstEmpty; r++) {
      for (let c = 0; c < 4; c++) {
        if (sudokuPuzzle.givens[r]?.[c] === null) {
          firstEmpty = [r, c];
          break;
        }
      }
    }
    setSelectedSudokuCell(firstEmpty);
    setSudokuSolved(false);
    setSudokuStatusMsg(null);
  }, [sudokuPuzzle]);

  const sudokuConflicts = useMemo(() => getSudokuConflicts(sudokuBoard), [sudokuBoard]);
  const selectedSudokuIsGiven = selectedSudokuCell
    ? sudokuPuzzle.givens[selectedSudokuCell[0]]?.[selectedSudokuCell[1]] !== null
    : true;

  // Crossword state (keyed by puzzle id so dimension changes are immediately in sync)
  const crosswordPuzzle = useMemo(
    () =>
      buildSpanishCrosswordPuzzle(
        effectiveVocab,
        effectiveVerbs,
        effectiveGrammar,
        roundSeed,
        effectiveOnlyLearned || hasLearnedItems,
        seenSnapshot.crossword ?? [],
        cwCols
      ),
    [effectiveVocab, effectiveVerbs, effectiveGrammar, roundSeed, effectiveOnlyLearned, hasLearnedItems, seenSnapshot.crossword, cwCols]
  );
  const createEmptyCwGrid = (puzzle: typeof crosswordPuzzle) =>
    puzzle.solutionGrid.map((row) => row.map(() => ''));
  const [cwState, setCwState] = useState<{
    puzzleId: string;
    grid: string[][];
  }>(() => ({
    puzzleId: crosswordPuzzle.id,
    grid: createEmptyCwGrid(crosswordPuzzle),
  }));
  const cwGrid = useMemo(
    () =>
      cwState.puzzleId === crosswordPuzzle.id
        ? cwState.grid
        : createEmptyCwGrid(crosswordPuzzle),
    [cwState, crosswordPuzzle]
  );
  const setCwGrid = (
    updater: string[][] | ((prev: string[][]) => string[][])
  ) => {
    setCwState((prev) => {
      const base =
        prev.puzzleId === crosswordPuzzle.id
          ? prev.grid
          : createEmptyCwGrid(crosswordPuzzle);
      const nextGrid = typeof updater === 'function' ? updater(base) : updater;
      return { puzzleId: crosswordPuzzle.id, grid: nextGrid };
    });
  };
  const [selectedCwCell, setSelectedCwCell] = useState<[number, number] | null>(null);
  const [cwDir, setCwDir] = useState<CrosswordDirection>('across');
  const [cwChecked, setCwChecked] = useState(false);
  const [cwSolved, setCwSolved] = useState(false);
  const [cwMistakes, setCwMistakes] = useState(0);
  const cwInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const focusCwCell = (r: number, c: number) => {
    cwInputRefs.current[`${r}-${c}`]?.focus({ preventScroll: true });
  };

  useEffect(() => {
    setCwState({
      puzzleId: crosswordPuzzle.id,
      grid: createEmptyCwGrid(crosswordPuzzle),
    });
    const firstEntry = crosswordPuzzle.entries[0];
    setSelectedCwCell(firstEntry ? [firstEntry.row, firstEntry.col] : [0, 0]);
    setCwDir(firstEntry ? firstEntry.direction : 'across');
    setCwChecked(false);
    setCwSolved(false);
    setCwMistakes(0);
  }, [crosswordPuzzle]);

  // Exam Mode State
  const [examScope, setExamScope] = useState<'level' | 'grammar'>('level');
  const [examLevel, setExamLevel] = useState<'ALL' | CefrLevel>('A2');
  const [examGrammarId, setExamGrammarId] = useState<string>(grammar[0]?.id || '');
  const [examQuestionCount, setExamQuestionCount] = useState<number>(8);
  const [examStarted, setExamStarted] = useState(false);
  const [examLoading, setExamLoading] = useState(false);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examDeck, setExamDeck] = useState<GameQuizItem[]>([]);
  const seenExamHistoryRef = useRef<
    Record<string, { ids: string[]; prompts: string[]; attempts: number }>
  >((() => {
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem('lq_section_exam_history_v1') : null;
      return raw ? (JSON.parse(raw) as Record<string, { ids: string[]; prompts: string[]; attempts: number }>) : {};
    } catch {
      return {};
    }
  })());

  const typingDeck = useMemo(() => {
    if (effectiveVocab.length === 0) return [];
    const seenTyping = new Set(seenSnapshot.typing ?? []);
    const fresh = seededShuffle(
      effectiveVocab.filter((v) => !seenTyping.has(v.id)),
      roundSeed * 19 + 3
    );
    const seen = seededShuffle(
      effectiveVocab.filter((v) => seenTyping.has(v.id)),
      roundSeed * 31 + 7
    );
    return [...fresh, ...seen].slice(0, 8);
  }, [effectiveVocab, roundSeed, seenSnapshot.typing]);

  const scrambleDeck = useMemo(
    () => buildScrambleItems(effectiveVocab, 6, roundSeed, seenSnapshot.scramble),
    [effectiveVocab, roundSeed, seenSnapshot.scramble]
  );

  const deckModeKey =
    mode === 'match' ||
    mode === 'typing' ||
    mode === 'scramble' ||
    mode === 'exam' ||
    mode === 'picture' ||
    mode === 'certification' ||
    mode === 'dele_listening' ||
    mode === 'sudoku' ||
    mode === 'crossword' ||
    mode === 'writing' ||
    mode === 'detective' ||
    mode === 'blitz' ||
    mode === 'quest'
      ? 'mixed'
      : mode;

  const deck = useMemo(
    () =>
      buildGameDeck({
        vocab: effectiveVocab,
        grammar: effectiveGrammar,
        verbs: effectiveVerbs,
        mode: deckModeKey,
        limit: 8,
        seed: roundSeed,
        excludeIds: seenSnapshot[`deck_${deckModeKey}`],
      }),
    [effectiveVocab, effectiveGrammar, effectiveVerbs, deckModeKey, roundSeed, seenSnapshot]
  );

  const recordSeenForCurrentMode = (currentMode: GameMode, resetIfFullPoolSize?: number) => {
    const pushIds = (bucket: string, ids: string[], poolSize?: number) => {
      if (ids.length === 0) return;
      const prev = seenStoreRef.current[bucket] ?? [];
      const merged = Array.from(new Set([...prev, ...ids]));
      const nextList =
        poolSize && poolSize > 0 && merged.length >= poolSize - 2
          ? ids.slice(-Math.min(ids.length, Math.floor(poolSize / 2)))
          : merged.slice(-240);
      seenStoreRef.current = { ...seenStoreRef.current, [bucket]: nextList };
    };

    if (currentMode === 'match') {
      pushIds('match', matchPairs.map((p) => p.id), effectiveVocab.length);
    } else if (currentMode === 'typing') {
      pushIds('typing', typingDeck.map((v) => v.id), effectiveVocab.length);
    } else if (currentMode === 'scramble') {
      pushIds('scramble', scrambleDeck.map((s) => s.id), effectiveVocab.length);
    } else if (currentMode === 'sudoku') {
      pushIds('sudoku', [sudokuPuzzle.themeId], Math.max(8, effectiveVerbs.length * 3 + 12));
    } else if (currentMode === 'crossword') {
      pushIds(
        'crossword',
        crosswordPuzzle.entries.map((e) => e.answer),
        Math.max(24, effectiveVocab.length + effectiveVerbs.length * 3)
      );
    } else if (
      currentMode === 'mixed' ||
      currentMode === 'vocab' ||
      currentMode === 'cloze' ||
      currentMode === 'listening' ||
      currentMode === 'grammar' ||
      currentMode === 'verb'
    ) {
      pushIds(
        `deck_${currentMode}`,
        deck.map((q) => q.id),
        resetIfFullPoolSize
      );
    }
    saveSeenGameIds(seenStoreRef.current);
    setSeenSnapshot({ ...seenStoreRef.current });
  };

  const getApproxPoolForMode = (targetMode: GameMode) =>
    targetMode === 'vocab' || targetMode === 'cloze' || targetMode === 'listening'
      ? effectiveVocab.length
      : targetMode === 'verb'
        ? effectiveVerbs.length * 4
        : targetMode === 'grammar'
          ? effectiveGrammar.length * 3
          : effectiveVocab.length + effectiveGrammar.length + effectiveVerbs.length;

  const resetQuiz = (nextMode: GameMode) => {
    playSfx('pop');
    // Save currently shown round items into seen history so replay always serves fresh questions
    if (activeGameOpen) {
      recordSeenForCurrentMode(mode, getApproxPoolForMode(mode));
    }
    setMode(nextMode);
    setRoundSeed((s) => nextFreshSeed(s));
    setQuizIndex(0);
    setSelectedOption(null);
    setShowTranslation(false);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
    setTypedInput('');
    setTypingResult('idle');
    setChosenTileIndices([]);
    setScrambleState('idle');
    setSelectedEsId(null);
    setMatchedIds([]);
    setMatchErrorPair(null);
    setMatchMistakes(0);
    if (nextMode === 'exam') {
      setExamStarted(false);
      setExamAnswers({});
    }
  };

  const launchGame = (nextMode: GameMode) => {
    resetQuiz(nextMode);
    setActiveGameOpen(true);
  };

  const closeGameScreen = () => {
    playSfx('pop');
    if (activeGameOpen) {
      recordSeenForCurrentMode(mode, getApproxPoolForMode(mode));
    }
    setActiveGameOpen(false);
  };

  useEffect(() => {
    if (!activeGameOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        closeGameScreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeGameOpen, mode]);

  const activeDeck = mode === 'exam' ? examDeck : deck;
  const currentQ = activeDeck[quizIndex];
  const currentTypingWord = typingDeck[quizIndex];
  const currentScramble = scrambleDeck[quizIndex];

  const mascotFeedbackText = useMemo(() => {
    if (mode === 'dele_listening') {
      return uiLang === 'fa'
        ? 'ابتدا با تمرکز ۲ بار کامل به فایل صوتی DELE / SIELE گوش بده؛ پس از پایان بار دوم، سؤالات و گزینه‌ها به اسپانیایی ظاهر می‌شوند.'
        : 'Listen twice carefully — Spanish DELE/SIELE questions and options appear after the 2nd listen.';
    }
    if (mode === 'writing') {
      return uiLang === 'fa'
        ? 'با توجه به سطح و واژگان و گرامرِ تیک‌خورده‌ات متن بنویس تا تمام خطاها را دقیق تصحیح کنم.'
        : 'Write a short Spanish paragraph using the target words & grammar for detailed coaching.';
    }
    if (mode === 'sudoku') {
      if (sudokuSolved) {
        return uiLang === 'fa'
          ? 'عالی! سودوکوی گرامر را بدون خطا حل کردی و +۹۰ امتیاز گرفتی.'
          : 'Sudoku solved cleanly! +90 XP.';
      }
      return uiLang === 'fa'
        ? 'در هر سطر، ستون و مربع ۲×۲، هر ۴ واژه اسپانیایی باید دقیقاً یک بار قرار بگیرد.'
        : 'Place each Spanish word once per row, column, and 2×2 box.';
    }
    if (mode === 'crossword') {
      if (cwSolved) {
        return uiLang === 'fa'
          ? 'تبریک! جدول کلمات گرامر و واژگان را کامل حل کردی (+۱۰۰ امتیاز).'
          : 'Crossword completed! +100 XP.';
      }
      return uiLang === 'fa'
        ? 'روی هر سرنخ یا خانه جدول کلیک کن و حروف اسپانیایی را وارد کن (نیازی به علامت آکسان نیست، اما Ñ پشتیبانی می‌شود).'
        : 'Tap any clue or square and type the Spanish word.';
    }
    if (mode === 'exam' && !examStarted) {
      return uiLang === 'fa'
        ? 'سطح یا درس گرامر مورد نظرت رو انتخاب کن و امتحان رسمی رو شروع کن!'
        : 'Pick a CEFR level or specific grammar topic to begin your exam!';
    }
    if (scrambleState === 'correct') {
      return uiLang === 'fa'
        ? 'آفرین! ترتیب جمله اسپانیایی کاملاً درست بود.'
        : 'Well built! Exact Spanish word order.';
    }
    if (scrambleState === 'wrong') {
      return uiLang === 'fa'
        ? 'ترتیب جمله درست را ببین و تلفظ اسپانیا را گوش کن.'
        : 'Check the correct sentence order and listen to the Castilian audio.';
    }
    if (typingResult === 'exact' || typingResult === 'relaxed') {
      return uiLang === 'fa'
        ? 'آفرین! املای اسپانیایی کاملاً دقیق بود.'
        : uiLang === 'es'
          ? '¡Genial! Ortografía española impecable.'
          : 'Great job! Your Spanish spelling is spot on.';
    }
    if (typingResult === 'wrong') {
      return uiLang === 'fa'
        ? 'نزدیک بود! به حروف صدادار و تلفظ اسپانیا گوش بده و نکته را ببین.'
        : uiLang === 'es'
          ? '¡Casi! Escucha la pronunciación de España y revisa la palabra.'
          : 'Almost there! Listen to the Castilian pronunciation and check the tip.';
    }
    if (selectedOption !== null && currentQ) {
      return selectedOption === currentQ.correctIndex
        ? uiLang === 'fa'
          ? streak >= 2
            ? `فوق‌العاده! زنجیره ${streak} پاسخ درست!`
            : 'دقیق و درست! ادامه بده.'
          : uiLang === 'es'
            ? `¡Perfecto! Racha actual: ${streak}.`
            : `Correct! Current streak: ${streak}.`
        : uiLang === 'fa'
          ? 'عیبی نداره، نکته آموزشی پایین را بخوان.'
          : uiLang === 'es'
            ? 'No pasa nada, lee la explicación abajo.'
            : 'No worries — check the helpful note below.';
    }
    return undefined;
  }, [
    mode,
    sudokuSolved,
    cwSolved,
    examStarted,
    scrambleState,
    typingResult,
    selectedOption,
    currentQ,
    streak,
    uiLang,
  ]);

  const handleAnswer = (optIdx: number) => {
    if (!currentQ || selectedOption !== null) return;
    setSelectedOption(optIdx);
    if (mode !== 'exam') {
      setShowTranslation(true);
    } else {
      setExamAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }));
    }

    if (optIdx === currentQ.correctIndex) {
      playSfx('correct');
      const nextStreak = streak + 1;
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
    } else {
      playSfx('wrong');
      setStreak(0);
      if (onLogMistake) {
        const categoryMap: Record<GameQuizItem['kind'], NewMistakeInput['category']> = {
          vocab: 'vocab',
          grammar: 'grammar',
          verb: 'verb',
          listening: 'other',
        };
        const sourceMap: Record<GameMode, string> = {
          mixed: 'آزمون ترکیبی',
          vocab: 'تست واژگان',
          cloze: 'جای‌خالی هوشمند',
          typing: 'تمرین نوشتاری',
          scramble: 'جمله‌سازی',
          listening: 'چالش شنیداری',
          grammar: 'تست گرامر',
          verb: 'چالش افعال',
          match: 'جفت‌سازی کارت',
          sudoku: 'سودوکوی گرامر',
          crossword: 'جدول کلمات',
          writing: 'رایتینگ هوشمند',
          detective: 'کارآگاه خطا',
          blitz: 'دوئل ۶۰ ثانیه‌ای',
          quest: 'ماجراجویی داستانی',
          exam: 'بخش امتحان',
          picture: 'حدس کلمه از تصویر',
          certification: 'آزمون DELE / SIELE',
          dele_listening: 'بازی شنیداری DELE / SIELE',
        };
        onLogMistake({
          wrongText: currentQ.options[optIdx] || '',
          correctedText: currentQ.options[currentQ.correctIndex] || currentQ.speakText || '',
          category: categoryMap[currentQ.kind] || 'other',
          sourceLabel: sourceMap[mode] || 'بازی‌ها و آزمون‌ها',
          promptContext: currentQ.promptEs || currentQ.promptFa,
          explanationFa: currentQ.explanationFa || currentQ.translationFa || '',
          ruleTipFa:
            currentQ.translationFa && currentQ.translationFa !== currentQ.explanationFa
              ? currentQ.translationFa
              : undefined,
          level: mode === 'exam' && examLevel !== 'ALL' ? examLevel : undefined,
        });
      }
    }
  };

  const getCurrentDeckLen = () => {
    if (mode === 'typing') return typingDeck.length;
    if (mode === 'scramble') return scrambleDeck.length;
    return activeDeck.length;
  };

  const handleNextQuestion = () => {
    const totalLen = getCurrentDeckLen();
    if (quizIndex + 1 >= totalLen) {
      const summary = scoreGameRound(correctCount, totalLen, bestStreak);
      onEarnXp(mode === 'exam' ? summary.xpEarned + 30 : summary.xpEarned);
      recordSeenForCurrentMode(mode, getApproxPoolForMode(mode));
      playSfx('fanfare');
      setFinished(true);
    } else {
      playSfx('pop');
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
      setShowTranslation(false);
      setTypedInput('');
      setTypingResult('idle');
      setChosenTileIndices([]);
      setScrambleState('idle');
    }
  };

  const handleCheckTyping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTypingWord || typingResult !== 'idle' || !typedInput.trim()) return;
    const check = checkTypedAnswer(typedInput, currentTypingWord.es);
    if (check.exact || check.relaxedMatch) {
      playSfx('correct');
      setTypingResult(check.exact ? 'exact' : 'relaxed');
      const nextStreak = streak + 1;
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
    } else {
      playSfx('wrong');
      setTypingResult('wrong');
      setStreak(0);
      if (onLogMistake) {
        onLogMistake({
          wrongText: typedInput.trim(),
          correctedText: currentTypingWord.es,
          category: 'spelling',
          sourceLabel: 'تمرین نوشتاری',
          promptContext: currentTypingWord.fa,
          explanationFa: `معنی فارسی: ${currentTypingWord.fa}`,
          level: currentTypingWord.level,
        });
      }
    }
  };

  const handleCheckScramble = () => {
    if (!currentScramble || scrambleState !== 'idle') return;
    const built = chosenTileIndices
      .map((idx) => currentScramble.scrambledTokens[idx])
      .join(' ')
      .trim();
    const isRight = built === currentScramble.tokens.join(' ').trim();
    if (isRight) {
      playSfx('correct');
      setScrambleState('correct');
      const nextStreak = streak + 1;
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
    } else {
      playSfx('wrong');
      setScrambleState('wrong');
      setStreak(0);
      if (onLogMistake) {
        onLogMistake({
          wrongText: built,
          correctedText: currentScramble.tokens.join(' '),
          category: 'grammar',
          sourceLabel: 'جمله‌سازی',
          promptContext: currentScramble.faTranslation,
          explanationFa: currentScramble.faTranslation || 'ترتیب کلمات جمله را بررسی کنید.',
          level: currentScramble.level,
        });
      }
    }
  };

  const handleStartExam = async () => {
    if (examLoading) return;
    const targetGrammarId = examGrammarId || effectiveGrammar[0]?.id;
    const targetLesson = effectiveGrammar.find((g) => g.id === targetGrammarId) || effectiveGrammar[0];
    const scopeKey = `${examScope}:${examScope === 'grammar' ? targetLesson?.id || 'gr' : examLevel}`;
    const prevHistory = seenExamHistoryRef.current[scopeKey] || {
      ids: [],
      prompts: [],
      attempts: 0,
    };
    const nextAttempt = prevHistory.attempts + 1;
    const nextSeed = Date.now() + nextAttempt * 97 + roundSeed;

    setExamLoading(true);
    let finalDeck: GameQuizItem[] = [];

    const offlineDeck = buildExamDeck({
      vocab: effectiveVocab,
      grammar: effectiveGrammar,
      verbs: effectiveVerbs,
      scopeType: examScope,
      level: examLevel,
      grammarLessonId: targetLesson?.id,
      questionCount: examQuestionCount,
      seed: nextSeed,
      excludeIds: prevHistory.ids,
      deepDiveMap: ALL_GRAMMAR_DEEP_DIVE,
    });

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 20000);
      try {
        const res = await apiFetch('/api/exam/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            scopeType: examScope,
            level: examLevel,
            grammarLessonId: targetLesson?.id,
            grammarTitleFa: targetLesson?.titleFa,
            grammarTitleEs: targetLesson?.titleEs,
            grammarSummary: targetLesson?.summaryFa || targetLesson?.explanationFa,
            questionCount: examQuestionCount,
            attemptIndex: nextAttempt,
            excludePrompts: prevHistory.prompts.slice(-36),
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            questions?: Array<{
              questionFa?: string;
              promptEs?: string;
              speakText?: string;
              options?: string[];
              correctIndex?: number;
              explanationFa?: string;
            }>;
          };
          const seenPromptSet = new Set(prevHistory.prompts.map((p) => p.trim().toLowerCase()));
          const aiItems: GameQuizItem[] = Array.isArray(data.questions)
            ? data.questions
                .filter(
                  (q) =>
                    q &&
                    typeof q.promptEs === 'string' &&
                    q.promptEs.trim() &&
                    Array.isArray(q.options) &&
                    q.options.length >= 2 &&
                    typeof q.correctIndex === 'number' &&
                    q.correctIndex >= 0 &&
                    q.correctIndex < q.options.length &&
                    !seenPromptSet.has(q.promptEs.trim().toLowerCase())
                )
                .map((q, idx) => ({
                  id: `exam-ai-${scopeKey}-${nextAttempt}-${idx}`,
                  kind: examScope === 'grammar' ? ('grammar' as const) : ('vocab' as const),
                  questionFa: (q.questionFa || 'گزینه درست را انتخاب کنید:').trim(),
                  promptEs: q.promptEs!.trim(),
                  promptFa: (q.explanationFa || targetLesson?.titleFa || '').trim(),
                  translationFa: (q.explanationFa || '').trim(),
                  speakText: (q.speakText || q.promptEs || '').trim(),
                  options: q.options!.slice(0, 4).map((o) => String(o).trim()),
                  correctIndex: Math.min(q.correctIndex!, Math.min(4, q.options!.length) - 1),
                  explanationFa: (q.explanationFa || targetLesson?.explanationFa || '').trim(),
                }))
            : [];

          if (aiItems.length > 0) {
            const aiPrompts = new Set(aiItems.map((i) => i.promptEs.trim().toLowerCase()));
            const supplement = offlineDeck.filter(
              (item) => !aiPrompts.has(item.promptEs.trim().toLowerCase())
            );
            finalDeck = [...aiItems, ...supplement].slice(0, examQuestionCount);
          }
        }
      } finally {
        window.clearTimeout(timeoutId);
      }
    } catch {
      // Seamless offline fallback below
    }

    if (finalDeck.length === 0) {
      finalDeck = offlineDeck;
    }

    if (finalDeck.length === 0) {
      setExamLoading(false);
      return;
    }

    const updatedIds = Array.from(new Set([...prevHistory.ids, ...finalDeck.map((q) => q.id)]));
    const updatedPrompts = Array.from(new Set([...prevHistory.prompts, ...finalDeck.map((q) => q.promptEs)]));
    seenExamHistoryRef.current[scopeKey] = {
      ids: updatedIds.slice(-120),
      prompts: updatedPrompts.slice(-120),
      attempts: nextAttempt,
    };
    try {
      window.localStorage.setItem('lq_section_exam_history_v1', JSON.stringify(seenExamHistoryRef.current));
    } catch {
      // Ignore storage quota errors
    }

    playSfx('pop');
    setRoundSeed((s) => s + 1);
    setExamDeck(finalDeck);
    setExamAnswers({});
    setQuizIndex(0);
    setSelectedOption(null);
    setShowTranslation(false);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
    setExamStarted(true);
    setExamLoading(false);
  };

  const handleMatchFaTap = (pairId: string) => {
    if (!selectedEsId || matchedIds.includes(pairId)) return;
    if (selectedEsId === pairId) {
      const nextMatched = [...matchedIds, pairId];
      setMatchedIds(nextMatched);
      setSelectedEsId(null);
      setMatchErrorPair(null);
      if (nextMatched.length === matchPairs.length) {
        onEarnXp(80);
        recordSeenForCurrentMode('match', effectiveVocab.length);
        playSfx('fanfare');
      } else {
        playSfx('correct');
      }
    } else {
      playSfx('wrong');
      setMatchMistakes((m) => m + 1);
      setMatchErrorPair(pairId);
      if (onLogMistake) {
        const esPair = matchPairs.find((p) => p.id === selectedEsId);
        const faPair = matchPairs.find((p) => p.id === pairId);
        if (esPair && faPair) {
          onLogMistake({
            wrongText: `${esPair.es} = ${faPair.fa}`,
            correctedText: `${esPair.es} = ${esPair.fa}`,
            category: 'vocab',
            sourceLabel: 'جفت‌سازی کارت',
            explanationFa: `معنی درست «${esPair.es}» برابر با «${esPair.fa}» است.`,
          });
        }
      }
      setTimeout(() => setMatchErrorPair(null), 700);
    }
  };

  // Word Sudoku handlers
  const handlePlaceSudokuToken = (tokenIdx: number | null) => {
    if (!selectedSudokuCell || sudokuSolved) return;
    const [r, c] = selectedSudokuCell;
    if (sudokuPuzzle.givens[r]?.[c] !== null) {
      setSudokuStatusMsg(
        uiLang === 'fa'
          ? 'این خانه سرنخ ثابت جدول است؛ یک خانهٔ خالی را انتخاب کن.'
          : 'This is a fixed clue. Select an empty cell instead.'
      );
      return;
    }

    const nextBoard = sudokuBoard.map((row, ri) =>
      row.map((val, ci) => (ri === r && ci === c ? tokenIdx : val))
    );
    const conflictsAfter = getSudokuConflicts(nextBoard);
    if (tokenIdx !== null && conflictsAfter[r]?.[c]) {
      playSfx('wrong');
      setSudokuStatusMsg(
        uiLang === 'fa'
          ? 'این واژه با همان سطر، ستون یا مربع ۲×۲ تداخل دارد. واژهٔ دیگری را امتحان کن.'
          : 'That word conflicts with the same row, column, or 2×2 box. Try another word.'
      );
      return;
    }

    setSudokuBoard(nextBoard);
    setSudokuStatusMsg(null);
    playSfx('pop');

    const allFilled = nextBoard.every((row) => row.every((v) => v !== null));
    const hasConflict = conflictsAfter.some((row) => row.some(Boolean));
    if (allFilled && !hasConflict) {
      setSudokuSolved(true);
      setStreak((s) => s + 1);
      onEarnXp(90);
      recordSeenForCurrentMode('sudoku');
      playSfx('fanfare');
      return;
    }

    if (tokenIdx !== null) {
      for (let step = 1; step <= 16; step++) {
        const idx = (r * 4 + c + step) % 16;
        const nr = Math.floor(idx / 4);
        const nc = idx % 4;
        if (sudokuPuzzle.givens[nr]?.[nc] === null && nextBoard[nr]?.[nc] === null) {
          setSelectedSudokuCell([nr, nc]);
          break;
        }
      }
    }
  };

  const handleSudokuHint = () => {
    if (sudokuSolved) return;
    const targetCell =
      selectedSudokuCell && sudokuBoard[selectedSudokuCell[0]]?.[selectedSudokuCell[1]] === null
        ? selectedSudokuCell
        : (() => {
            for (let r = 0; r < 4; r++) {
              for (let c = 0; c < 4; c++) {
                if (sudokuBoard[r]?.[c] === null) return [r, c] as [number, number];
              }
            }
            return null;
          })();
    if (!targetCell) return;
    const [r, c] = targetCell;
    setSelectedSudokuCell([r, c]);
    const correctToken = sudokuPuzzle.solution[r]?.[c] ?? null;
    if (correctToken === null) return;
    const nextBoard = sudokuBoard.map((row, ri) =>
      row.map((val, ci) => (ri === r && ci === c ? correctToken : val))
    );
    setSudokuBoard(nextBoard);
    playSfx('correct');
    const conflictsAfter = getSudokuConflicts(nextBoard);
    const allFilled = nextBoard.every((row) => row.every((v) => v !== null));
    if (allFilled && !conflictsAfter.some((row) => row.some(Boolean))) {
      setSudokuSolved(true);
      onEarnXp(90);
      recordSeenForCurrentMode('sudoku');
      playSfx('fanfare');
    }
  };

  // Crossword active entry & helpers
  const activeCwEntry = useMemo(() => {
    if (
      !selectedCwCell ||
      selectedCwCell[0] >= crosswordPuzzle.rows ||
      selectedCwCell[1] >= crosswordPuzzle.cols
    ) {
      return crosswordPuzzle.entries[0] || null;
    }
    const [sr, sc] = selectedCwCell;
    const matchesCell = (entry: (typeof crosswordPuzzle.entries)[number]) => {
      const dr = entry.direction === 'down' ? 1 : 0;
      const dc = entry.direction === 'across' ? 1 : 0;
      for (let i = 0; i < entry.answer.length; i++) {
        if (entry.row + dr * i === sr && entry.col + dc * i === sc) return true;
      }
      return false;
    };
    return (
      crosswordPuzzle.entries.find((e) => e.direction === cwDir && matchesCell(e)) ||
      crosswordPuzzle.entries.find((e) => matchesCell(e)) ||
      crosswordPuzzle.entries[0] ||
      null
    );
  }, [crosswordPuzzle.entries, crosswordPuzzle.rows, crosswordPuzzle.cols, selectedCwCell, cwDir]);

  const isCellInActiveCwEntry = (r: number, c: number): boolean => {
    if (!activeCwEntry) return false;
    const dr = activeCwEntry.direction === 'down' ? 1 : 0;
    const dc = activeCwEntry.direction === 'across' ? 1 : 0;
    for (let i = 0; i < activeCwEntry.answer.length; i++) {
      if (activeCwEntry.row + dr * i === r && activeCwEntry.col + dc * i === c) return true;
    }
    return false;
  };

  const getActiveCwCells = () => {
    if (!activeCwEntry) return [] as [number, number][];
    const dr = activeCwEntry.direction === 'down' ? 1 : 0;
    const dc = activeCwEntry.direction === 'across' ? 1 : 0;
    return Array.from({ length: activeCwEntry.answer.length }, (_, index) => [
      activeCwEntry.row + dr * index,
      activeCwEntry.col + dc * index,
    ] as [number, number]);
  };

  const applyCrosswordChar = (rawChar: string) => {
    if (!selectedCwCell || cwSolved || !activeCwEntry) return;
    const char = normalizeSpanishCrosswordLetter(rawChar);
    if (!/^[A-ZÑ]$/.test(char)) return;
    const [r, c] = selectedCwCell;
    const cells = getActiveCwCells();
    const currentIndex = cells.findIndex(([row, col]) => row === r && col === c);
    if (currentIndex < 0) return;

    playSfx('pop');
    setCwDir(activeCwEntry.direction);
    setCwChecked(false);
    const nextGrid = cwGrid.map((row, ri) =>
      row.map((val, ci) => (ri === r && ci === c ? char : val))
    );
    setCwGrid(nextGrid);

    const nextCell = cells[currentIndex + 1];
    if (nextCell) {
      setSelectedCwCell(nextCell);
      requestAnimationFrame(() => focusCwCell(nextCell[0], nextCell[1]));
    }

    const completelySolved = crosswordPuzzle.solutionGrid.every((row, ri) =>
      row.every((sol, ci) => sol === null || nextGrid[ri]?.[ci] === sol)
    );
    if (completelySolved) {
      setCwSolved(true);
      setStreak((s) => s + 1);
      onEarnXp(100);
      recordSeenForCurrentMode('crossword');
      playSfx('fanfare');
    }
  };

  const handleCrosswordBackspace = () => {
    if (!selectedCwCell || cwSolved || !activeCwEntry) return;
    const [r, c] = selectedCwCell;
    const cells = getActiveCwCells();
    const currentIndex = cells.findIndex(([row, col]) => row === r && col === c);
    if (currentIndex < 0) return;

    playSfx('pop');
    setCwDir(activeCwEntry.direction);
    setCwChecked(false);
    if (cwGrid[r]?.[c]) {
      setCwGrid((prev) =>
        prev.map((row, ri) => row.map((val, ci) => (ri === r && ci === c ? '' : val)))
      );
      return;
    }

    const previousCell = cells[currentIndex - 1];
    if (previousCell) {
      const [pr, pc] = previousCell;
      setSelectedCwCell(previousCell);
      requestAnimationFrame(() => focusCwCell(pr, pc));
      setCwGrid((prev) =>
        prev.map((row, ri) => row.map((val, ci) => (ri === pr && ci === pc ? '' : val)))
      );
    }
  };

  const handleCrosswordArrowKey = (key: string) => {
    if (!selectedCwCell || !activeCwEntry) return;
    const isHorizontal = key === 'ArrowRight' || key === 'ArrowLeft';
    const requestedDirection: CrosswordDirection = isHorizontal ? 'across' : 'down';
    if (requestedDirection !== cwDir) {
      const [row, col] = selectedCwCell;
      const alternate = crosswordPuzzle.entries.find((entry) => {
        if (entry.direction !== requestedDirection) return false;
        const dr = entry.direction === 'down' ? 1 : 0;
        const dc = entry.direction === 'across' ? 1 : 0;
        return Array.from({ length: entry.answer.length }, (_, index) =>
          entry.row + dr * index === row && entry.col + dc * index === col
        ).some(Boolean);
      });
      if (alternate) setCwDir(requestedDirection);
      return;
    }
    const cells = getActiveCwCells();
    const currentIndex = cells.findIndex(
      ([row, col]) => row === selectedCwCell[0] && col === selectedCwCell[1]
    );
    const stepForward = key === 'ArrowRight' || key === 'ArrowDown';
    const nextCell = cells[currentIndex + (stepForward ? 1 : -1)];
    if (nextCell) {
      setSelectedCwCell(nextCell);
      requestAnimationFrame(() => focusCwCell(nextCell[0], nextCell[1]));
    }
  };

  useEffect(() => {
    if (!activeGameOpen || mode !== 'crossword') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleCrosswordBackspace();
        return;
      }

      if (
        e.key === 'ArrowRight' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp'
      ) {
        e.preventDefault();
        handleCrosswordArrowKey(e.key);
        return;
      }

      if (e.key.length === 1 && /^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]$/.test(e.key)) {
        e.preventDefault();
        applyCrosswordChar(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeGameOpen, mode, selectedCwCell, cwDir, activeCwEntry, cwGrid, cwSolved]);
  
const handleCrosswordCheck = () => {
    setCwChecked(true);
    let wrongCount = 0;
    let emptyCount = 0;
    crosswordPuzzle.solutionGrid.forEach((row, r) => {
      row.forEach((sol, c) => {
        if (!sol) return;
        const val = cwGrid[r]?.[c] ?? '';
        if (!val) emptyCount++;
        else if (val !== sol) wrongCount++;
      });
    });

    if (wrongCount === 0 && emptyCount === 0) {
      if (!cwSolved) {
        setCwSolved(true);
        onEarnXp(100);
        recordSeenForCurrentMode('crossword');
        playSfx('fanfare');
      }
    } else {
      setCwMistakes((m) => m + wrongCount);
      playSfx('wrong');
    }
  };

  const handleCrosswordRevealCell = () => {
    if (!selectedCwCell || cwSolved) return;
    const [r, c] = selectedCwCell;
    const sol = crosswordPuzzle.solutionGrid[r]?.[c];
    if (!sol) return;
    applyCrosswordChar(sol);
  };

  const totalRoundLen = getCurrentDeckLen();
  const roundScore = scoreGameRound(correctCount, totalRoundLen, bestStreak);

  const gameCatalog: Array<{
    id: GameMode;
    title: string;
    subtitle: string;
    meta: string;
    icon: React.ReactNode;
    accentBg: string;
  }> = [
    {
      id: 'detective',
      title: uiLang === 'fa' ? 'کارآگاه خطا' : uiLang === 'es' ? 'Detective de errores' : 'Error Detective',
      subtitle:
        uiLang === 'fa'
          ? 'مثل یک معلم اسپانیایی جمله‌ها را بررسی کن، اشتباه را پیدا کن و شکل درست را برگزین'
          : 'Inspect Spanish sentences, spot subtle traps, and pick the natural fix',
      meta: '',
      icon: <SearchCheck className="h-5 w-5 text-fuchsia-700 dark:text-amber-300" />,
      accentBg: 'bg-fuchsia-100/85 dark:bg-fuchsia-950/60',
    },
    {
      id: 'blitz',
      title: uiLang === 'fa' ? 'دوئل ۶۰ ثانیه‌ای' : uiLang === 'es' ? 'Duelo 60s' : '60s Blitz Duel',
      subtitle:
        uiLang === 'fa'
          ? 'رقابت هیجان‌انگیز با تایمر، ۳ قلب و ضریب امتیاز تا ×۴ برای واژگان'
          : 'Fast arcade vocab challenge with timer, 3 hearts and ×4 combo multiplier',
      meta: '',
      icon: <Zap className="h-5 w-5 text-amber-600 dark:text-amber-300" />,
      accentBg: 'bg-amber-100/90 dark:bg-amber-950/60',
    },
    {
      id: 'quest',
      title: uiLang === 'fa' ? 'ماجراجویی تعاملی' : uiLang === 'es' ? 'Aventura interactiva' : 'Interactive Quest',
      subtitle:
        uiLang === 'fa'
          ? 'داستان‌های چندمسیره در مادرید و بارسلونا با انتخاب دیالوگ و نکات فرهنگی'
          : 'Branching Spanish mini-adventures with real dialogues and audio',
      meta: '',
      icon: <Compass className="h-5 w-5 text-indigo-700 dark:text-amber-300" />,
      accentBg: 'bg-indigo-100/85 dark:bg-indigo-950/60',
    },
    {
      id: 'writing',
      title: t.tabs.games.writing,
      subtitle:
        uiLang === 'fa'
          ? 'تولید موضوع براساس سطح، تعداد جمله، واژگان و گرامر شما همراه با تصحیح دقیق خطاها'
          : 'Level & learned-vocab guided Spanish writing with full AI error feedback',
      meta: uiLang === 'fa' ? 'مربی هوشمند · +80 XP' : 'AI Coach · +80 XP',
      icon: <PenLine className="h-5 w-5 text-fuchsia-700 dark:text-amber-300" />,
      accentBg: 'bg-fuchsia-100/80 dark:bg-fuchsia-950/60',
    },
    {
      id: 'crossword',
      title: t.tabs.games.crossword,
      subtitle:
        uiLang === 'fa'
          ? 'جدول کلمات متقاطع اسپانیایی با سرنخ‌های گرامری و واژگان'
          : 'Interactive Spanish grammar & vocabulary crossword',
      meta: uiLang === 'fa' ? 'جدول کلمات · +100 XP' : 'Crossword · +100 XP',
      icon: <Grid3x3 className="h-5 w-5 text-amber-700 dark:text-amber-300" />,
      accentBg: 'bg-amber-100/80 dark:bg-amber-900/40',
    },
    {
      id: 'picture',
      title: uiLang === 'fa' ? 'حدس کلمه از تصویر' : uiLang === 'es' ? 'Adivina por la imagen' : 'Picture Word Guess',
      subtitle: uiLang === 'fa' ? 'واژه‌های تازه در هر دور.' : 'Fresh word rounds every time.',
      meta: '',
      icon: <ImageIcon className="h-5 w-5 text-fuchsia-700 dark:text-amber-300" />,
      accentBg: 'bg-fuchsia-100/85 dark:bg-fuchsia-950/60',
    },
    {
      id: 'certification',
      title: uiLang === 'fa' ? 'آزمون DELE / SIELE' : 'DELE / SIELE Mock Exam',
      subtitle: uiLang === 'fa' ? 'شبیه‌سازی چهار مهارت با تعداد تکلیف، سؤال و زمان‌بندی مطابق ساختار آزمون‌ها.' : 'Four-skill mock exams following official task counts, timing and formats.',
      meta: uiLang === 'fa' ? 'A1–B2 · SIELE چندسطحی' : 'DELE A1–B2 · SIELE Global',
      icon: <ClipboardCheck className="h-5 w-5 text-amber-700 dark:text-amber-300" />,
      accentBg: 'bg-amber-100/90 dark:bg-amber-950/60',
    },
    {
      id: 'dele_listening',
      title: uiLang === 'fa' ? 'بازی شنیداری DELE / SIELE' : 'DELE / SIELE Listening Game',
      subtitle:
        uiLang === 'fa'
          ? 'فایل‌های صوتی سطح‌بندی‌شده (A1 تا B2) با ساختار DELE و SIELE.'
          : 'Leveled DELE & SIELE audio challenges (A1–B2).',
      meta: uiLang === 'fa' ? 'A1–B2 · بدون تکرار' : 'A1–B2 · Non-repeating',
      icon: <Headphones className="h-5 w-5 text-purple-700 dark:text-amber-300" />,
      accentBg: 'bg-purple-100/90 dark:bg-purple-950/60',
    },
    {
      id: 'exam',
      title: t.tabs.games.exam,
      subtitle:
        uiLang === 'fa'
          ? 'آزمون استاندارد براساس سطح CEFR یا یک درس گرامر خاص همراه با کارنامه'
          : 'Structured level or grammar exam with full answer key',
      meta: uiLang === 'fa' ? 'کارنامه کامل' : 'Full Report',
      icon: <ClipboardCheck className="h-5 w-5 text-amber-700 dark:text-amber-300" />,
      accentBg: 'bg-amber-100/90 dark:bg-amber-950/60',
    },
    {
      id: 'mixed',
      title: t.tabs.games.mixed,
      subtitle:
        uiLang === 'fa'
          ? 'چالش ترکیبی واژگان، گرامر، افعال و درک مطلب در یک دور'
          : 'Balanced mix of vocab, grammar, verbs, and listening',
      meta: uiLang === 'fa' ? '۸ سؤال' : '8 Questions',
      icon: <Sparkles className="h-5 w-5 text-fuchsia-700 dark:text-fuchsia-300" />,
      accentBg: 'bg-fuchsia-100/80 dark:bg-fuchsia-950/50',
    },
    {
      id: 'scramble',
      title: t.tabs.games.scramble,
      subtitle:
        uiLang === 'fa'
          ? 'مرتب کردن کاشی‌های کلمه برای ساخت جمله صحیح اسپانیایی'
          : 'Arrange scrambled word tiles into natural Spanish sentences',
      meta: uiLang === 'fa' ? '۶ جمله' : '6 Sentences',
      icon: <Puzzle className="h-5 w-5 text-violet-700 dark:text-violet-300" />,
      accentBg: 'bg-violet-100/80 dark:bg-violet-950/50',
    },
    {
      id: 'typing',
      title: t.tabs.games.typing,
      subtitle:
        uiLang === 'fa'
          ? 'تقویت املای اسپانیایی با کیبورد حروف آکسان‌دار (á, ñ, ü)'
          : 'Practice Spanish spelling with accented character helpers',
      meta: uiLang === 'fa' ? 'املای اسپانیایی' : 'Spelling',
      icon: <Keyboard className="h-5 w-5 text-indigo-700 dark:text-indigo-300" />,
      accentBg: 'bg-indigo-100/80 dark:bg-indigo-950/50',
    },
    {
      id: 'listening',
      title: t.tabs.games.listening,
      subtitle:
        uiLang === 'fa'
          ? 'گوش دادن به تلفظ اسپانیایی و انتخاب معنی دقیق فارسی'
          : 'Listen to Spain pronunciation and pick the right meaning',
      meta: uiLang === 'fa' ? 'لهجه es-ES' : 'es-ES Audio',
      icon: <Headphones className="h-5 w-5 text-purple-700 dark:text-purple-300" />,
      accentBg: 'bg-purple-100/80 dark:bg-purple-950/50',
    },
    {
      id: 'vocab',
      title: t.tabs.games.vocab,
      subtitle:
        uiLang === 'fa'
          ? 'تست سرعتی معنی واژگان کاربردی اسپانیایی همراه با تلفظ'
          : 'Fast meaning checks for practical Spanish words',
      meta: uiLang === 'fa' ? 'واژگان' : 'Vocabulary',
      icon: <BookOpen className="h-5 w-5 text-amber-700 dark:text-amber-300" />,
      accentBg: 'bg-amber-100/80 dark:bg-amber-950/50',
    },
    {
      id: 'cloze',
      title: t.tabs.games.cloze,
      subtitle:
        uiLang === 'fa'
          ? 'حدس زدن کلمه مناسب در دل جمله‌های واقعی اسپانیایی'
          : 'Fill missing words inside real Spanish sentences',
      meta: uiLang === 'fa' ? 'درون‌جمله' : 'Context Cloze',
      icon: <Layers className="h-5 w-5 text-violet-700 dark:text-violet-300" />,
      accentBg: 'bg-violet-100/80 dark:bg-violet-950/50',
    },
    {
      id: 'grammar',
      title: t.tabs.games.grammar,
      subtitle:
        uiLang === 'fa'
          ? 'سؤالات چهارگزینه‌ای از نکات گرامری A1 تا B2 با توضیح فارسی'
          : 'Multiple-choice A1–B2 grammar rules with explanations',
      meta: uiLang === 'fa' ? 'قواعد A1–B2' : 'A1–B2 Rules',
      icon: <Award className="h-5 w-5 text-purple-700 dark:text-purple-300" />,
      accentBg: 'bg-purple-100/80 dark:bg-purple-950/50',
    },
    {
      id: 'verb',
      title: t.tabs.games.verb,
      subtitle:
        uiLang === 'fa'
          ? 'آزمون صرف افعال منظم و بی‌قاعده اسپانیایی در زمان‌های مختلف'
          : 'Drill regular and irregular Spanish verb conjugations',
      meta: uiLang === 'fa' ? 'صرف افعال' : 'Conjugations',
      icon: <Gamepad2 className="h-5 w-5 text-fuchsia-700 dark:text-fuchsia-300" />,
      accentBg: 'bg-fuchsia-100/80 dark:bg-fuchsia-950/50',
    },
    {
      id: 'match',
      title: t.tabs.games.match,
      subtitle:
        uiLang === 'fa'
          ? 'اتصال کارت‌های اسپانیایی به معادل فارسی آن‌ها با کمترین خطا'
          : 'Pair Spanish cards with Persian meanings cleanly',
      meta: uiLang === 'fa' ? '۶ جفت · +80 XP' : '6 Pairs · +80 XP',
      icon: <Sparkles className="h-5 w-5 text-indigo-700 dark:text-indigo-300" />,
      accentBg: 'bg-indigo-100/80 dark:bg-indigo-950/50',
    },
  ];

  const renderGamePreview = (id: GameMode) => {
    if (id === 'crossword') return (
      <div dir="ltr" className="grid grid-cols-6 gap-1 w-fit">
        {['A','M','I','G','O','✦','R','E','Y','✦','✦','✦'].map((letter, index) => (
          <span key={index} className={`h-6 w-6 rounded-md border text-[10px] font-extrabold flex items-center justify-center ${letter === '✦' ? 'border-white/10 bg-slate-950/20 text-amber-100/70' : 'border-white/70 bg-white/90 text-[#4C236E] shadow-sm'}`}>{letter}</span>
        ))}
      </div>
    );
    if (id === 'writing') return (
      <div className="w-full max-w-[390px] rounded-xl border border-white/35 bg-white/15 backdrop-blur-sm p-3 space-y-2">
        <div className="flex items-center justify-between text-[10px] font-bold text-white/90"><span>✦ MI HISTORIA</span><span> A2 · B1</span></div>
        <div className="h-1.5 rounded-full bg-white/20 overflow-hidden"><div className="h-full w-3/4 rounded-full bg-amber-300" /></div>
        <div className="space-y-1.5 opacity-90"><div className="h-1.5 rounded bg-white/75 w-full" /><div className="h-1.5 rounded bg-white/65 w-5/6" /><div className="h-1.5 rounded bg-white/55 w-2/3" /></div>
      </div>
    );
    if (id === 'picture') return (
      <div className="flex items-center gap-2" dir="ltr">
        {[Apple, House, Dog].map((Icon, index) => <span key={index} className="h-11 w-11 rounded-2xl bg-white/90 text-purple-800 flex items-center justify-center shadow-sm"><Icon className="h-6 w-6" /></span>)}
      </div>
    );
    if (id === 'certification' || id === 'dele_listening') return (
      <div className="flex items-center gap-2">
        <div className="rounded-xl bg-white/90 text-purple-900 px-3 py-2 text-xs font-black">DELE</div>
        <div className="rounded-xl bg-white/20 text-white px-3 py-2 text-xs font-black border border-white/40">SIELE</div>
        <div className="text-[10px] font-bold text-amber-100">{id === 'dele_listening' ? 'AUDIO' : '4 SKILLS'}</div>
      </div>
    );
    if (id === 'exam') return (
      <div className="flex items-center gap-2.5">
        <div className="h-12 w-12 rounded-full border-[5px] border-white/25 border-t-amber-300 border-r-amber-300 flex items-center justify-center text-xs font-extrabold text-white">B2</div>
        <div className="space-y-1.5"><div className="h-2 w-24 rounded bg-white/75" /><div className="h-2 w-16 rounded bg-white/40" /><div className="text-[10px] font-bold text-amber-100">CEFR · SCORE · REVIEW</div></div>
      </div>
    );
    if (id === 'listening') return (
      <div className="h-12 flex items-center gap-1.5" dir="ltr">
        {[12,24,34,19,40,26,15,32,22,12,28,17].map((height,index)=><span key={index} style={{height:`${height}px`}} className="w-1.5 rounded-full bg-gradient-to-t from-white/60 to-amber-200" />)}
      </div>
    );
    if (id === 'match') return (
      <div dir="ltr" className="flex items-center gap-2">
        <div className="rounded-lg border border-white/60 bg-white/90 px-3 py-2 text-[10px] font-bold text-purple-900">CASA</div>
        <span className="text-amber-100 text-lg">↔</span>
        <div className="rounded-lg border border-white/50 bg-purple-950/20 px-3 py-2 text-[10px] font-bold text-white">خانه</div>
      </div>
    );
    if (id === 'scramble') return (
      <div dir="ltr" className="flex flex-wrap gap-1.5">
        {['La','casa','es','bonita'].map((token,index)=><span key={index} className="rounded-lg bg-white/90 px-2.5 py-1.5 text-[10px] font-bold text-violet-950 shadow-sm">{token}</span>)}
      </div>
    );
    if (id === 'typing') return (
      <div dir="ltr" className="rounded-xl border border-white/60 bg-white/15 px-3 py-2.5 space-y-1.5 w-full max-w-[250px]">
        <div className="font-es text-sm font-bold text-white">¡Hola, España!</div>
        <div className="h-px bg-white/30" /><div className="text-[9px] text-white/80">á · é · í · ó · ú · ñ · ü</div>
      </div>
    );
    if (id === 'cloze') return (
      <div dir="ltr" className="rounded-xl border border-white/40 bg-white/15 px-3 py-3 font-es text-xs font-bold text-white">
        Ayer ___ al museo.
        <span className="ml-2 inline-block w-12 border-b-2 border-amber-200 align-middle" />
      </div>
    );
    if (id === 'grammar') return (
      <div dir="ltr" className="space-y-1.5 w-full max-w-[230px]">
        <div className="rounded-lg bg-white/90 px-3 py-1.5 font-es text-xs font-bold text-purple-950">ser ≠ estar</div>
        <div className="rounded-lg bg-white/20 px-3 py-1.5 text-[10px] font-semibold text-white">Contexto · uso · excepciones</div>
      </div>
    );
    if (id === 'verb') return (
      <div dir="ltr" className="grid grid-cols-3 gap-1.5 text-[10px] font-bold text-white">
        {['soy','eres','es','somos','sois','son'].map((form,index)=><span key={index} className="rounded-lg border border-white/30 bg-white/15 px-2 py-1.5 text-center">{form}</span>)}
      </div>
    );
    return (
      <div className="flex items-center gap-2">
        {[<BookOpen key="book" className="h-6 w-6" />,<Award key="award" className="h-6 w-6" />,<Headphones key="listen" className="h-6 w-6" />].map((icon,index)=><span key={index} className="h-10 w-10 rounded-xl border border-white/40 bg-white/15 text-white flex items-center justify-center">{icon}</span>)}
      </div>
    );
  };

  const activeGameMeta = gameCatalog.find((g) => g.id === mode) || gameCatalog[0];

  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-purple-300/80 dark:border-purple-700/60 bg-gradient-to-br from-[#FDFBFF] via-[#F7F0FF] to-[#FFF7E8] dark:from-[#16102D] dark:via-[#1E143D] dark:to-[#291746] p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setFoxHop(true);
                setTimeout(() => setFoxHop(false), 500);
              }}
              aria-label={uiLang === 'fa' ? 'روباه ماجراجو' : 'Explorer Fox'}
              className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/90 dark:border-amber-400/60 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/50 cursor-pointer transition-transform hover:scale-105"
            >
              <img
                src={foxMascotImg}
                alt={uiLang === 'fa' ? 'روباه ماجراجو' : 'Explorer Fox'}
                referrerPolicy="no-referrer"
                className={`h-full w-full rounded-xl object-cover ${
                  foxHop ? 'animate-mascot-hop' : 'animate-mascot-float'
                }`}
              />
              <Sparkles className="h-4 w-4 text-amber-500 absolute -top-1.5 -right-1.5 animate-sparkle pointer-events-none" />
            </button>

            <div className="space-y-1 min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug [text-wrap:balance]">
                {t.sections.gamesTitle}
              </h1>
              <p className="text-xs text-slate-600 dark:text-purple-200/80 leading-relaxed">
                {uiLang === 'fa'
                  ? 'نکته: در واژگان و گرامر تیک «یاد گرفتم» بزنید تا بازی‌ها از همان‌ها ساخته شوند.'
                  : uiLang === 'es'
                    ? 'Consejo: marca «Aprendido» en Vocabulario y Gramática para priorizar esos temas.'
                    : 'Tip: check "Learned" in Vocabulary and Grammar to build games from those items.'}
              </p>
            </div>
          </div>

          {hasLearnedItems && (
            <div className="shrink-0 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  playSfx('pop');
                  setOnlyLearnedMode((v) => !v);
                  setRoundSeed((s) => s + 1);
                }}
                aria-pressed={effectiveOnlyLearned}
                className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  effectiveOnlyLearned
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                    : 'bg-white/90 dark:bg-purple-950/80 border-emerald-300 dark:border-emerald-700/70 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {effectiveOnlyLearned
                    ? uiLang === 'fa'
                      ? `فقط موارد یادگرفته‌شده (${totalLearnedCount})`
                      : `Learned Only (${totalLearnedCount})`
                    : uiLang === 'fa'
                      ? `تمرکز روی یادگرفته‌شده‌ها (${totalLearnedCount})`
                      : `Prioritize Learned (${totalLearnedCount})`}
                </span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Games Hub Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {gameCatalog.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => launchGame(item.id)}
            className={`group rounded-2xl border border-purple-200/90 dark:border-purple-800/70 bg-white dark:bg-[#17112E] hover:border-purple-600 dark:hover:border-amber-400/80 p-4 flex flex-col justify-between gap-2.5 transition-all hover:shadow-sm min-h-[112px] ${
              t.dir === 'rtl' ? 'text-right' : 'text-left'
            }`}
          >
            <div className="flex items-start justify-between gap-3 w-full">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`h-11 w-11 rounded-xl ${item.accentBg} flex items-center justify-center shrink-0`}
                >
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white group-hover:text-purple-700 dark:group-hover:text-amber-300 transition-colors">
                    {item.title}
                  </h2>
                  {item.meta && (
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-purple-300/80 tabular-nums">
                      {item.meta}
                    </p>
                  )}
                </div>
              </div>
              <ArrowRight
                className={`h-4 w-4 text-purple-400 group-hover:text-purple-700 dark:group-hover:text-amber-300 shrink-0 mt-1 transition-transform ${
                  t.dir === 'rtl' ? 'rotate-180 group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'
                }`}
              />
            </div>

            <p className="text-xs text-slate-600 dark:text-purple-200/80 leading-relaxed">
              {item.subtitle}
            </p>
          </button>
        ))}
      </div>

      {/* Dedicated Full-Screen Game Workspace */}
      {activeGameOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeGameMeta.title}
          className="fixed inset-0 z-[65] flex flex-col bg-[#FBF9FF] dark:bg-[#0D081D] overflow-y-auto"
        >
          {/* Sticky Top Bar */}
          <header className="sticky top-0 z-20 shrink-0 border-b border-purple-200/80 dark:border-purple-800/70 bg-white/95 dark:bg-[#140E29]/95 px-3.5 sm:px-6 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3">
            <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={closeGameScreen}
                  className="min-h-[40px] sm:min-h-[44px] inline-flex items-center gap-1 sm:gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-[#1E1638] hover:bg-purple-100 dark:hover:bg-purple-900/50 px-2.5 sm:px-3 text-xs font-bold text-purple-900 dark:text-white shrink-0"
                >
                  <ArrowRight className={`h-4 w-4 ${t.dir === 'rtl' ? '' : 'rotate-180'}`} />
                  <span className="sm:hidden">{uiLang === 'fa' ? 'بازگشت' : uiLang === 'es' ? 'Volver' : 'Back'}</span>
                  <span className="hidden sm:inline">{uiLang === 'fa' ? 'بازگشت به بازی‌ها' : 'Back to Games'}</span>
                </button>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-purple-950 dark:text-white truncate">
                    {activeGameMeta.title}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-purple-300/80 truncate">
                    {activeGameMeta.meta ? `${activeGameMeta.meta} · ` : ''}
                    {uiLang === 'fa' ? `پیاپی: ${streak}` : `Streak: ${streak}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => resetQuiz(mode)}
                  aria-label={t.common.startOver}
                  className="min-h-[40px] sm:min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1E1638] px-2.5 sm:px-3 text-xs font-semibold text-purple-900 dark:text-purple-100 hover:border-purple-500"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.common.startOver}</span>
                </button>
                <button
                  type="button"
                  onClick={closeGameScreen}
                  aria-label={uiLang === 'fa' ? 'بستن' : 'Close'}
                  className="hidden sm:inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1E1638] text-slate-600 dark:text-purple-200 hover:text-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </header>

          <div className="flex-1 max-w-4xl w-full mx-auto px-3.5 sm:px-6 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:py-6 space-y-4">
            {/* Compact Fox Coach Strip */}
            {mascotFeedbackText && (
              <div className="rounded-2xl border border-purple-200/80 dark:border-purple-800/70 bg-gradient-to-r from-purple-50 to-amber-50/70 dark:from-[#1A1235] dark:to-[#24163D] px-4 py-3 flex items-center gap-3">
                <img
                  src={foxMascotImg}
                  alt={uiLang === 'fa' ? 'روباه ماجراجو' : 'Explorer Fox'}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 rounded-xl object-cover shrink-0 border border-amber-300/80"
                />
                <p className="text-xs sm:text-sm font-medium text-purple-950 dark:text-purple-100 leading-relaxed">
                  {mascotFeedbackText}
                </p>
              </div>
            )}

            {/* CREATIVE GAMES: DETECTIVE / BLITZ / QUEST */}
            {mode === 'picture' ? (
              <PictureWordGame
                key={'picture-' + roundSeed}
                uiLang={uiLang}
                vocab={savedVocab}
                onSaveWord={onSaveWord}
                onEarnXp={onEarnXp}
                onLogMistake={onLogMistake}
                onAudioError={onAudioError}
              />
            ) : mode === 'certification' ? (
              <CertificationExamWorkspace
                key={'certification-' + roundSeed}
                uiLang={uiLang}
                onEarnXp={onEarnXp}
                onLogMistake={onLogMistake}
                onLogMistakes={onLogMistakes}
              />
            ) : mode === 'dele_listening' ? (
              <ListeningExamGame
                key={'dele-listening-' + roundSeed}
                uiLang={uiLang}
                onEarnXp={onEarnXp}
                onLogMistakes={onLogMistakes}
                onTapWord={onTapWord}
                onAudioError={onAudioError}
              />
            ) : mode === 'detective' || mode === 'blitz' || mode === 'quest' ? (
              <CreativeGamesPanel
                key={`${mode}-${roundSeed}`}
                mode={mode}
                uiLang={uiLang}
                vocab={effectiveVocab}
                grammar={effectiveGrammar}
                verbs={effectiveVerbs}
                onEarnXp={onEarnXp}
                onLogMistake={onLogMistake}
                onTapWord={onTapWord}
                onAudioError={onAudioError}
              />
            ) : mode === 'writing' ? (
              <GamesWritingWorkspace
                uiLang={uiLang}
                learnedWords={writingLearnedWords}
                learnedGrammar={writingLearnedGrammar}
                hasUserLearnedItems={hasLearnedItems}
                onEarnXp={onEarnXp}
                onLogMistakes={onLogMistakes}
                onTapWord={onTapWord}
                onAudioError={onAudioError}
              />
            ) : mode === 'sudoku' ? (
              /* WORD SUDOKU VIEW */
              <div className="relative overflow-hidden rounded-[28px] border border-violet-300/80 dark:border-amber-400/30 bg-gradient-to-br from-[#FFFCF7] via-[#F7F1FF] to-[#EEE5FF] dark:from-[#17102D] dark:via-[#211441] dark:to-[#100A24] p-4 sm:p-6 space-y-5 shadow-[0_22px_60px_-34px_rgba(91,33,182,0.65)]">
                <div className="pointer-events-none absolute -top-8 -left-5 animate-sparkle text-7xl text-amber-400/15">✧</div>
                <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold text-purple-700 dark:text-amber-300">
                      {sudokuPuzzle.categoryLabelFa} · {sudokuPuzzle.themeTitleEs}
                    </p>
                    <h3 className="text-base sm:text-lg font-bold text-purple-950 dark:text-white">
                      {sudokuPuzzle.themeTitleFa}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleSudokuHint}
                      disabled={sudokuSolved}
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-amber-300 dark:border-amber-600/60 bg-amber-50 dark:bg-amber-950/40 px-3 text-xs font-bold text-amber-800 dark:text-amber-200 disabled:opacity-40"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      <span>{uiLang === 'fa' ? 'راهنمای ۱ خانه' : 'Hint'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => resetQuiz('sudoku')}
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-3.5 text-xs font-semibold"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{uiLang === 'fa' ? 'سودوکوی جدید' : 'New Puzzle'}</span>
                    </button>
                  </div>
                </div>

                {sudokuSolved && (
                  <div className="rounded-2xl bg-gradient-to-br from-purple-50 to-amber-50 dark:from-purple-950/60 dark:to-amber-950/35 border border-purple-300 dark:border-amber-500/60 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Trophy className="h-8 w-8 text-amber-500 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-purple-950 dark:text-white">
                          {uiLang === 'fa'
                            ? 'آفرین! جدول سودوکو کامل و صحیح حل شد (+90 XP)'
                            : 'Sudoku Solved! (+90 XP)'}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-purple-200/80">
                          {uiLang === 'fa'
                            ? 'می‌توانید سودوکوی گرامر یا واژگان بعدی را امتحان کنید.'
                            : 'Try another grammar or vocab Sudoku puzzle.'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => resetQuiz('sudoku')}
                      className="min-h-[44px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 text-xs sm:text-sm font-bold shrink-0"
                    >
                      {uiLang === 'fa' ? 'پازل بعدی' : 'Next Sudoku'}
                    </button>
                  </div>
                )}

                {sudokuStatusMsg && (
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 px-3.5 py-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
                    {sudokuStatusMsg}
                  </div>
                )}

                {/* 4x4 2x2 Box Word Sudoku Grid */}
                <div dir="ltr" className="max-w-md mx-auto rounded-[26px] border border-amber-300/50 bg-gradient-to-br from-[#2A1450] via-[#20103E] to-[#120A28] p-2.5 sm:p-3 shadow-[0_18px_40px_-22px_rgba(109,40,217,0.9)]">
                  <div className="grid grid-cols-4 rounded-[18px] overflow-hidden border-2 border-amber-300/70 bg-purple-100/40 dark:bg-[#120D24]">
                    {sudokuBoard.map((row, r) =>
                      row.map((cellVal, c) => {
                        const isGiven = sudokuPuzzle.givens[r][c] !== null;
                        const isSelected =
                          selectedSudokuCell?.[0] === r && selectedSudokuCell?.[1] === c;
                        const hasConflict = sudokuConflicts[r][c];
                        const boxShade =
                          (Math.floor(r / 2) + Math.floor(c / 2)) % 2 === 0
                            ? 'bg-white dark:bg-[#1A1334]'
                            : 'bg-purple-50/75 dark:bg-[#221942]';

                        return (
                          <button
                            key={`${r}-${c}`}
                            type="button"
                            onClick={() => {
                              playSfx('pop');
                              setSelectedSudokuCell([r, c]);
                              setSudokuStatusMsg(
                                sudokuPuzzle.givens[r][c] !== null
                                  ? (uiLang === 'fa' ? 'این خانه سرنخ ثابت جدول است.' : 'This cell is a fixed clue.')
                                  : null
                              );
                            }}
                            className={`relative min-h-[64px] sm:min-h-[76px] p-1.5 flex flex-col items-center justify-center transition-all duration-200 border-purple-200 dark:border-purple-800/70 ${
                              c === 1
                                ? 'border-r-2 border-r-purple-600 dark:border-r-amber-400/60'
                                : c < 3
                                  ? 'border-r'
                                  : ''
                            } ${
                              r === 1
                                ? 'border-b-2 border-b-purple-600 dark:border-b-amber-400/60'
                                : r < 3
                                  ? 'border-b'
                                  : ''
                            } ${
                              hasConflict
                                ? 'bg-red-100/90 dark:bg-red-950/60 text-red-800 dark:text-red-200'
                                : isSelected
                                  ? 'bg-gradient-to-br from-amber-100 to-fuchsia-100 dark:from-amber-900/60 dark:to-purple-900/70 ring-2 ring-inset ring-amber-400 shadow-[inset_0_0_18px_rgba(245,158,11,0.22)]'
                                  : boxShade
                            }`}
                          >
                            {hasConflict && (
                              <AlertCircle className="h-3 w-3 text-red-600 dark:text-red-300 absolute top-1 right-1" />
                            )}
                            {cellVal !== null ? (
                              <span
                                className={`font-es text-xs sm:text-sm font-bold break-words text-center ${
                                  hasConflict
                                    ? 'text-red-800 dark:text-red-200'
                                    : isGiven
                                      ? 'text-purple-950 dark:text-amber-300'
                                      : 'text-purple-700 dark:text-white'
                                }`}
                              >
                                {sudokuPuzzle.tokens[cellVal]?.es}
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-300 dark:text-purple-700 font-bold">
                                ?
                              </span>
                            )}
                            {isGiven && (
                              <span className="text-[9px] font-bold text-slate-400 dark:text-purple-300/60 mt-0.5">
                                {uiLang === 'fa' ? 'ثابت' : '•'}
                              </span>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Token Selector Deck */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-purple-900 dark:text-amber-200">
                      {selectedSudokuIsGiven
                        ? (uiLang === 'fa' ? 'این خانه سرنخ ثابت است؛ یک خانهٔ خالی را انتخاب کن.' : 'This is a fixed clue. Choose an empty cell.')
                        : (uiLang === 'fa' ? 'یک خانهٔ خالی را انتخاب کن و بعد واژهٔ درست را لمس کن:' : 'Select an empty cell, then tap the matching Spanish word:')}
                    </p>
                    <button
                      type="button"
                      onClick={() => handlePlaceSudokuToken(null)}
                      disabled={
                        !selectedSudokuCell ||
                        sudokuSolved ||
                        sudokuPuzzle.givens[selectedSudokuCell[0]]?.[selectedSudokuCell[1]] !== null
                      }
                      className="min-h-[36px] inline-flex items-center gap-1 rounded-xl border border-purple-200 dark:border-purple-800 px-2.5 text-xs font-semibold text-slate-600 dark:text-purple-200 disabled:opacity-40"
                    >
                      <Eraser className="h-3.5 w-3.5" />
                      <span>{uiLang === 'fa' ? 'پاک کردن خانه' : 'Clear Cell'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {sudokuPuzzle.tokens.map((tok, idx) => (
                      <div
                        key={tok.es}
                        className="rounded-2xl border border-violet-200/90 dark:border-violet-700/80 bg-gradient-to-br from-white to-violet-50 dark:from-[#281B49] dark:to-[#1A1233] p-2 flex items-center gap-1.5 shadow-[0_8px_24px_-18px_rgba(109,40,217,0.8)]"
                      >
                        <button
                          type="button"
                          disabled={!selectedSudokuCell || sudokuSolved || selectedSudokuIsGiven}
                          onClick={() => handlePlaceSudokuToken(idx)}
                          className="flex-1 min-h-[48px] text-center rounded-xl hover:bg-purple-100/80 dark:hover:bg-purple-900/50 px-2 py-1 transition-colors disabled:opacity-50"
                        >
                          <div dir="ltr" className="font-es text-sm sm:text-base font-extrabold text-purple-950 dark:text-white">
                            {tok.es}
                          </div>
                          <div className="text-[11px] font-medium text-slate-600 dark:text-purple-300/85 truncate">
                            {tok.fa}
                          </div>
                        </button>
                        <SpeakButton text={tok.es} compact onError={onAudioError} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : mode === 'crossword' ? (
              /* SPANISH CROSSWORD VIEW */
              <div className="relative overflow-hidden rounded-[28px] border border-amber-300/70 dark:border-violet-700/70 bg-gradient-to-br from-[#FFFCF6] via-[#F7F1FF] to-[#F0E7FF] dark:from-[#17102D] dark:via-[#211441] dark:to-[#100A24] p-4 sm:p-6 space-y-5 shadow-[0_22px_60px_-34px_rgba(91,33,182,0.65)]">
                <div className="pointer-events-none absolute -top-8 -right-4 animate-sparkle text-7xl text-amber-400/15">✦</div>
                <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-purple-950 dark:text-white">
                      {crosswordPuzzle.titleFa}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-purple-300/80">
                      {crosswordPuzzle.entries.length}{' '}
                      {uiLang === 'fa'
                        ? 'کلمه متقاطع از گرامر، افعال و واژگان'
                        : 'words from grammar, verbs & vocabulary'}
                      {cwMistakes > 0 ? ` · ${uiLang === 'fa' ? `خطا: ${cwMistakes}` : `Errors: ${cwMistakes}`}` : ''}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 sm:flex sm:flex-nowrap items-center gap-1.5 sm:gap-2 w-full sm:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={handleCrosswordRevealCell}
                      disabled={cwSolved || !selectedCwCell}
                      className="min-h-[38px] sm:min-h-[40px] w-full sm:w-auto inline-flex items-center justify-center gap-1 rounded-xl border border-amber-300 dark:border-amber-600/60 bg-amber-50 dark:bg-amber-950/40 px-1.5 sm:px-3 text-[11px] sm:text-xs font-bold text-amber-800 dark:text-amber-200 disabled:opacity-40 whitespace-nowrap"
                    >
                      <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                      <span className="sm:hidden">{uiLang === 'fa' ? '۱ حرف' : 'Letter'}</span>
                      <span className="hidden sm:inline">{uiLang === 'fa' ? 'نمایش ۱ حرف' : 'Reveal Letter'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCrosswordCheck}
                      disabled={cwSolved}
                      className="min-h-[38px] sm:min-h-[40px] w-full sm:w-auto inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-1.5 sm:px-3.5 text-[11px] sm:text-xs font-bold disabled:opacity-40 whitespace-nowrap"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="sm:hidden">{uiLang === 'fa' ? 'بررسی' : 'Check'}</span>
                      <span className="hidden sm:inline">{uiLang === 'fa' ? 'بررسی جدول' : 'Check Grid'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => resetQuiz('crossword')}
                      className="min-h-[38px] sm:min-h-[40px] w-full sm:w-auto inline-flex items-center justify-center gap-1 rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-1.5 sm:px-3.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                      <span className="sm:hidden">{uiLang === 'fa' ? 'جدول نو' : 'New'}</span>
                      <span className="hidden sm:inline">{uiLang === 'fa' ? 'جدول جدید' : 'New Grid'}</span>
                    </button>
                  </div>
                </div>

                {/* Crossword Column Count Selector */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-white/75 dark:bg-[#191132]/85 px-3 py-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-900 dark:text-purple-100">
                    <Grid3x3 className="h-3.5 w-3.5 text-purple-600 dark:text-amber-300 shrink-0" />
                    <span>
                      {uiLang === 'fa'
                        ? 'تعداد ستون جدول:'
                        : uiLang === 'es'
                          ? 'Columnas:'
                          : 'Columns:'}
                    </span>
                  </div>
                  <div
                    role="group"
                    aria-label={
                      uiLang === 'fa'
                        ? 'انتخاب تعداد ستون جدول کلمات'
                        : uiLang === 'es'
                          ? 'Seleccionar número de columnas'
                          : 'Select crossword columns'
                    }
                    className="flex flex-wrap items-center gap-1 rounded-xl bg-purple-100/70 dark:bg-[#110B24] p-1"
                  >
                    {CROSSWORD_COL_OPTIONS.map((colCount) => {
                      const active = cwCols === colCount;
                      return (
                        <button
                          key={colCount}
                          type="button"
                          data-testid={`crossword-cols-${colCount}`}
                          aria-pressed={active}
                          onClick={() => {
                            if (cwCols === colCount) return;
                            playSfx('pop');
                            setCwCols(colCount);
                            saveCrosswordCols(colCount);
                          }}
                          className={`min-w-[34px] min-h-[34px] px-2 rounded-lg text-xs font-extrabold tabular-nums transition-colors ${
                            active
                              ? 'bg-purple-700 text-white shadow-xs'
                              : 'text-purple-900 dark:text-purple-200 hover:bg-white/80 dark:hover:bg-purple-900/50'
                          }`}
                        >
                          {colCount}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {cwSolved && (
                  <div className="rounded-2xl bg-gradient-to-br from-purple-50 to-amber-50 dark:from-purple-950/60 dark:to-amber-950/35 border border-purple-300 dark:border-amber-500/60 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Trophy className="h-8 w-8 text-amber-500 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-purple-950 dark:text-white">
                          {uiLang === 'fa'
                            ? 'عالی! جدول کلمات متقاطع کامل حل شد (+100 XP)'
                            : 'Crossword Complete! (+100 XP)'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => resetQuiz('crossword')}
                      className="min-h-[44px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 text-xs sm:text-sm font-bold shrink-0"
                    >
                      {uiLang === 'fa' ? 'جدول بعدی' : 'Next Crossword'}
                    </button>
                  </div>
                )}

                {/* Active Clue Banner */}
                {activeCwEntry && (
                  <div className="rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/75 dark:bg-[#1E1638] px-4 py-3 flex items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-[11px] font-bold text-purple-700 dark:text-amber-300">
                        #{activeCwEntry.number} ·{' '}
                        {activeCwEntry.direction === 'across'
                          ? uiLang === 'fa'
                            ? 'افقی (Across)'
                            : 'Across'
                          : uiLang === 'fa'
                            ? 'عمودی (Down)'
                            : 'Down'}{' '}
                        · {activeCwEntry.categoryFa} · {activeCwEntry.answer.length}{' '}
                        {uiLang === 'fa' ? 'حرف' : 'letters'}
                      </p>
                      <p className="text-sm font-bold text-purple-950 dark:text-white">
                        {activeCwEntry.clueFa}
                      </p>
                    </div>
                    {cwSolved && (
                      <SpeakButton text={activeCwEntry.displayEs} compact onError={onAudioError} />
                    )}
                  </div>
                )}

                {/* Crossword Interactive Grid */}
                <div dir="ltr" className="w-full pb-1">
                  <div
                    data-testid="crossword-grid"
                    data-cols={crosswordPuzzle.cols}
                    className="mx-auto grid w-full gap-[3px] p-2 rounded-2xl border border-violet-200/80 dark:border-violet-800/70 bg-gradient-to-br from-purple-100/80 via-white to-amber-50/80 dark:from-[#17112E] dark:via-[#0D081D] dark:to-[#211431] shadow-inner"
                    style={{
                      gridTemplateColumns: `repeat(${crosswordPuzzle.cols}, minmax(0, 1fr))`,
                      maxWidth: `${Math.min(540, Math.max(276, crosswordPuzzle.cols * 46))}px`,
                    }}
                  >
                    {crosswordPuzzle.solutionGrid.map((row, r) =>
                      row.map((sol, c) => {
                        if (sol === null) {
                          return (
                            <div
                              key={`${r}-${c}`}
                              className="w-full min-w-0 aspect-square rounded-md bg-purple-950/15 dark:bg-[#120B26]"
                            />
                          );
                        }
                        const num = crosswordPuzzle.numberGrid[r]?.[c] ?? null;
                        const val = cwGrid[r]?.[c] ?? '';
                        const isSelected = selectedCwCell?.[0] === r && selectedCwCell?.[1] === c;
                        const inActive = isCellInActiveCwEntry(r, c);
                        const isWrong = cwChecked && val !== '' && val !== sol;
                        const isRight = cwChecked && val !== '' && val === sol;

                        return (
                          <div
                            key={`${r}-${c}`}
                            className={`relative w-full min-w-0 aspect-square rounded-md border flex items-center justify-center transition-all duration-150 ${
                              isSelected
                                ? 'bg-gradient-to-br from-amber-200 to-fuchsia-200 dark:from-amber-800 dark:to-purple-800 border-2 border-amber-400 text-purple-950 dark:text-white shadow-[0_0_14px_rgba(251,191,36,0.45)]'
                                : isWrong
                                  ? 'bg-red-100 dark:bg-red-950/60 border-red-500 text-red-700 dark:text-red-200'
                                  : isRight || cwSolved
                                    ? 'bg-emerald-100 dark:bg-emerald-950/40 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                                    : inActive
                                      ? 'bg-violet-200 dark:bg-violet-900/70 border-violet-400 dark:border-violet-500 text-purple-950 dark:text-white'
                                      : 'bg-[#FAF7FF] dark:bg-[#24183D] border-violet-300 dark:border-violet-700 text-purple-950 dark:text-white'
                            }`}
                          >
                            {num !== null && (
                              <span className="pointer-events-none absolute top-0.5 left-1 text-[9px] font-bold text-slate-500 dark:text-purple-300 leading-none">
                                {num}
                              </span>
                            )}
                            <input
                              ref={(el) => {
                                cwInputRefs.current[`${r}-${c}`] = el;
                              }}
                              type="text"
                              inputMode="text"
                              autoComplete="off"
                              autoCorrect="off"
                              autoCapitalize="characters"
                              spellCheck={false}
                              disabled={cwSolved}
                              aria-label={
                                uiLang === 'fa'
                                  ? `خانه سطر ${r + 1} ستون ${c + 1}`
                                  : `Crossword cell row ${r + 1} column ${c + 1}`
                              }
                              value={val}
                              onClick={() => {
                                playSfx('pop');
                                const entriesAtCell = crosswordPuzzle.entries.filter((entry) => {
                                  const dr = entry.direction === 'down' ? 1 : 0;
                                  const dc = entry.direction === 'across' ? 1 : 0;
                                  return Array.from({ length: entry.answer.length }, (_, index) =>
                                    entry.row + dr * index === r && entry.col + dc * index === c
                                  ).some(Boolean);
                                });
                                const sameCell = selectedCwCell?.[0] === r && selectedCwCell?.[1] === c;
                                if (sameCell) {
                                  const alternate = entriesAtCell.find((entry) => entry.direction !== cwDir);
                                  if (alternate) setCwDir(alternate.direction);
                                } else {
                                  setSelectedCwCell([r, c]);
                                  const preferred = entriesAtCell.find((entry) => entry.direction === cwDir) || entriesAtCell[0];
                                  if (preferred) setCwDir(preferred.direction);
                                }
                                setCwChecked(false);
                                focusCwCell(r, c);
                              }}
                              onKeyDown={(e) => {
                                if (e.metaKey || e.ctrlKey || e.altKey) return;
                                if (e.key === 'Backspace') {
                                  e.preventDefault();
                                  handleCrosswordBackspace();
                                  return;
                                }
                                if (
                                  e.key === 'ArrowRight' ||
                                  e.key === 'ArrowLeft' ||
                                  e.key === 'ArrowDown' ||
                                  e.key === 'ArrowUp'
                                ) {
                                  e.preventDefault();
                                  handleCrosswordArrowKey(e.key);
                                }
                              }}
                              onChange={(e) => {
                                const raw = e.target.value;
                                if (raw.length < val.length) {
                                  handleCrosswordBackspace();
                                  return;
                                }
                                const added =
                                  val && raw.startsWith(val)
                                    ? raw.slice(val.length)
                                    : val && raw.endsWith(val)
                                      ? raw.slice(0, raw.length - val.length)
                                      : raw;
                                const lastChar = Array.from(added).pop() || '';
                                if (lastChar) applyCrosswordChar(lastChar);
                              }}
                              className="w-full h-full bg-transparent text-center font-es text-[clamp(10px,2.7vw,16px)] font-extrabold text-inherit caret-transparent focus:outline-none cursor-pointer uppercase p-0 m-0"
                            />
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Across & Down Clue Lists */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(['across', 'down'] as const).map((dir) => {
                    const list = crosswordPuzzle.entries.filter((e) => e.direction === dir);
                    if (list.length === 0) return null;
                    return (
                      <div
                        key={dir}
                        className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/40 dark:bg-[#1E1638]/70 p-3.5 space-y-2"
                      >
                        <h4 className="text-xs font-extrabold text-purple-900 dark:text-amber-300">
                          {dir === 'across'
                            ? uiLang === 'fa'
                              ? 'سرنخ‌های افقی (Across)'
                              : 'Across Clues'
                            : uiLang === 'fa'
                              ? 'سرنخ‌های عمودی (Down)'
                              : 'Down Clues'}
                        </h4>
                        <div className="space-y-1.5">
                          {list.map((entry) => {
                            const isActive =
                              activeCwEntry?.number === entry.number &&
                              activeCwEntry?.direction === entry.direction;
                            return (
                              <button
                                key={`${entry.direction}-${entry.number}`}
                                type="button"
                                onClick={() => {
                                  playSfx('pop');
                                  setCwDir(entry.direction);
                                  setSelectedCwCell([entry.row, entry.col]);
                                  requestAnimationFrame(() => focusCwCell(entry.row, entry.col));
                                }}
                                className={`w-full rounded-xl px-3 py-2 text-xs transition-colors flex items-start justify-between gap-2 ${
                                  t.dir === 'rtl' ? 'text-right' : 'text-left'
                                } ${
                                  isActive
                                    ? 'bg-gradient-to-r from-purple-700 via-violet-700 to-fuchsia-700 text-white shadow-[0_8px_22px_-12px_rgba(109,40,217,0.9)] ring-1 ring-amber-300/60'
                                    : 'bg-white/90 dark:bg-[#17112E] text-slate-700 dark:text-purple-100 hover:bg-violet-50 dark:hover:bg-purple-900/40 border border-violet-100 dark:border-purple-900/60'
                                }`}
                              >
                                <span className="leading-relaxed">
                                  <strong className="font-bold me-1.5">{entry.number}.</strong>
                                  {entry.clueFa}
                                </span>
                                <span dir="ltr" className="text-[10px] opacity-80 shrink-0 tabular-nums mt-0.5">
                                  ({entry.answer.length})
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : mode === 'exam' && !examStarted ? (
              <div className="rounded-3xl border border-amber-300/80 dark:border-amber-700/60 bg-white dark:bg-[#17112E] p-5 sm:p-6 space-y-5 shadow-xs">
                <div className="flex items-start gap-3">
                  <div className="h-11 w-11 rounded-2xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center shrink-0">
                    <ClipboardCheck className="h-5 w-5 text-amber-700 dark:text-amber-300" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-purple-950 dark:text-white">
                      {uiLang === 'fa'
                        ? 'آزمون‌ساز هوشمند اسپانیایی (سطح یا گرامر دلخواه)'
                        : uiLang === 'es'
                          ? 'Constructor de Examen (por Nivel o Gramática)'
                          : 'Spanish Exam Builder (By Level or Grammar)'}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80">
                      {uiLang === 'fa'
                        ? 'انتخاب کنید امتحان از یک سطح CEFR گرفته شود یا از یک درس گرامر مشخص، سپس کارنامه کامل دریافت کنید.'
                        : 'Test yourself on a CEFR level or focus on one specific grammar lesson with a full score report.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/40 dark:bg-[#1E1638] p-4 space-y-3">
                    <p className="text-xs font-bold text-purple-900 dark:text-amber-300">
                      {uiLang === 'fa' ? '۱. نوع امتحان را انتخاب کنید:' : '1. Choose exam scope:'}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('pop');
                          setExamScope('level');
                        }}
                        className={`min-h-[42px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                          examScope === 'level'
                            ? 'bg-purple-700 text-white border-purple-700'
                            : 'bg-white dark:bg-[#17112E] border-purple-200 dark:border-purple-800 text-purple-950 dark:text-purple-100'
                        }`}
                      >
                        {uiLang === 'fa' ? 'براساس سطح (A1–B2)' : 'By CEFR Level'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('pop');
                          setExamScope('grammar');
                        }}
                        className={`min-h-[42px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                          examScope === 'grammar'
                            ? 'bg-purple-700 text-white border-purple-700'
                            : 'bg-white dark:bg-[#17112E] border-purple-200 dark:border-purple-800 text-purple-950 dark:text-purple-100'
                        }`}
                      >
                        {uiLang === 'fa' ? 'براساس گرامر خاص' : 'By Grammar Topic'}
                      </button>
                    </div>

                    {examScope === 'level' ? (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => {
                              playSfx('pop');
                              setExamLevel(lvl);
                            }}
                            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold border transition-colors ${
                              examLevel === lvl
                                ? 'bg-amber-600 text-white border-amber-600'
                                : 'bg-white dark:bg-[#17112E] border-purple-200 dark:border-purple-800 text-purple-950 dark:text-purple-100'
                            }`}
                          >
                            {lvl === 'ALL' ? t.common.allLevels : lvl}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="pt-1">
                        <label className="block text-[11px] text-slate-500 dark:text-purple-300/80 mb-1">
                          {uiLang === 'fa' ? 'درس گرامر هدف:' : 'Target grammar lesson:'}
                        </label>
                        <select
                          value={examGrammarId}
                          onChange={(e) => setExamGrammarId(e.target.value)}
                          className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#17112E] px-3 text-xs sm:text-sm text-purple-950 dark:text-white"
                        >
                          {grammar.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.level} · {g.titleFa} ({g.titleEs})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/40 dark:bg-[#1E1638] p-4 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-purple-900 dark:text-amber-300">
                        {uiLang === 'fa' ? '۲. تعداد سؤالات امتحان:' : '2. Question count:'}
                      </p>
                      <div className="flex items-center gap-2">
                        {[6, 8, 12].map((cnt) => (
                          <button
                            key={cnt}
                            type="button"
                            onClick={() => {
                              playSfx('pop');
                              setExamQuestionCount(cnt);
                            }}
                            className={`flex-1 min-h-[40px] rounded-xl border text-xs font-bold tabular-nums transition-colors ${
                              examQuestionCount === cnt
                                ? 'bg-purple-700 text-white border-purple-700'
                                : 'bg-white dark:bg-[#17112E] border-purple-200 dark:border-purple-800 text-purple-950 dark:text-purple-100'
                            }`}
                          >
                            {cnt} {uiLang === 'fa' ? 'سؤال' : 'Q'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={examLoading}
                      onClick={() => void handleStartExam()}
                      className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-700 via-violet-600 to-amber-600 hover:opacity-95 disabled:opacity-70 text-white px-5 py-2.5 text-sm font-bold shadow-sm"
                    >
                      {examLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Award className="h-4 w-4" />
                      )}
                      <span>
                        {examLoading
                          ? uiLang === 'fa'
                            ? 'در حال آماده‌سازی سؤالات جدید...'
                            : 'Generating fresh questions...'
                          : uiLang === 'fa'
                            ? 'شروع امتحان رسمی'
                            : uiLang === 'es'
                              ? 'Comenzar Examen'
                              : 'Start Exam'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ) : mode === 'match' ? (
              <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <h2 className="text-base font-bold text-purple-950 dark:text-white">
                      {t.tabs.games.match}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-purple-300/80">
                      {uiLang === 'fa'
                        ? 'ابتدا یک کارت اسپانیایی را لمس کنید و سپس معنی فارسی آن را انتخاب کنید.'
                        : uiLang === 'es'
                          ? 'Toca una tarjeta española y luego su significado.'
                          : 'Tap a Spanish card first, then match its Persian translation.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-semibold tabular-nums">
                    <span className="text-purple-700 dark:text-amber-300">
                      {matchedIds.length} / {matchPairs.length}
                    </span>
                    <span className="text-slate-500 dark:text-purple-300/80">
                      {uiLang === 'fa' ? `خطا: ${matchMistakes}` : `Errors: ${matchMistakes}`}
                    </span>
                  </div>
                </div>

                {matchedIds.length === matchPairs.length ? (
                  <div className="rounded-2xl bg-gradient-to-br from-purple-50 to-amber-50 dark:from-purple-950/50 dark:to-amber-950/30 border border-purple-300 dark:border-amber-600/60 p-6 text-center space-y-3">
                    <Trophy className="h-9 w-9 text-amber-500 mx-auto" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {uiLang === 'fa'
                        ? 'آفرین! همه کارت‌ها را جفت کردید (+80 XP)'
                        : uiLang === 'es'
                          ? '¡Bravo! Emparejaste todas las tarjetas (+80 XP)'
                          : 'Awesome! All cards matched (+80 XP)'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => resetQuiz('match')}
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 py-2 text-xs sm:text-sm font-semibold"
                    >
                      {t.common.startOver}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      {matchPairs.map((pair) => {
                        const isMatched = matchedIds.includes(pair.id);
                        const isSelected = selectedEsId === pair.id;
                        return (
                          <div key={pair.id} className="flex items-center gap-2">
                            <button
                              type="button"
                              dir="ltr"
                              disabled={isMatched}
                              onClick={() => {
                                playSfx('pop');
                                setSelectedEsId(pair.id);
                              }}
                              className={`flex-1 min-h-[46px] rounded-xl px-4 py-2 text-left font-es text-sm sm:text-base font-semibold transition-all border ${
                                isMatched
                                  ? 'bg-gradient-to-r from-purple-100 to-amber-100 dark:from-purple-900/50 dark:to-amber-900/40 border-purple-400 dark:border-amber-500/60 text-purple-900 dark:text-amber-200 opacity-75 scale-[0.98]'
                                  : isSelected
                                    ? 'bg-purple-700 text-white border-purple-700 shadow-xs'
                                    : 'bg-purple-50/50 dark:bg-[#1E1638] border-purple-200 dark:border-purple-800 text-purple-950 dark:text-white hover:border-purple-500'
                              }`}
                            >
                              {pair.es}
                            </button>
                            <SpeakButton text={pair.es} compact onError={onAudioError} />
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-2">
                      {shuffledFa.map((pair) => {
                        const isMatched = matchedIds.includes(pair.id);
                        const isWrong = matchErrorPair === pair.id;
                        return (
                          <button
                            key={pair.id}
                            type="button"
                            disabled={isMatched}
                            onClick={() => handleMatchFaTap(pair.id)}
                            className={`w-full min-h-[46px] rounded-xl px-4 py-2 text-sm font-semibold transition-all border ${
                              t.dir === 'rtl' ? 'text-right' : 'text-left'
                            } ${
                              isMatched
                                ? 'bg-gradient-to-r from-purple-100 to-amber-100 dark:from-purple-900/50 dark:to-amber-900/40 border-purple-400 dark:border-amber-500/60 text-purple-900 dark:text-amber-200 opacity-75 scale-[0.98]'
                                : isWrong
                                  ? 'bg-red-50 dark:bg-red-950/50 border-red-400 text-red-700 dark:text-red-300'
                                  : 'bg-purple-50/50 dark:bg-[#1E1638] border-purple-200 dark:border-purple-800 text-purple-950 dark:text-white hover:border-amber-500'
                            }`}
                          >
                            {pair.fa}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : finished ? (
              <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-6 sm:p-8 space-y-6">
                <div className="text-center space-y-3">
                  <Trophy className="h-11 w-11 text-amber-500 mx-auto" />
                  <h2 className="text-lg sm:text-xl font-bold text-purple-950 dark:text-white">
                    {mode === 'exam'
                      ? uiLang === 'fa'
                        ? roundScore.accuracy >= 70
                          ? 'تبریک! در امتحان قبول شدید'
                          : 'نیاز به مرور بیشتر'
                        : roundScore.accuracy >= 70
                          ? 'Exam Passed!'
                          : 'Review Recommended'
                      : uiLang === 'fa'
                        ? roundScore.badgeFa
                        : roundScore.accuracy >= 90
                          ? uiLang === 'es'
                            ? '¡Maestro del español!'
                            : 'Spanish Master!'
                          : roundScore.accuracy >= 70
                            ? uiLang === 'es'
                              ? '¡Excelente progreso!'
                              : 'Great Progress!'
                            : uiLang === 'es'
                              ? '¡Buen intento!'
                              : 'Good Effort!'}
                  </h2>
                  <div className="flex items-center justify-center gap-5 text-xs sm:text-sm font-semibold tabular-nums">
                    <span>
                      {correctCount} / {totalRoundLen} ({roundScore.accuracy}%)
                    </span>
                    <span dir="ltr" className="text-purple-700 dark:text-amber-300">
                      +{mode === 'exam' ? roundScore.xpEarned + 30 : roundScore.xpEarned} XP
                    </span>
                  </div>
                  <div className="pt-1 flex items-center justify-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => (mode === 'exam' ? setExamStarted(false) : resetQuiz(mode))}
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 py-2 text-xs sm:text-sm font-semibold"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>
                        {mode === 'exam'
                          ? uiLang === 'fa'
                            ? 'تنظیم امتحان جدید'
                            : 'New Exam'
                          : t.common.startOver}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={closeGameScreen}
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 px-5 py-2 text-xs sm:text-sm font-semibold text-purple-900 dark:text-purple-100"
                    >
                      {uiLang === 'fa' ? 'بازگشت به لیست بازی‌ها' : 'Back to Games'}
                    </button>
                  </div>
                </div>

                {mode === 'exam' && examDeck.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-purple-200/70 dark:border-purple-800/60">
                    <h3 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                      {uiLang === 'fa' ? 'پاسخ‌نامه تشریحی امتحان' : 'Exam Answer Key'}
                    </h3>
                    <div className="space-y-2.5">
                      {examDeck.map((q, idx) => {
                        const chosen = examAnswers[q.id];
                        const isOk = chosen === q.correctIndex;
                        return (
                          <div
                            key={q.id}
                            className={`rounded-2xl border p-3.5 space-y-1.5 ${
                              isOk
                                ? 'border-purple-400 dark:border-amber-500/60 bg-purple-50/70 dark:bg-purple-950/35'
                                : 'border-red-300 dark:border-red-800 bg-red-50/50 dark:bg-red-950/25'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-0.5">
                                <span className="text-[11px] font-bold text-slate-500 dark:text-purple-300/80">
                                  #{idx + 1} · {q.promptFa}
                                </span>
                                <p dir="ltr" className="font-es text-sm font-bold text-purple-950 dark:text-white">
                                  <ClickableSpanishText
                                    text={q.promptEs}
                                    onTapWord={onTapWord}
                                    sourceLabel={t.tabs.games.exam}
                                  />
                                </p>
                              </div>
                              <SpeakButton text={q.speakText} compact onError={onAudioError} />
                            </div>
                            <p className="text-xs font-semibold text-purple-800 dark:text-amber-300">
                              {uiLang === 'fa' ? 'پاسخ درست: ' : 'Correct: '}
                              {q.options[q.correctIndex]}
                            </p>
                            {!isOk && chosen !== undefined && (
                              <p className="text-xs text-red-700 dark:text-red-300">
                                {uiLang === 'fa' ? 'انتخاب شما: ' : 'Your choice: '}
                                {q.options[chosen]}
                              </p>
                            )}
                            <p className="text-xs text-slate-600 dark:text-purple-200/85">
                              {q.explanationFa}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : mode === 'scramble' && currentScramble ? (
              <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-4 text-xs font-medium text-slate-500 dark:text-purple-300/80 tabular-nums">
                  <span>
                    {quizIndex + 1} / {scrambleDeck.length}
                  </span>
                  <span>
                    {correctCount} · Streak: {streak}
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-purple-100 dark:bg-[#221942] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-600 to-amber-500 transition-all"
                    style={{ width: `${Math.round(((quizIndex + 1) / scrambleDeck.length) * 100)}%` }}
                  />
                </div>

                <div className="rounded-2xl bg-purple-50/60 dark:bg-[#1E1638] p-4 border border-purple-200 dark:border-purple-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-amber-300">
                      <Puzzle className="h-3.5 w-3.5" />
                      <span>
                        {uiLang === 'fa'
                          ? 'کلمات را به ترتیب درست کنار هم بچینید تا این جمله اسپانیایی ساخته شود:'
                          : 'Tap the tiles in order to build the Spanish sentence:'}
                      </span>
                    </p>
                    <p className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
                      {currentScramble.faTranslation}
                    </p>
                  </div>
                  <div className="flex justify-end shrink-0">
                    <SpeakButton
                      text={currentScramble.esSentence}
                      label={t.common.pronounce}
                      compact
                      onError={onAudioError}
                    />
                  </div>
                </div>

                <div
                  dir="ltr"
                  className="min-h-[68px] rounded-2xl border-2 border-dashed border-purple-300 dark:border-purple-700 bg-purple-50/40 dark:bg-[#130D28] p-3 flex flex-wrap items-center gap-2"
                >
                  {chosenTileIndices.length === 0 ? (
                    <span className="text-xs text-slate-400 dark:text-purple-300/60 mx-auto">
                      {uiLang === 'fa'
                        ? 'روی کلمات پایین کلیک کنید...'
                        : 'Tap words below to place them here...'}
                    </span>
                  ) : (
                    chosenTileIndices.map((tileIdx, orderPos) => (
                      <button
                        key={`${tileIdx}-${orderPos}`}
                        type="button"
                        disabled={scrambleState !== 'idle'}
                        onClick={() => {
                          playSfx('pop');
                          setChosenTileIndices((prev) => prev.filter((_, i) => i !== orderPos));
                        }}
                        className="min-h-[38px] rounded-xl bg-purple-700 text-white px-3 py-1 font-es text-sm font-semibold shadow-2xs hover:bg-purple-800"
                      >
                        {currentScramble.scrambledTokens[tileIdx]}
                      </button>
                    ))
                  )}
                </div>

                <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2">
                  {currentScramble.scrambledTokens.map((tok, tileIdx) => {
                    const used = chosenTileIndices.includes(tileIdx);
                    return (
                      <button
                        key={tileIdx}
                        type="button"
                        disabled={used || scrambleState !== 'idle'}
                        onClick={() => {
                          playSfx('pop');
                          setChosenTileIndices((prev) => [...prev, tileIdx]);
                        }}
                        className={`min-h-[42px] rounded-xl border px-3.5 py-1.5 font-es text-sm font-semibold transition-all ${
                          used
                            ? 'opacity-30 border-purple-200 dark:border-purple-900 bg-purple-50 dark:bg-[#1E1638]'
                            : 'border-purple-300 dark:border-purple-700 bg-white dark:bg-[#1E1638] text-purple-950 dark:text-white hover:border-purple-600 hover:-translate-y-0.5 shadow-2xs'
                        }`}
                      >
                        {tok}
                      </button>
                    );
                  })}
                </div>

                {scrambleState === 'idle' ? (
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('pop');
                        setChosenTileIndices([]);
                      }}
                      disabled={chosenTileIndices.length === 0}
                      className="min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-purple-200 disabled:opacity-40"
                    >
                      {uiLang === 'fa' ? 'پاک کردن' : 'Clear'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCheckScramble}
                      disabled={chosenTileIndices.length < currentScramble.tokens.length}
                      className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white px-5 py-2 text-xs sm:text-sm font-semibold"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>{uiLang === 'fa' ? 'بررسی جمله' : 'Check Sentence'}</span>
                    </button>
                  </div>
                ) : (
                  <div
                    className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      scrambleState === 'wrong'
                        ? 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800'
                        : 'bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-amber-600/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <p
                        className={`text-sm font-bold flex items-center gap-1.5 ${
                          scrambleState === 'wrong'
                            ? 'text-red-800 dark:text-red-200'
                            : 'text-purple-800 dark:text-amber-200'
                        }`}
                      >
                        {scrambleState === 'wrong' ? (
                          <XCircle className="h-4 w-4 shrink-0" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                        )}
                        <ClickableSpanishText
                          text={currentScramble.esSentence}
                          onTapWord={onTapWord}
                          sourceLabel={t.tabs.games.scramble}
                        />
                      </p>
                      <p className="text-xs text-slate-600 dark:text-purple-200/85">
                        {currentScramble.faTranslation}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="min-h-[42px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
                    >
                      {quizIndex + 1 >= scrambleDeck.length ? t.common.seeResults : t.common.nextQuestion}
                    </button>
                  </div>
                )}
              </div>
            ) : mode === 'typing' && currentTypingWord ? (
              <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-4 text-xs font-medium text-slate-500 dark:text-purple-300/80 tabular-nums">
                  <span>
                    {quizIndex + 1} / {typingDeck.length}
                  </span>
                  <span>
                    {correctCount} · Streak: {streak}
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-purple-100 dark:bg-[#221942] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-600 to-amber-500 transition-all"
                    style={{
                      width: `${Math.round(((quizIndex + 1) / typingDeck.length) * 100)}%`,
                    }}
                  />
                </div>

                <div className="rounded-2xl bg-purple-50/60 dark:bg-[#1E1638] p-4 border border-purple-200 dark:border-purple-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-purple-700 dark:text-amber-300">
                      {uiLang === 'fa'
                        ? 'معادل اسپانیایی این واژه را بنویسید:'
                        : uiLang === 'es'
                          ? 'Escribe la palabra española correspondiente:'
                          : 'Type the Spanish word for:'}
                    </p>
                    <p className="text-base sm:text-lg font-bold text-purple-950 dark:text-white">
                      {currentTypingWord.fa}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-purple-300/80">
                      {currentTypingWord.category} · {currentTypingWord.level}
                    </p>
                  </div>
                  <div className="flex justify-end shrink-0">
                    <SpeakButton
                      text={currentTypingWord.es}
                      label={t.common.pronounce}
                      onError={onAudioError}
                    />
                  </div>
                </div>

                <form onSubmit={handleCheckTyping} className="space-y-3">
                  <input
                    type="text"
                    dir="ltr"
                    value={typedInput}
                    disabled={typingResult !== 'idle'}
                    onChange={(e) => setTypedInput(e.target.value)}
                    placeholder="Escribe la palabra en español..."
                    aria-label="Spanish spelling input"
                    className="w-full min-h-[46px] rounded-2xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#120D24] px-4 font-es text-base font-semibold text-purple-950 dark:text-white focus:outline-2 focus:outline-purple-600"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
                      {ACCENT_CHARS.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          disabled={typingResult !== 'idle'}
                          onClick={() => {
                            playSfx('pop');
                            setTypedInput((prev) => prev + ch);
                          }}
                          className="min-h-[38px] min-w-[38px] rounded-lg border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-[#1E1638] font-es text-sm font-bold text-purple-900 dark:text-purple-100 hover:border-purple-500"
                        >
                          {ch}
                        </button>
                      ))}
                    </div>

                    {typingResult === 'idle' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('wrong');
                            setTypingResult('wrong');
                            setStreak(0);
                          }}
                          className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-purple-200"
                        >
                          <HelpCircle className="h-4 w-4" />
                          <span>
                            {uiLang === 'fa'
                              ? 'نمایش پاسخ'
                              : uiLang === 'es'
                                ? 'Ver respuesta'
                                : 'Show Answer'}
                          </span>
                        </button>
                        <button
                          type="submit"
                          disabled={!typedInput.trim()}
                          className="min-h-[42px] rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white px-4 py-2 text-xs sm:text-sm font-semibold"
                        >
                          {t.common.correct}?
                        </button>
                      </div>
                    )}
                  </div>
                </form>

                {typingResult !== 'idle' && (
                  <div
                    className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      typingResult === 'wrong'
                        ? 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800'
                        : 'bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-amber-600/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-sm font-bold">
                        {typingResult === 'wrong' ? (
                          <>
                            <XCircle className="h-4 w-4 text-red-700 dark:text-red-300 shrink-0" />
                            <span className="text-red-800 dark:text-red-200">
                              <ClickableSpanishText
                                text={currentTypingWord.es}
                                onTapWord={onTapWord}
                                sourceLabel={t.tabs.games.typing}
                              />
                            </span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-purple-700 dark:text-amber-300 shrink-0" />
                            <span className="text-purple-900 dark:text-amber-200">
                              <ClickableSpanishText
                                text={currentTypingWord.es}
                                onTapWord={onTapWord}
                                sourceLabel={t.tabs.games.typing}
                              />
                            </span>
                          </>
                        )}
                      </div>
                      <p dir="ltr" className="font-es text-xs text-slate-700 dark:text-slate-300">
                        <ClickableSpanishText
                          text={currentTypingWord.exampleEs}
                          onTapWord={onTapWord}
                          sourceLabel={t.tabs.games.typing}
                        />
                      </p>
                      <p className="text-xs text-slate-500 dark:text-purple-300/80">
                        {currentTypingWord.exampleFa}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="min-h-[42px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
                    >
                      {quizIndex + 1 >= typingDeck.length ? t.common.seeResults : t.common.nextQuestion}
                    </button>
                  </div>
                )}
              </div>
            ) : currentQ ? (
              <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-4 text-xs font-medium text-slate-500 dark:text-purple-300/80 tabular-nums">
                  <span>
                    {mode === 'exam' && (
                      <span className="text-amber-700 dark:text-amber-300 font-bold me-1.5">
                        [{t.tabs.games.exam}]
                      </span>
                    )}
                    {quizIndex + 1} / {activeDeck.length}
                  </span>
                  <span>
                    {correctCount} · Streak: {streak}
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-purple-100 dark:bg-[#221942] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-600 to-amber-500 transition-all"
                    style={{ width: `${Math.round(((quizIndex + 1) / activeDeck.length) * 100)}%` }}
                  />
                </div>

                <div className="space-y-3">
                  <p className="text-xs sm:text-sm font-semibold text-purple-800 dark:text-amber-300">
                    {currentQ.promptFa}
                  </p>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-purple-50/60 dark:bg-[#1E1638] p-4 border border-purple-200/80 dark:border-purple-800/70">
                    <div className="space-y-1">
                      {currentQ.kind === 'listening' ? (
                        <div className="flex items-center gap-2 text-purple-900 dark:text-white font-semibold text-sm sm:text-base">
                          <Headphones className="h-5 w-5 text-purple-700 dark:text-amber-300" />
                          <span>
                            {selectedOption !== null
                              ? currentQ.translationFa
                              : uiLang === 'fa'
                                ? 'دکمه تلفظ را بزنید و گوش دهید'
                                : 'Press Listen & pick the meaning'}
                          </span>
                        </div>
                      ) : (
                        <p
                          dir="ltr"
                          className="font-es text-base sm:text-lg font-bold text-purple-950 dark:text-white"
                        >
                          <ClickableSpanishText
                            text={currentQ.promptEs}
                            onTapWord={onTapWord}
                            sourceLabel={t.sections.gamesTitle}
                          />
                        </p>
                      )}
                      {showTranslation && currentQ.kind !== 'listening' && (
                        <p className="text-xs sm:text-sm text-amber-700 dark:text-amber-300 font-medium">
                          {currentQ.translationFa}
                        </p>
                      )}
                    </div>
                    <div className="w-full sm:w-auto flex flex-wrap items-center justify-end gap-2 shrink-0">
                      <SpeakButton
                        text={currentQ.speakText}
                        label={t.common.pronounce}
                        onError={onAudioError}
                      />
                      {currentQ.kind !== 'listening' && mode !== 'exam' && (
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('pop');
                            setShowTranslation((s) => !s);
                          }}
                          className="min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 px-3 py-1.5 text-xs font-medium text-purple-900 dark:text-purple-200 hover:bg-purple-100/70 dark:hover:bg-purple-900/40 whitespace-nowrap"
                        >
                          {showTranslation ? t.common.hideTranslation : t.common.showTranslation}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentQ.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === currentQ.correctIndex;
                    const answered = selectedOption !== null;
                    return (
                      <button
                        key={`${currentQ.id}-${idx}`}
                        type="button"
                        disabled={answered}
                        onClick={() => handleAnswer(idx)}
                        className={`min-h-[48px] rounded-2xl border px-4 py-2.5 text-sm font-semibold flex items-center justify-between gap-3 transition-colors ${
                          t.dir === 'rtl' ? 'text-right' : 'text-left'
                        } ${
                          !answered
                            ? 'border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1C1436] hover:border-purple-600 text-purple-950 dark:text-purple-50'
                            : isCorrect
                              ? 'border-purple-600 bg-gradient-to-r from-purple-100 to-amber-50 dark:from-purple-950/70 dark:to-amber-950/40 text-purple-950 dark:text-amber-200'
                              : isSelected
                                ? 'border-red-500 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-200'
                                : 'border-purple-200/60 dark:border-purple-900 opacity-60 text-slate-500'
                        }`}
                      >
                        <span>{opt}</span>
                        {answered && isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-purple-800 dark:text-amber-300">
                            <CheckCircle2 className="h-4 w-4" />
                            {t.common.correct}
                          </span>
                        )}
                        {answered && isSelected && !isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 dark:text-red-300">
                            <XCircle className="h-4 w-4" />
                            {t.common.incorrect}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="rounded-2xl bg-purple-50/70 dark:bg-[#1E1638] border border-purple-200 dark:border-purple-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-purple-100 leading-relaxed">
                      {currentQ.explanationFa}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="min-h-[42px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
                    >
                      {quizIndex + 1 >= activeDeck.length ? t.common.seeResults : t.common.nextQuestion}
                    </button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
