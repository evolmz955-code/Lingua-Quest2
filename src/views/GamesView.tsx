import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Headphones,
  HelpCircle,
  Puzzle,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type {
  CefrLevel,
  GameQuizItem,
  GrammarLesson,
  MascotId,
  UiLanguage,
  VerbEntry,
  VocabItem,
} from '../types';
import { getUiStrings } from '../utils/i18n';
import { playSfx } from '../utils/soundEffects';
import {
  buildExamDeck,
  buildGameDeck,
  buildMatchPairs,
  buildScrambleItems,
  checkTypedAnswer,
  scoreGameRound,
} from '../utils/linguaLogic';
import {
  ClickableSpanishText,
  type TapWordHandler,
} from '../components/ClickableSpanishText';
import { SpeakButton } from '../components/SpeakButton';

interface GamesViewProps {
  uiLang: UiLanguage;
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  verbs: VerbEntry[];
  mascot: MascotId;
  onEarnXp: (xp: number) => void;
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
  | 'exam';

const ACCENT_CHARS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü'];

export const GamesView: React.FC<GamesViewProps> = ({
  uiLang,
  vocab,
  grammar,
  verbs,
  onEarnXp,
  onTapWord,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);
  const [mode, setMode] = useState<GameMode>('mixed');
  const [roundSeed, setRoundSeed] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [foxHop, setFoxHop] = useState(false);

  // Typing Challenge State
  const [typedInput, setTypedInput] = useState('');
  const [typingResult, setTypingResult] = useState<'idle' | 'exact' | 'relaxed' | 'wrong'>('idle');

  // Sentence Scramble State
  const [chosenTileIndices, setChosenTileIndices] = useState<number[]>([]);
  const [scrambleState, setScrambleState] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Word Match state
  const matchPairs = useMemo(() => buildMatchPairs(vocab, 6, roundSeed), [vocab, roundSeed]);
  const shuffledFa = useMemo(() => {
    const arr = [...matchPairs];
    return arr.sort((a, b) => a.fa.localeCompare(b.fa));
  }, [matchPairs]);
  const [selectedEsId, setSelectedEsId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchErrorPair, setMatchErrorPair] = useState<string | null>(null);
  const [matchMistakes, setMatchMistakes] = useState(0);

  // Exam Mode State
  const [examScope, setExamScope] = useState<'level' | 'grammar'>('level');
  const [examLevel, setExamLevel] = useState<'ALL' | CefrLevel>('A2');
  const [examGrammarId, setExamGrammarId] = useState<string>(grammar[0]?.id || '');
  const [examQuestionCount, setExamQuestionCount] = useState<number>(8);
  const [examStarted, setExamStarted] = useState(false);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examDeck, setExamDeck] = useState<GameQuizItem[]>([]);

  const typingDeck = useMemo(() => {
    if (vocab.length === 0) return [];
    const offset = (roundSeed * 4) % vocab.length;
    return [...vocab.slice(offset), ...vocab.slice(0, offset)].slice(0, 8);
  }, [vocab, roundSeed]);

  const scrambleDeck = useMemo(
    () => buildScrambleItems(vocab, 6, roundSeed),
    [vocab, roundSeed]
  );

  const deck = useMemo(
    () =>
      buildGameDeck({
        vocab,
        grammar,
        verbs,
        mode:
          mode === 'match' || mode === 'typing' || mode === 'scramble' || mode === 'exam'
            ? 'mixed'
            : mode,
        limit: 8,
        seed: roundSeed,
      }),
    [vocab, grammar, verbs, mode, roundSeed]
  );

