import type { GrammarLesson, VerbEntry, VocabItem } from '../types';

export interface WordSudokuToken {
  es: string;
  fa: string;
}

export interface WordSudokuPuzzle {
  id: string;
  themeId: string;
  themeTitleFa: string;
  themeTitleEs: string;
  categoryLabelFa: string;
  tokens: WordSudokuToken[];
  solution: number[][];
  givens: (number | null)[][];
}

export type CrosswordDirection = 'across' | 'down';

export interface CrosswordEntry {
  number: number;
  direction: CrosswordDirection;
  row: number;
  col: number;
  answer: string; // Uppercase normalized letters (A-Z + Ñ)
  displayEs: string; // Original Spanish with accents
  clueFa: string;
  categoryFa: string;
}

export interface CrosswordPuzzle {
  id: string;
  titleFa: string;
  rows: number;
  cols: number;
  solutionGrid: (string | null)[][];
  numberGrid: (number | null)[][];
  entries: CrosswordEntry[];
}

function seededRand(seed: number): () => number {
  let state = (seed + 1) * 1664525 + 1013904223;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function shuffleWithRand<T>(arr: T[], rand: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const STATIC_SUDOKU_THEMES: Array<{
  id: string;
  themeTitleFa: string;
  themeTitleEs: string;
  categoryLabelFa: string;
  tokens: WordSudokuToken[];
}> = [
  {
    id: 'ser',
    themeTitleFa: 'سودوکوی فعل ذاتی Ser (زمان حال)',
    themeTitleEs: 'Presente de Ser',
    categoryLabelFa: 'گرامر و صرف فعل',
    tokens: [
      { es: 'soy', fa: 'من هستم' },
      { es: 'eres', fa: 'تو هستی' },
      { es: 'es', fa: 'او / آن است' },
      { es: 'somos', fa: 'ما هستیم' },
    ],
  },
  {
    id: 'estar',
    themeTitleFa: 'سودوکوی فعل حالتی Estar (مکان و حال)',
    themeTitleEs: 'Presente de Estar',
    categoryLabelFa: 'گرامر و صرف فعل',
    tokens: [
      { es: 'estoy', fa: 'من هستم (الان/مکان)' },
      { es: 'estás', fa: 'تو هستی (الان/مکان)' },
      { es: 'está', fa: 'او/آن هست (مکان)' },
      { es: 'están', fa: 'آن‌ها هستند' },
    ],
  },
  {
    id: 'articles',
    themeTitleFa: 'سودوکوی حروف تعریف اسپانیایی',
    themeTitleEs: 'Artículos definidos',
    categoryLabelFa: 'گرامر پایه',
    tokens: [
      { es: 'el', fa: 'مذکر مفرد' },
      { es: 'la', fa: 'مؤنث مفرد' },
      { es: 'los', fa: 'مذکر جمع' },
      { es: 'las', fa: 'مؤنث جمع' },
    ],
  },
  {
    id: 'tener',
    themeTitleFa: 'سودوکوی فعل داشتن (Tener)',
    themeTitleEs: 'Presente de Tener',
    categoryLabelFa: 'صرف افعال پرکاربرد',
    tokens: [
      { es: 'tengo', fa: 'من دارم' },
      { es: 'tienes', fa: 'تو داری' },
      { es: 'tiene', fa: 'او دارد' },
      { es: 'tenemos', fa: 'ما داریم' },
    ],
  },
  {
    id: 'interrogatives',
    themeTitleFa: 'سودوکوی پرسش‌واژه‌های اسپانیایی',
    themeTitleEs: 'Interrogativos clave',
    categoryLabelFa: 'ساخت سؤال',
    tokens: [
      { es: 'qué', fa: 'چه / چه چیزی' },
      { es: 'dónde', fa: 'کجا' },
      { es: 'cuándo', fa: 'کِی / چه زمانی' },
      { es: 'quién', fa: 'چه کسی' },
    ],
  },
  {
    id: 'prepositions',
    themeTitleFa: 'سودوکوی حروف اضافه پرکاربرد',
    themeTitleEs: 'Preposiciones básicas',
    categoryLabelFa: 'ساختار جمله',
    tokens: [
      { es: 'con', fa: 'با' },
      { es: 'sin', fa: 'بدون' },
      { es: 'para', fa: 'برای / به‌قصد' },
      { es: 'entre', fa: 'بین / میان' },
    ],
  },
  {
    id: 'time-adverbs',
    themeTitleFa: 'سودوکوی قیدهای زمان در اسپانیایی',
    themeTitleEs: 'Expresiones de tiempo',
    categoryLabelFa: 'واژگان و گرامر',
    tokens: [
      { es: 'hoy', fa: 'امروز' },
      { es: 'ayer', fa: 'دیروز' },
      { es: 'mañana', fa: 'فردا' },
      { es: 'ahora', fa: 'الان' },
    ],
  },
  {
    id: 'ir',
    themeTitleFa: 'سودوکوی فعل رفتن (Ir)',
    themeTitleEs: 'Presente de Ir',
    categoryLabelFa: 'صرف فعل بی‌قاعده',
    tokens: [
      { es: 'voy', fa: 'من می‌روم' },
      { es: 'vas', fa: 'تو می‌روی' },
      { es: 'va', fa: 'او می‌رود' },
      { es: 'vamos', fa: 'ما می‌رویم' },
    ],
  },
];

export function countSudokuSolutions(givens: (number | null)[][], limit = 2): number {
  const board = givens.map((row) => [...row]);
  let solutions = 0;

  const candidatesAt = (row: number, col: number): number[] => {
    const used = new Set<number>();
    for (let index = 0; index < 4; index++) {
      const rowValue = board[row][index];
      const colValue = board[index][col];
      if (rowValue !== null) used.add(rowValue);
      if (colValue !== null) used.add(colValue);
    }
    const boxRow = Math.floor(row / 2) * 2;
    const boxCol = Math.floor(col / 2) * 2;
    for (let r = boxRow; r < boxRow + 2; r++) {
      for (let c = boxCol; c < boxCol + 2; c++) {
        const value = board[r][c];
        if (value !== null) used.add(value);
      }
    }
    return [0, 1, 2, 3].filter((value) => !used.has(value));
  };

  const solve = () => {
    if (solutions >= limit) return;
    let bestCell: [number, number] | null = null;
    let bestCandidates: number[] | null = null;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (board[row][col] !== null) continue;
        const candidates = candidatesAt(row, col);
        if (candidates.length === 0) return;
        if (!bestCandidates || candidates.length < bestCandidates.length) {
          bestCell = [row, col];
          bestCandidates = candidates;
        }
      }
    }
    if (!bestCell || !bestCandidates) {
      solutions++;
      return;
    }
    const [row, col] = bestCell;
    for (const value of bestCandidates) {
      board[row][col] = value;
      solve();
      board[row][col] = null;
      if (solutions >= limit) return;
    }
  };

  solve();
  return solutions;
}

