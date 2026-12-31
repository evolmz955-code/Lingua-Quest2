import type {
  CefrLevel,
  DialogueLine,
  GameQuizItem,
  GrammarLesson,
  MatchPair,
  SentenceScrambleItem,
  VerbEntry,
  VocabItem,
} from '../types';

export interface StoryToken {
  raw: string;
  clean: string;
  isWord: boolean;
}

export function normalizeSpanishWord(input: string): string {
  return input
    .trim()
    .replace(/^[¿¡"'«»(\[\{]+|[?!.,;:"'»)\]\}\u200c]+$/g, '')
    .toLowerCase();
}

export function tokenizeSpanishParagraph(paragraph: string): StoryToken[] {
  if (!paragraph) return [];
  const parts = paragraph.split(/(\s+)/);
  return parts.map((segment) => {
    if (/^\s+$/.test(segment)) {
      return { raw: segment, clean: '', isWord: false };
    }
    const clean = normalizeSpanishWord(segment);
    const hasLetter = /[a-záéíóúüñ]/i.test(clean);
    return {
      raw: segment,
      clean,
      isWord: hasLetter && clean.length > 0,
    };
  });
}

const isWordCharacter = (character: string | undefined): boolean =>
  Boolean(character && /[\p{L}\p{N}\p{M}]/u.test(character));

/**
 * Build a cloze prompt without revealing the target Spanish word.
 * Only replaces complete words/phrases so short words like "a" never blank inside "mañana".
 */
export function createClozePrompt(word: {
  spanish: string;
  persian: string;
  example?: string | null;
} | undefined): string {
  if (!word) return '_______';
  const spanish = word.spanish.trim();
  const example = word.example?.trim() || '';
  const lowerExample = example.toLocaleLowerCase();
  const lowerSpanish = spanish.toLocaleLowerCase();

  let index = lowerSpanish ? lowerExample.indexOf(lowerSpanish) : -1;
  while (index >= 0) {
    const before = index > 0 ? example[index - 1] : undefined;
    const after = example[index + spanish.length];
    if (!isWordCharacter(before) && !isWordCharacter(after)) break;
    index = lowerExample.indexOf(lowerSpanish, index + 1);
  }

  if (!example || !spanish || index < 0) {
    return `معنی فارسی: ${word.persian} · _______`;
  }

  return `${example.slice(0, index)}_______${example.slice(index + spanish.length)}`;
}

export function checkTypedAnswer(input: string, expected: string): {
  exact: boolean;
  relaxedMatch: boolean;
} {
  const norm = (s: string) =>
    s
      .trim()
      .replace(/^[¿¡"'«»]+|[?!.,;:"'»]+$/g, '')
      .replace(/\s+/g, ' ')
      .toLocaleLowerCase();

  const a = norm(input);
  const b = norm(expected);
  if (!a || !b) return { exact: false, relaxedMatch: false };
  if (a === b) return { exact: true, relaxedMatch: true };

  const stripDiacritics = (s: string) =>
    s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  return {
    exact: false,
    relaxedMatch: stripDiacritics(a) === stripDiacritics(b),
  };
}

function rotateList<T>(arr: T[], seed = 0): T[] {
  if (arr.length <= 1 || seed <= 0) return arr;
  const offset = seed % arr.length;
  return [...arr.slice(offset), ...arr.slice(0, offset)];
}

export function seededShuffle<T>(items: T[], seed = 0): T[] {
  const out = [...items];
  let state = (seed >>> 0) || 0x9e3779b9;
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pickFreshSlice<T>(
  items: T[],
  limit: number,
  seed: number,
  getId: (item: T) => string,
  excludeIds?: string[]
): T[] {
  if (items.length === 0 || limit <= 0) return [];
  const excluded = new Set(excludeIds ?? []);
  const fresh = seededShuffle(
    items.filter((item) => !excluded.has(getId(item))),
    seed + 17
  );
  if (fresh.length >= limit) {
    return fresh.slice(0, limit);
  }
  const seen = seededShuffle(
    items.filter((item) => excluded.has(getId(item))),
    seed + 53
  );
  return [...fresh, ...seen].slice(0, limit);
}

export function buildGameDeck(params: {
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  verbs: VerbEntry[];
  mode: 'mixed' | 'vocab' | 'grammar' | 'verb' | 'cloze' | 'listening';
  levels?: CefrLevel[];
  limit?: number;
  seed?: number;
  excludeIds?: string[];
}): GameQuizItem[] {
  const limit = params.limit ?? 8;
  const seed = params.seed ?? 0;
  const excludeSet = new Set(params.excludeIds ?? []);
  const activeLevels =
    params.levels && params.levels.length > 0 && params.levels.length < 4
      ? new Set<CefrLevel>(params.levels)
      : null;
  const filteredVocab = activeLevels
    ? params.vocab.filter((v) => activeLevels.has(v.level))
    : params.vocab;
  const sourceVocab = filteredVocab.length >= 4 ? filteredVocab : params.vocab;
  const filteredGrammar = activeLevels
    ? params.grammar.filter((g) => activeLevels.has(g.level))
    : params.grammar;
  const sourceGrammar = filteredGrammar.length > 0 ? filteredGrammar : params.grammar;

  const prioritizeFresh = (items: GameQuizItem[]): GameQuizItem[] => {
    const fresh = items.filter((item) => !excludeSet.has(item.id));
    if (fresh.length >= limit) return fresh;
    const seen = seededShuffle(
      items.filter((item) => excludeSet.has(item.id)),
      seed + 91
    );
    return [...fresh, ...seen];
  };
  const rotatedVocab = seededShuffle(sourceVocab, seed * 31 + 3);
  const rotatedGrammar = seededShuffle(sourceGrammar, seed * 19 + 7);
  const rotatedVerbs = seededShuffle(params.verbs, seed * 23 + 11);

  const buildClozeItems = (): GameQuizItem[] => {
    const out: GameQuizItem[] = [];
    for (const word of rotatedVocab) {
      const distractors = seededShuffle(params.vocab.filter((v) => v.id !== word.id), seed + word.es.length)
        .slice(0, 3)
        .map((v) => v.es);
      if (distractors.length < 3) continue;
      const options = [word.es, ...distractors];
      const shift = (word.es.length + seed) % options.length;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];
      const promptEs = createClozePrompt({
        spanish: word.es,
        persian: word.fa,
        example: word.exampleEs,
      });
      out.push({
        id: `q-clz-${word.id}`,
        kind: 'vocab',
        level: word.level,
        promptFa: `جای خالی را با واژه درست («${word.fa}») پر کنید:`,
        promptEs,
        speakText: word.exampleEs || word.es,
        translationFa: word.exampleFa || word.fa,
        options: rotated,
        correctIndex: rotated.indexOf(word.es),
        explanationFa: `واژه صحیح «${word.es}» به معنی «${word.fa}» است. جمله کامل: ${word.exampleEs}`,
      });
    }
    return out;
  };

  const buildVocabItems = (): GameQuizItem[] => {
    const out: GameQuizItem[] = [];
    for (const word of rotatedVocab) {
      const distractors = seededShuffle(params.vocab.filter((v) => v.id !== word.id), seed + word.es.length)
        .slice(0, 3)
        .map((v) => v.fa);
      if (distractors.length < 3) continue;
      const options = [word.fa, ...distractors];
      const shift = (word.es.length + seed) % options.length;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];
      const correctIndex = rotated.indexOf(word.fa);
      out.push({
        id: `q-v-${word.id}`,
        kind: 'vocab',
        level: word.level,
        promptFa: 'معنی درست این واژه اسپانیایی چیست؟',
        promptEs: word.es,
        speakText: word.es,
        translationFa: word.fa,
        options: rotated,
        correctIndex,
        explanationFa: `«${word.es}» یعنی «${word.fa}». مثال: ${word.exampleEs}`,
      });
    }
    return out;
  };

  const buildListeningItems = (): GameQuizItem[] => {
    const out: GameQuizItem[] = [];
    for (const word of rotatedVocab) {
      const distractors = seededShuffle(params.vocab.filter((v) => v.id !== word.id), seed + word.es.length + 1)
        .slice(0, 3)
        .map((v) => v.fa);
      if (distractors.length < 3) continue;
      const options = [word.fa, ...distractors];
      const shift = (word.es.length + seed + 1) % options.length;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];
      out.push({
        id: `q-lst-${word.id}`,
        kind: 'listening',
        level: word.level,
        promptFa: 'تلفظ اسپانیایی را گوش دهید و معنی درست آن را انتخاب کنید:',
        promptEs: '🔊 Escucha la pronunciación (es-ES)',
        speakText: word.es,
        translationFa: `${word.es} — ${word.fa}`,
        options: rotated,
        correctIndex: rotated.indexOf(word.fa),
        explanationFa: `کلمه «${word.es}» به معنی «${word.fa}» است.`,
      });
    }
    return out;
  };

  const buildGrammarItems = (): GameQuizItem[] => {
    const out: GameQuizItem[] = [];
    for (const lesson of rotatedGrammar) {
      for (let i = 0; i < lesson.quiz.length; i++) {
        const q = lesson.quiz[i];
        out.push({
          id: `q-g-${lesson.id}-${i}`,
          kind: 'grammar',
          level: lesson.level,
          promptFa: q.questionFa,
          promptEs: q.promptEs,
          speakText: q.promptEs.replace(/___+/g, q.options[q.correctIndex] || ''),
          translationFa: lesson.titleFa,
          options: q.options,
          correctIndex: q.correctIndex,
          explanationFa: q.explanationFa,
        });
      }
    }
    return out;
  };

  const buildVerbItems = (): GameQuizItem[] => {
    const out: GameQuizItem[] = [];
    const tenseKeys = [
      'Presente', 'Pretérito Indefinido', 'Pretérito Imperfecto',
      'Futuro Simple', 'Condicional Simple', 'Pretérito Perfecto',
      'Futuro Próximo (Ir a + infinitivo)', 'Pretérito Pluscuamperfecto',
      'Presente de Subjuntivo', 'Imperfecto de Subjuntivo',
      'Imperativo', 'Imperativo negativo',
    ] as const;

    for (const verb of rotatedVerbs) {
      const available = tenseKeys
        .map((tense) => ({ tense, forms: verb.tenses[tense] || [] }))
        .filter((entry) => entry.forms.length >= 4);
      if (available.length === 0) continue;
      const chosen = available[(seed + verb.infinitive.length) % available.length];
      const forms = chosen.forms;
      const target = forms[(seed + verb.infinitive.length) % forms.length];
      const distractors = seededShuffle(
        forms.filter((form) => form.form !== target.form),
        seed + target.form.length
      ).slice(0, 3).map((form) => form.form);
      if (distractors.length < 3) continue;
      const options = seededShuffle([target.form, ...distractors], seed + forms.length);
      out.push({
        id: `q-vb-${verb.infinitive}-${chosen.tense}`,
        kind: 'verb',
        promptFa: `صرف درست فعل «${verb.infinitive}» (${verb.translationFa}) برای ضمیر «${target.pronoun}» در زمان «${chosen.tense}» چیست؟`,
        promptEs: `${target.pronoun} ___ (${verb.infinitive} · ${chosen.tense})`,
        speakText: `${target.pronoun} ${target.form}`,
        translationFa: target.translationFa,
        options,
        correctIndex: options.indexOf(target.form),
        explanationFa: `در زمان «${chosen.tense}» برای ضمیر «${target.pronoun}»، شکل درست «${target.form}» است؛ معنی جمله: «${target.translationFa}».`,
      });
    }
    return out;
  };

  if (params.mode === 'cloze') return prioritizeFresh(buildClozeItems()).slice(0, limit);
  if (params.mode === 'vocab') return prioritizeFresh(buildVocabItems()).slice(0, limit);
  if (params.mode === 'listening') return prioritizeFresh(buildListeningItems()).slice(0, limit);
  if (params.mode === 'grammar') return prioritizeFresh(buildGrammarItems()).slice(0, limit);
  if (params.mode === 'verb') return prioritizeFresh(buildVerbItems()).slice(0, limit);

  // Mixed mode: interleave fresh Vocab, Grammar, Verb, and Cloze questions
  const buckets = [
    prioritizeFresh(buildVocabItems()),
    prioritizeFresh(buildGrammarItems()),
    prioritizeFresh(buildVerbItems()),
    prioritizeFresh(buildClozeItems()),
  ];
  const mixed: GameQuizItem[] = [];
  const usedIds = new Set<string>();
  let round = 0;
  while (mixed.length < limit) {
    let addedInPass = false;
    for (const bucket of buckets) {
      const cand = bucket[round];
      if (cand && !usedIds.has(cand.id)) {
        usedIds.add(cand.id);
        mixed.push(cand);
        addedInPass = true;
        if (mixed.length >= limit) break;
      }
    }
    if (!addedInPass) break;
    round++;
  }
  return mixed;
}

function detectTargetTensesForLesson(lesson: GrammarLesson): VerbEntry['tenses'] extends Record<infer K, unknown> ? K[] : string[] {
  const hay = `${lesson.id} ${lesson.titleEs} ${lesson.titleFa}`.toLowerCase();
  const out: Array<keyof VerbEntry['tenses']> = [];
  if (hay.includes('imperativo') || hay.includes('امر')) {
    out.push('Imperativo', 'Imperativo negativo');
  }
  if (hay.includes('subjuntivo') || hay.includes('التزامی')) {
    if (hay.includes('imperfecto')) out.push('Imperfecto de Subjuntivo');
    else if (hay.includes('pluscuamperfecto')) out.push('Pluscuamperfecto de Subjuntivo');
    else if (hay.includes('perfecto')) out.push('Pretérito Perfecto de Subjuntivo');
    else out.push('Presente de Subjuntivo');
  }
  if (hay.includes('condicional') || hay.includes('شرطی')) {
    out.push('Condicional Simple', 'Condicional Perfecto');
  }
  if (hay.includes('indefinido')) out.push('Pretérito Indefinido');
  if (hay.includes('imperfecto') && !hay.includes('subjuntivo')) out.push('Pretérito Imperfecto');
  if (hay.includes('pluscuamperfecto') && !hay.includes('subjuntivo')) out.push('Pretérito Pluscuamperfecto');
  if (hay.includes('perfecto') && !hay.includes('imperfecto') && !hay.includes('subjuntivo') && !hay.includes('condicional')) {
    out.push('Pretérito Perfecto');
  }
  if (hay.includes('futuro') || hay.includes('آینده')) {
    out.push('Futuro Simple', 'Futuro Próximo (Ir a + infinitivo)');
  }
  if (out.length === 0 && (hay.includes('presente') || hay.includes('ser-estar') || hay.includes('حال'))) {
    out.push('Presente');
  }
  return out;
}

export interface GrammarDeepDivePoolEntry {
  examples?: Array<{ es: string; fa: string; noteFa: string }>;
  commonMistakes?: Array<{ wrong: string; correct: string; why: string }>;
  practice?: Array<{ question: string; prompt?: string; answer: string; translation: string; explanation: string }>;
}

export type ExamDifficulty = 'easy' | 'hard' | 'very_hard';

const CEFR_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];

export function normalizeExamLevels(
  levels?: Array<CefrLevel | string> | CefrLevel | 'ALL'
): CefrLevel[] {
  if (!levels || levels === 'ALL') return [...CEFR_ORDER];
  const raw = Array.isArray(levels) ? levels : [levels];
  const valid = new Set<CefrLevel>();
  for (const item of raw) {
    if (item === 'A1' || item === 'A2' || item === 'B1' || item === 'B2') {
      valid.add(item);
    }
  }
  if (valid.size === 0) return ['A2'];
  return CEFR_ORDER.filter((lvl) => valid.has(lvl));
}

export function buildExamDeck(params: {
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  verbs: VerbEntry[];
  scopeType: 'level' | 'grammar' | 'dele' | 'siele';
  level?: CefrLevel | 'ALL';
  levels?: CefrLevel[];
  difficulty?: ExamDifficulty;
  grammarLessonId?: string;
  questionCount?: number;
  seed?: number;
  excludeIds?: string[];
  excludePrompts?: string[];
  deepDiveMap?: Record<string, GrammarDeepDivePoolEntry>;
}): GameQuizItem[] {
  const count = Math.max(3, Math.min(20, params.questionCount ?? 8));
  const seed = params.seed ?? 0;
  const isOfficialExam = params.scopeType === 'dele' || params.scopeType === 'siele';
  const difficulty: ExamDifficulty | 'official' = isOfficialExam
    ? 'official'
    : (params.difficulty ?? 'hard');
  const excludeSet = new Set(params.excludeIds ?? []);
  const excludePromptSet = new Set(
    (params.excludePrompts ?? []).map((p) => p.trim().toLowerCase()).filter(Boolean)
  );
  const isExcludedItem = (item: GameQuizItem): boolean =>
    excludeSet.has(item.id) ||
    excludePromptSet.has(item.promptEs.trim().toLowerCase());

  const shuffleOptionsKeepAnswer = (
    correct: string,
    distractors: string[],
    salt: number
  ): { options: string[]; correctIndex: number } => {
    const cleanDistractors = Array.from(
      new Set(distractors.filter((d) => d && d.trim() && d.trim() !== correct.trim()))
    ).slice(0, 3);
    const options = seededShuffle([correct, ...cleanDistractors], seed * 13 + salt + 7);
    return { options, correctIndex: Math.max(0, options.indexOf(correct)) };
  };

  if (params.scopeType === 'grammar') {
    const targetLesson =
      params.grammar.find((g) => g.id === params.grammarLessonId) || params.grammar[0];
    if (!targetLesson) return [];

    const pool: GameQuizItem[] = [];
    const seenIds = new Set<string>();
    const addToPool = (item: GameQuizItem) => {
      if (seenIds.has(item.id)) return;
      seenIds.add(item.id);
      pool.push(item);
    };

    // 1. Direct quiz questions from the lesson (option order shuffled per seed)
    for (let i = 0; i < targetLesson.quiz.length; i++) {
      const q = targetLesson.quiz[i];
      const correctOpt = q.options[q.correctIndex] ?? q.options[0];
      const { options, correctIndex } = shuffleOptionsKeepAnswer(
        correctOpt,
        q.options.filter((_, idx) => idx !== q.correctIndex),
        i + 3
      );
      addToPool({
        id: `exam-gr-${targetLesson.id}-q-${i}`,
        kind: 'grammar',
        promptFa: `[${targetLesson.level}] ${q.questionFa}`,
        promptEs: q.promptEs,
        speakText: q.promptEs.replace(/___+/g, correctOpt || ''),
        translationFa: targetLesson.titleFa,
        options,
        correctIndex,
        explanationFa: q.explanationFa,
      });
    }

    // 2. Topic-matched verb conjugation drills (generates many fresh imperative/subjunctive/etc. questions!)
    const targetTenses = detectTargetTensesForLesson(targetLesson);
    const hayLesson = `${targetLesson.id} ${targetLesson.titleEs}`.toLowerCase();
    const candidateVerbs =
      hayLesson.includes('ser-estar')
        ? params.verbs.filter((v) => v.infinitive === 'ser' || v.infinitive === 'estar')
        : params.verbs;

    const shuffledVerbs = seededShuffle(candidateVerbs.length > 0 ? candidateVerbs : params.verbs, seed + 19);
    for (let vi = 0; vi < shuffledVerbs.length; vi++) {
      const verb = shuffledVerbs[vi];
      for (const tense of targetTenses) {
        const forms = (verb.tenses[tense] || []).filter((f) => f.form && f.form !== '—');
        if (forms.length < 2) continue;
        // Harder difficulties include close distractors across subjunctive & preterite
        const otherFormsPool =
          difficulty === 'easy'
            ? [...forms.map((f) => f.form), ...(verb.tenses.Presente || []).map((f) => f.form)]
            : [
                ...forms.map((f) => f.form),
                ...(verb.tenses.Presente || []).map((f) => f.form),
                ...(verb.tenses['Presente de Subjuntivo'] || []).map((f) => f.form),
                ...(verb.tenses['Pretérito Indefinido'] || []).map((f) => f.form),
              ];
        const cleanPool = otherFormsPool.filter((f) => f && f !== '—');

        for (let fi = 0; fi < forms.length; fi++) {
          const target = forms[fi];
          const distractors = seededShuffle(
            cleanPool.filter((f) => f.toLowerCase() !== target.form.toLowerCase()),
            seed + vi * 11 + fi
          );
          if (distractors.length < 3) continue;
          const { options, correctIndex } = shuffleOptionsKeepAnswer(
            target.form,
            distractors,
            vi * 17 + fi
          );
          const isNegImp = tense === 'Imperativo negativo';
          const isPosImp = tense === 'Imperativo';
          addToPool({
            id: `exam-gr-${targetLesson.id}-vd-${verb.infinitive}-${tense}-${fi}`,
            kind: 'verb',
            promptFa: isPosImp
              ? `امر مثبت فعل «${verb.infinitive}» (${verb.translationFa}) برای ضمیر «${target.pronoun}» کدام است؟`
              : isNegImp
                ? `امر منفی فعل «${verb.infinitive}» (${verb.translationFa}) برای ضمیر «${target.pronoun}» کدام است؟`
                : `صرف صحیح فعل «${verb.infinitive}» (${verb.translationFa}) برای «${target.pronoun}» در «${tense}» چیست؟`,
            promptEs: isNegImp
              ? `${target.pronoun}: ¡___ (${verb.infinitive})!`
              : isPosImp
                ? `${target.pronoun}: ¡___ (${verb.infinitive})!`
                : `${target.pronoun} ___ (${verb.infinitive} · ${tense})`,
            speakText: target.form,
            translationFa: target.translationFa,
            options,
            correctIndex,
            explanationFa: `در ساختار «${tense}» برای ضمیر «${target.pronoun}»، شکل درست «${target.form}» است (${target.translationFa}).`,
          });
        }
      }
    }

    // 3. Grammar examples + DeepDive examples → ES→FA, FA→ES, and Cloze items
    const deepDive = params.deepDiveMap?.[targetLesson.id];
    const allExamples = [...targetLesson.examples, ...(deepDive?.examples || [])];
    const otherFaPool = [
      ...allExamples.map((e) => e.fa),
      ...params.grammar.flatMap((g) => g.examples.map((e) => e.fa)),
    ];
    const otherEsPool = [
      ...allExamples.map((e) => e.es),
      ...params.grammar.flatMap((g) => g.examples.map((e) => e.es)),
    ];

    for (let i = 0; i < allExamples.length; i++) {
      const ex = allExamples[i];
      if (difficulty !== 'very_hard') {
        const faDistractors = seededShuffle(
          otherFaPool.filter((f) => f && f !== ex.fa),
          seed + i * 7 + 3
        );
        if (faDistractors.length >= 3) {
          const { options, correctIndex } = shuffleOptionsKeepAnswer(ex.fa, faDistractors, i + 51);
          addToPool({
            id: `exam-gr-${targetLesson.id}-tr-${i}`,
            kind: 'grammar',
            promptFa: `با توجه به درس «${targetLesson.titleFa}»، ترجمه دقیق این جمله چیست؟`,
            promptEs: ex.es,
            speakText: ex.es,
            translationFa: ex.fa,
            options,
            correctIndex,
            explanationFa: `${ex.noteFa} (${ex.es} → ${ex.fa})`,
          });
        }
      }

      const esDistractors = seededShuffle(
        otherEsPool.filter((s) => s && s !== ex.es),
        seed + i * 9 + 5
      );
      if (esDistractors.length >= 3) {
        const { options, correctIndex } = shuffleOptionsKeepAnswer(ex.es, esDistractors, i + 83);
        addToPool({
          id: `exam-gr-${targetLesson.id}-rev-${i}`,
          kind: 'grammar',
          promptFa: `معادل اسپانیایی درست برای جمله «${ex.fa}» کدام است؟`,
          promptEs: targetLesson.titleEs,
          speakText: ex.es,
          translationFa: ex.fa,
          options,
          correctIndex,
          explanationFa: `${ex.noteFa} (${ex.es})`,
        });
      }
    }

    // 4. DeepDive common mistakes → Error Correction questions (prioritized for hard/very_hard)
    if (deepDive?.commonMistakes && deepDive.commonMistakes.length > 0) {
      for (let i = 0; i < deepDive.commonMistakes.length; i++) {
        const mk = deepDive.commonMistakes[i];
        const otherWrongPool = seededShuffle(
          [
            mk.wrong,
            ...deepDive.commonMistakes.filter((_, idx) => idx !== i).map((m) => m.wrong),
            ...otherEsPool.filter((s) => s !== mk.correct && s !== mk.wrong),
          ],
          seed + i * 5
        );
        if (otherWrongPool.length >= 3) {
          const { options, correctIndex } = shuffleOptionsKeepAnswer(mk.correct, otherWrongPool, i + 109);
          addToPool({
            id: `exam-gr-${targetLesson.id}-mk-${i}`,
            kind: 'grammar',
            promptFa: `کدام جمله از نظر گرامر «${targetLesson.titleFa}» کاملاً درست است؟`,
            promptEs: `❌ ${mk.wrong}`,
            speakText: mk.correct,
            translationFa: mk.why,
            options,
            correctIndex,
            explanationFa: `شکل درست «${mk.correct}» است. دلیل: ${mk.why}`,
          });
        }
      }
    }

    // 5. Same-level fallback grammar items
    if (pool.length < count) {
      const sameLevelGrammar = params.grammar.filter(
        (g) => g.id !== targetLesson.id && g.level === targetLesson.level
      );
      const extraGrammar = buildGameDeck({
        vocab: params.vocab,
        grammar: sameLevelGrammar.length > 0 ? sameLevelGrammar : params.grammar,
        verbs: params.verbs,
        mode: 'grammar',
        limit: Math.max(count * 3, 24),
        seed,
        excludeIds: params.excludeIds,
      });
      for (const item of extraGrammar) {
        if (pool.length >= count * 2) break;
        addToPool({ ...item, id: `exam-gr-${targetLesson.id}-sup-${item.id}` });
      }
    }

    const unseen = pool.filter((q) => !isExcludedItem(q));
    const seen = pool.filter((q) => isExcludedItem(q));
    const orderedUnseen = seed > 0 ? seededShuffle(unseen, seed * 29 + 11) : unseen;
    const orderedSeen = seed > 0 ? seededShuffle(seen, seed * 37 + 13) : seen;
    return [...orderedUnseen, ...orderedSeen].slice(0, count);
  }

  // Multi-level exam ('level', 'dele', or 'siele')
  const selectedLevels =
    params.levels && params.levels.length > 0
      ? normalizeExamLevels(params.levels)
      : normalizeExamLevels(params.level);

  // Build balanced per-level buckets so choosing e.g. A1 + B1 guarantees mixed items from both!
  const perLevelBuckets: GameQuizItem[][] = selectedLevels.map((lvl, lvlIdx) => {
    const filteredVocab = params.vocab.filter((v) => v.level === lvl);
    const filteredGrammar = params.grammar.filter((g) => g.level === lvl);
    const levelVocab = filteredVocab.length >= 4 ? filteredVocab : params.vocab;
    const levelGrammar = filteredGrammar.length > 0 ? filteredGrammar : params.grammar;
    const formatSalt = params.scopeType === 'dele' ? 101 : params.scopeType === 'siele' ? 211 : 0;

    const drawLimit = Math.max(count * 3, 24);
    let rawForLevel: GameQuizItem[] = [];
    if (difficulty === 'easy') {
      // Easy: prioritize straightforward vocab recognition & direct grammar quiz
      const vItems = buildGameDeck({
        vocab: levelVocab,
        grammar: levelGrammar,
        verbs: params.verbs,
        mode: 'vocab',
        limit: drawLimit,
        seed: seed + lvlIdx * 17,
        excludeIds: params.excludeIds,
      });
      const gItems = buildGameDeck({
        vocab: levelVocab,
        grammar: levelGrammar,
        verbs: params.verbs,
        mode: 'grammar',
        limit: drawLimit,
        seed: seed + lvlIdx * 23,
        excludeIds: params.excludeIds,
      });
      rawForLevel = vItems.flatMap((v, idx) => (gItems[idx] ? [v, gItems[idx]] : [v]));
    } else if (difficulty === 'very_hard') {
      // Very hard: emphasize complex cloze, deep grammar traps, and multi-tense verbs
      const clzItems = buildGameDeck({
        vocab: levelVocab,
        grammar: levelGrammar,
        verbs: params.verbs,
        mode: 'cloze',
        limit: drawLimit,
        seed: seed + lvlIdx * 31,
        excludeIds: params.excludeIds,
      });
      const gItems = buildGameDeck({
        vocab: levelVocab,
        grammar: levelGrammar,
        verbs: params.verbs,
        mode: 'grammar',
        limit: drawLimit,
        seed: seed + lvlIdx * 37,
        excludeIds: params.excludeIds,
      });
      const vbItems = buildGameDeck({
        vocab: levelVocab,
        grammar: levelGrammar,
        verbs: params.verbs,
        mode: 'verb',
        limit: drawLimit,
        seed: seed + lvlIdx * 41,
        excludeIds: params.excludeIds,
      });
      rawForLevel = gItems.flatMap((g, idx) =>
        [g, vbItems[idx], clzItems[idx]].filter((x): x is GameQuizItem => Boolean(x))
      );
    } else if (params.scopeType === 'dele') {
      // Official DELE Uso de la lengua: balanced Castilian grammar + contextual cloze
      const gItems = buildGameDeck({
        vocab: levelVocab,
        grammar: levelGrammar,
        verbs: params.verbs,
        mode: 'grammar',
        limit: drawLimit,
        seed: seed + formatSalt + lvlIdx * 19,
        excludeIds: params.excludeIds,
      });
      const clzItems = buildGameDeck({
        vocab: levelVocab,
        grammar: levelGrammar,
        verbs: params.verbs,
        mode: 'cloze',
        limit: drawLimit,
        seed: seed + formatSalt + lvlIdx * 29,
        excludeIds: params.excludeIds,
      });
      rawForLevel = gItems.flatMap((g, idx) => (clzItems[idx] ? [g, clzItems[idx]] : [g]));
    } else if (params.scopeType === 'siele') {
      // Official SIELE Estructuras y Uso: vocabulary-in-context + verb usage + progressive grammar
      const vItems = buildGameDeck({
        vocab: levelVocab,
        grammar: levelGrammar,
        verbs: params.verbs,
        mode: 'vocab',
        limit: drawLimit,
        seed: seed + formatSalt + lvlIdx * 23,
        excludeIds: params.excludeIds,
      });
      const vbItems = buildGameDeck({
        vocab: levelVocab,
        grammar: levelGrammar,
        verbs: params.verbs,
        mode: 'verb',
        limit: drawLimit,
        seed: seed + formatSalt + lvlIdx * 31,
        excludeIds: params.excludeIds,
      });
      const gItems = buildGameDeck({
        vocab: levelVocab,
        grammar: levelGrammar,
        verbs: params.verbs,
        mode: 'grammar',
        limit: drawLimit,
        seed: seed + formatSalt + lvlIdx * 37,
        excludeIds: params.excludeIds,
      });
      rawForLevel = vItems.flatMap((v, idx) =>
        [vbItems[idx], v, gItems[idx]].filter((x): x is GameQuizItem => Boolean(x))
      );
    } else {
      rawForLevel = buildGameDeck({
        vocab: levelVocab,
        grammar: levelGrammar,
        verbs: params.verbs,
        mode: 'mixed',
        limit: drawLimit,
        seed: seed + lvlIdx * 19,
        excludeIds: params.excludeIds,
      });
    }

    const unseen = rawForLevel.filter((q) => !isExcludedItem(q));
    const seen = rawForLevel.filter((q) => isExcludedItem(q));
    return [
      ...seededShuffle(unseen, seed * 23 + lvlIdx * 13 + 5),
      ...seededShuffle(seen, seed * 31 + lvlIdx * 17 + 7),
    ];
  });

  // Interleave fairly across all selected CEFR levels
  const merged: GameQuizItem[] = [];
  const usedIds = new Set<string>();
  const pointers = perLevelBuckets.map(() => 0);
  while (merged.length < count) {
    let added = false;
    for (let bi = 0; bi < perLevelBuckets.length; bi++) {
      const bucket = perLevelBuckets[bi];
      while (pointers[bi] < bucket.length && usedIds.has(bucket[pointers[bi]].id)) {
        pointers[bi]++;
      }
      const cand = bucket[pointers[bi]];
      if (cand) {
        pointers[bi]++;
        usedIds.add(cand.id);
        merged.push(cand);
        added = true;
        if (merged.length >= count) break;
      }
    }
    if (!added) break;
  }
  return merged;
}

export function buildScrambleItems(
  vocab: VocabItem[],
  limit = 6,
  seed = 0,
  excludeIds?: string[]
): SentenceScrambleItem[] {
  const pool = vocab.filter((v) => {
    const words = v.exampleEs.trim().split(/\s+/).filter(Boolean);
    return words.length >= 4 && words.length <= 10;
  });
  const picked = pickFreshSlice(pool, limit, seed * 17 + 5, (v) => `scr-${v.id}`, excludeIds);

  return picked.map((v, idx) => {
    const tokens = v.exampleEs.trim().split(/\s+/).filter(Boolean);
    let scrambled = seededShuffle(tokens, seed * 31 + idx + v.id.length);
    if (scrambled.length >= 2 && scrambled.join(' ') === tokens.join(' ')) {
      scrambled = [...scrambled.slice(1), scrambled[0]];
    }
    return {
      id: `scr-${v.id}`,
      esSentence: v.exampleEs.trim(),
      faTranslation: v.exampleFa.trim(),
      level: v.level,
      tokens,
      scrambledTokens: scrambled,
    };
  });
}

export function parseBulkDialogue(rawText: string): DialogueLine[] {
  const normalizedInput = rawText
    .replace(/\r/g, '')
    .replace(/\[\d{1,2}:\d{2}(?::\d{2})?\]\s*/g, '')
    .replace(/(?<=[.!?؟])\s+(?=(?:Carlos|Luc[ií]a|Hombre|Mujer|Speaker\s*[12]|Persona\s*[12]|Narrador|Narradora|[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{1,14}|کارلوس|لوسیا|مرد|زن)\s*[:：])/g, '\n')
    .trim();

  if (!normalizedInput) return [];

  let rawLines = normalizedInput
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  // Split a plain paragraph into sentences only when it has no explicit speaker labels.
  if (rawLines.length === 1 && !/[:：]\s*\S/.test(rawLines[0])) {
    const sentenceChunks = rawLines[0]
      .split(/(?<=[.!?؟])\s+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean);
    if (sentenceChunks.length >= 2) rawLines = sentenceChunks;
  }

  const prefix = '^(?:\\[[0-9:.]+\\]\\s*)?';
  const maleSpeakerRegex = new RegExp(
    prefix + '(carlos|hombre|él|el|man|male|speaker\\s*1|persona\\s*1|m|h|a|1|مرد|کارلوس)\\s*[:：-]\\s*(.+)$',
    'i'
  );
  const femaleSpeakerRegex = new RegExp(
    prefix + '(luc[ií]a|mujer|ella|woman|female|speaker\\s*2|persona\\s*2|w|f|b|2|زن|لوسیا)\\s*[:：-]\\s*(.+)$',
    'i'
  );
  const genericNamedPrefixRegex = /^(?:\[[0-9:.]+\]\s*)?([A-Za-zÁÉÍÓÚÑáéíóúñ\u0600-\u06FF]{2,18})\s*[:：]\s*(.+)$/;

  const knownFemaleNames = new Set([
    'ana', 'maría', 'maria', 'lucía', 'lucia', 'laura', 'carmen', 'elena',
    'sofia', 'sofía', 'paula', 'marta', 'ines', 'inés', 'irene', 'alba',
    'nora', 'clara', 'elvira', 'marina', 'isabel', 'andrea',
  ]);
  const knownMaleNames = new Set([
    'carlos', 'juan', 'josé', 'jose', 'pablo', 'daniel', 'andrés', 'andres',
    'mateo', 'miguel', 'antonio', 'luis', 'pedro', 'javier', 'tomás', 'tomas',
    'alberto', 'diego', 'rafael', 'marco', 'marcos',
  ]);
  const namedSpeakerGender = new Map<string, 'male' | 'female'>();
  let nextAlternating: 'male' | 'female' = 'male';

  return rawLines
    .map((line, idx) => {
      let speaker: 'male' | 'female' | null = null;
      let content = line;

      const maleMatch = line.match(maleSpeakerRegex);
      const femaleMatch = line.match(femaleSpeakerRegex);

      if (maleMatch) {
        speaker = 'male';
        content = maleMatch[2].trim();
      } else if (femaleMatch) {
        speaker = 'female';
        content = femaleMatch[2].trim();
      } else {
        const genericMatch = line.match(genericNamedPrefixRegex);
        if (genericMatch) {
          const key = genericMatch[1].trim().toLocaleLowerCase();
          if (!namedSpeakerGender.has(key)) {
            const knownGender = knownFemaleNames.has(key)
              ? 'female'
              : knownMaleNames.has(key)
                ? 'male'
                : nextAlternating;
            namedSpeakerGender.set(key, knownGender);
          }
          speaker = namedSpeakerGender.get(key) || nextAlternating;
          content = genericMatch[2].trim();
        }
      }

      if (!speaker) {
        speaker = nextAlternating;
        nextAlternating = nextAlternating === 'male' ? 'female' : 'male';
      } else {
        nextAlternating = speaker === 'male' ? 'female' : 'male';
      }

      let textEs = content;
      let textFa = '';
      const sepMatch = content.match(/^(.+?)\s*(?:\||::|—)\s*(.+)$/);
      if (sepMatch) {
        textEs = sepMatch[1].trim();
        textFa = sepMatch[2].trim();
      }

      return {
        id: `bulk-${Date.now()}-${idx}`,
        speaker,
        textEs,
        textFa,
      };
    })
    .filter((line) => line.textEs.length > 0);
}

export function buildMatchPairs(
  vocab: VocabItem[],
  count = 6,
  seed = 0,
  excludeIds?: string[]
): MatchPair[] {
  const picked =
    seed === 0 && (!excludeIds || excludeIds.length === 0)
      ? vocab.slice(0, count)
      : pickFreshSlice(vocab, count, seed * 29 + 13, (v) => v.id, excludeIds);
  return picked.map((v) => ({
    id: v.id,
    es: v.es,
    fa: v.fa,
  }));
}

export function scoreGameRound(
  correctCount: number,
  totalCount: number,
  bestStreak: number
): { accuracy: number; xpEarned: number; badgeFa: string } {
  if (totalCount <= 0) {
    return { accuracy: 0, xpEarned: 0, badgeFa: 'آماده شروع' };
  }
  const accuracy = Math.round((correctCount / totalCount) * 100);
  const xpEarned = correctCount * 15 + bestStreak * 5;
  let badgeFa = 'تلاش خوب';
  if (accuracy >= 90) badgeFa = 'استاد اسپانیایی';
  else if (accuracy >= 70) badgeFa = 'پیشرفت عالی';
  return { accuracy, xpEarned, badgeFa };
}

export function validateDialogueDraft(
  title: string,
  lines: DialogueLine[]
): { valid: boolean; errorFa?: string } {
  if (!title.trim()) {
    return { valid: false, errorFa: 'لطفاً یک عنوان برای مکالمه وارد کنید.' };
  }
  const nonEmpty = lines.filter((l) => l.textEs.trim().length > 0);
  if (nonEmpty.length < 2) {
    return {
      valid: false,
      errorFa: 'حداقل دو خط گفت‌وگو به اسپانیایی وارد کنید تا دو صدا با هم پخش شوند.',
    };
  }
  return { valid: true };
}

export function getLocalDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashDateLevelSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function resolveUserLevel(currentLevel?: CefrLevel, xp = 0): CefrLevel {
  if (
    currentLevel === 'A1' ||
    currentLevel === 'A2' ||
    currentLevel === 'B1' ||
    currentLevel === 'B2'
  ) {
    return currentLevel;
  }
  if (xp >= 900) return 'B2';
  if (xp >= 500) return 'B1';
  if (xp >= 220) return 'A2';
  return 'A1';
}

export function pickDailyWord(
  vocab: VocabItem[],
  level: CefrLevel,
  learnedVocabIds: string[] = [],
  dateKey = getLocalDateKey()
): VocabItem | null {
  if (vocab.length === 0) return null;
  const leveled = vocab.filter((v) => v.level === level);
  const pool = leveled.length > 0 ? leveled : vocab;
  const unlearned = pool.filter((v) => !learnedVocabIds.includes(v.id));
  const candidates = unlearned.length > 0 ? unlearned : pool;
  const idx = hashDateLevelSeed(`word-${dateKey}-${level}`) % candidates.length;
  return candidates[idx] || candidates[0];
}

export function pickDailyGrammar(
  grammar: GrammarLesson[],
  level: CefrLevel,
  completedLessons: string[] = [],
  dateKey = getLocalDateKey()
): GrammarLesson | null {
  if (grammar.length === 0) return null;
  const leveled = grammar.filter((g) => g.level === level);
  const pool = leveled.length > 0 ? leveled : grammar;
  const unlearned = pool.filter((g) => !completedLessons.includes(g.id));
  const candidates = unlearned.length > 0 ? unlearned : pool;
  const idx = hashDateLevelSeed(`grammar-${dateKey}-${level}`) % candidates.length;
  return candidates[idx] || candidates[0];
}
