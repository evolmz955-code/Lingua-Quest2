import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExamDeck,
  buildGameDeck,
  buildMatchPairs,
  buildScrambleItems,
  checkTypedAnswer,
  createClozePrompt,
  normalizeSpanishWord,
  parseBulkDialogue,
  scoreGameRound,
  tokenizeSpanishParagraph,
  validateDialogueDraft,
} from './linguaLogic';
import { conjugateSpanishOffline } from './spanishConjugator';
import { INITIAL_GRAMMAR_LESSONS, INITIAL_VERBS, INITIAL_VOCAB } from '../data/curriculum';

test('normalizeSpanishWord strips Spanish punctuation and accents stay intact', () => {
  assert.equal(normalizeSpanishWord('¡Hola!'), 'hola');
  assert.equal(normalizeSpanishWord('¿Cómo?'), 'cómo');
  assert.equal(normalizeSpanishWord('café,'), 'café');
  assert.equal(normalizeSpanishWord('«mañana»'), 'mañana');
});

test('tokenizeSpanishParagraph preserves whitespace and identifies clickable Spanish words', () => {
  const tokens = tokenizeSpanishParagraph('¡Buenos días, amigo!');
  const wordTokens = tokens.filter((t) => t.isWord).map((t) => t.clean);
  assert.deepEqual(wordTokens, ['buenos', 'días', 'amigo']);
});

test('createClozePrompt replaces whole words cleanly without touching substrings inside longer words', () => {
  assert.equal(
    createClozePrompt({
      spanish: 'a',
      persian: 'به',
      example: 'Mañana voy a Madrid.',
    }),
    'Mañana voy _______ Madrid.'
  );
  assert.equal(
    createClozePrompt({
      spanish: 'desayunar',
      persian: 'صبحانه خوردن',
      example: 'Quiero salir pronto.',
    }),
    'معنی فارسی: صبحانه خوردن · _______'
  );
});

test('checkTypedAnswer handles exact and accent-tolerant Spanish matches', () => {
  assert.deepEqual(checkTypedAnswer('mañana', 'mañana'), { exact: true, relaxedMatch: true });
  assert.deepEqual(checkTypedAnswer('cafe', 'café'), { exact: false, relaxedMatch: true });
  assert.deepEqual(checkTypedAnswer('libro', 'mesa'), { exact: false, relaxedMatch: false });
});

test('conjugateSpanishOffline handles regular and irregular verbs across all 8 tenses', () => {
  assert.deepEqual(conjugateSpanishOffline('hablar', 'Presente'), [
    'hablo',
    'hablas',
    'habla',
    'hablamos',
    'habláis',
    'hablan',
  ]);
  assert.deepEqual(conjugateSpanishOffline('ser', 'Pretérito Indefinido'), [
    'fui',
    'fuiste',
    'fue',
    'fuimos',
    'fuisteis',
    'fueron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('tener', 'Condicional Simple'), [
    'tendría',
    'tendrías',
    'tendría',
    'tendríamos',
    'tendríais',
    'tendrían',
  ]);
  assert.deepEqual(conjugateSpanishOffline('escribir', 'Pretérito Perfecto'), [
    'he escrito',
    'has escrito',
    'ha escrito',
    'hemos escrito',
    'habéis escrito',
    'han escrito',
  ]);
  assert.equal(conjugateSpanishOffline('ir', 'Imperativo')[1], 've');
});

test('buildVerbTenseExample produces single Spanish and Persian example sentence per tense', async () => {
  const { buildOfflineVerbEntry, buildVerbTenseExample } = await import('./spanishConjugator');
  const hablar = INITIAL_VERBS.find((v) => v.infinitive === 'hablar')!;
  const coreEx = buildVerbTenseExample(hablar, 'Futuro Simple');
  assert.ok(coreEx.es.includes('hablar') || coreEx.es.includes('habl'));
  assert.ok(coreEx.fa.length > 4);

  const custom = buildOfflineVerbEntry('escribir', 'نوشتن');
  const customEx = buildVerbTenseExample(custom, 'Presente');
  assert.ok(customEx.es.includes('escribo'));
  assert.ok(customEx.fa.length > 4);
});