export function buildWordSudokuPuzzle(
  vocab: VocabItem[],
  verbs: VerbEntry[],
  seed = 0,
  prioritizeInput = false,
  excludeThemeIds: string[] = []
): WordSudokuPuzzle {
  const rand = seededRand(seed);

  const verbThemes: typeof STATIC_SUDOKU_THEMES = [];
  const tenseOptions = ['Presente', 'Pretérito Indefinido', 'Pretérito Imperfecto'] as const;
  // Mine every available verb across multiple tenses for broad non-repeating variety
  for (const v of verbs) {
    for (const tenseName of tenseOptions) {
      const forms = v.tenses[tenseName] || [];
      if (forms.length >= 4) {
        const candidateTokens: WordSudokuToken[] = [forms[0], forms[1], forms[2], forms[3]].map(
          (f) => ({
            es: f.form.split('/')[0].trim(),
            fa: f.translationFa,
          })
        );
        const uniqueEs = new Set(candidateTokens.map((t) => t.es.toLowerCase()));
        if (uniqueEs.size === 4 && candidateTokens.every((t) => t.es.length <= 11)) {
          const shortTense = tenseName === 'Presente' ? 'Presente' : tenseName === 'Pretérito Indefinido' ? 'Indefinido' : 'Imperfecto';
          verbThemes.push({
            id: `verb-${v.infinitive}-${shortTense}`,
            themeTitleFa: `سودوکوی صرف فعل «${v.infinitive}» (${v.translationFa})`,
            themeTitleEs: `${shortTense}: ${v.infinitive}`,
            categoryLabelFa: 'صرف افعال',
            tokens: candidateTokens,
          });
        }
      }
    }
  }

  // Add multiple clean single-word vocab theme sets across chunks
  const vocabThemes: typeof STATIC_SUDOKU_THEMES = [];
  const singleVocab = shuffleWithRand(
    vocab.filter((v) => /^[a-záéíóúüñ]+$/i.test(v.es.trim()) && v.es.trim().length <= 10),
    seededRand(seed * 13 + 7)
  );
  const maxVocabThemes = Math.min(12, Math.floor(singleVocab.length / 4));
  for (let i = 0; i < maxVocabThemes; i++) {
    const slice = singleVocab.slice(i * 4, i * 4 + 4);
    if (slice.length === 4 && new Set(slice.map((w) => w.es.toLowerCase())).size === 4) {
      const tokenKey = slice.map((w) => w.es.toLowerCase()).sort().join('_');
      vocabThemes.push({
        id: `vocab-${tokenKey}`,
        themeTitleFa: `سودوکوی واژگان منتخب (${slice[0].level})`,
        themeTitleEs: `Vocabulario ${slice[0].level}`,
        categoryLabelFa: 'واژگان اسپانیا',
        tokens: slice.map((w) => ({ es: w.es.trim(), fa: w.fa })),
      });
    }
  }

  const allThemes: typeof STATIC_SUDOKU_THEMES = prioritizeInput
    ? [...vocabThemes, ...verbThemes, ...STATIC_SUDOKU_THEMES]
    : [...STATIC_SUDOKU_THEMES, ...verbThemes, ...vocabThemes];

  const excludedSet = new Set(excludeThemeIds);
  const unseenThemes = allThemes.filter((theme) => !excludedSet.has(theme.id));
  const candidateThemes = unseenThemes.length > 0 ? unseenThemes : allThemes;
  const chosenTheme = candidateThemes[Math.abs(seed) % candidateThemes.length];

  // Valid 4x4 Latin square where every row, column, and 2x2 sub-box has 0, 1, 2, 3
  let grid = [
    [0, 1, 2, 3],
    [2, 3, 0, 1],
    [1, 0, 3, 2],
    [3, 2, 1, 0],
  ];

  const symbolPerm = shuffleWithRand([0, 1, 2, 3], rand);
  grid = grid.map((row) => row.map((v) => symbolPerm[v]));

  // Preserve 2x2 boxes: swap within top/bottom bands and swap bands
  if (rand() > 0.5) [grid[0], grid[1]] = [grid[1], grid[0]];
  if (rand() > 0.5) [grid[2], grid[3]] = [grid[3], grid[2]];
  if (rand() > 0.5) {
    [grid[0], grid[2]] = [grid[2], grid[0]];
    [grid[1], grid[3]] = [grid[3], grid[1]];
  }
  const colOrder = [0, 1, 2, 3];
  if (rand() > 0.5) [colOrder[0], colOrder[1]] = [colOrder[1], colOrder[0]];
  if (rand() > 0.5) [colOrder[2], colOrder[3]] = [colOrder[3], colOrder[2]];
  if (rand() > 0.5) {
    [colOrder[0], colOrder[2]] = [colOrder[2], colOrder[0]];
    [colOrder[1], colOrder[3]] = [colOrder[3], colOrder[1]];
  }
  grid = grid.map((row) => colOrder.map((c) => row[c]));

  // Pick 6 given positions balanced across rows & boxes
  const masks = [
    [
      [0, 0],
      [0, 3],
      [1, 1],
      [2, 2],
      [3, 0],
      [3, 3],
    ],
    [
      [0, 1],
      [1, 2],
      [1, 0],
      [2, 3],
      [2, 1],
      [3, 2],
    ],
    [
      [0, 2],
      [1, 0],
      [1, 3],
      [2, 0],
      [2, 2],
      [3, 1],
    ],
  ];
  const chosenMask = masks[Math.abs(seed) % masks.length];
  const givens: (number | null)[][] = Array.from({ length: 4 }, () => [null, null, null, null]);
  const givenPositions = new Set<string>();
  for (const [r, c] of chosenMask) {
    givens[r][c] = grid[r][c];
    givenPositions.add(r + ":" + c);
  }

  // Keep the intended puzzle at six clues when possible, but add deterministic
  // extra clues until there is exactly one valid solution for every generated board.
  const remainingPositions = shuffleWithRand(
    Array.from({ length: 16 }, (_, index) => [Math.floor(index / 4), index % 4] as [number, number])
      .filter(([r, c]) => !givenPositions.has(r + ":" + c)),
    rand
  );
  for (const [r, c] of remainingPositions) {
    if (countSudokuSolutions(givens, 2) === 1) break;
    givens[r][c] = grid[r][c];
  }

  if (countSudokuSolutions(givens, 2) !== 1) {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) givens[r][c] = grid[r][c];
    }
  }

  return {
    id: `${chosenTheme.id}-${seed}`,
    themeId: chosenTheme.id,
    themeTitleFa: chosenTheme.themeTitleFa,
    themeTitleEs: chosenTheme.themeTitleEs,
    categoryLabelFa: chosenTheme.categoryLabelFa,
    tokens: chosenTheme.tokens,
    solution: grid,
    givens,
  };
}

