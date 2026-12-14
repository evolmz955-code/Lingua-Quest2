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

function seededShuffle<T>(items: T[], seed = 0): T[] {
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

export function buildGameDeck(params: {
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  verbs: VerbEntry[];
  mode: 'mixed' | 'vocab' | 'grammar' | 'verb' | 'cloze' | 'listening';
  limit?: number;
  seed?: number;
}): GameQuizItem[] {
  const limit = params.limit ?? 8;
  const seed = params.seed ?? 0;
  const rotatedVocab = rotateList(params.vocab, seed * 3);
  const rotatedGrammar = rotateList(params.grammar, seed * 2);
  const rotatedVerbs = rotateList(params.verbs, seed);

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

  if (params.mode === 'cloze') return buildClozeItems().slice(0, limit);
  if (params.mode === 'vocab') return buildVocabItems().slice(0, limit);
  if (params.mode === 'listening') return buildListeningItems().slice(0, limit);
  if (params.mode === 'grammar') return buildGrammarItems().slice(0, limit);
  if (params.mode === 'verb') return buildVerbItems().slice(0, limit);

  // Mixed mode: interleave Vocab, Grammar, Verb, and Cloze questions
  const buckets = [
    buildVocabItems(),
    buildGrammarItems(),
    buildVerbItems(),
    buildClozeItems(),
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

export function buildExamDeck(params: {
  vocab: VocabItem[];
  grammar: GrammarLesson[];
  verbs: VerbEntry[];
  scopeType: 'level' | 'grammar';
  level?: CefrLevel | 'ALL';
  grammarLessonId?: string;
  questionCount?: number;
  seed?: number;
}): GameQuizItem[] {
  const count = Math.max(3, Math.min(20, params.questionCount ?? 8));
  const seed = params.seed ?? 0;

  if (params.scopeType === 'grammar') {
    const targetLesson =
      params.grammar.find((g) => g.id === params.grammarLessonId) || params.grammar[0];
    if (!targetLesson) return [];

    const out: GameQuizItem[] = [];
    const seenIds = new Set<string>();

    // 1. Direct quiz questions from this grammar lesson
    for (let i = 0; i < targetLesson.quiz.length; i++) {
      const q = targetLesson.quiz[i];
      const item: GameQuizItem = {
        id: `exam-gr-${targetLesson.id}-${i}`,
        kind: 'grammar',
        promptFa: `[${targetLesson.level}] ${q.questionFa}`,
        promptEs: q.promptEs,
        speakText: q.promptEs.replace(/___+/g, q.options[q.correctIndex] || ''),
        translationFa: targetLesson.titleFa,
        options: q.options,
        correctIndex: q.correctIndex,
        explanationFa: q.explanationFa,
      };
      seenIds.add(item.id);
      out.push(item);
    }

    // 2. Generate extra pattern-matching questions from lesson examples so single-topic exams feel complete
    for (let i = 0; i < targetLesson.examples.length && out.length < count; i++) {
      const ex = targetLesson.examples[i];
      const otherExamples = targetLesson.examples
        .filter((_, idx) => idx !== i)
        .map((e) => e.fa);
      const fallbackDistractors = [
        'من دیروز به کتابخانه رفتم.',
        'آن‌ها فردا با قطار می‌رسند.',
        'آیا همیشه این‌طور صحبت می‌کنید؟',
      ];
      const pool = [...otherExamples, ...fallbackDistractors].slice(0, 3);
      if (pool.length < 3) continue;
      const options = [ex.fa, ...pool];
      const shift = (ex.es.length + seed + i) % options.length;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];
      const item: GameQuizItem = {
        id: `exam-gr-ex-${targetLesson.id}-${i}`,
        kind: 'grammar',
        promptFa: `با توجه به درس «${targetLesson.titleFa}»، ترجمه دقیق این جمله چیست؟`,
        promptEs: ex.es,
        speakText: ex.es,
        translationFa: ex.fa,
        options: rotated,
        correctIndex: rotated.indexOf(ex.fa),
        explanationFa: `${ex.noteFa} (${ex.es} → ${ex.fa})`,
      };
      if (!seenIds.has(item.id)) {
        seenIds.add(item.id);
        out.push(item);
      }
    }

    // 3. If still below requested count, supplement from same-level grammar lessons
    if (out.length < count) {
      const sameLevelGrammar = params.grammar.filter(
        (g) => g.id !== targetLesson.id && g.level === targetLesson.level
      );
      const extraGrammar = buildGameDeck({
        vocab: params.vocab,
        grammar: sameLevelGrammar.length > 0 ? sameLevelGrammar : params.grammar,
        verbs: params.verbs,
        mode: 'grammar',
        limit: count,
        seed,
      });
      for (const item of extraGrammar) {
        if (out.length >= count) break;
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id);
          out.push(item);
        }
      }
    }

    return out.slice(0, count);
  }

  // Level-based exam
  const targetLevel = params.level || 'ALL';
  const filteredVocab =
    targetLevel === 'ALL'
      ? params.vocab
      : params.vocab.filter((v) => v.level === targetLevel);
  const filteredGrammar =
    targetLevel === 'ALL'
      ? params.grammar
      : params.grammar.filter((g) => g.level === targetLevel);

  const levelVocab = filteredVocab.length >= 4 ? filteredVocab : params.vocab;
  const levelGrammar = filteredGrammar.length > 0 ? filteredGrammar : params.grammar;

  return buildGameDeck({
    vocab: levelVocab,
    grammar: levelGrammar,
    verbs: params.verbs,
    mode: 'mixed',
    limit: count,
    seed,
  });
}

export function buildScrambleItems(
  vocab: VocabItem[],
  limit = 6,
  seed = 0
): SentenceScrambleItem[] {
  const candidates = rotateList(vocab, seed * 2).filter((v) => {
    const words = v.exampleEs.trim().split(/\s+/).filter(Boolean);
    return words.length >= 4 && words.length <= 10;
  });

  return candidates.slice(0, limit).map((v, idx) => {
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

export function buildMatchPairs(vocab: VocabItem[], count = 6, seed = 0): MatchPair[] {
  return rotateList(vocab, seed * count)
    .slice(0, count)
    .map((v) => ({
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