test('buildGameDeck builds mixed, listening, and cloze questions with valid answers', () => {
  const deck = buildGameDeck({
    vocab: INITIAL_VOCAB,
    grammar: INITIAL_GRAMMAR_LESSONS,
    verbs: INITIAL_VERBS,
    mode: 'mixed',
    limit: 12,
    seed: 0,
  });
  assert.equal(deck.length, 12);
  for (const q of deck) {
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    assert.ok(q.speakText.length > 0);
  }

  const kinds = new Set(deck.map((q) => q.kind));
  assert.ok(kinds.has('vocab'), 'mixed deck must include vocab');
  assert.ok(kinds.has('grammar'), 'mixed deck must include grammar');
  assert.ok(kinds.has('verb'), 'mixed deck must include verb');

  const rotatedDeck = buildGameDeck({
    vocab: INITIAL_VOCAB,
    grammar: INITIAL_GRAMMAR_LESSONS,
    verbs: INITIAL_VERBS,
    mode: 'mixed',
    limit: 12,
    seed: 1,
  });
  assert.notEqual(rotatedDeck[0].id, deck[0].id);

  const clozeDeck = buildGameDeck({
    vocab: INITIAL_VOCAB,
    grammar: INITIAL_GRAMMAR_LESSONS,
    verbs: INITIAL_VERBS,
    mode: 'cloze',
    limit: 6,
  });
  assert.equal(clozeDeck.length, 6);
  assert.ok(clozeDeck.every((q) => q.promptEs.includes('_______')));

  const listeningDeck = buildGameDeck({
    vocab: INITIAL_VOCAB,
    grammar: INITIAL_GRAMMAR_LESSONS,
    verbs: INITIAL_VERBS,
    mode: 'listening',
    limit: 5,
  });
  assert.equal(listeningDeck.length, 5);
  assert.ok(listeningDeck.every((q) => q.kind === 'listening' && q.speakText.length > 0));
});

test('buildExamDeck generates targeted exams by CEFR level or specific grammar lesson', () => {
  const a1Exam = buildExamDeck({
    vocab: INITIAL_VOCAB,
    grammar: INITIAL_GRAMMAR_LESSONS,
    verbs: INITIAL_VERBS,
    scopeType: 'level',
    level: 'A1',
    questionCount: 8,
  });
  assert.equal(a1Exam.length, 8);
  assert.ok(a1Exam.every((q) => q.correctIndex >= 0 && q.correctIndex < q.options.length));

  const targetLesson = INITIAL_GRAMMAR_LESSONS[0];
  const grExam = buildExamDeck({
    vocab: INITIAL_VOCAB,
    grammar: INITIAL_GRAMMAR_LESSONS,
    verbs: INITIAL_VERBS,
    scopeType: 'grammar',
    grammarLessonId: targetLesson.id,
    questionCount: 6,
  });
  assert.equal(grExam.length, 6);
  assert.ok(grExam[0].id.includes(targetLesson.id));
  assert.ok(grExam.every((q) => q.correctIndex >= 0 && q.correctIndex < q.options.length));
});

test('buildScrambleItems generates scrambled token arrays distinct from target sentence order', () => {
  const items = buildScrambleItems(INITIAL_VOCAB, 5, 0);
  assert.equal(items.length, 5);
  for (const item of items) {
    assert.ok(item.tokens.length >= 4);
    assert.equal(item.scrambledTokens.length, item.tokens.length);
    assert.notEqual(item.scrambledTokens.join(' '), item.tokens.join(' '));
  }
});