export function getSudokuConflicts(board: (number | null)[][]): boolean[][] {
  const conflicts: boolean[][] = Array.from({ length: 4 }, () => [false, false, false, false]);

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const val = board[r][c];
      if (val === null) continue;

      for (let k = 0; k < 4; k++) {
        if (k !== c && board[r][k] === val) {
          conflicts[r][c] = true;
          conflicts[r][k] = true;
        }
        if (k !== r && board[k][c] === val) {
          conflicts[r][c] = true;
          conflicts[k][c] = true;
        }
      }

      const br = Math.floor(r / 2) * 2;
      const bc = Math.floor(c / 2) * 2;
      for (let rr = br; rr < br + 2; rr++) {
        for (let cc = bc; cc < bc + 2; cc++) {
          if ((rr !== r || cc !== c) && board[rr][cc] === val) {
            conflicts[r][c] = true;
            conflicts[rr][cc] = true;
          }
        }
      }
    }
  }

  return conflicts;
}

export function normalizeSpanishCrosswordLetter(input: string): string {
  const ch = input.trim().toUpperCase();
  const map: Record<string, string> = {
    Á: 'A',
    É: 'E',
    Í: 'I',
    Ó: 'O',
    Ú: 'U',
    Ü: 'U',
  };
  return map[ch] || ch;
}