  const resetQuiz = (nextMode: GameMode) => {
    playSfx('pop');
    setMode(nextMode);
    setRoundSeed((s) => s + 1);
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

  const activeDeck = mode === 'exam' ? examDeck : deck;
  const currentQ = activeDeck[quizIndex];
  const currentTypingWord = typingDeck[quizIndex];
  const currentScramble = scrambleDeck[quizIndex];

  const mascotFeedbackText = useMemo(() => {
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
  }, [mode, examStarted, scrambleState, typingResult, selectedOption, currentQ, streak, uiLang]);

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
    }
  };

  const handleStartExam = () => {
    const built = buildExamDeck({
      vocab,
      grammar,
      verbs,
      scopeType: examScope,
      level: examLevel,
      grammarLessonId: examGrammarId || grammar[0]?.id,
      questionCount: examQuestionCount,
      seed: roundSeed + 1,
    });
    if (built.length === 0) return;
    playSfx('pop');
    setRoundSeed((s) => s + 1);
    setExamDeck(built);
    setExamAnswers({});
    setQuizIndex(0);
    setSelectedOption(null);
    setShowTranslation(false);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
    setExamStarted(true);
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
        playSfx('fanfare');
      } else {
        playSfx('correct');
      }
    } else {
      playSfx('wrong');
      setMatchMistakes((m) => m + 1);
      setMatchErrorPair(pairId);
      setTimeout(() => setMatchErrorPair(null), 700);
    }
  };

  const totalRoundLen = getCurrentDeckLen();
  const roundScore = scoreGameRound(correctCount, totalRoundLen, bestStreak);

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
              aria-label={uiLang === 'fa' ? 'روباه چابک' : 'Swift Fox'}
              className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/90 dark:border-amber-400/60 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/50 cursor-pointer transition-transform hover:scale-105"
            >
              <img
                src="/mascots/fox.png"
                alt={uiLang === 'fa' ? 'روباه چابک' : 'Swift Fox'}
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
              <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                {mascotFeedbackText || t.sections.gamesSub}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center justify-end gap-2">
            <div
              dir="ltr"
              className="text-xs font-bold text-amber-800 dark:text-amber-300 tabular-nums bg-white/90 dark:bg-purple-950/80 border border-amber-300/80 dark:border-amber-600/50 rounded-xl px-3.5 py-1.5 shadow-2xs whitespace-nowrap"
            >
              Streak: {streak}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {(
          [
            { id: 'mixed', label: t.tabs.games.mixed },
            { id: 'exam', label: `🎓 ${t.tabs.games.exam}` },
            { id: 'scramble', label: t.tabs.games.scramble },
            { id: 'listening', label: t.tabs.games.listening },
            { id: 'vocab', label: t.tabs.games.vocab },
            { id: 'cloze', label: t.tabs.games.cloze },
            { id: 'typing', label: t.tabs.games.typing },
            { id: 'grammar', label: t.tabs.games.grammar },
            { id: 'verb', label: t.tabs.games.verb },
            { id: 'match', label: t.tabs.games.match },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => resetQuiz(item.id)}
            className={`min-h-[42px] px-2 sm:px-3 py-2 rounded-xl border text-xs font-semibold transition-all text-center flex items-center justify-center whitespace-nowrap ${
              mode === item.id
                ? item.id === 'exam'
                  ? 'bg-gradient-to-r from-amber-500 to-purple-700 text-white border-amber-500 shadow-xs'
                  : 'bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white border-purple-700 shadow-xs'
                : 'bg-white dark:bg-[#17112E] border-purple-200 dark:border-purple-800 text-purple-950 dark:text-purple-100 hover:border-purple-500 hover:bg-purple-50/70 dark:hover:bg-[#1E1638]'
            }`}
          >
            <span className="truncate">{item.label}</span>
          </button>
        ))}
      </div>

      {mode === 'exam' && !examStarted ? (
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
                onClick={handleStartExam}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-700 via-violet-600 to-amber-600 hover:opacity-95 text-white px-5 py-2.5 text-sm font-bold shadow-sm"
              >
                <Award className="h-4 w-4" />
                <span>
                  {uiLang === 'fa'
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
              <button
                type="button"
                onClick={() => resetQuiz('match')}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 px-3 py-1.5 text-xs hover:bg-purple-50 dark:hover:bg-purple-950/60"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.common.startOver}</span>
              </button>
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

          {/* Assembled Sentence Drop Zone */}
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

          {/* Scrambled Word Tile Bank */}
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
                    <span>{t.common.showTranslation}</span>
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
  );
};