test('parseBulkDialogue detects speaker labels, alternates unlabeled lines, and extracts translations', () => {
  const lines = parseBulkDialogue(
    `Carlos: Hola Lucía, ¿qué tal? | سلام لوسیا، چطوری؟\nLucía: ¡Muy bien! ¿Vamos al café?\nمرد: بله حتماً، بریم\nGracias`
  );
  assert.equal(lines.length, 4);
  assert.equal(lines[0].speaker, 'male');
  assert.equal(lines[0].textEs, 'Hola Lucía, ¿qué tal?');
  assert.equal(lines[0].textFa, 'سلام لوسیا، چطوری؟');
  assert.equal(lines[1].speaker, 'female');
  assert.equal(lines[1].textEs, '¡Muy bien! ¿Vamos al café?');
  assert.equal(lines[2].speaker, 'male');
  assert.equal(lines[3].speaker, 'female');
  assert.equal(lines[3].textEs, 'Gracias');

  const inlineLines = parseBulkDialogue('Carlos: Hola Lucía. Lucía: ¿Qué tal, Carlos?');
  assert.equal(inlineLines.length, 2);
  assert.equal(inlineLines[0].speaker, 'male');
  assert.equal(inlineLines[0].textEs, 'Hola Lucía.');
  assert.equal(inlineLines[1].speaker, 'female');
  assert.equal(inlineLines[1].textEs, '¿Qué tal, Carlos?');

  const paragraphLines = parseBulkDialogue('¿Dónde está el museo? Está cerca de la plaza. ¡Muchas gracias!');
  assert.equal(paragraphLines.length, 3);
  assert.equal(paragraphLines[0].speaker, 'male');
  assert.equal(paragraphLines[1].speaker, 'female');
  assert.equal(paragraphLines[2].speaker, 'male');
});

test('buildMatchPairs returns exact requested count and rotates by seed', () => {
  const pairs0 = buildMatchPairs(INITIAL_VOCAB, 5, 0);
  const pairs1 = buildMatchPairs(INITIAL_VOCAB, 5, 1);
  assert.equal(pairs0.length, 5);
  assert.equal(pairs1.length, 5);
  assert.ok(pairs0[0].es && pairs0[0].fa);
  assert.notEqual(pairs0[0].id, pairs1[0].id);
});

test('scoreGameRound calculates accuracy and XP properly', () => {
  const res = scoreGameRound(7, 8, 4);
  assert.equal(res.accuracy, 88);
  assert.equal(res.xpEarned, 7 * 15 + 4 * 5);
  assert.equal(res.badgeFa, 'پیشرفت عالی');
});

test('validateDialogueDraft enforces title and at least two Spanish lines', () => {
  assert.equal(validateDialogueDraft('', []).valid, false);
  assert.equal(
    validateDialogueDraft('در فرودگاه', [
      { id: '1', speaker: 'male', textEs: 'Hola', textFa: 'سلام' },
    ]).valid,
    false
  );
  assert.equal(
    validateDialogueDraft('در فرودگاه', [
      { id: '1', speaker: 'male', textEs: 'Hola, ¿dónde está la puerta cuatro?', textFa: 'سلام' },
      { id: '2', speaker: 'female', textEs: 'Está al final del pasillo.', textFa: 'انتهای راهرو است.' },
    ]).valid,
    true
  );
});

test('trilingual i18n returns proper direction and populated keys for fa, en, and es', async () => {
  const { getUiStrings } = await import('./i18n');
  const fa = getUiStrings('fa');
  const en = getUiStrings('en');
  const es = getUiStrings('es');

  assert.equal(fa.dir, 'rtl');
  assert.equal(en.dir, 'ltr');
  assert.equal(es.dir, 'ltr');

  for (const dict of [fa, en, es]) {
    assert.ok(dict.home.heroTitle.length > 10);
    assert.ok(dict.nav.homeShort.length > 0);
    assert.ok(dict.nav.gamesShort.length > 0);
    assert.ok(dict.nav.libraryShort.length > 0);
    assert.ok(dict.controls.soundOn.length > 0);
    assert.ok(dict.controls.soundOff.length > 0);
  }
});

test('SFX mute toggle safely toggles state and never throws without browser AudioContext', async () => {
  const { isSfxEnabled, playSfx, setSfxEnabled } = await import('./soundEffects');
  assert.equal(setSfxEnabled(false), false);
  assert.equal(isSfxEnabled(), false);
  assert.equal(playSfx('correct'), false);

  assert.equal(setSfxEnabled(true), true);
  assert.equal(isSfxEnabled(), true);
  assert.equal(playSfx('fanfare'), false);
});