function normalizeWordForCrossword(raw: string): string {
  return raw
    .trim()
    .split('')
    .map(normalizeSpanishCrosswordLetter)
    .join('');
}

interface CrosswordCandidate {
  answer: string;
  displayEs: string;
  clueFa: string;
  categoryFa: string;
}

const CORE_GRAMMAR_CROSSWORD_WORDS: CrosswordCandidate[] = [
  { answer: 'ESTAR', displayEs: 'estar', clueFa: 'فعل «بودن» برای مکان و حالت موقت', categoryFa: 'گرامر' },
  { answer: 'TENGO', displayEs: 'tengo', clueFa: 'من دارم (صرف اول‌شخص tener)', categoryFa: 'صرف فعل' },
  { answer: 'DONDE', displayEs: 'dónde', clueFa: 'پرسش‌واژه به معنی «کجا»', categoryFa: 'گرامر' },
  { answer: 'PORQUE', displayEs: 'porque', clueFa: 'حرف ربط به معنی «زیرا / چون»', categoryFa: 'گرامر' },
  { answer: 'AHORA', displayEs: 'ahora', clueFa: 'قید زمان به معنی «الان / هم‌اکنون»', categoryFa: 'قید زمان' },
  { answer: 'SIEMPRE', displayEs: 'siempre', clueFa: 'قید تکرار به معنی «همیشه»', categoryFa: 'گرامر' },
  { answer: 'NUNCA', displayEs: 'nunca', clueFa: 'قید منفی به معنی «هرگز»', categoryFa: 'گرامر' },
  { answer: 'SOMOS', displayEs: 'somos', clueFa: 'ما هستیم (صرف فعل ser)', categoryFa: 'صرف فعل' },
  { answer: 'TIENE', displayEs: 'tiene', clueFa: 'او دارد (صرف فعل tener)', categoryFa: 'صرف فعل' },
  { answer: 'ENTRE', displayEs: 'entre', clueFa: 'حرف اضافه به معنی «بین / میان»', categoryFa: 'حرف اضافه' },
  { answer: 'HASTA', displayEs: 'hasta', clueFa: 'حرف اضافه به معنی «تا»', categoryFa: 'حرف اضافه' },
  { answer: 'DESDE', displayEs: 'desde', clueFa: 'حرف اضافه به معنی «از (زمان یا مکان)»', categoryFa: 'حرف اضافه' },
  { answer: 'QUIERO', displayEs: 'quiero', clueFa: 'من می‌خواهم (صرف querer)', categoryFa: 'صرف فعل' },
  { answer: 'PUEDO', displayEs: 'puedo', clueFa: 'من می‌توانم (صرف poder)', categoryFa: 'صرف فعل' },
  { answer: 'ELLOS', displayEs: 'ellos', clueFa: 'ضمیر فاعلی «آن‌ها (مذکر/جمع)»', categoryFa: 'ضمیر' },
  { answer: 'USTED', displayEs: 'usted', clueFa: 'شما (محترمانه مفرد در اسپانیایی)', categoryFa: 'ضمیر' },
  { answer: 'MAÑANA', displayEs: 'mañana', clueFa: 'به معنی «فردا» یا «صبح»', categoryFa: 'واژگان' },
  { answer: 'ESPAÑA', displayEs: 'España', clueFa: 'نام کشور اسپانیا', categoryFa: 'فرهنگ' },
  { answer: 'TIEMPO', displayEs: 'tiempo', clueFa: 'به معنی «زمان» یا «آب‌وهوا»', categoryFa: 'واژگان' },
  { answer: 'MADRID', displayEs: 'Madrid', clueFa: 'پایتخت اسپانیا', categoryFa: 'فرهنگ' },
];