test('offline voice gender mapping and strict es-ES male/female voice selection work reliably', async () => {
  const {
    isExplicitOfflineVoice,
    OFFLINE_FEMALE_VOICE_ID,
    OFFLINE_MALE_VOICE_ID,
    pickGenderedSpeechVoice,
    resolveVoiceGender,
  } = await import('./offlineVoices');

  assert.equal(resolveVoiceGender('Puck'), 'male');
  assert.equal(resolveVoiceGender('Charon'), 'male');
  assert.equal(resolveVoiceGender(OFFLINE_MALE_VOICE_ID), 'male');
  assert.equal(resolveVoiceGender('Kore'), 'female');
  assert.equal(resolveVoiceGender('Zephyr'), 'female');
  assert.equal(resolveVoiceGender(OFFLINE_FEMALE_VOICE_ID), 'female');

  assert.equal(isExplicitOfflineVoice(OFFLINE_MALE_VOICE_ID), true);
  assert.equal(isExplicitOfflineVoice(OFFLINE_FEMALE_VOICE_ID), true);
  assert.equal(isExplicitOfflineVoice('Kore'), false);

  const mockVoices = [
    { name: 'Paulina', lang: 'es-MX' },
    { name: 'Microsoft Helena - Spanish (Spain)', lang: 'es-ES' },
    { name: 'Microsoft Pablo - Spanish (Spain)', lang: 'es-ES' },
    { name: 'Google US English', lang: 'en-US' },
  ];

  assert.equal(pickGenderedSpeechVoice(mockVoices, 'female')?.name, 'Microsoft Helena - Spanish (Spain)');
  assert.equal(pickGenderedSpeechVoice(mockVoices, 'male')?.name, 'Microsoft Pablo - Spanish (Spain)');
  assert.equal(pickGenderedSpeechVoice([{ name: 'Paulina', lang: 'es-MX' }], 'male'), null);
});

test('resolveUserLevel, pickDailyWord, and pickDailyGrammar adapt cleanly to CEFR level and learned items', async () => {
  const { resolveUserLevel, pickDailyWord, pickDailyGrammar } = await import('./linguaLogic');

  assert.equal(resolveUserLevel(undefined, 0), 'A1');
  assert.equal(resolveUserLevel(undefined, 250), 'A2');
  assert.equal(resolveUserLevel(undefined, 600), 'B1');
  assert.equal(resolveUserLevel(undefined, 1100), 'B2');
  assert.equal(resolveUserLevel('B2', 10), 'B2');

  const wordA1 = pickDailyWord(INITIAL_VOCAB, 'A1', [], '2026-12-12');
  assert.ok(wordA1);
  assert.equal(wordA1.level, 'A1');

  const grammarB1 = pickDailyGrammar(INITIAL_GRAMMAR_LESSONS, 'B1', [], '2026-12-12');
  assert.ok(grammarB1);
  assert.equal(grammarB1.level, 'B1');
});

test('buildWordSudokuPuzzle and buildSpanishCrosswordPuzzle produce structurally valid grids', async () => {
  const { buildWordSudokuPuzzle, buildSpanishCrosswordPuzzle } = await import('./wordPuzzleLogic');

  for (let seed = 0; seed < 4; seed++) {
    const sudoku = buildWordSudokuPuzzle(INITIAL_VOCAB, INITIAL_VERBS, seed, seed % 2 === 1);
    assert.equal(sudoku.tokens.length, 4);
    assert.equal(sudoku.solution.length, 4);
    assert.equal(sudoku.givens.length, 4);
    for (let r = 0; r < 4; r++) {
      assert.equal(sudoku.solution[r].length, 4);
      assert.equal(new Set(sudoku.solution[r]).size, 4);
    }

    const cw = buildSpanishCrosswordPuzzle(
      INITIAL_VOCAB,
      INITIAL_VERBS,
      INITIAL_GRAMMAR_LESSONS,
      seed,
      seed % 2 === 1
    );
    assert.ok(cw.entries.length >= 3);
    assert.equal(cw.solutionGrid.length, cw.rows);
    for (let r = 0; r < cw.rows; r++) {
      assert.equal(cw.solutionGrid[r].length, cw.cols);
    }
  }
});