export function buildSpanishCrosswordPuzzle(
  vocab: VocabItem[],
  verbs: VerbEntry[],
  grammar: GrammarLesson[],
  seed = 0,
  prioritizeInput = false,
  excludeAnswers: string[] = []
): CrosswordPuzzle {
  const rand = seededRand(seed);
  const candidateMap = new Map<string, CrosswordCandidate>();

  const addCandidate = (displayEs: string, clueFa: string, categoryFa: string) => {
    const cleanEs = displayEs.trim();
    if (!cleanEs || /\s/.test(cleanEs)) return;
    const answer = normalizeWordForCrossword(cleanEs);
    if (!/^[A-ZÑ]{3,8}$/.test(answer)) return;
    if (!candidateMap.has(answer)) {
      candidateMap.set(answer, { answer, displayEs: cleanEs, clueFa, categoryFa });
    }
  };

  for (const v of vocab) {
    addCandidate(v.es, v.fa, v.category || 'واژگان');
  }

  for (const verb of verbs) {
    addCandidate(verb.infinitive, `مصدر فعل: ${verb.translationFa}`, 'مصدر فعل');
    const present = verb.tenses['Presente'] || [];
    for (const form of present.slice(0, 4)) {
      const token = form.form.split('/')[0].trim();
      addCandidate(token, `${form.pronoun} (${verb.infinitive}): ${form.translationFa}`, 'صرف فعل');
    }
  }

  for (const g of grammar) {
    for (const rule of g.rules.slice(0, 2)) {
      const firstWord = rule.formulaEs.split(/\s+/)[0]?.replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]/g, '');
      if (firstWord && firstWord.length >= 4) {
        addCandidate(firstWord, `${rule.meaningFa} (${g.titleFa})`, 'گرامر');
      }
    }
  }

  // Always keep a small curated fallback pool. User-provided vocabulary stays
  // first in priority order, but the crossword can still be generated when a
  // learner has only a few words or their words do not intersect cleanly.
  for (const item of CORE_GRAMMAR_CROSSWORD_WORDS) {
    addCandidate(item.displayEs, item.clueFa, item.categoryFa);
  }

  const orderedRaw = Array.from(candidateMap.values());
  const excludedSet = new Set(excludeAnswers.map((a) => normalizeWordForCrossword(a)));
  const unseenRaw = orderedRaw.filter((c) => !excludedSet.has(c.answer));
  const seenRaw = orderedRaw.filter((c) => excludedSet.has(c.answer));

  const shuffleTier = (items: CrosswordCandidate[]) =>
    prioritizeInput
      ? [
          ...shuffleWithRand(items.slice(0, Math.min(24, items.length)), rand),
          ...shuffleWithRand(items.slice(Math.min(24, items.length)), rand),
        ]
      : shuffleWithRand(items, rand);

  const prioritizedUnseen = unseenRaw.length >= 8 ? shuffleTier(unseenRaw) : [...shuffleTier(unseenRaw), ...shuffleTier(seenRaw)];
  // Keep unseen words first, then favor mid-length words within each freshness tier
  const pool = [
    ...prioritizedUnseen.sort((a, b) => {
      const unseenA = excludedSet.has(a.answer) ? 1 : 0;
      const unseenB = excludedSet.has(b.answer) ? 1 : 0;
      if (unseenA !== unseenB) return unseenA - unseenB;
      const scoreA = a.answer.length >= 4 && a.answer.length <= 7 ? 0 : 1;
      const scoreB = b.answer.length >= 4 && b.answer.length <= 7 ? 0 : 1;
      return scoreA - scoreB;
    }),
  ];

  const GRID_N = 11;
  const board: (string | null)[][] = Array.from({ length: GRID_N }, () =>
    Array(GRID_N).fill(null)
  );

  interface RawPlacement {
    candidate: CrosswordCandidate;
    direction: CrosswordDirection;
    row: number;
    col: number;
  }
  const placements: RawPlacement[] = [];
  const usedAnswers = new Set<string>();

  const canPlace = (
    word: string,
    row: number,
    col: number,
    dir: CrosswordDirection,
    requireIntersection: boolean
  ): number => {
    const dr = dir === 'down' ? 1 : 0;
    const dc = dir === 'across' ? 1 : 0;
    const pr = dir === 'down' ? 0 : 1;
    const pc = dir === 'down' ? 1 : 0;

    if (
      row < 0 ||
      col < 0 ||
      row + dr * (word.length - 1) >= GRID_N ||
      col + dc * (word.length - 1) >= GRID_N
    ) {
      return -1;
    }

    // Cells immediately before start and after end must be empty
    const beforeR = row - dr;
    const beforeC = col - dc;
    if (beforeR >= 0 && beforeC >= 0 && board[beforeR][beforeC] !== null) return -1;

    const afterR = row + dr * word.length;
    const afterC = col + dc * word.length;
    if (afterR < GRID_N && afterC < GRID_N && board[afterR][afterC] !== null) return -1;

    let intersections = 0;
    for (let i = 0; i < word.length; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      const existing = board[r][c];
      if (existing !== null) {
        if (existing !== word[i]) return -1;
        intersections++;
      } else {
        // Ensure no parallel adjacent touches when cell is empty
        const n1r = r - pr;
        const n1c = c - pc;
        const n2r = r + pr;
        const n2c = c + pc;
        if (n1r >= 0 && n1c >= 0 && n1r < GRID_N && n1c < GRID_N && board[n1r][n1c] !== null) {
          return -1;
        }
        if (n2r >= 0 && n2c >= 0 && n2r < GRID_N && n2c < GRID_N && board[n2r][n2c] !== null) {
          return -1;
        }
      }
    }

    // Also prevent exact overlap with another placement of the same direction
    for (const p of placements) {
      if (p.direction === dir && dir === 'across' && p.row === row) {
        const pEnd = p.col + p.candidate.answer.length - 1;
        const wEnd = col + word.length - 1;
        if (!(wEnd + 1 < p.col || col > pEnd + 1)) return -1;
      }
      if (p.direction === dir && dir === 'down' && p.col === col) {
        const pEnd = p.row + p.candidate.answer.length - 1;
        const wEnd = row + word.length - 1;
        if (!(wEnd + 1 < p.row || row > pEnd + 1)) return -1;
      }
    }

    if (requireIntersection && intersections === 0) return -1;
    return intersections;
  };

  const commitPlace = (candidate: CrosswordCandidate, row: number, col: number, dir: CrosswordDirection) => {
    const dr = dir === 'down' ? 1 : 0;
    const dc = dir === 'across' ? 1 : 0;
    for (let i = 0; i < candidate.answer.length; i++) {
      board[row + dr * i][col + dc * i] = candidate.answer[i];
    }
    placements.push({ candidate, direction: dir, row, col });
    usedAnswers.add(candidate.answer);
  };

  // Place first anchor word near center
  const firstAnchor =
    pool.find((c) => c.answer.length >= 5 && c.answer.length <= 7) || pool[0];
  if (firstAnchor) {
    const startCol = Math.max(1, Math.floor((GRID_N - firstAnchor.answer.length) / 2));
    commitPlace(firstAnchor, Math.floor(GRID_N / 2), startCol, 'across');
  }

  // Place up to 5 more intersecting words alternating/preferring balanced across & down
  const TARGET_WORDS = 6;
  for (let pass = 0; pass < 2 && placements.length < TARGET_WORDS; pass++) {
    for (const cand of pool) {
      if (placements.length >= TARGET_WORDS) break;
      if (usedAnswers.has(cand.answer)) continue;

      let best: { row: number; col: number; dir: CrosswordDirection; score: number } | null = null;

      for (const dir of ['down', 'across'] as const) {
        for (let r = 0; r < GRID_N; r++) {
          for (let c = 0; c < GRID_N; c++) {
            const inter = canPlace(cand.answer, r, c, dir, true);
            if (inter > 0) {
              const centerDist =
                Math.abs(r - GRID_N / 2) + Math.abs(c - GRID_N / 2);
              const score = inter * 10 - centerDist;
              if (!best || score > best.score) {
                best = { row: r, col: c, dir, score };
              }
            }
          }
        }
      }

      if (best) {
        commitPlace(cand, best.row, best.col, best.dir);
      }
    }
  }

  // Crop to tight bounding box
  let minR = GRID_N;
  let maxR = -1;
  let minC = GRID_N;
  let maxC = -1;
  for (let r = 0; r < GRID_N; r++) {
    for (let c = 0; c < GRID_N; c++) {
      if (board[r][c] !== null) {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }

  if (maxR < minR || maxC < minC) {
    minR = 0;
    maxR = 0;
    minC = 0;
    maxC = 0;
  }

  const rows = maxR - minR + 1;
  const cols = maxC - minC + 1;
  const solutionGrid: (string | null)[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => board[minR + r][minC + c])
  );
  const numberGrid: (number | null)[][] = Array.from({ length: rows }, () =>
    Array(cols).fill(null)
  );

  // Number cells top-to-bottom, left-to-right
  const croppedPlacements = placements
    .map((p) => ({
      ...p,
      row: p.row - minR,
      col: p.col - minC,
    }))
    .sort((a, b) => (a.row !== b.row ? a.row - b.row : a.col - b.col));

  const startNumMap = new Map<string, number>();
  let nextNum = 1;
  for (const p of croppedPlacements) {
    const key = `${p.row}:${p.col}`;
    if (!startNumMap.has(key)) {
      startNumMap.set(key, nextNum);
      numberGrid[p.row][p.col] = nextNum;
      nextNum++;
    }
  }

  const entries: CrosswordEntry[] = croppedPlacements.map((p) => ({
    number: startNumMap.get(`${p.row}:${p.col}`) || 1,
    direction: p.direction,
    row: p.row,
    col: p.col,
    answer: p.candidate.answer,
    displayEs: p.candidate.displayEs,
    clueFa: p.candidate.clueFa,
    categoryFa: p.candidate.categoryFa,
  }));

  return {
    id: `crossword-${seed}-${entries.length}`,
    titleFa: 'جدول کلمات متقاطع گرامر و واژگان',
    rows,
    cols,
    solutionGrid,
    numberGrid,
    entries,
  };
}