test('buildWidgetCards selects daily word & grammar cards matching the requested CEFR level', async () => {
  const { buildWidgetCards } = await import('./flashcardWidget');

  const mixed = buildWidgetCards({
    vocab: INITIAL_VOCAB,
    grammar: INITIAL_GRAMMAR_LESSONS,
    userLevel: 'A2',
    source: 'daily_mixed',
    dateKey: '2026-12-12',
  });
  assert.ok(mixed.length >= 2);
  assert.ok(mixed.some((c) => c.tag?.startsWith('کلمه امروز')));
  assert.ok(mixed.some((c) => c.tag?.startsWith('گرامر امروز')));
});

test('word sudoku clues define one valid solution and Spanish crossword entries match their grid', async () => {
  const {
    buildWordSudokuPuzzle,
    buildSpanishCrosswordPuzzle,
    getSudokuConflicts,
    normalizeSpanishCrosswordLetter,
  } = await import('./wordPuzzleLogic');

  const countSolutions = (givens: (number | null)[][]): number => {
    const board = givens.map((row) => [...row]);
    let solutions = 0;

    const canPlace = (r: number, c: number, value: number): boolean => {
      if (board[r].some((cell) => cell === value)) return false;
      if (board.some((row) => row[c] === value)) return false;
      const boxRow = Math.floor(r / 2) * 2;
      const boxCol = Math.floor(c / 2) * 2;
      for (let rr = boxRow; rr < boxRow + 2; rr++) {
        for (let cc = boxCol; cc < boxCol + 2; cc++) {
          if (board[rr][cc] === value) return false;
        }
      }
      return true;
    };

    const solve = (): void => {
      if (solutions > 1) return;
      let target: [number, number] | null = null;
      let targetOptions: number[] = [];
      let fewest = 5;

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (board[r][c] !== null) continue;
          const options = [0, 1, 2, 3].filter((value) => canPlace(r, c, value));
          if (options.length === 0) return;
          if (options.length < fewest) {
            target = [r, c];
            targetOptions = options;
            fewest = options.length;
          }
        }
      }

      if (!target) {
        solutions++;
        return;
      }

      const [r, c] = target;
      for (const value of targetOptions) {
        board[r][c] = value;
        solve();
        board[r][c] = null;
        if (solutions > 1) return;
      }
    };

    solve();
    return solutions;
  };

  for (let seed = 0; seed < 8; seed++) {
    const sudoku = buildWordSudokuPuzzle(
      INITIAL_VOCAB,
      INITIAL_VERBS,
      seed,
      seed % 2 === 1
    );
    assert.equal(countSolutions(sudoku.givens), 1, `seed ${seed} must have one solution`);
    assert.ok(
      getSudokuConflicts(sudoku.solution.map((row) => [...row])).flat().every((value) => !value),
      `seed ${seed} solution must have no row, column, or box conflicts`
    );

    const cw = buildSpanishCrosswordPuzzle(
      INITIAL_VOCAB,
      INITIAL_VERBS,
      INITIAL_GRAMMAR_LESSONS,
      seed,
      seed % 2 === 1
    );
    assert.ok(cw.entries.length >= 3);
    for (const entry of cw.entries) {
      for (let i = 0; i < entry.answer.length; i++) {
        const r = entry.row + (entry.direction === 'down' ? i : 0);
        const c = entry.col + (entry.direction === 'across' ? i : 0);
        assert.equal(cw.solutionGrid[r]?.[c], entry.answer[i]);
      }
    }
  }

  assert.equal(normalizeSpanishCrosswordLetter('á'), 'A');
  assert.equal(normalizeSpanishCrosswordLetter('ü'), 'U');
  assert.equal(normalizeSpanishCrosswordLetter('ñ'), 'Ñ');
});

test('local account registration, persistent session, and password checks work on-device', async (t) => {
  const {
    getCurrentLocalAccount,
    loginLocalAccount,
    logoutLocalAccount,
    registerLocalAccount,
    LocalAccountError,
  } = await import('./localAccount');

  const previousWindow = globalThis.window;
  const memory = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => { memory.set(key, String(value)); },
    removeItem: (key: string) => { memory.delete(key); },
    clear: () => memory.clear(),
    key: (index: number) => Array.from(memory.keys())[index] ?? null,
    get length() { return memory.size; },
  } as Storage;
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage: mockStorage },
  });
  t.after(() => {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: previousWindow,
    });
  });

  const registered = await registerLocalAccount({
    displayName: 'Zara',
    email: 'ZARA@example.com ',
    password: 'FantasyPass123',
    confirmPassword: 'FantasyPass123',
  });
  assert.equal(registered.email, 'zara@example.com');
  assert.equal(getCurrentLocalAccount()?.displayName, 'Zara');

  const savedAccountData = memory.get('lq_local_accounts_v1') || '';
  assert.equal(savedAccountData.includes('FantasyPass123'), false);
  assert.ok(savedAccountData.includes('passwordHash'));

  logoutLocalAccount();
  assert.equal(getCurrentLocalAccount(), null);

  const signedIn = await loginLocalAccount('zara@example.com', 'FantasyPass123');
  assert.equal(signedIn.email, registered.email);
  assert.equal(getCurrentLocalAccount()?.email, registered.email);

  await assert.rejects(
    () => loginLocalAccount('zara@example.com', 'WrongPassword123'),
    (error: unknown) => error instanceof LocalAccountError && error.code === 'WRONG_PASSWORD'
  );
});

test('local account keeps its session across app restarts and only clears it on explicit sign-out', async () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, String(value)); },
    removeItem: (key: string) => { values.delete(key); },
    clear: () => { values.clear(); },
    key: (index: number) => Array.from(values.keys())[index] ?? null,
    get length() { return values.size; },
  };
  const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage: storage },
  });

  try {
    const {
      getCurrentLocalAccount,
      loginLocalAccount,
      logoutLocalAccount,
      registerLocalAccount,
      LocalAccountError,
    } = await import('./localAccount');

    const created = await registerLocalAccount({
      displayName: 'Zara',
      email: 'Zara@example.com',
      password: 'FantasyPass2026',
      confirmPassword: 'FantasyPass2026',
    });

    assert.equal(created.email, 'zara@example.com');
    assert.equal(getCurrentLocalAccount()?.displayName, 'Zara');

    const storedAccounts = JSON.parse(values.get('lq_local_accounts_v1') || '[]') as Array<{
      salt: string;
      passwordHash: string;
    }>;
    assert.equal(storedAccounts.length, 1);
    assert.ok(storedAccounts[0].salt.length > 0);
    assert.ok(storedAccounts[0].passwordHash.length > 0);
    assert.ok(!values.get('lq_local_accounts_v1')?.includes('FantasyPass2026'));
    assert.ok(values.has('lq_local_session_v1'));

    // A fresh App instance reads the same persisted local session on startup.
    assert.equal(getCurrentLocalAccount()?.email, 'zara@example.com');

    await assert.rejects(
      () => loginLocalAccount('zara@example.com', 'WrongPassword2026'),
      (error: unknown) => error instanceof LocalAccountError && error.code === 'WRONG_PASSWORD'
    );

    logoutLocalAccount();
    assert.equal(getCurrentLocalAccount(), null);
    assert.equal(values.has('lq_local_accounts_v1'), true);

    const loggedIn = await loginLocalAccount('ZARA@example.com', 'FantasyPass2026');
    assert.equal(loggedIn.displayName, 'Zara');
    assert.equal(getCurrentLocalAccount()?.email, 'zara@example.com');
  } finally {
    if (oldWindow) {
      Object.defineProperty(globalThis, 'window', oldWindow);
    } else {
      delete (globalThis as typeof globalThis & { window?: unknown }).window;
    }
  }
});
