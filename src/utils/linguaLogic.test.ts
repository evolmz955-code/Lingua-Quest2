import test from 'node:test';
import { getCertificationExamSpec, getCertificationTaskTotal, getDeleQualification } from '../data/certificationExamSpecs';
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
import { buildOfflineVerbEntry, conjugateSpanishOffline, isKnownIrregularVerb, normalizeVerbEntry } from './spanishConjugator';
import { DEFAULT_VOCAB_CATEGORIES, INITIAL_GRAMMAR_LESSONS, INITIAL_STORIES, INITIAL_VERBS, INITIAL_VOCAB } from '../data/curriculum';
import { EXPANDED_SLANGS, EXPANDED_VERBS, EXPANDED_VOCAB } from '../data/expandedVocabulary';
import { inferVocabularyCategory, suggestVocabularyCategory } from './vocabCategorizer';
import { EXTENDED_GRAMMAR_DEEP_DIVE, EXTENDED_GRAMMAR_LESSONS } from '../data/grammarExtended';
import { GRAMMAR_DEEP_DIVE } from '../data/grammarDeepDive';
import { FOUNDATION_GRAMMAR_DEEP_DIVE, FOUNDATION_GRAMMAR_LESSONS } from '../data/grammarFoundations';
import { EXTENDED_STORIES } from '../data/extendedStories';
import { MORE_STORIES } from '../data/moreStories';
import { getReadingQuestionsForStory } from '../data/readingQuestions';
import {
  buildAiDeepExplainNarrationFa,
  buildStaticDeepDiveNarrationFa,
  capNarrationOnSentenceBoundary,
} from './grammarAudio';
import {
  buildSpanishCrosswordPuzzle,
  CROSSWORD_COL_OPTIONS,
} from './wordPuzzleLogic';
import { buildDynamicDetectivePool } from '../components/CreativeGamesPanel';
import { buildCommonsSearchUrl, buildOpenverseSearchUrl, chooseUnseenOpenverseImage, normalizeCommonsImages, normalizeOpenverseImages } from './openverseImages';
import { cleanSpokenText, detectExamSpanishVariety, parseExamListeningScript, splitTextIntoSpeechChunks } from './examAudioLogic';
import { buildCertificationExamMistakes, normalizeLoadedExamTasks } from './certificationExamValidation';


test('saved custom verbs gain newly added tense tables without losing existing forms', () => {
  const complete = buildOfflineVerbEntry('hablar', 'صحبت کردن');
  const legacyKeys = [
    'Presente',
    'Pretérito Indefinido',
    'Pretérito Imperfecto',
    'Futuro Simple',
    'Condicional Simple',
    'Pretérito Perfecto',
    'Presente de Subjuntivo',
    'Imperativo',
  ] as const;
  const legacyTenses = Object.fromEntries(legacyKeys.map((key) => [key, complete.tenses[key]])) as typeof complete.tenses;
  const oldImperativePronouns = ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'];
  legacyTenses.Imperativo = legacyTenses.Imperativo.map((row, index) => ({
    ...row,
    pronoun: oldImperativePronouns[index],
  }));
  const legacy = { ...complete, tenses: legacyTenses } as unknown as typeof complete;
  const upgraded = normalizeVerbEntry(legacy);

  assert.deepEqual(upgraded.tenses.Presente, complete.tenses.Presente);
  assert.deepEqual(upgraded.tenses['Pretérito Perfecto de Subjuntivo'], complete.tenses['Pretérito Perfecto de Subjuntivo']);
  assert.deepEqual(upgraded.tenses['Futuro Próximo (Ir a + infinitivo)'], complete.tenses['Futuro Próximo (Ir a + infinitivo)']);
  assert.deepEqual(upgraded.tenses['Imperativo negativo'], complete.tenses['Imperativo negativo']);
  assert.equal(upgraded.tenses['Pretérito Pluscuamperfecto'].length, 6);
  assert.deepEqual(upgraded.tenses.Imperativo.map((row) => row.pronoun), [
    'yo', 'tú', 'usted', 'nosotros', 'vosotros', 'ustedes',
  ]);
  assert.deepEqual(upgraded.tenses['Imperativo negativo'].map((row) => row.pronoun), [
    'yo', 'tú', 'usted', 'nosotros', 'vosotros', 'ustedes',
  ]);
});

test('reflexive vosotros affirmative imperatives preserve the correct -ar, -er and -ir endings', () => {
  assert.equal(conjugateSpanishOffline('levantarse', 'Imperativo')[4], 'levantaos');
  assert.equal(conjugateSpanishOffline('comerse', 'Imperativo')[4], 'comeos');
  assert.equal(conjugateSpanishOffline('vestirse', 'Imperativo')[4], 'vestíos');
  assert.equal(conjugateSpanishOffline('dormirse', 'Imperativo')[4], 'dormíos');
});

test('the expanded grammar catalogue includes dedicated lessons for all requested finite forms', () => {
  const requiredIds = [
    'gr-a2-preterito-indefinido',
    'gr-a2-preterito-perfecto-indicativo',
    'gr-b1-presente-subjuntivo',
    'gr-b1-condicional-simple',
    'gr-a2-imperativo-afirmativo',
  ];
  for (const id of requiredIds) {
    const lesson = EXTENDED_GRAMMAR_LESSONS.find((item) => item.id === id);
    assert.ok(lesson, `Missing grammar lesson: ${id}`);
    assert.ok(lesson.titleFa.trim() && lesson.titleEs.trim());
    assert.ok(lesson.summaryFa.trim() && lesson.explanationFa.trim());
    assert.ok(lesson.rules.length >= 3 && lesson.examples.length >= 3);
    assert.ok(lesson.quiz.length >= 3);
    for (const example of lesson.examples) {
      assert.ok(example.es.trim() && example.fa.trim() && example.noteFa.trim());
    }
    for (const question of lesson.quiz) {
      assert.ok(question.options.length >= 2);
      assert.ok(Number.isInteger(question.correctIndex));
      assert.ok(question.correctIndex >= 0 && question.correctIndex < question.options.length);
      assert.ok(question.explanationFa.trim());
    }
    assert.ok(EXTENDED_GRAMMAR_DEEP_DIVE[id]?.sections.length >= 3);
    assert.ok(EXTENDED_GRAMMAR_DEEP_DIVE[id]?.commonMistakes.length >= 2);
    assert.ok(EXTENDED_GRAMMAR_DEEP_DIVE[id]?.practice.length >= 2);
  }
});

test('additional irregular verbs cover modern future, preterite and subjunctive forms', () => {
  assert.deepEqual(conjugateSpanishOffline('valer', 'Futuro Simple'), [
    'valdré', 'valdrás', 'valdrá', 'valdremos', 'valdréis', 'valdrán',
  ]);
  assert.deepEqual(conjugateSpanishOffline('valer', 'Condicional Simple'), [
    'valdría', 'valdrías', 'valdría', 'valdríamos', 'valdríais', 'valdrían',
  ]);
  assert.deepEqual(conjugateSpanishOffline('haber', 'Pretérito Indefinido'), [
    'hube', 'hubiste', 'hubo', 'hubimos', 'hubisteis', 'hubieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('satisfacer', 'Presente'), [
    'satisfago', 'satisfaces', 'satisface', 'satisfacemos', 'satisfacéis', 'satisfacen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('satisfacer', 'Pretérito Indefinido'), [
    'satisfice', 'satisficiste', 'satisfizo', 'satisficimos', 'satisficisteis', 'satisficieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('satisfacer', 'Presente de Subjuntivo'), [
    'satisfaga', 'satisfagas', 'satisfaga', 'satisfagamos', 'satisfagáis', 'satisfagan',
  ]);
  assert.deepEqual(conjugateSpanishOffline('satisfacer', 'Futuro Simple'), [
    'satisfaré', 'satisfarás', 'satisfará', 'satisfaremos', 'satisfaréis', 'satisfarán',
  ]);
  assert.deepEqual(conjugateSpanishOffline('satisfacer', 'Condicional Simple'), [
    'satisfaría', 'satisfarías', 'satisfaría', 'satisfaríamos', 'satisfaríais', 'satisfarían',
  ]);
});

test('normalization refreshes legacy saved conjugations for corrected irregular verbs', () => {
  for (const [verb, tense, oldForm, correctedForm] of [
    ['valer', 'Presente', 'valo', 'valgo'],
    ['caber', 'Presente', 'cabo', 'quepo'],
    ['satisfacer', 'Futuro Simple', 'satisfaceré', 'satisfaré'],
    ['haber', 'Pretérito Indefinido', 'habí', 'hube'],
  ] as const) {
    const complete = buildOfflineVerbEntry(verb, 'فعل');
    const oldTenses = {
      ...complete.tenses,
      [tense]: complete.tenses[tense].map((row, index) =>
        index === 0 ? { ...row, form: oldForm } : row
      ),
    };
    const legacy = { ...complete, tenses: oldTenses } as typeof complete;
    assert.equal(legacy.tenses[tense][0].form, oldForm);
    assert.equal(normalizeVerbEntry(legacy).tenses[tense][0].form, correctedForm);
  }
});

test('verb normalization removes obsolete tense keys and regenerates corrupted saved rows', () => {
  const complete = buildOfflineVerbEntry('hablar', 'صحبت کردن');
  const corrupt = {
    ...complete,
    tenses: {
      ...complete.tenses,
      'Futuro de Subjuntivo': complete.tenses.Presente,
      Presente: [null, ...complete.tenses.Presente.slice(1)],
    },
  } as unknown as typeof complete;
  const normalized = normalizeVerbEntry(corrupt);
  assert.equal(Object.prototype.hasOwnProperty.call(normalized.tenses, 'Futuro de Subjuntivo'), false);
  assert.deepEqual(normalized.tenses.Presente, complete.tenses.Presente);
});

test('caber and valer have their irregular present and subjunctive forms', () => {
  assert.equal(isKnownIrregularVerb('caber'), true);
  assert.equal(isKnownIrregularVerb('valer'), true);
  assert.deepEqual(conjugateSpanishOffline('caber', 'Presente'), [
    'quepo', 'cabes', 'cabe', 'cabemos', 'cabéis', 'caben',
  ]);
  assert.deepEqual(conjugateSpanishOffline('caber', 'Presente de Subjuntivo'), [
    'quepa', 'quepas', 'quepa', 'quepamos', 'quepáis', 'quepan',
  ]);
  assert.deepEqual(conjugateSpanishOffline('valer', 'Presente'), [
    'valgo', 'vales', 'vale', 'valemos', 'valéis', 'valen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('valer', 'Presente de Subjuntivo'), [
    'valga', 'valgas', 'valga', 'valgamos', 'valgáis', 'valgan',
  ]);
});

test('common -zco verbs have correct present and present-subjunctive forms', () => {
  const cases = [
    {
      verb: 'conocer',
      present: ['conozco', 'conoces', 'conoce', 'conocemos', 'conocéis', 'conocen'],
      subjunctive: ['conozca', 'conozcas', 'conozca', 'conozcamos', 'conozcáis', 'conozcan'],
    },
    {
      verb: 'conducir',
      present: ['conduzco', 'conduces', 'conduce', 'conducimos', 'conducís', 'conducen'],
      subjunctive: ['conduzca', 'conduzcas', 'conduzca', 'conduzcamos', 'conduzcáis', 'conduzcan'],
    },
    {
      verb: 'ofrecer',
      present: ['ofrezco', 'ofreces', 'ofrece', 'ofrecemos', 'ofrecéis', 'ofrecen'],
      subjunctive: ['ofrezca', 'ofrezcas', 'ofrezca', 'ofrezcamos', 'ofrezcáis', 'ofrezcan'],
    },
  ];

  for (const item of cases) {
    assert.equal(isKnownIrregularVerb(item.verb), true, `${item.verb} must be recognized as irregular`);
    assert.deepEqual(conjugateSpanishOffline(item.verb, 'Presente'), item.present);
    assert.deepEqual(conjugateSpanishOffline(item.verb, 'Presente de Subjuntivo'), item.subjunctive);
  }
});

test('curriculum, new readers and all conjugation tables have complete learning data', () => {
  const tenseKeys = [
    'Presente',
    'Pretérito Indefinido',
    'Pretérito Imperfecto',
    'Futuro Simple',
    'Condicional Simple',
    'Pretérito Perfecto',
    'Pretérito Perfecto de Subjuntivo',
    'Futuro Próximo (Ir a + infinitivo)',
    'Pretérito Pluscuamperfecto',
    'Futuro Perfecto',
    'Condicional Perfecto',
    'Presente de Subjuntivo',
    'Imperfecto de Subjuntivo',
    'Pluscuamperfecto de Subjuntivo',
    'Imperativo',
    'Imperativo negativo',
  ] as const;

  const supportedKeys = Object.keys(buildOfflineVerbEntry('hablar', 'صحبت کردن').tenses);
  assert.equal(supportedKeys.length, 16, 'the conjugator should expose sixteen current forms');
  assert.deepEqual(new Set(supportedKeys), new Set(tenseKeys));
  for (const obsolete of [
    'Futuro de Subjuntivo',
    'Futuro Perfecto de Subjuntivo',
    'Pretérito Anterior',
  ]) {
    assert.equal(Object.prototype.hasOwnProperty.call(buildOfflineVerbEntry('hablar', 'صحبت کردن').tenses, obsolete), false);
  }

  for (const verb of INITIAL_VERBS) {
    for (const tense of tenseKeys) {
      const forms = verb.tenses[tense];
      assert.equal(forms.length, 6, `${verb.infinitive} / ${tense} must have six pronoun rows`);
      forms.forEach((form, index) => {
        if ((tense === 'Imperativo' || tense === 'Imperativo negativo') && index === 0) {
          assert.equal(form.form, '—');
        } else {
          assert.ok(form.form && form.form !== '—', `${verb.infinitive} / ${tense} / ${form.pronoun} is missing`);
        }
      });
    }
  }

  for (const word of INITIAL_VOCAB) {
    assert.ok(word.es.trim() && word.fa.trim(), `Vocabulary item ${word.id} must be bilingual`);
    assert.ok(word.exampleEs.trim() && word.exampleFa.trim(), `Vocabulary item ${word.id} needs a bilingual example`);
  }

  for (const lesson of INITIAL_GRAMMAR_LESSONS) {
    assert.ok(lesson.rules.length > 0, `Grammar lesson ${lesson.id} needs at least one rule`);
    assert.ok(lesson.examples.length > 0, `Grammar lesson ${lesson.id} needs at least one example`);
    for (const example of lesson.examples) {
      assert.ok(example.es.trim() && example.fa.trim(), `Grammar example in ${lesson.id} must be bilingual`);
    }
    for (const question of lesson.quiz) {
      assert.ok(question.options.length >= 2, `Quiz question in ${lesson.id} needs answer options`);
      assert.ok(question.correctIndex >= 0 && question.correctIndex < question.options.length, `Quiz answer in ${lesson.id} must be in range`);
    }
  }

  assert.equal(MORE_STORIES.length, 8);
  for (const story of MORE_STORIES) {
    assert.ok(story.paragraphs.length >= 4, `Story ${story.id} should have several reading paragraphs`);
    assert.ok(story.titleEs.trim() && story.titleFa.trim(), `Story ${story.id} needs a bilingual title`);
    for (const paragraph of story.paragraphs) {
      assert.ok(paragraph.es.trim() && paragraph.fa.trim(), `Story paragraph in ${story.id} must be bilingual`);
    }
    assert.ok(story.glossary.length >= 3, `Story ${story.id} needs a useful glossary`);
  }
});

test('expanded vocabulary, slang and verb inventory contain complete bilingual data and all conjugation forms', async () => {
  const { EXPANDED_VOCAB, EXPANDED_SLANGS, EXPANDED_VERBS } = await import('../data/expandedVocabulary');
  const requiredTenses = [
    'Presente',
    'Pretérito Indefinido',
    'Pretérito Imperfecto',
    'Pretérito Perfecto',
    'Pretérito Pluscuamperfecto',
    'Futuro Simple',
    'Condicional Simple',
    'Condicional Perfecto',
    'Futuro Perfecto',
    'Imperativo',
    'Imperativo negativo',
    'Presente de Subjuntivo',
    'Imperfecto de Subjuntivo',
    'Pretérito Perfecto de Subjuntivo',
    'Pluscuamperfecto de Subjuntivo',
  ] as const;

  assert.ok(EXPANDED_VOCAB.length >= 120);
  assert.equal(new Set(EXPANDED_VOCAB.map((item) => item.es.toLowerCase())).size, EXPANDED_VOCAB.length);
  for (const item of EXPANDED_VOCAB) {
    assert.ok(item.es.trim() && item.fa.trim() && item.pronunciation.trim() && item.category.trim());
    assert.ok(item.exampleEs.trim() && item.exampleFa.trim());
    assert.ok(['A1', 'A2', 'B1', 'B2'].includes(item.level));
  }

  assert.ok(EXPANDED_SLANGS.length >= 50);
  for (const item of EXPANDED_SLANGS) {
    assert.ok(item.es.trim() && item.fa.trim() && item.pronunciation.trim() && item.region.trim());
    assert.ok(item.exampleEs.trim() && item.exampleFa.trim());
  }

  assert.ok(EXPANDED_VERBS.length >= 40);
  for (const verb of EXPANDED_VERBS) {
    for (const tense of requiredTenses) {
      const rows = verb.tenses[tense];
      assert.equal(rows.length, 6, `${verb.infinitive} / ${tense} must have six persons`);
      rows.forEach((row, index) => {
        if ((tense === 'Imperativo' || tense === 'Imperativo negativo') && index === 0) {
          assert.equal(row.form, '—');
        } else {
          assert.ok(row.form.trim() && row.form !== '—', `${verb.infinitive} / ${tense} / ${row.pronoun} is missing`);
        }
      });
    }
  }
});

test('core grammar and vocabulary entries contain complete bilingual learning data', () => {
  assert.ok(INITIAL_GRAMMAR_LESSONS.length >= 12);
  for (const lesson of INITIAL_GRAMMAR_LESSONS) {
    assert.ok(lesson.titleFa.trim() && lesson.titleEs.trim(), `Grammar lesson ${lesson.id} needs both titles`);
    assert.ok(lesson.summaryFa.trim() && lesson.explanationFa.trim(), `Grammar lesson ${lesson.id} needs an explanation`);
    assert.ok(lesson.rules.length >= 1, `Grammar lesson ${lesson.id} needs at least one rule`);
    assert.ok(lesson.examples.length >= 1, `Grammar lesson ${lesson.id} needs at least one example`);
    for (const example of lesson.examples) {
      assert.ok(example.es.trim() && example.fa.trim() && example.noteFa.trim(), `Example in ${lesson.id} is incomplete`);
    }
    for (const question of lesson.quiz) {
      assert.ok(question.questionFa.trim() && question.promptEs.trim(), `Quiz prompt in ${lesson.id} is incomplete`);
      assert.ok(question.options.length >= 2, `Quiz in ${lesson.id} needs at least two options`);
      assert.ok(Number.isInteger(question.correctIndex) && question.correctIndex >= 0 && question.correctIndex < question.options.length, `Quiz answer in ${lesson.id} is out of range`);
      assert.ok(question.explanationFa.trim(), `Quiz explanation in ${lesson.id} is missing`);
    }
  }

  assert.ok(INITIAL_VOCAB.length >= 12);
  for (const item of INITIAL_VOCAB) {
    assert.ok(item.es.trim() && item.fa.trim(), `Vocabulary item ${item.id} needs Spanish and Persian`);
    assert.ok(item.pronunciation.trim() && item.category.trim(), `Vocabulary item ${item.id} needs pronunciation and category`);
    assert.ok(item.exampleEs.trim() && item.exampleFa.trim(), `Vocabulary item ${item.id} needs a bilingual example`);
    assert.ok(['A1', 'A2', 'B1', 'B2'].includes(item.level), `Vocabulary item ${item.id} has an invalid CEFR level`);
  }
});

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

test('conjugateSpanishOffline handles regular and irregular verbs across the core tenses', () => {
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

test('present and subjunctive stem-changing verbs use the correct e-to-ie, e-to-i and o-to-ue patterns', () => {
  assert.deepEqual(conjugateSpanishOffline('preferir', 'Presente'), [
    'prefiero', 'prefieres', 'prefiere', 'preferimos', 'preferís', 'prefieren',
  ]);
  assert.deepEqual(conjugateSpanishOffline('preferir', 'Presente de Subjuntivo'), [
    'prefiera', 'prefieras', 'prefiera', 'prefiramos', 'prefiráis', 'prefieran',
  ]);
  assert.deepEqual(conjugateSpanishOffline('repetir', 'Presente'), [
    'repito', 'repites', 'repite', 'repetimos', 'repetís', 'repiten',
  ]);
  assert.deepEqual(conjugateSpanishOffline('repetir', 'Presente de Subjuntivo'), [
    'repita', 'repitas', 'repita', 'repitamos', 'repitáis', 'repitan',
  ]);
  assert.deepEqual(conjugateSpanishOffline('volver', 'Presente'), [
    'vuelvo', 'vuelves', 'vuelve', 'volvemos', 'volvéis', 'vuelven',
  ]);
  assert.deepEqual(conjugateSpanishOffline('empezar', 'Presente de Subjuntivo'), [
    'empiece', 'empieces', 'empiece', 'empecemos', 'empecéis', 'empiecen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('seguir', 'Presente de Subjuntivo'), [
    'siga', 'sigas', 'siga', 'sigamos', 'sigáis', 'sigan',
  ]);
});

test('conjugator handles irregular yo forms with e-to-i spelling changes', () => {
  assert.deepEqual(conjugateSpanishOffline('seguir', 'Presente'), [
    'sigo', 'sigues', 'sigue', 'seguimos', 'seguís', 'siguen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('conseguir', 'Presente'), [
    'consigo', 'consigues', 'consigue', 'conseguimos', 'conseguís', 'consiguen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('elegir', 'Presente'), [
    'elijo', 'eliges', 'elige', 'elegimos', 'elegís', 'eligen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('corregir', 'Presente'), [
    'corrijo', 'corriges', 'corrige', 'corregimos', 'corregís', 'corrigen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('seguir', 'Pretérito Indefinido'), [
    'seguí', 'seguiste', 'siguió', 'seguimos', 'seguisteis', 'siguieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('conseguir', 'Pretérito Indefinido'), [
    'conseguí', 'conseguiste', 'consiguió', 'conseguimos', 'conseguisteis', 'consiguieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('elegir', 'Pretérito Indefinido'), [
    'elegí', 'elegiste', 'eligió', 'elegimos', 'elegisteis', 'eligieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('corregir', 'Pretérito Indefinido'), [
    'corregí', 'corregiste', 'corrigió', 'corregimos', 'corregisteis', 'corrigieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('pedir', 'Pretérito Indefinido'), [
    'pedí', 'pediste', 'pidió', 'pedimos', 'pedisteis', 'pidieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('dormir', 'Pretérito Indefinido'), [
    'dormí', 'dormiste', 'durmió', 'dormimos', 'dormisteis', 'durmieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('sentir', 'Pretérito Indefinido'), [
    'sentí', 'sentiste', 'sintió', 'sentimos', 'sentisteis', 'sintieron',
  ]);
});

test('conjugator distinguishes e-to-ie, e-to-i and o-to-ue stem changes', () => {
  assert.deepEqual(conjugateSpanishOffline('comenzar', 'Presente'), [
    'comienzo', 'comienzas', 'comienza', 'comenzamos', 'comenzáis', 'comienzan',
  ]);
  assert.deepEqual(conjugateSpanishOffline('repetir', 'Presente'), [
    'repito', 'repites', 'repite', 'repetimos', 'repetís', 'repiten',
  ]);
  assert.deepEqual(conjugateSpanishOffline('servir', 'Presente'), [
    'sirvo', 'sirves', 'sirve', 'servimos', 'servís', 'sirven',
  ]);
  assert.deepEqual(conjugateSpanishOffline('volver', 'Presente'), [
    'vuelvo', 'vuelves', 'vuelve', 'volvemos', 'volvéis', 'vuelven',
  ]);
  assert.deepEqual(conjugateSpanishOffline('morir', 'Presente'), [
    'muero', 'mueres', 'muere', 'morimos', 'morís', 'mueren',
  ]);
  assert.deepEqual(conjugateSpanishOffline('repetir', 'Presente de Subjuntivo'), [
    'repita', 'repitas', 'repita', 'repitamos', 'repitáis', 'repitan',
  ]);
  assert.deepEqual(conjugateSpanishOffline('sentir', 'Presente de Subjuntivo'), [
    'sienta', 'sientas', 'sienta', 'sintamos', 'sintáis', 'sientan',
  ]);
  assert.equal(isKnownIrregularVerb('repetir'), true);
});

test('subjunctive orthographic changes combine correctly with stem changes', () => {
  assert.deepEqual(conjugateSpanishOffline('empezar', 'Presente de Subjuntivo'), [
    'empiece', 'empieces', 'empiece', 'empecemos', 'empecéis', 'empiecen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('buscar', 'Presente de Subjuntivo'), [
    'busque', 'busques', 'busque', 'busquemos', 'busquéis', 'busquen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('llegar', 'Presente de Subjuntivo'), [
    'llegue', 'llegues', 'llegue', 'lleguemos', 'lleguéis', 'lleguen',
  ]);
});


test('compound indicative and past-subjunctive forms use accurate auxiliary and accent patterns', () => {
  assert.deepEqual(conjugateSpanishOffline('hablar', 'Pretérito Pluscuamperfecto'), [
    'había hablado', 'habías hablado', 'había hablado', 'habíamos hablado', 'habíais hablado', 'habían hablado',
  ]);
  assert.deepEqual(conjugateSpanishOffline('hablar', 'Futuro Perfecto'), [
    'habré hablado', 'habrás hablado', 'habrá hablado', 'habremos hablado', 'habréis hablado', 'habrán hablado',
  ]);
  assert.deepEqual(conjugateSpanishOffline('hablar', 'Condicional Perfecto'), [
    'habría hablado', 'habrías hablado', 'habría hablado', 'habríamos hablado', 'habríais hablado', 'habrían hablado',
  ]);
  assert.deepEqual(conjugateSpanishOffline('tener', 'Imperfecto de Subjuntivo'), [
    'tuviera', 'tuvieras', 'tuviera', 'tuviéramos', 'tuvierais', 'tuvieran',
  ]);
  assert.deepEqual(conjugateSpanishOffline('dormir', 'Imperfecto de Subjuntivo'), [
    'durmiera', 'durmieras', 'durmiera', 'durmiéramos', 'durmierais', 'durmieran',
  ]);
  assert.deepEqual(conjugateSpanishOffline('hablar', 'Pluscuamperfecto de Subjuntivo'), [
    'hubiera hablado', 'hubieras hablado', 'hubiera hablado', 'hubiéramos hablado', 'hubierais hablado', 'hubieran hablado',
  ]);
});
test('imperative tables use usted and ustedes and irregular preterites stay accurate', () => {
  const hablar = buildOfflineVerbEntry('hablar', 'صحبت کردن');
  assert.deepEqual(hablar.tenses.Imperativo.map((row) => row.pronoun), [
    'yo', 'tú', 'usted', 'nosotros', 'vosotros', 'ustedes',
  ]);
  assert.deepEqual(hablar.tenses['Imperativo negativo'].map((row) => row.pronoun), [
    'yo', 'tú', 'usted', 'nosotros', 'vosotros', 'ustedes',
  ]);
  assert.deepEqual(conjugateSpanishOffline('convertir', 'Pretérito Indefinido'), [
    'convertí', 'convertiste', 'convirtió', 'convertimos', 'convertisteis', 'convirtieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('elegir', 'Pretérito Indefinido'), [
    'elegí', 'elegiste', 'eligió', 'elegimos', 'elegisteis', 'eligieron',
  ]);
});

test('conjugator covers present perfect subjunctive, near future and negative commands', () => {
  assert.deepEqual(conjugateSpanishOffline('hablar', 'Pretérito Perfecto de Subjuntivo'), [
    'haya hablado', 'hayas hablado', 'haya hablado', 'hayamos hablado', 'hayáis hablado', 'hayan hablado',
  ]);
  assert.deepEqual(conjugateSpanishOffline('hablar', 'Futuro Próximo (Ir a + infinitivo)'), [
    'voy a hablar', 'vas a hablar', 'va a hablar', 'vamos a hablar', 'vais a hablar', 'van a hablar',
  ]);
  assert.deepEqual(conjugateSpanishOffline('hablar', 'Imperativo negativo'), [
    '—', 'no hables', 'no hable', 'no hablemos', 'no habléis', 'no hablen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('buscar', 'Pretérito Indefinido'), [
    'busqué', 'buscaste', 'buscó', 'buscamos', 'buscasteis', 'buscaron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('llegar', 'Pretérito Indefinido'), [
    'llegué', 'llegaste', 'llegó', 'llegamos', 'llegasteis', 'llegaron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('dormir', 'Pretérito Indefinido'), [
    'dormí', 'dormiste', 'durmió', 'dormimos', 'dormisteis', 'durmieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('caer', 'Pretérito Perfecto'), [
    'he caído', 'has caído', 'ha caído', 'hemos caído', 'habéis caído', 'han caído',
  ]);
});

test('the expanded conjugator covers compound indicative and past subjunctive forms', () => {
  assert.deepEqual(conjugateSpanishOffline('hablar', 'Pretérito Pluscuamperfecto'), [
    'había hablado', 'habías hablado', 'había hablado', 'habíamos hablado', 'habíais hablado', 'habían hablado',
  ]);
  assert.deepEqual(conjugateSpanishOffline('tener', 'Imperfecto de Subjuntivo'), [
    'tuviera', 'tuvieras', 'tuviera', 'tuviéramos', 'tuvierais', 'tuvieran',
  ]);
  assert.deepEqual(conjugateSpanishOffline('decir', 'Imperfecto de Subjuntivo'), [
    'dijera', 'dijeras', 'dijera', 'dijéramos', 'dijerais', 'dijeran',
  ]);
  assert.deepEqual(conjugateSpanishOffline('ir', 'Pluscuamperfecto de Subjuntivo'), [
    'hubiera ido', 'hubieras ido', 'hubiera ido', 'hubiéramos ido', 'hubierais ido', 'hubieran ido',
  ]);
  assert.deepEqual(conjugateSpanishOffline('escribir', 'Futuro Perfecto'), [
    'habré escrito', 'habrás escrito', 'habrá escrito', 'habremos escrito', 'habréis escrito', 'habrán escrito',
  ]);
});


test('accented -ír verbs use the correct future and compound forms', () => {
  assert.deepEqual(conjugateSpanishOffline('oír', 'Futuro Simple'), [
    'oiré', 'oirás', 'oirá', 'oiremos', 'oiréis', 'oirán',
  ]);
  assert.deepEqual(conjugateSpanishOffline('reír', 'Condicional Simple'), [
    'reiría', 'reirías', 'reiría', 'reiríamos', 'reiríais', 'reirían',
  ]);
  assert.deepEqual(conjugateSpanishOffline('freír', 'Pretérito Indefinido'), [
    'freí', 'freíste', 'frió', 'freímos', 'freísteis', 'frieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('freír', 'Pretérito Perfecto'), [
    'he freído', 'has freído', 'ha freído', 'hemos freído', 'habéis freído', 'han freído',
  ]);
  assert.deepEqual(conjugateSpanishOffline('sonreír', 'Pretérito Indefinido'), [
    'sonreí', 'sonreíste', 'sonrió', 'sonreímos', 'sonreísteis', 'sonrieron',
  ]);
});

test('accented -ír verbs keep correct modern RAE future and compound forms', () => {
  assert.deepEqual(conjugateSpanishOffline('oír', 'Futuro Simple'), [
    'oiré', 'oirás', 'oirá', 'oiremos', 'oiréis', 'oirán',
  ]);
  assert.deepEqual(conjugateSpanishOffline('reír', 'Condicional Simple'), [
    'reiría', 'reirías', 'reiría', 'reiríamos', 'reiríais', 'reirían',
  ]);
  assert.deepEqual(conjugateSpanishOffline('freír', 'Pretérito Perfecto'), [
    'he freído', 'has freído', 'ha freído', 'hemos freído', 'habéis freído', 'han freído',
  ]);
  assert.deepEqual(conjugateSpanishOffline('freír', 'Pretérito Pluscuamperfecto'), [
    'había freído', 'habías freído', 'había freído', 'habíamos freído', 'habíais freído', 'habían freído',
  ]);
  assert.deepEqual(conjugateSpanishOffline('freír', 'Imperfecto de Subjuntivo'), [
    'friera', 'frieras', 'friera', 'friéramos', 'frierais', 'frieran',
  ]);
});

test('conjugator handles vowel-stem preterites and present forms ending in -uir', () => {
  assert.deepEqual(conjugateSpanishOffline('creer', 'Pretérito Indefinido'), [
    'creí', 'creíste', 'creyó', 'creímos', 'creísteis', 'creyeron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('caer', 'Pretérito Indefinido'), [
    'caí', 'caíste', 'cayó', 'caímos', 'caísteis', 'cayeron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('oír', 'Pretérito Indefinido'), [
    'oí', 'oíste', 'oyó', 'oímos', 'oísteis', 'oyeron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('construir', 'Pretérito Indefinido'), [
    'construí', 'construiste', 'construyó', 'construimos', 'construisteis', 'construyeron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('leer', 'Pretérito Indefinido'), [
    'leí', 'leíste', 'leyó', 'leímos', 'leísteis', 'leyeron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('caer', 'Pretérito Indefinido'), [
    'caí', 'caíste', 'cayó', 'caímos', 'caísteis', 'cayeron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('creer', 'Pretérito Indefinido'), [
    'creí', 'creíste', 'creyó', 'creímos', 'creísteis', 'creyeron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('construir', 'Presente'), [
    'construyo', 'construyes', 'construye', 'construimos', 'construís', 'construyen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('construir', 'Presente de Subjuntivo'), [
    'construya', 'construyas', 'construya', 'construyamos', 'construyáis', 'construyan',
  ]);
  assert.deepEqual(conjugateSpanishOffline('construir', 'Pretérito Indefinido'), [
    'construí', 'construiste', 'construyó', 'construimos', 'construisteis', 'construyeron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('oír', 'Presente'), [
    'oigo', 'oyes', 'oye', 'oímos', 'oís', 'oyen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('oír', 'Pretérito Indefinido'), [
    'oí', 'oíste', 'oyó', 'oímos', 'oísteis', 'oyeron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('reír', 'Presente'), [
    'río', 'ríes', 'ríe', 'reímos', 'reís', 'ríen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('reír', 'Pretérito Indefinido'), [
    'reí', 'reíste', 'rio', 'reímos', 'reísteis', 'rieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('oír', 'Presente de Subjuntivo'), [
    'oiga', 'oigas', 'oiga', 'oigamos', 'oigáis', 'oigan',
  ]);
  assert.deepEqual(conjugateSpanishOffline('traer', 'Presente'), [
    'traigo', 'traes', 'trae', 'traemos', 'traéis', 'traen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('caer', 'Presente de Subjuntivo'), [
    'caiga', 'caigas', 'caiga', 'caigamos', 'caigáis', 'caigan',
  ]);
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


test('every built-in verb has a natural bilingual example for all sixteen displayed tenses', async () => {
  const { buildVerbTenseExample } = await import('./spanishConjugator');
  const tenses = [
    'Presente',
    'Pretérito Indefinido',
    'Pretérito Imperfecto',
    'Futuro Simple',
    'Condicional Simple',
    'Pretérito Perfecto',
    'Pretérito Perfecto de Subjuntivo',
    'Futuro Próximo (Ir a + infinitivo)',
    'Pretérito Pluscuamperfecto',
    'Futuro Perfecto',
    'Condicional Perfecto',
    'Presente de Subjuntivo',
    'Imperfecto de Subjuntivo',
    'Pluscuamperfecto de Subjuntivo',
    'Imperativo',
    'Imperativo negativo',
  ] as const;
  for (const verb of INITIAL_VERBS) {
    for (const tense of tenses) {
      const example = buildVerbTenseExample(verb, tense);
      assert.ok(example.es.trim(), `Missing Spanish example for ${verb.infinitive} / ${tense}`);
      assert.ok(example.fa.trim(), `Missing Persian translation for ${verb.infinitive} / ${tense}`);
      assert.ok(!example.es.includes('con tranquilidad en Madrid'), `Generic placeholder remained for ${verb.infinitive} / ${tense}`);
    }
  }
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

test('Sudoku and crossword generators stay valid across a wider range of seeds', async () => {
  const {
    buildWordSudokuPuzzle,
    buildSpanishCrosswordPuzzle,
    getSudokuConflicts,
    countSudokuSolutions,
    normalizeSpanishCrosswordLetter,
  } = await import('./wordPuzzleLogic');

  assert.equal(normalizeSpanishCrosswordLetter('á'), 'A');
  assert.equal(normalizeSpanishCrosswordLetter('ü'), 'U');
  assert.equal(normalizeSpanishCrosswordLetter('ñ'), 'Ñ');

  for (let seed = 0; seed < 24; seed++) {
    const sudoku = buildWordSudokuPuzzle(
      INITIAL_VOCAB,
      INITIAL_VERBS,
      seed,
      seed % 2 === 1
    );
    assert.equal(sudoku.tokens.length, 4);
    assert.equal(sudoku.solution.length, 4);
    assert.ok(sudoku.givens.flat().filter((cell) => cell !== null).length >= 6);
    assert.equal(countSudokuSolutions(sudoku.givens, 2), 1, "Sudoku seed " + seed + " must have one solution");
    assert.ok(
      getSudokuConflicts(sudoku.solution).every((row) => row.every((conflict) => !conflict)),
      `Sudoku solution should have no conflicts for seed ${seed}`
    );

    for (let row = 0; row < 4; row++) {
      assert.equal(new Set(sudoku.solution[row]).size, 4);
      assert.equal(new Set(sudoku.solution.map((line) => line[row])).size, 4);
      for (let col = 0; col < 4; col++) {
        assert.equal(
          sudoku.givens[row][col] === null || sudoku.givens[row][col] === sudoku.solution[row][col],
          true
        );
      }
    }
    for (let boxRow = 0; boxRow < 2; boxRow++) {
      for (let boxCol = 0; boxCol < 2; boxCol++) {
        const values = [
          sudoku.solution[boxRow * 2][boxCol * 2],
          sudoku.solution[boxRow * 2][boxCol * 2 + 1],
          sudoku.solution[boxRow * 2 + 1][boxCol * 2],
          sudoku.solution[boxRow * 2 + 1][boxCol * 2 + 1],
        ];
        assert.equal(new Set(values).size, 4);
      }
    }

    const crossword = buildSpanishCrosswordPuzzle(
      INITIAL_VOCAB,
      INITIAL_VERBS,
      INITIAL_GRAMMAR_LESSONS,
      seed,
      seed % 2 === 1
    );
    assert.ok(crossword.entries.length >= 3, `Crossword should have enough clues for seed ${seed}`);
    const starts = new Set<string>();
    for (const entry of crossword.entries) {
      const key = `${entry.direction}:${entry.number}`;
      assert.equal(starts.has(key), false);
      starts.add(key);
      const dr = entry.direction === 'down' ? 1 : 0;
      const dc = entry.direction === 'across' ? 1 : 0;
      for (let index = 0; index < entry.answer.length; index++) {
        assert.equal(
          crossword.solutionGrid[entry.row + dr * index]?.[entry.col + dc * index],
          entry.answer[index],
          `Crossword entry ${entry.number} should match its solution grid`
        );
      }
    }
  }
});

test('all initial A1/A2 grammar lessons have complete bilingual teaching data and valid quiz keys', () => {
  assert.ok(INITIAL_GRAMMAR_LESSONS.length >= 12);
  for (const lesson of INITIAL_GRAMMAR_LESSONS) {
    assert.ok(lesson.titleFa.trim() && lesson.titleEs.trim(), `Lesson ${lesson.id} needs a bilingual title`);
    assert.ok(lesson.summaryFa.trim() && lesson.explanationFa.trim(), `Lesson ${lesson.id} needs a clear explanation`);
    assert.ok(lesson.rules.length >= 2, `Lesson ${lesson.id} needs at least two rule patterns`);
    for (const rule of lesson.rules) {
      assert.ok(rule.label.trim() && rule.formulaEs.trim() && rule.meaningFa.trim(), `Incomplete rule in ${lesson.id}`);
    }
    assert.ok(lesson.examples.length >= 2, `Lesson ${lesson.id} needs bilingual examples`);
    for (const example of lesson.examples) {
      assert.ok(example.es.trim() && example.fa.trim() && example.noteFa.trim(), `Incomplete example in ${lesson.id}`);
    }
    assert.ok(lesson.quiz.length >= 1, `Lesson ${lesson.id} needs a practice question`);
    for (const question of lesson.quiz) {
      assert.ok(question.questionFa.trim() && question.promptEs.trim(), `Incomplete quiz prompt in ${lesson.id}`);
      assert.ok(question.options.length >= 3, `Quiz in ${lesson.id} needs plausible choices`);
      assert.ok(new Set(question.options).size === question.options.length, `Quiz in ${lesson.id} has duplicate choices`);
      assert.ok(Number.isInteger(question.correctIndex) && question.correctIndex >= 0 && question.correctIndex < question.options.length, `Invalid answer key in ${lesson.id}`);
      assert.ok(question.explanationFa.trim(), `Missing answer explanation in ${lesson.id}`);
    }
    const deepDive = GRAMMAR_DEEP_DIVE[lesson.id];
    assert.ok(deepDive, `Initial grammar lesson ${lesson.id} needs deep-dive content`);
    assert.ok(deepDive.sections.length >= 2, `Initial grammar lesson ${lesson.id} needs explanatory sections`);
    assert.ok(deepDive.commonMistakes.length >= 1, `Initial grammar lesson ${lesson.id} needs common-mistake guidance`);
    assert.ok(deepDive.practice.length >= 2, `Initial grammar lesson ${lesson.id} needs written practice`);
  }
});

test('starter vocabulary and Spain-specific slang contain bilingual learning fields', () => {
  assert.ok(INITIAL_VOCAB.length >= 12);
  for (const item of INITIAL_VOCAB) {
    assert.ok(item.es.trim() && item.fa.trim(), `Vocabulary ${item.id} needs Spanish and Persian`);
    assert.ok(item.pronunciation.trim() && item.category.trim(), `Vocabulary ${item.id} needs pronunciation and category`);
    assert.ok(item.exampleEs.trim() && item.exampleFa.trim(), `Vocabulary ${item.id} needs an example and translation`);
    assert.ok(['A1', 'A2', 'B1', 'B2'].includes(item.level), `Vocabulary ${item.id} has an invalid CEFR level`);
  }
});

test('all extended B1/B2 grammar lessons have complete rules, examples, quizzes and deep-dive practice', () => {
  assert.equal(EXTENDED_GRAMMAR_LESSONS.length, 43);
  assert.ok(EXTENDED_GRAMMAR_LESSONS.some((lesson) => lesson.id === 'gr-b2-subordinadas-lugar-modo'));

  for (const lesson of EXTENDED_GRAMMAR_LESSONS) {
    assert.ok(lesson.titleFa.trim() && lesson.titleEs.trim(), `Lesson ${lesson.id} needs a bilingual title`);
    assert.ok(lesson.summaryFa.trim() && lesson.explanationFa.trim(), `Lesson ${lesson.id} needs a clear explanation`);
    assert.ok(lesson.rules.length >= 2, `Lesson ${lesson.id} needs rule examples`);
    for (const rule of lesson.rules) {
      assert.ok(rule.label.trim() && rule.formulaEs.trim() && rule.meaningFa.trim(), `Rule in ${lesson.id} is incomplete`);
    }
    assert.ok(lesson.examples.length >= 2, `Lesson ${lesson.id} needs bilingual examples`);
    for (const example of lesson.examples) {
      assert.ok(example.es.trim() && example.fa.trim() && example.noteFa.trim(), `Example in ${lesson.id} is incomplete`);
    }
    assert.ok(lesson.quiz.length >= 2, `Lesson ${lesson.id} needs at least two quiz questions`);
    for (const question of lesson.quiz) {
      assert.ok(question.questionFa.trim() && question.promptEs.trim(), `Quiz prompt in ${lesson.id} is incomplete`);
      assert.ok(question.options.length >= 3, `Quiz in ${lesson.id} needs at least three options`);
      assert.ok(Number.isInteger(question.correctIndex) && question.correctIndex >= 0 && question.correctIndex < question.options.length, `Quiz answer in ${lesson.id} is out of range`);
      assert.ok(question.explanationFa.trim(), `Quiz explanation in ${lesson.id} is missing`);
    }

    const deepDive = EXTENDED_GRAMMAR_DEEP_DIVE[lesson.id];
    assert.ok(deepDive, `Lesson ${lesson.id} needs deep-dive content`);
    assert.ok(deepDive.sections.length >= 2, `Lesson ${lesson.id} needs explanatory sections`);
    assert.ok(deepDive.commonMistakes.length >= 1, `Lesson ${lesson.id} needs common-mistake guidance`);
    assert.ok(deepDive.practice.length >= 2, `Lesson ${lesson.id} needs written practice`);
    for (const task of deepDive.practice) {
      assert.ok(task.question.trim() && task.answer.trim() && task.translation.trim() && task.explanation.trim(), `Practice in ${lesson.id} is incomplete`);
    }
  }
});

test('short imported stories still receive three grounded reading questions', () => {
  const shortStory = {
    ...INITIAL_STORIES[0],
    id: 'custom-short-reader',
    readingQuestions: undefined,
    paragraphs: [
      { speaker: 'narrator' as const, es: 'Marta vive cerca del parque.', fa: 'مارتا نزدیک پارک زندگی می‌کند.' },
      { speaker: 'narrator' as const, es: 'Cada mañana compra pan en la tienda.', fa: 'او هر صبح از مغازه نان می‌خرد.' },
    ],
  };
  const questions = getReadingQuestionsForStory(shortStory);
  assert.equal(questions.length, 3);
  for (const question of questions) {
    assert.equal(question.options.length, 3);
    assert.equal(new Set(question.options).size, 3);
    assert.ok(question.options[question.correctIndex]);
  }
});

test('one-paragraph manual stories can still build grounded reading questions', () => {
  const shortStory = {
    ...INITIAL_STORIES[0],
    id: 'custom-one-paragraph-reader',
    readingQuestions: undefined,
    paragraphs: [
      { speaker: 'narrator' as const, es: 'Lucía llega temprano a la biblioteca, elige una novela y se sienta junto a la ventana.', fa: 'لوسیا زود به کتابخانه می‌رسد، رمانی انتخاب می‌کند و کنار پنجره می‌نشیند.' },
    ],
  };
  const questions = getReadingQuestionsForStory(shortStory);
  assert.equal(questions.length, 3);
  assert.ok(questions.every((question) => question.options.length === 3 && new Set(question.options).size === 3));
});

test('all built-in graded readers have story-specific, answerable reading questions', () => {
  const allStories = [...INITIAL_STORIES, ...EXTENDED_STORIES, ...MORE_STORIES];
  assert.ok(allStories.length >= 25);
  for (const story of allStories) {
    const questions = getReadingQuestionsForStory(story);
    assert.ok(questions.length >= 3, `${story.id} should have at least three reading questions`);
    for (const question of questions) {
      assert.ok(question.id);
      assert.ok(question.questionFa.trim());
      assert.ok(question.questionEs.trim());
      assert.equal(question.options.length, 3, `${story.id} should have three options per question`);
      assert.equal(new Set(question.options).size, 3, `${story.id} should use distinct answer options`);
      assert.ok(question.correctIndex >= 0 && question.correctIndex < question.options.length);
      assert.ok(question.explanationFa.trim());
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

test('custom non-Firebase account service registers, authenticates, updates profile, and revokes old tokens on password change', async () => {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const {
    createAccountService,
    extractBearerToken,
    extractCookieValue,
    hashPassword,
    verifyPassword,
    verifySessionToken,
  } = await import('../../server/auth.ts');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lq-auth-test-'));
  try {
    const service = createAccountService({
      dataDir: tmpDir,
      sessionSecret: 'test-session-secret-0123456789abcdef',
    });

    const hashed = hashPassword('secret123');
    assert.equal(verifyPassword('secret123', hashed), true);
    assert.equal(verifyPassword('wrongpass', hashed), false);

    const registered = service.register({
      email: '  TestUser@Example.COM ',
      password: 'password123',
      displayName: '  Sara  ',
    });
    assert.equal(registered.user.email, 'testuser@example.com');
    assert.equal(registered.user.displayName, 'Sara');
    assert.ok(service.authenticateToken(registered.token)?.uid === registered.user.uid);

    assert.throws(
      () => service.register({ email: 'testuser@example.com', password: 'password123', displayName: 'Dup' }),
      /قبلاً ثبت شده/
    );

    const loggedIn = service.login({ email: 'TESTUSER@example.com', password: 'password123' });
    assert.equal(loggedIn.user.uid, registered.user.uid);
    assert.ok(verifySessionToken(loggedIn.token, 'test-session-secret-0123456789abcdef'));
    assert.equal(verifySessionToken(`${loggedIn.token}x`, 'test-session-secret-0123456789abcdef'), null);

    assert.throws(
      () => service.login({ email: 'testuser@example.com', password: 'incorrect' }),
      /اشتباه است/
    );

    const updatedProfile = service.updateProfile({ uid: registered.user.uid, displayName: 'Sara Madrid' });
    assert.equal(updatedProfile.user.displayName, 'Sara Madrid');

    const rotated = service.changePassword({
      uid: registered.user.uid,
      currentPassword: 'password123',
      newPassword: 'newpassword456',
    });
    // Old token must be invalidated once password changes
    assert.equal(service.authenticateToken(loggedIn.token), null);
    assert.equal(service.authenticateToken(rotated.token)?.displayName, 'Sara Madrid');

    assert.throws(
      () => service.login({ email: 'testuser@example.com', password: 'password123' }),
      /اشتباه است/
    );
    const relogged = service.login({ email: 'testuser@example.com', password: 'newpassword456' });
    assert.equal(relogged.user.uid, registered.user.uid);

    assert.equal(extractBearerToken('Bearer abc.def'), 'abc.def');
    assert.equal(extractCookieValue('foo=1; lq_session=tok%2E123; bar=2', 'lq_session'), 'tok.123');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('live transcript helpers guard interruptions, stream model translations, and map saved audio turns', async () => {
  const {
    buildGrammarScenarioValue,
    buildSavedConversationAudioLines,
    DEFAULT_LIVE_FEMALE_VOICE,
    extractGrammarLessonId,
    FEMALE_SPAIN_LIVE_VOICES,
    formatGrammarScenarioPrompt,
    getStreamingTranslationPlan,
    hasPersianScript,
    isLikelyNonPersianExplanation,
    mergeLiveTranscriptChunk,
    shouldInterruptModelTurnWithUserChunk,
  } = await import('./liveTranscriptLogic');

  assert.equal(DEFAULT_LIVE_FEMALE_VOICE, 'es-es-commercial-7');
  assert.ok(FEMALE_SPAIN_LIVE_VOICES.some((v) => v.id === DEFAULT_LIVE_FEMALE_VOICE));

  // Grammar scenario encoding & prompt formatting
  const grScenario = buildGrammarScenarioValue('gr-a2-ser-estar');
  assert.equal(extractGrammarLessonId(grScenario), 'gr-a2-ser-estar');
  assert.equal(extractGrammarLessonId('Café y tapas en Madrid (es-ES)'), null);
  assert.ok(
    formatGrammarScenarioPrompt({
      titleEs: 'Ser vs Estar',
      titleFa: 'تفاوت ser و estar',
      level: 'A2',
      summaryFa: 'برای مکان از estar استفاده می‌کنیم.',
    }).includes('Ser vs Estar')
  );

  // Persian feedback guard detects leaked Spanish/English prose while allowing quoted Spanish terms
  assert.equal(hasPersianScript('این جمله درست است.'), true);
  assert.equal(hasPersianScript('Esta frase tiene un error.'), false);
  assert.equal(isLikelyNonPersianExplanation('Debes usar "estar" para hablar de la ubicación.'), true);
  assert.equal(isLikelyNonPersianExplanation('برای اشاره به مکان باید از فعل «estar» استفاده کنی نه «ser».'), false);
  assert.equal(isLikelyNonPersianExplanation(''), false);

  assert.equal(mergeLiveTranscriptChunk('¡Hola', 'amigo!'), '¡Hola amigo!');
  assert.equal(mergeLiveTranscriptChunk('Hola', ', Sofía.'), 'Hola, Sofía.');

  // Ambient single-char or short echo bursts during tutor audio should not split Sofía's turn
  assert.equal(shouldInterruptModelTurnWithUserChunk('...', true), false);
  assert.equal(shouldInterruptModelTurnWithUserChunk('sí', true), false);
  assert.equal(shouldInterruptModelTurnWithUserChunk('pero quiero café', true), true);
  assert.equal(shouldInterruptModelTurnWithUserChunk('hola', false), true);

  // User turns translate after sealing so translation never interrupts mid-sentence
  assert.deepEqual(
    getStreamingTranslationPlan({
      role: 'user',
      textEs: 'Hola Sofía quiero pedir un café',
      lastTranslatedLen: 0,
      simultaneousEnabled: true,
      isSealed: false,
    }),
    { shouldTranslate: false, delayMs: 0 }
  );
  assert.deepEqual(
    getStreamingTranslationPlan({
      role: 'user',
      textEs: 'Hola Sofía quiero pedir un café',
      lastTranslatedLen: 0,
      simultaneousEnabled: true,
      isSealed: true,
    }),
    { shouldTranslate: true, delayMs: 20 }
  );

  // Model turns stream Persian translation incrementally as clauses arrive
  const modelPlan = getStreamingTranslationPlan({
    role: 'model',
    textEs: '¡Claro que sí!',
    lastTranslatedLen: 0,
    simultaneousEnabled: true,
    isSealed: false,
  });
  assert.equal(modelPlan.shouldTranslate, true);

  const mappedLines = buildSavedConversationAudioLines([
    { id: '1', role: 'model', textEs: '¡Hola! ¿Qué tal?' },
    { id: '2', role: 'user', textEs: '   ' },
    { id: '3', role: 'user', textEs: 'Muy bien, gracias.' },
  ]);
  assert.deepEqual(mappedLines, [
    { speaker: 'female', text: '¡Hola! ¿Qué tal?' },
    { speaker: 'male', text: 'Muy bien, gracias.' },
  ]);
});

test('buildExamDeck rotates questions on repeated imperative grammar exams and curriculum includes food/animal/personality categories', async () => {
  const { GRAMMAR_DEEP_DIVE } = await import('../data/grammarDeepDive');
  const { DEFAULT_VOCAB_CATEGORIES } = await import('../data/curriculum');

  for (const cat of ['غذاها و میوه‌ها', 'حیوانات', 'توصیف ظاهر و شخصیت']) {
    assert.ok(DEFAULT_VOCAB_CATEGORIES.includes(cat), `Missing default category: ${cat}`);
    assert.ok(
      INITIAL_VOCAB.some((v) => v.category === cat && v.es && v.fa && v.exampleEs && v.exampleFa),
      `Missing starter vocab item in category: ${cat}`
    );
  }

  const attempt1 = buildExamDeck({
    vocab: INITIAL_VOCAB,
    grammar: INITIAL_GRAMMAR_LESSONS,
    verbs: INITIAL_VERBS,
    scopeType: 'grammar',
    grammarLessonId: 'gr-b1-imperativo',
    questionCount: 6,
    seed: 11,
    deepDiveMap: GRAMMAR_DEEP_DIVE,
  });
  assert.equal(attempt1.length, 6);

  const attempt2 = buildExamDeck({
    vocab: INITIAL_VOCAB,
    grammar: INITIAL_GRAMMAR_LESSONS,
    verbs: INITIAL_VERBS,
    scopeType: 'grammar',
    grammarLessonId: 'gr-b1-imperativo',
    questionCount: 6,
    seed: 97,
    excludeIds: attempt1.map((q) => q.id),
    deepDiveMap: GRAMMAR_DEEP_DIVE,
  });
  assert.equal(attempt2.length, 6);

  const ids1 = new Set(attempt1.map((q) => q.id));
  const unseenInAttempt2 = attempt2.filter((q) => !ids1.has(q.id));
  assert.ok(
    unseenInAttempt2.length >= 4,
    `Expected repeated imperative exam to introduce fresh unseen questions, got ${unseenInAttempt2.length}`
  );
  assert.notEqual(
    attempt1.map((q) => q.promptEs).join('|'),
    attempt2.map((q) => q.promptEs).join('|')
  );
});

test('splitTextIntoSpeechChunks breaks long Spanish dialogue turns within offline TTS bounds while keeping every word', () => {
  const longTurn =
    'Buenos días, disculpa la demora pero había muchísimo tráfico en el centro de Madrid. ' +
    'Primero fuimos a recoger los billetes de tren en la estación de Atocha y después pasamos por la farmacia para comprar unas pastillas. ' +
    '¿Todavía tenemos tiempo para tomar un café rápido antes de que empiece la reunión con el director?';

  assert.ok(longTurn.length > 200);
  const chunks = splitTextIntoSpeechChunks(longTurn, 160);
  assert.ok(chunks.length >= 2);
  for (const chunk of chunks) {
    assert.ok(chunk.length <= 160, `Expected chunk <= 160 chars, got ${chunk.length}`);
  }
  assert.equal(chunks.join(' '), longTurn);
  assert.deepEqual(splitTextIntoSpeechChunks('   '), []);
});

test('normalizeLoadedExamTasks and buildCertificationExamMistakes tolerate missing nested arrays safely', () => {
  assert.deepEqual(normalizeLoadedExamTasks(null), []);
  const normalized = normalizeLoadedExamTasks([
    {
      taskNumber: 1,
      titleFa: 'نگارش نامه',
      stimulusEs: 'Escribe un correo.',
      items: [{ promptFa: 'سؤال', options: undefined as unknown as string[], correctIndex: 0 }] as never,
      optionBankEs: undefined as unknown as string[],
      followUpsEs: undefined as unknown as string[],
    },
  ]);

  assert.equal(normalized.length, 1);
  assert.deepEqual(normalized[0].optionBankEs, []);
  assert.deepEqual(normalized[0].followUpsEs, []);
  assert.deepEqual(normalized[0].items[0].options, []);

  // Verify mapping does not throw even when reading/listening task.items was unexpectedly absent
  const mistakes = buildCertificationExamMistakes({
    family: 'DELE',
    level: 'A2',
    section: 'reading',
    tasks: [{ ...normalized[0], items: undefined as unknown as typeof normalized[0]['items'] }],
    answers: {},
  });
  assert.deepEqual(mistakes, []);
});


test('expanded Spanish vocabulary, slang and verb collections preserve the three separate modules', () => {
  assert.ok(EXPANDED_VOCAB.length >= 100, 'the expanded vocabulary collection should add at least 100 words');
  assert.ok(EXPANDED_SLANGS.length >= 45, 'the expanded slang collection should add at least 45 expressions');
  assert.ok(EXPANDED_VERBS.length >= 35, 'the expanded verb collection should add at least 35 verbs');

  for (const word of EXPANDED_VOCAB) {
    assert.ok(word.es.trim() && word.fa.trim(), `Vocabulary item ${word.id} must be bilingual`);
    assert.ok(word.exampleEs.trim() && word.exampleFa.trim(), `Vocabulary item ${word.id} needs a bilingual example`);
    assert.ok(DEFAULT_VOCAB_CATEGORIES.includes(word.category), `Unknown category: ${word.category}`);
  }
  for (const slang of EXPANDED_SLANGS) {
    assert.ok(slang.es.trim() && slang.fa.trim() && slang.exampleEs.trim() && slang.exampleFa.trim());
    assert.equal('category' in slang, false, 'slang items must not carry a category');
  }
  for (const verb of EXPANDED_VERBS) {
    assert.ok(verb.infinitive.trim() && verb.translationFa.trim());
    assert.equal('category' in verb, false, 'verb items must not carry a category');
  }
});

test('newly entered vocabulary is automatically routed to an appropriate existing category', () => {
  assert.equal(inferVocabularyCategory('la contraseña', DEFAULT_VOCAB_CATEGORIES), 'فناوری و ارتباطات');
  assert.equal(inferVocabularyCategory('el tobillo', DEFAULT_VOCAB_CATEGORIES), 'سلامت و بدن');
  assert.equal(inferVocabularyCategory('la beca', DEFAULT_VOCAB_CATEGORIES), 'تحصیل و آموزش');
  assert.equal(inferVocabularyCategory('el andén', DEFAULT_VOCAB_CATEGORIES), 'حمل‌ونقل');
  assert.equal(inferVocabularyCategory('el boceto', DEFAULT_VOCAB_CATEGORIES), 'هنر و سرگرمی');
});


test('automatic vocabulary categorization uses the headword and meaning, not incidental example words', () => {
  const samples = [
    ['la farmacia', 'داروخانه', 'سلامت و بدن'],
    ['el teclado', 'صفحه‌کلید', 'فناوری و ارتباطات'],
    ['la mudanza', 'اسباب‌کشی', 'خانه و فضا'],
    ['el probador', 'اتاق پرو', 'پوشاک و خرید'],
    ['el zumo', 'آب‌میوه', 'خوراکی و کافه'],
    ['la tostada', 'نان تست', 'خوراکی و کافه'],
    ['el descuento', 'تخفیف', 'پول و امور مالی'],
    ['el sueldo', 'حقوق / دستمزد', 'پول و امور مالی'],
    ['la nómina', 'فیش حقوقی', 'پول و امور مالی'],
    ['el senderismo', 'طبیعت‌گردی', 'ورزش و فعالیت بدنی'],
    ['el paisaje', 'منظره', 'طبیعت و آب‌وهوا'],
    ['de todas formas', 'در هر صورت', 'اتصال‌دهنده‌ها'],
  ] as const;

  for (const [spanish, persian, expected] of samples) {
    assert.equal(
      inferVocabularyCategory(spanish, DEFAULT_VOCAB_CATEGORIES, persian),
      expected,
      `Unexpected category for ${spanish}`
    );
  }
});

test('every expanded vocabulary entry is classified into its curated category', () => {
  for (const word of EXPANDED_VOCAB) {
    assert.equal(
      inferVocabularyCategory(word.es, DEFAULT_VOCAB_CATEGORIES, word.fa),
      word.category,
      `Wrong automatic category for ${word.es}`
    );
  }
});

test('Persian category matching does not use accidental partial-word matches', () => {
  assert.equal(
    inferVocabularyCategory('', DEFAULT_VOCAB_CATEGORIES, 'اسباب‌کشی'),
    'خانه و فضا'
  );
});


test('reflexive verbs can be conjugated and saved with correctly placed clitics', () => {
  const present = conjugateSpanishOffline('levantarse', 'Presente');
  assert.deepEqual(present, [
    'me levanto',
    'te levantas',
    'se levanta',
    'nos levantamos',
    'os levantáis',
    'se levantan',
  ]);

  assert.deepEqual(conjugateSpanishOffline('levantarse', 'Pretérito Perfecto'), [
    'me he levantado',
    'te has levantado',
    'se ha levantado',
    'nos hemos levantado',
    'os habéis levantado',
    'se han levantado',
  ]);

  assert.deepEqual(conjugateSpanishOffline('levantarse', 'Futuro Próximo (Ir a + infinitivo)'), [
    'voy a levantarme',
    'vas a levantarte',
    'va a levantarse',
    'vamos a levantarnos',
    'vais a levantaros',
    'van a levantarse',
  ]);

  assert.deepEqual(conjugateSpanishOffline('levantarse', 'Imperativo'), [
    '—',
    'levántate',
    'levántese',
    'levantémonos',
    'levantaos',
    'levántense',
  ]);

  assert.deepEqual(conjugateSpanishOffline('levantarse', 'Imperativo negativo'), [
    '—',
    'no te levantes',
    'no se levante',
    'no nos levantemos',
    'no os levantéis',
    'no se levanten',
  ]);

  assert.deepEqual(conjugateSpanishOffline('dormirse', 'Presente'), [
    'me duermo',
    'te duermes',
    'se duerme',
    'nos dormimos',
    'os dormís',
    'se duermen',
  ]);
  assert.deepEqual(conjugateSpanishOffline('acostarse', 'Presente'), [
    'me acuesto',
    'te acuestas',
    'se acuesta',
    'nos acostamos',
    'os acostáis',
    'se acuestan',
  ]);
  assert.deepEqual(conjugateSpanishOffline('despertarse', 'Presente'), [
    'me despierto',
    'te despiertas',
    'se despierta',
    'nos despertamos',
    'os despertáis',
    'se despiertan',
  ]);
  assert.equal(isKnownIrregularVerb('dormirse'), true);

  const saved = buildOfflineVerbEntry('levantarse', 'از خواب بلند شدن');
  assert.equal(saved.infinitive, 'levantarse');
  assert.equal(saved.type, 'منظم (-ar/-er/-ir)');
  assert.deepEqual(saved.tenses.Presente.map((row) => row.form), present);
  assert.deepEqual(normalizeVerbEntry(saved).tenses['Imperativo'].map((row) => row.form), [
    '—', 'levántate', 'levántese', 'levantémonos', 'levantaos', 'levántense',
  ]);

  const irregularReflexive = buildOfflineVerbEntry('irse', 'رفتن');
  assert.equal(irregularReflexive.type, 'بی‌قاعده');
  assert.deepEqual(irregularReflexive.tenses.Presente.map((row) => row.form), [
    'me voy', 'te vas', 'se va', 'nos vamos', 'os vais', 'se van',
  ]);
  assert.deepEqual(irregularReflexive.tenses.Imperativo.map((row) => row.form), [
    '—', 'vete', 'váyase', 'vámonos', 'idos', 'váyanse',
  ]);
});

test('mistakeLog deduplicates entries, tracks repeats, filters, summarizes stats, and allows auto-corrected manual drafts', async () => {
  const {
    buildMistakeStats,
    filterMistakes,
    normalizeMistakeKey,
    upsertMistake,
    upsertMistakesBatch,
    validateManualMistakeDraft,
  } = await import('./mistakeLog');

  // Key ignores casing, extra spaces, and edge punctuation
  assert.equal(
    normalizeMistakeKey('Yo gusto el café!', 'Me gusta el café.'),
    normalizeMistakeKey('  yo   gusto el café ', 'me gusta el café')
  );

  // Manual draft requires wrongText only so correctedText can be auto-generated
  assert.equal(validateManualMistakeDraft({ wrongText: '   ', correctedText: '' }, 'fa').valid, false);
  assert.equal(
    validateManualMistakeDraft({ wrongText: 'Yo gusto el café', correctedText: '' }, 'fa').valid,
    true
  );

  let list = upsertMistake(
    [],
    {
      wrongText: 'Yo gusto el café',
      correctedText: 'Me gusta el café',
      category: 'grammar',
      sourceLabel: 'مکالمه آزاد',
      explanationFa: 'با gustar از ضمیر غیرمستقیم استفاده می‌شود.',
      level: 'A1',
    },
    '2026-12-18T10:00:00.000Z'
  );
  assert.equal(list.length, 1);
  assert.equal(list[0].repeatCount, 1);

  // Mark reviewed, then re-encounter the same mistake -> un-reviewed, repeatCount increments, richer note kept
  list = [{ ...list[0], reviewed: true }];
  list = upsertMistake(
    list,
    {
      wrongText: 'yo gusto el café!',
      correctedText: 'me gusta el café.',
      category: 'conversation',
      sourceLabel: 'تماس صوتی',
      explanationFa: 'در اسپانیایی باید بگوییم Me gusta el café نه Yo gusto el café.',
      ruleTipFa: 'gustar با فاعل جمع می‌شوند و مفعول غیرمستقیم می‌گیرد.',
    },
    '2026-12-18T12:00:00.000Z'
  );
  assert.equal(list.length, 1);
  assert.equal(list[0].repeatCount, 2);
  assert.equal(list[0].reviewed, false);
  assert.ok(list[0].ruleTipFa?.includes('gustar'));

  // Batch add an external mistake and a reading mistake
  list = upsertMistakesBatch(
    list,
    [
      {
        wrongText: 'La problema',
        correctedText: 'El problema',
        category: 'external',
        sourceLabel: 'کتاب درسی',
        explanationFa: 'کلمه problema مذکر است.',
        isManual: true,
        reviewed: true,
      },
      {
        wrongText: 'comio',
        correctedText: 'comió',
        category: 'spelling',
        sourceLabel: 'تمرین نوشتاری',
        explanationFa: 'نیاز به تیلده روی حرف ó دارد.',
      },
    ],
    '2026-12-18T13:00:00.000Z'
  );

  const stats = buildMistakeStats(list);
  assert.equal(stats.total, 3);
  assert.equal(stats.pending, 2);
  assert.equal(stats.reviewed, 1);
  assert.equal(stats.repeated, 1);
  assert.equal(stats.byCategory.external, 1);
  assert.equal(stats.byCategory.spelling, 1);

  assert.equal(filterMistakes(list, { status: 'reviewed' }).length, 1);
  assert.equal(filterMistakes(list, { category: 'spelling' }).length, 1);
  assert.equal(filterMistakes(list, { query: 'تیلده' }).length, 1);
  assert.equal(filterMistakes(list, { query: 'problema' }).length, 1);
});

test('buildCustomWidgetPalette computes harmonious valid hex palettes and resolves new presets', async () => {
  const { buildCustomWidgetPalette, getWidgetThemeMeta, WIDGET_THEMES } = await import('./flashcardWidget');

  assert.ok(WIDGET_THEMES.length >= 7);
  assert.equal(getWidgetThemeMeta('orchid').id, 'orchid');
  assert.equal(getWidgetThemeMeta('aurora').id, 'aurora');

  for (const hex of ['#EC4899', '#0EA5E9', '#14B8A6', 'F97316', 'invalid']) {
    const palette = buildCustomWidgetPalette(hex);
    for (const value of [
      palette.baseHex,
      palette.skyTop,
      palette.skyMid,
      palette.skyBottom,
      palette.lipShadow,
      palette.rimHex,
      palette.cloudHex,
      palette.btnSecondaryBg,
      palette.btnSecondaryBorder,
      palette.bannerBg,
      palette.cardTintTop,
      palette.cardTintBottom,
    ]) {
      assert.match(value, /^#[0-9a-fA-F]{6}$/);
    }
  }
});

test('game generators prioritize unseen items when excludeIds are supplied', () => {
  const firstDeck = buildGameDeck({
    vocab: INITIAL_VOCAB,
    grammar: INITIAL_GRAMMAR_LESSONS,
    verbs: INITIAL_VERBS,
    mode: 'vocab',
    limit: 6,
    seed: 11,
  });
  const firstIds = firstDeck.map((q) => q.id);
  const secondDeck = buildGameDeck({
    vocab: INITIAL_VOCAB,
    grammar: INITIAL_GRAMMAR_LESSONS,
    verbs: INITIAL_VERBS,
    mode: 'vocab',
    limit: 6,
    seed: 29,
    excludeIds: firstIds,
  });
  assert.equal(secondDeck.length, 6);
  const overlapDeck = secondDeck.filter((q) => firstIds.includes(q.id));
  assert.equal(overlapDeck.length, 0, 'second vocab deck should exclude previously seen ids');

  const firstMatch = buildMatchPairs(INITIAL_VOCAB, 6, 3);
  const firstMatchIds = firstMatch.map((p) => p.id);
  const secondMatch = buildMatchPairs(INITIAL_VOCAB, 6, 17, firstMatchIds);
  assert.equal(secondMatch.length, 6);
  assert.equal(secondMatch.filter((p) => firstMatchIds.includes(p.id)).length, 0);

  const firstScramble = buildScrambleItems(INITIAL_VOCAB, 4, 5);
  const firstScrambleIds = firstScramble.map((s) => s.id);
  const secondScramble = buildScrambleItems(INITIAL_VOCAB, 4, 23, firstScrambleIds);
  assert.equal(secondScramble.length, 4);
  assert.equal(secondScramble.filter((s) => firstScrambleIds.includes(s.id)).length, 0);
});

test('mistake card helpers detect Persian vs Spanish script direction and pick Spanish speech targets', async () => {
  const {
    getMistakeTextDir,
    isPureSpanishMistakeText,
    resolveMistakeSpeakTarget,
  } = await import('./mistakeLog');

  assert.equal(getMistakeTextDir('conseguir'), 'ltr');
  assert.equal(getMistakeTextDir('Me gusta el café'), 'ltr');
  assert.equal(getMistakeTextDir('طرح اولیه / اتود'), 'rtl');
  assert.equal(getMistakeTextDir('به دست آوردن / موفق شدن'), 'rtl');

  assert.equal(isPureSpanishMistakeText('conseguir'), true);
  assert.equal(isPureSpanishMistakeText('به دست آوردن / موفق شدن'), false);

  // Vocab quiz mistake where wrong/corrected are Persian meanings and promptContext is the Spanish word
  assert.equal(
    resolveMistakeSpeakTarget({
      promptContext: 'conseguir',
      wrongText: 'طرح اولیه / اتود',
      correctedText: 'به دست آوردن / موفق شدن',
    }),
    'conseguir'
  );

  // Grammar mistake where correctedText is Spanish
  assert.equal(
    resolveMistakeSpeakTarget({
      promptContext: 'جمله صحیح را انتخاب کنید',
      wrongText: 'Yo gusto el café',
      correctedText: 'Me gusta el café',
    }),
    'Me gusta el café'
  );
});

test('word sudoku and crossword puzzles prioritize unseen themes and answers across rounds', async () => {
  const { buildWordSudokuPuzzle, buildSpanishCrosswordPuzzle } = await import('./wordPuzzleLogic');

  const firstSudoku = buildWordSudokuPuzzle(INITIAL_VOCAB, INITIAL_VERBS, 11, false, []);
  const secondSudoku = buildWordSudokuPuzzle(INITIAL_VOCAB, INITIAL_VERBS, 11, false, [
    firstSudoku.themeId,
  ]);
  assert.notEqual(
    secondSudoku.themeId,
    firstSudoku.themeId,
    'second sudoku round should rotate away from excluded themeId'
  );

  const firstCw = buildSpanishCrosswordPuzzle(
    [...INITIAL_VOCAB, ...EXPANDED_VOCAB],
    [...INITIAL_VERBS, ...EXPANDED_VERBS],
    INITIAL_GRAMMAR_LESSONS,
    13,
    false,
    []
  );
  const firstAnswers = firstCw.entries.map((e) => e.answer);
  const secondCw = buildSpanishCrosswordPuzzle(
    [...INITIAL_VOCAB, ...EXPANDED_VOCAB],
    [...INITIAL_VERBS, ...EXPANDED_VERBS],
    INITIAL_GRAMMAR_LESSONS,
    29,
    false,
    firstAnswers
  );
  const secondAnswers = secondCw.entries.map((e) => e.answer);
  assert.ok(secondAnswers.length >= 4);
  const overlapCount = secondAnswers.filter((a) => firstAnswers.includes(a)).length;
  assert.equal(overlapCount, 0, 'crossword should avoid repeating answers from previous round when unseen words exist');
});

test('extractSpanishSpeakText isolates Spanish audio targets from mixed Spanish/Persian strings', async () => {
  const { extractSpanishSpeakText, resolveMistakeSpeakTarget } = await import('./mistakeLog');

  assert.equal(extractSpanishSpeakText('la mesa = میز'), 'la mesa');
  assert.equal(extractSpanishSpeakText('Estoy muy cansado (خیلی خسته‌ام)'), 'Estoy muy cansado');
  assert.equal(extractSpanishSpeakText('فقط توضیح فارسی'), null);
  assert.equal(
    resolveMistakeSpeakTarget({
      promptContext: 'جفت‌سازی کارت',
      wrongText: 'la mesa = صندلی',
      correctedText: 'la mesa = میز',
    }),
    'la mesa'
  );
});

test('account data service and mergeAccountSnapshots preserve saved words and progress across logout and login', async () => {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const { createAccountService, resolveSafeUserDataFile } = await import('../../server/auth');
  const { createEmptyAccountSnapshot, mergeAccountSnapshots, sanitizeAccountSnapshot } = await import('./accountSync');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lq-userdata-'));
  try {
    const service = createAccountService({
      dataDir: tmpDir,
      sessionSecret: 'test-session-secret-0123456789abcdef',
    });
    const reg = service.register({
      email: 'learner@example.com',
      password: 'password123',
      displayName: 'Sara',
    });

    // Reject path traversal or unknown uids
    assert.throws(() => resolveSafeUserDataFile(tmpDir, '../etc/passwd'), /معتبر نیست/);
    assert.throws(() => service.getUserData('nonexistent-uid'), /نشست کاربری/);
    assert.equal(service.getUserData(reg.user.uid), null);

    const savedSnap = createEmptyAccountSnapshot();
    savedSnap.customVocab = [
      {
        id: 'custom-madrugada',
        es: 'la madrugada',
        fa: 'بامداد',
        pronunciation: 'la ma-dru-ga-da',
        category: 'زمان و روزمرگی',
        level: 'B1',
        exampleEs: 'Salimos de madrugada.',
        exampleFa: 'بامداد راه افتادیم.',
        isCustom: true,
      },
    ];
    savedSnap.learnedVocabIds = ['voc-1', 'custom-madrugada'];
    savedSnap.stats.xp = 340;

    service.saveUserData(reg.user.uid, savedSnap);

    // Simulate logging out and logging back in on a fresh/reopened session
    const relogin = service.login({ email: 'learner@example.com', password: 'password123' });
    const restoredRaw = service.getUserData(relogin.user.uid);
    assert.ok(restoredRaw);

    const guestUnsynced = createEmptyAccountSnapshot();
    guestUnsynced.customVocab = [
      {
        id: 'custom-sobretodo',
        es: 'sobre todo',
        fa: 'به‌ویژه',
        pronunciation: 'so-bre to-do',
        category: 'عبارت‌های روزمره',
        level: 'B1',
        exampleEs: 'Me gusta Madrid, sobre todo en primavera.',
        exampleFa: 'مادرید را دوست دارم، به‌ویژه در بهار.',
        isCustom: true,
      },
    ];
    guestUnsynced.learnedVocabIds = ['voc-2'];

    const merged = mergeAccountSnapshots(
      guestUnsynced,
      sanitizeAccountSnapshot(restoredRaw)
    );
    assert.equal(merged.customVocab.length, 2);
    assert.ok(merged.customVocab.some((v) => v.es === 'la madrugada'));
    assert.ok(merged.customVocab.some((v) => v.es === 'sobre todo'));
    assert.ok(merged.learnedVocabIds.includes('voc-1'));
    assert.ok(merged.learnedVocabIds.includes('voc-2'));
    assert.equal(merged.stats.xp, 340);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('account snapshots preserve awarded grammar lesson IDs through sanitation and merging', async () => {
  const { createEmptyAccountSnapshot, mergeAccountSnapshots, sanitizeAccountSnapshot } = await import('./accountSync');

  const local = createEmptyAccountSnapshot();
  local.stats.awardedGrammarIds = ['gr-a1-el-tiempo', 'gr-a1-el-tiempo', '', 'gr-a2-ayuda'];
  const remote = createEmptyAccountSnapshot();
  remote.stats.awardedGrammarIds = ['gr-a2-ayuda', 'gr-b1-opiniones'];

  const sanitized = sanitizeAccountSnapshot(local);
  assert.deepEqual(sanitized.stats.awardedGrammarIds, ['gr-a1-el-tiempo', 'gr-a2-ayuda']);

  const merged = mergeAccountSnapshots(local, remote);
  assert.deepEqual(merged.stats.awardedGrammarIds, [
    'gr-a2-ayuda',
    'gr-b1-opiniones',
    'gr-a1-el-tiempo',
  ]);
});

test('suggestVocabularyCategory assigns tapped lookup words to semantic curriculum categories cleanly', () => {
  assert.equal(
    inferVocabularyCategory('tostada', DEFAULT_VOCAB_CATEGORIES, 'نان تست'),
    'خوراکی و کافه'
  );
  assert.equal(
    inferVocabularyCategory('aeropuerto', DEFAULT_VOCAB_CATEGORIES, 'فرودگاه'),
    'سفر'
  );
  assert.equal(
    inferVocabularyCategory('viajar', DEFAULT_VOCAB_CATEGORIES, 'سفر کردن'),
    'سفر'
  );
});

test('parseStoredJson and sanitizeUserStats reject null or mismatched JSON shapes instead of crashing app boot', async () => {
  const { DEFAULT_STATS, parseStoredJson, sanitizeUserStats } = await import('./storage');

  assert.deepEqual(parseStoredJson('null', []), []);
  assert.deepEqual(parseStoredJson('{"bad":true}', []), []);
  assert.deepEqual(parseStoredJson('"not-an-array"', ['a']), ['a']);
  assert.deepEqual(parseStoredJson('malformed-json', { ok: true }), { ok: true });
  assert.deepEqual(parseStoredJson('[1,2]', { ok: true }), { ok: true });
  assert.equal(parseStoredJson('null', 0.95), 0.95);
  assert.equal(parseStoredJson('"0.95"', 0.95), 0.95);
  assert.equal(parseStoredJson('1.1', 0.95), 1.1);
  assert.equal(parseStoredJson('null', false), false);

  const corruptedStats = sanitizeUserStats({
    xp: -50,
    streakDays: 'broken',
    gamesCompleted: Number.NaN,
    completedLessons: null,
    awardedGrammarIds: [123, 'gr-a1-1', ''],
    currentLevel: 'Z9',
  });
  assert.equal(corruptedStats.xp, 0);
  assert.equal(corruptedStats.streakDays, DEFAULT_STATS.streakDays);
  assert.equal(corruptedStats.gamesCompleted, DEFAULT_STATS.gamesCompleted);
  assert.deepEqual(corruptedStats.completedLessons, []);
  assert.deepEqual(corruptedStats.awardedGrammarIds, ['gr-a1-1']);
  assert.equal(corruptedStats.currentLevel, DEFAULT_STATS.currentLevel);

  assert.deepEqual(sanitizeUserStats(null).completedLessons, []);
});

test('timeStretchPcmFloat32 changes duration while preserving female pitch', async () => {
  const { timeStretchPcmFloat32 } = await import('./liveTranscriptLogic');
  const sampleRate = 24000;
  const freq = 240; // ~female F0
  const input = new Float32Array(sampleRate * 0.2); // 200 ms
  for (let i = 0; i < input.length; i++) {
    input[i] = Math.sin((2 * Math.PI * freq * i) / sampleRate);
  }

  const measureZeroCrossFreq = (buf: Float32Array) => {
    let crossings = 0;
    const start = Math.floor(buf.length * 0.15);
    const end = Math.floor(buf.length * 0.85);
    for (let i = start + 1; i < end; i++) {
      if (buf[i - 1] <= 0 && buf[i] > 0) crossings++;
    }
    const durSec = (end - start) / sampleRate;
    return crossings / durSec;
  };

  const unchanged = timeStretchPcmFloat32(input, sampleRate, 1);
  assert.equal(unchanged.length, input.length);
  const nearUnity = timeStretchPcmFloat32(input, sampleRate, 0.95);
  assert.equal(nearUnity, input, 'default 0.95x playback should pass untouched studio PCM through');

  const slower = timeStretchPcmFloat32(input, sampleRate, 0.75);
  assert.ok(
    Math.abs(slower.length - input.length / 0.75) < 50,
    `expected slower length ~${input.length / 0.75}, got ${slower.length}`
  );
  const slowerHz = measureZeroCrossFreq(slower);
  assert.ok(
    Math.abs(slowerHz - freq) < 25,
    `expected pitch ~${freq}Hz at 0.75x, got ${slowerHz.toFixed(1)}Hz`
  );

  const faster = timeStretchPcmFloat32(input, sampleRate, 1.25);
  assert.ok(
    Math.abs(faster.length - input.length / 1.25) < 50,
    `expected faster length ~${input.length / 1.25}, got ${faster.length}`
  );
  const fasterHz = measureZeroCrossFreq(faster);
  assert.ok(
    Math.abs(fasterHz - freq) < 25,
    `expected pitch ~${freq}Hz at 1.25x, got ${fasterHz.toFixed(1)}Hz`
  );
});

test('all verb-tense grammar lessons include comprehensive irregular verb guides', async () => {
  const { GRAMMAR_IRREGULAR_VERBS } = await import('../data/grammarIrregularVerbs');
  const expectedIds = [
    'gr-a1-ser-estar',
    'gr-a2-perfecto-indefinido',
    'gr-b1-preterito-imperfecto',
    'gr-b1-pluscuamperfecto',
    'gr-b1-futuro-simple-perfecto',
    'gr-b1-imperativo',
    'gr-b2-condicional',
    'gr-b2-condicional-compuesto',
    'gr-b2-subjuntivo',
    'gr-b2-imperfecto-subjuntivo',
    'gr-b2-perfecto-subjuntivo',
    'gr-b2-pluscuamperfecto-subjuntivo',
    'gr-b2-gerundio-participio',
    'gr-b2-condicionales',
    'gr-a2-reflexivos',
    'gr-b2-ser-estar-avanzado',
    'gr-b2-pasiva',
    'gr-b2-estilo-indirecto',
  ];

  for (const id of expectedIds) {
    const guide = GRAMMAR_IRREGULAR_VERBS[id];
    assert.ok(guide, `missing irregular verb guide for ${id}`);
    assert.ok(guide.titleFa.trim().length > 4);
    assert.ok(guide.introFa.trim().length > 20);
    assert.ok(guide.groups.length >= 1, `expected groups for ${id}`);
    for (const g of guide.groups) {
      assert.ok(g.entries.length >= 1, `empty entries in ${id} / ${g.titleFa}`);
    }
  }

  const futuroText = JSON.stringify(GRAMMAR_IRREGULAR_VERBS['gr-b1-futuro-simple-perfecto']);
  for (const stem of ['cabr-', 'habr-', 'podr-', 'querr-', 'sabr-', 'pondr-', 'saldr-', 'tendr-', 'valdr-', 'vendr-', 'dir-', 'har-']) {
    assert.ok(futuroText.includes(stem), `futuro missing stem ${stem}`);
  }
  const subjText = JSON.stringify(GRAMMAR_IRREGULAR_VERBS['gr-b2-subjuntivo']);
  for (const dish of ['dé', 'vaya', 'sea', 'haya', 'esté', 'sepa']) {
    assert.ok(subjText.includes(dish), `subjuntivo missing DISHES form ${dish}`);
  }
});

test('live conversation audio helpers preserve Spanish speech band, prevent aliasing, convert binary PCM, and adapt jitter cushion', async () => {
  const {
    computeAdaptiveScheduleStart,
    float32ToInt16PcmBuffer,
    int16PcmBufferToFloat32,
    resampleTo16kFiltered,
    resolveLiveSilenceDurationMs,
  } = await import('./liveTranscriptLogic');

  // 1) Pause tolerance presets & clamping
  assert.equal(resolveLiveSilenceDurationMs('normal'), 1850);
  assert.equal(resolveLiveSilenceDurationMs('patient'), 2800);
  assert.equal(resolveLiveSilenceDurationMs('extra'), 3800);
  assert.equal(resolveLiveSilenceDurationMs(500), 1200);
  assert.equal(resolveLiveSilenceDurationMs(9999), 4500);
  assert.equal(resolveLiveSilenceDurationMs(undefined), 1850);

  // 2) Anti-aliased 48kHz -> 16kHz downsampler keeps 1kHz speech and attenuates 16kHz aliasing tone
  const srcRate = 48000;
  const n = 480; // 10 ms
  const speech48 = new Float32Array(n);
  const alias48 = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    speech48[i] = Math.sin((2 * Math.PI * 1000 * i) / srcRate);
    alias48[i] = Math.sin((2 * Math.PI * 16000 * i) / srcRate);
  }
  const speech16 = resampleTo16kFiltered(speech48, srcRate);
  const alias16 = resampleTo16kFiltered(alias48, srcRate);
  assert.equal(speech16.length, 160);
  const rms = (arr: Float32Array) =>
    Math.sqrt(arr.reduce((acc, v) => acc + v * v, 0) / arr.length);
  assert.ok(rms(speech16) > 0.65, `expected 1kHz speech preserved, got RMS ${rms(speech16)}`);
  assert.ok(rms(alias16) < 0.08, `expected 16kHz aliasing tone heavily suppressed, got RMS ${rms(alias16)}`);

  // 3) Binary Int16 PCM round-trip + cosine fade-in
  const sample = new Float32Array([0.5, -0.5, 0.25, -0.25, 1.5, -1.5]);
  const bytes = float32ToInt16PcmBuffer(sample);
  assert.equal(bytes.byteLength, sample.length * 2);
  const decoded = int16PcmBufferToFloat32(bytes, false);
  assert.ok(Math.abs(decoded[0] - 0.5) < 0.002);
  assert.ok(Math.abs(decoded[1] + 0.5) < 0.002);
  assert.ok(decoded[4] <= 1 && decoded[5] >= -1);
  const faded = int16PcmBufferToFloat32(bytes, true);
  assert.ok(Math.abs(faded[0]) < Math.abs(decoded[0]) * 0.2, 'fade-in should attenuate first sample');

  // 4) Adaptive jitter scheduling
  const fresh = computeAdaptiveScheduleStart(10.0, 0, false, 0);
  assert.equal(fresh.didUnderrun, false);
  assert.equal(fresh.needsFadeIn, true);
  assert.ok(Math.abs(fresh.startAt - 10.14) < 0.001);

  const gapless = computeAdaptiveScheduleStart(10.0, 10.25, true, 1);
  assert.equal(gapless.didUnderrun, false);
  assert.equal(gapless.needsFadeIn, false);
  assert.equal(gapless.startAt, 10.25);

  const recover0 = computeAdaptiveScheduleStart(10.5, 10.48, true, 0);
  const recover2 = computeAdaptiveScheduleStart(10.5, 10.48, true, 2);
  const recover9 = computeAdaptiveScheduleStart(10.5, 10.48, true, 9);
  assert.equal(recover0.didUnderrun, true);
  assert.ok(Math.abs(recover0.startAt - 10.66) < 0.001);
  assert.ok(Math.abs(recover2.startAt - 10.74) < 0.001);
  assert.ok(Math.abs(recover9.startAt - 10.78) < 0.001, 'cushion should cap at 280ms');
});

test('grammar extended explanations build clean Persian narration separately and cap safely on sentence boundaries', () => {
  const aiText = buildAiDeepExplainNarrationFa({
    overviewFa: 'این زمان برای بیان عادت‌های گذشته استفاده می‌شود',
    keyPointsFa: [
      { title: 'کاربرد اول', detail: 'توصیف وضعیت و زمان در گذشته' },
      { title: '   ', detail: '' },
    ],
    persianTrapsFa: [
      { wrongEs: 'Ayer comía pizza', rightEs: 'Ayer comí pizza', whyFa: 'چون کار دیروز یک بار انجام شده است' },
    ],
    extraExamples: [
      { es: 'Cuando era niño, jugaba en el parque.', fa: 'وقتی بچه بودم در پارک بازی می‌کردم', noteFa: 'عادت تکراری در کودکی' },
    ],
    memoryTrickFa: 'هر وقت خاطره تکراری تعریف می‌کنی این زمان را بیاور',
  });

  assert.ok(aiText.includes('این زمان برای بیان عادت‌های گذشته استفاده می‌شود.'));
  assert.ok(aiText.includes('نکته‌های کلیدی. کاربرد اول. توصیف وضعیت و زمان در گذشته.'));
  assert.ok(aiText.includes('به‌جای Ayer comía pizza بگو Ayer comí pizza. چون کار دیروز یک بار انجام شده است.'));
  assert.ok(aiText.includes('توضیح فارسی مثال‌های اضافه. وقتی بچه بودم در پارک بازی می‌کردم. عادت تکراری در کودکی.'));
  assert.ok(aiText.includes('رمز یادآوری سریع. هر وقت خاطره تکراری تعریف می‌کنی این زمان را بیاور.'));
  assert.equal(aiText.includes('Cuando era niño'), false);

  const staticText = buildStaticDeepDiveNarrationFa({
    sections: [{ title: 'تفاوت اصلی', body: 'برای هویت دائمی از ser استفاده می‌شود' }],
    commonMistakes: [{ wrong: 'Soy en casa', correct: 'Estoy en casa', why: 'مکان همیشه با estar می‌آید' }],
  });
  assert.ok(staticText.includes('تفاوت اصلی. برای هویت دائمی از ser استفاده می‌شود.'));
  assert.ok(staticText.includes('اشتباه‌های رایج و اصلاح آن‌ها. به‌جای Soy en casa شکل درست Estoy en casa است. مکان همیشه با estar می‌آید.'));

  const emptyText = buildAiDeepExplainNarrationFa({ overviewFa: '   ', keyPointsFa: [], persianTrapsFa: [] });
  assert.equal(emptyText, '');

  const longInput = 'جمله اول بسیار کوتاه است. جمله دوم هم توضیح روشنی دارد. جمله سوم برای آزمایش برش دقیق است.';
  const capped = capNarrationOnSentenceBoundary(longInput, 60);
  assert.ok(capped.length <= 60);
  assert.ok(capped.endsWith('.'), `expected sentence boundary ending, got: ${capped}`);
});

test('crossword generator respects selectable column counts (6 to 12) and preserves valid intersecting grid invariants', () => {
  for (const targetCols of CROSSWORD_COL_OPTIONS) {
    for (let seed = 0; seed < 12; seed++) {
      const cw = buildSpanishCrosswordPuzzle(
        INITIAL_VOCAB,
        INITIAL_VERBS,
        INITIAL_GRAMMAR_LESSONS,
        seed,
        false,
        [],
        targetCols
      );
      assert.equal(
        cw.cols,
        targetCols,
        `expected cols=${targetCols} for seed=${seed}, got ${cw.cols}`
      );
      assert.equal(cw.solutionGrid.length, cw.rows);
      assert.equal(cw.numberGrid.length, cw.rows);
      for (let r = 0; r < cw.rows; r++) {
        assert.equal(cw.solutionGrid[r].length, targetCols);
        assert.equal(cw.numberGrid[r].length, targetCols);
      }
      assert.ok(cw.entries.length >= 4, `expected >= 4 entries for cols=${targetCols}, seed=${seed}`);
      for (const entry of cw.entries) {
        const dr = entry.direction === 'down' ? 1 : 0;
        const dc = entry.direction === 'across' ? 1 : 0;
        for (let i = 0; i < entry.answer.length; i++) {
          const r = entry.row + dr * i;
          const c = entry.col + dc * i;
          assert.ok(r >= 0 && r < cw.rows && c >= 0 && c < cw.cols);
          assert.equal(cw.solutionGrid[r][c], entry.answer[i]);
        }
      }
    }
  }
});

test('buildDynamicDetectivePool safely handles regex metacharacters inside verb forms', () => {
  const trickyVerb = {
    ...INITIAL_VERBS[0],
    infinitive: 'probar',
    translationFa: 'امتحان کردن',
    exampleSentences: {
      Presente: { es: 'Yo (pruebo)+ hoy.', fa: 'امروز امتحان می‌کنم.' },
    },
    tenses: {
      ...INITIAL_VERBS[0].tenses,
      Presente: [
        { pronoun: 'yo', form: '(pruebo)+', translationFa: 'من امتحان می‌کنم' },
        { pronoun: 'tú', form: 'pruebas/test?', translationFa: 'تو امتحان می‌کنی' },
        { pronoun: 'él/ella', form: 'prueba.*', translationFa: 'او امتحان می‌کند' },
        { pronoun: 'nosotros', form: '[probamos]', translationFa: 'ما امتحان می‌کنیم' },
        { pronoun: 'vosotros', form: 'probáis', translationFa: 'شما امتحان می‌کنید' },
        { pronoun: 'ellos', form: 'prueban', translationFa: 'آن‌ها امتحان می‌کنند' },
      ],
    },
  };

  assert.doesNotThrow(() => {
    const cases = buildDynamicDetectivePool(INITIAL_GRAMMAR_LESSONS, [trickyVerb], INITIAL_VOCAB);
    assert.ok(cases.length > 0);
  });
});

test('full expanded curriculum, slang, verbs, and grammar data have unique IDs and valid options', async () => {
  const { GRAMMAR_IRREGULAR_VERBS } = await import('../data/grammarIrregularVerbs');
  const allVocab = [...INITIAL_VOCAB, ...EXPANDED_VOCAB];
  const allSlangs = [...(await import('../data/curriculum')).INITIAL_SLANGS, ...EXPANDED_SLANGS];
  const allVerbs = [...INITIAL_VERBS, ...EXPANDED_VERBS];
  const allGrammar = [...INITIAL_GRAMMAR_LESSONS, ...EXTENDED_GRAMMAR_LESSONS, ...FOUNDATION_GRAMMAR_LESSONS];

  assert.equal(new Set(allVocab.map((v) => v.id)).size, allVocab.length);
  assert.equal(new Set(allSlangs.map((s) => s.id)).size, allSlangs.length);
  assert.equal(new Set(allVerbs.map((v) => v.infinitive)).size, allVerbs.length);
  assert.equal(new Set(allGrammar.map((g) => g.id)).size, allGrammar.length);
  const normalizeHeadword = (value: string) =>
    value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(el|la|los|las|un|una)\s+/, '').trim();
  assert.equal(
    new Set(allVocab.map((item) => normalizeHeadword(item.es))).size,
    allVocab.length,
    'built-in vocabulary must not repeat the same Spanish headword',
  );
  assert.equal(
    new Set(allSlangs.map((item) => normalizeHeadword(item.es))).size,
    allSlangs.length,
    'built-in slang phrases must be unique',
  );

  const allReaders = [
    ...INITIAL_STORIES,
    ...MORE_STORIES,
    ...EXTENDED_STORIES,
  ];
  for (const story of allReaders) {
    const normalizedParagraphs = story.paragraphs.map((paragraph) =>
      paragraph.es.toLowerCase().normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[¿?¡!.,;:—"'“”]/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    );
    assert.equal(
      new Set(normalizedParagraphs).size,
      normalizedParagraphs.length,
      `Story ${story.id} must not contain exact repeated paragraphs`,
    );
  }
  assert.equal(allGrammar.length, 100);

  const grammarIds = new Set(allGrammar.map((g) => g.id));
  for (const key of Object.keys(GRAMMAR_IRREGULAR_VERBS)) {
    assert.ok(grammarIds.has(key), `GRAMMAR_IRREGULAR_VERBS references unknown lesson: ${key}`);
  }
});


test('complete grammar curriculum covers A1 through B2 with bilingual lessons and valid answer keys', () => {
  const allLessons = [...INITIAL_GRAMMAR_LESSONS, ...EXTENDED_GRAMMAR_LESSONS, ...FOUNDATION_GRAMMAR_LESSONS];
  assert.equal(allLessons.length, 100);
  assert.equal(new Set(allLessons.map((lesson) => lesson.id)).size, allLessons.length);
  assert.deepEqual(
    [...new Set(allLessons.map((lesson) => lesson.level))].sort(),
    ['A1', 'A2', 'B1', 'B2'],
  );
  for (const lesson of FOUNDATION_GRAMMAR_LESSONS) {
    assert.ok(lesson.titleFa.trim() && lesson.titleEs.trim(), `Foundation lesson ${lesson.id} needs bilingual titles`);
    assert.ok(lesson.summaryFa.trim() && lesson.explanationFa.trim(), `Foundation lesson ${lesson.id} needs a complete explanation`);
    assert.ok(lesson.rules.length >= 2, `Foundation lesson ${lesson.id} needs at least two grammar rules`);
    assert.ok(lesson.examples.length >= 2, `Foundation lesson ${lesson.id} needs bilingual examples`);
    assert.ok(lesson.quiz.length >= 2, `Foundation lesson ${lesson.id} needs at least two quiz questions`);
    for (const example of lesson.examples) {
      assert.ok(example.es.trim() && example.fa.trim() && example.noteFa.trim(), `Foundation example in ${lesson.id} is incomplete`);
    }
    for (const question of lesson.quiz) {
      assert.ok(question.options.length >= 3);
      assert.ok(new Set(question.options).size === question.options.length);
      assert.ok(Number.isInteger(question.correctIndex) && question.correctIndex >= 0 && question.correctIndex < question.options.length);
      assert.ok(question.explanationFa.trim());
    }
    assert.ok(FOUNDATION_GRAMMAR_DEEP_DIVE[lesson.id], `Foundation lesson ${lesson.id} needs a deep-dive explanation`);
    const deepDive = FOUNDATION_GRAMMAR_DEEP_DIVE[lesson.id];
    assert.ok(deepDive.sections.length >= 2);
    assert.ok(deepDive.commonMistakes.length >= 1);
    assert.ok(deepDive.practice.length >= 2);
  }
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a1-noun-gender'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a1-adjective-position'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a1-demonstratives'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a1-negation'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a1-personal-a'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a2-indefinido'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a2-pronombres-indirectos'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-b2-subordinadas-lugar-modo'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a1-present-indicativo'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a2-imperfecto'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-b1-temporal-subjunctive'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-b2-relative-pronouns'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a1-numerals'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a1-tambien-tampoco'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a2-exclamatives'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a1-impersonal-hacer'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a2-real-conditionals'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a2-infinitive-clauses'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a2-relativas-basicas'));
  assert.equal(allLessons.find((lesson) => lesson.id === 'gr-b2-imperfecto-subjuntivo')?.level, 'B1');
  assert.equal(allLessons.find((lesson) => lesson.id === 'gr-b2-estilo-indirecto')?.level, 'B1');
  assert.equal(allLessons.find((lesson) => lesson.id === 'gr-b2-subjuntivo-indicativo')?.level, 'B1');
  assert.equal(allLessons.find((lesson) => lesson.id === 'gr-b2-subordinadas-sustantivas')?.level, 'B1');
  assert.equal(allLessons.find((lesson) => lesson.id === 'gr-b2-relativas-subjuntivo')?.level, 'B1');
  assert.equal(allLessons.find((lesson) => lesson.id === 'gr-b2-se-impersonal')?.level, 'B1');
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-b2-verbos-de-cambio'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-b2-se-accidental'));
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a1-el-tiempo'), 'Missing practical communication lesson: gr-a1-el-tiempo');
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a1-pedir-ayuda'), 'Missing practical communication lesson: gr-a1-pedir-ayuda');
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a1-pedir-aclaraciones'), 'Missing practical communication lesson: gr-a1-pedir-aclaraciones');
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a2-pedir-direcciones'), 'Missing practical communication lesson: gr-a2-pedir-direcciones');
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a2-salud-farmacia'), 'Missing practical communication lesson: gr-a2-salud-farmacia');
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a2-compras-pedidos'), 'Missing practical communication lesson: gr-a2-compras-pedidos');
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a2-invitaciones-planes'), 'Missing practical communication lesson: gr-a2-invitaciones-planes');
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-a2-pedir-cita-por-telefono'), 'Missing practical communication lesson: gr-a2-pedir-cita-por-telefono');
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-b1-opiniones-acuerdo'), 'Missing practical communication lesson: gr-b1-opiniones-acuerdo');
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-b1-dar-consejos'), 'Missing practical communication lesson: gr-b1-dar-consejos');
  assert.ok(allLessons.some((lesson) => lesson.id === 'gr-b1-reclamaciones'), 'Missing practical communication lesson: gr-b1-reclamaciones');
  const cefrLessonTally = Object.fromEntries(['A1', 'A2', 'B1', 'B2'].map((level) => [
    level,
    allLessons.filter((lesson) => lesson.level === level).length,
  ]));
  assert.deepEqual(cefrLessonTally, { A1: 22, A2: 26, B1: 25, B2: 27 });
});


test('irregular preterite forms of reír, sonreír and freír follow standard accentuation', async () => {
  const { GRAMMAR_IRREGULAR_VERBS } = await import('../data/grammarIrregularVerbs');
  const source = JSON.stringify(GRAMMAR_IRREGULAR_VERBS);
  assert.ok(source.includes('rio (بدون تکیه)'), 'preterite reír must be rio without a written accent');
  assert.ok(source.includes('sonrió و frió'), 'preterite sonreír and freír keep their written accents');

  assert.deepEqual(conjugateSpanishOffline('reír', 'Pretérito Indefinido'), [
    'reí', 'reíste', 'rio', 'reímos', 'reísteis', 'rieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('sonreír', 'Pretérito Indefinido'), [
    'sonreí', 'sonreíste', 'sonrió', 'sonreímos', 'sonreísteis', 'sonrieron',
  ]);
  assert.deepEqual(conjugateSpanishOffline('freír', 'Pretérito Indefinido'), [
    'freí', 'freíste', 'frió', 'freímos', 'freísteis', 'frieron',
  ]);
});;


test('B2 unknown-place clause quiz uses non-interrogative donde with subjunctive', () => {
  const lesson = EXTENDED_GRAMMAR_LESSONS.find((item) => item.id === 'gr-b2-subordinadas-lugar-modo');
  assert.ok(lesson, 'B2 place and manner lesson must exist');
  const question = lesson.quiz.find((item) => item.promptEs.includes('Buscaré un lugar'));
  assert.ok(question, 'The unknown-place question must exist');
  assert.match(question.promptEs, /lugar ___ podamos hablar/);
  assert.equal(question.options[question.correctIndex], 'donde');
  assert.ok(question.explanationFa.includes('podamos'));
  assert.ok(question.explanationFa.includes('مکان هنوز مشخص نیست'));
});

test('verbs route to افعال پرکاربرد instead of food and unknown words never default to غذاها و میوه‌ها', () => {
  for (const [es, fa, expected] of [
    ['hablar', 'صحبت کردن', 'افعال پرکاربرد'],
    ['comer', 'خوردن', 'افعال پرکاربرد'],
    ['desayunar', 'صبحانه خوردن', 'افعال پرکاربرد'],
    ['caminar', 'پیاده‌روی کردن', 'افعال پرکاربرد'],
    ['levantarse', 'بلند شدن', 'افعال پرکاربرد'],
    ['brillar', 'درخشیدن', 'افعال پرکاربرد'],
    ['pagar', 'پرداخت کردن', 'افعال پرکاربرد'],
    ['viajar', 'سفر کردن', 'سفر'],
    ['trabajar', 'کار کردن', 'کار و زندگی'],
  ] as const) {
    assert.equal(
      inferVocabularyCategory(es, DEFAULT_VOCAB_CATEGORIES, fa),
      expected,
      `Expected ${es} (${fa}) -> ${expected}`
    );
    const stored = INITIAL_VOCAB.find((item) => item.es.toLowerCase() === es);
    if (stored) {
      assert.equal(stored.category, expected, `Stored vocabulary category for ${es} must match its automatic category`);
    }
  }

  // Unrecognized non-verb term with an unavailable fallback must never land in the first food category
  const neutral = suggestVocabularyCategory('la lámpara', DEFAULT_VOCAB_CATEGORIES, 'واژه‌های منتخب', 'چراغ');
  assert.notEqual(neutral, 'غذاها و میوه‌ها');
  assert.notEqual(neutral, 'خوراکی و کافه');
  assert.ok(neutral === 'اسم‌ها' || neutral === 'واژه‌های من', `Expected neutral fallback, got ${neutral}`);
});

test('verb conjugation dropdown excludes Futuro Próximo while Android widget includes pronunciation speak button', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const vocabViewSource = fs.readFileSync(path.resolve('src/views/VocabView.tsx'), 'utf8');
  assert.equal(vocabViewSource.includes("Futuro Próximo (Ir a + infinitivo)"), false);
  assert.equal(vocabViewSource.includes("آینده نزدیک (ir a + مصدر)"), false);

  const patchAndroidSource = fs.readFileSync(path.resolve('scripts/patch-android.mjs'), 'utf8');
  assert.ok(patchAndroidSource.includes('WidgetSpeakService.java'));
  assert.ok(patchAndroidSource.includes('widget_btn_speak_wrap'));
  assert.ok(patchAndroidSource.includes('widget_ic_speaker'));
  assert.ok(patchAndroidSource.includes('FOREGROUND_SERVICE_MEDIA_PLAYBACK'));
  assert.ok(fs.existsSync(path.resolve('android-native/WidgetSpeakService.java')));
});



test('DELE mock exam specifications follow the four official level-based structures', () => {
  const expected = {
    A1: { reading: [45, 4, 25], listening: [25, 4, 25], writing: [25, 2, 2], speaking: [10, 3, 3] },
    A2: { reading: [60, 4, 25], listening: [40, 4, 25], writing: [45, 2, 2], speaking: [12, 3, 3] },
    B1: { reading: [70, 5, 30], listening: [40, 5, 30], writing: [60, 2, 2], speaking: [15, 4, 4] },
    B2: { reading: [70, 4, 36], listening: [40, 5, 30], writing: [80, 2, 2], speaking: [20, 3, 3] },
  } as const;
  for (const [level, sections] of Object.entries(expected)) {
    const spec = getCertificationExamSpec('DELE', level as 'A1' | 'A2' | 'B1' | 'B2');
    for (const [key, values] of Object.entries(sections)) {
      const section = spec.sections.find((item) => item.key === key)!;
      assert.deepEqual([section.durationMinutes, section.taskCount, section.itemCount], values);
      assert.equal(section.itemDistribution.reduce((sum, count) => sum + count, 0), section.itemCount);
      assert.equal(section.scoreMax, 25);
    }
  }
});

test('SIELE Global uses its multilevel 5/6 receptive tasks and four 250-point skills', () => {
  const spec = getCertificationExamSpec('SIELE', 'ALL');
  assert.equal(spec.level, 'ALL');
  assert.equal(spec.totalMinutes, 185);
  assert.deepEqual(spec.sections.map((section) => [section.key, section.durationMinMinutes ?? section.durationMinutes, section.durationMinutes, section.taskCount, section.itemCount, section.scoreMax]), [
    ['reading', 60, 60, 5, 38, 250],
    ['listening', 55, 55, 6, 38, 250],
    ['writing', 50, 50, 2, 2, 250],
    ['speaking', 15, 20, 5, 5, 250],
  ]);
  assert.equal(getCertificationTaskTotal('SIELE', 'ALL', 'reading'), 38);
  assert.equal(getCertificationTaskTotal('SIELE', 'ALL', 'listening'), 38);
});


test('DELE qualification requires at least 30 points in both official groups', () => {
  assert.deepEqual(getDeleQualification([
    { key: 'reading', points: 15 },
    { key: 'writing', points: 15 },
    { key: 'listening', points: 15 },
    { key: 'speaking', points: 15 },
  ]), { group1: 30, group2: 30, passed: true });
  assert.equal(getDeleQualification([
    { key: 'reading', points: 14.9 },
    { key: 'writing', points: 15 },
    { key: 'listening', points: 25 },
    { key: 'speaking', points: 25 },
  ]).passed, false);
});


test('Openverse image search uses anonymous requests and commercially usable open licences only', () => {
  const url = new URL(buildOpenverseSearchUrl('red apple fruit', 2));
  assert.equal(url.origin, 'https://api.openverse.org');
  assert.equal(url.pathname, '/v1/images/');
  assert.equal(url.searchParams.get('q'), 'red apple fruit');
  assert.equal(url.searchParams.get('license_type'), 'commercial');
  assert.equal(url.searchParams.get('license'), 'cc0,pdm,by,by-sa');
  assert.equal(url.searchParams.get('page'), '2');
  assert.equal(url.searchParams.get('mature'), 'false');
});

test('Openverse image normalization rejects unsupported licences, insecure URLs and tiny thumbnails', () => {
  const base = {
    title: 'Red apple',
    thumbnail: 'https://images.example.test/apple-thumb.jpg',
    url: 'https://images.example.test/apple.jpg',
    creator: 'Photographer',
    creator_url: 'https://example.test/creator',
    source: 'Example',
    foreign_landing_url: 'https://example.test/photo',
    license: 'by',
    license_version: '4.0',
    license_url: 'https://creativecommons.org/licenses/by/4.0/',
    width: 1200,
    height: 900,
  };
  const images = normalizeOpenverseImages([
    { ...base, id: 'good' },
    { ...base, id: 'nc', license: 'by-nc' },
    { ...base, id: 'tiny', width: 200, height: 150 },
    { ...base, id: 'insecure', thumbnail: 'http://images.example.test/bad.jpg', url: 'http://images.example.test/full.jpg' },
    { ...base, id: 'duplicate' },
    { ...base, id: 'duplicate' },
  ]);
  assert.equal(images.length, 2);
  assert.deepEqual(images.map((image) => image.id), ['good', 'duplicate']);
});

test('Openverse image rotation chooses an image that has not been shown yet', () => {
  const images = normalizeOpenverseImages([
    {
      id: 'seen', title: 'Apple', thumbnail: 'https://example.test/seen.jpg', url: 'https://example.test/seen-full.jpg',
      creator: 'A', creator_url: 'https://example.test/a', source: 'Source', foreign_landing_url: 'https://example.test/seen',
      license: 'cc0', license_version: '', license_url: 'https://creativecommons.org/publicdomain/zero/1.0/',
      width: 900, height: 700,
    },
    {
      id: 'fresh', title: 'Apple 2', thumbnail: 'https://example.test/fresh.jpg', url: 'https://example.test/fresh-full.jpg',
      creator: 'B', creator_url: 'https://example.test/b', source: 'Source', foreign_landing_url: 'https://example.test/fresh',
      license: 'by', license_version: '4.0', license_url: 'https://creativecommons.org/licenses/by/4.0/',
      width: 900, height: 700,
    },
  ]);
  assert.equal(chooseUnseenOpenverseImage(images, ['seen'])?.id, 'fresh');
});


test('Wikimedia Commons search uses anonymous CORS and image thumbnails', () => {
  const url = new URL(buildCommonsSearchUrl('red apple fruit'));
  assert.equal(url.origin, 'https://commons.wikimedia.org');
  assert.equal(url.searchParams.get('origin'), '*');
  assert.equal(url.searchParams.get('gsrnamespace'), '6');
  assert.equal(url.searchParams.get('gsrlimit'), '50');
  assert.equal(url.searchParams.get('iiurlwidth'), '640');
  assert.equal(url.searchParams.get('gsrsearch'), 'filetype:bitmap red apple fruit');
});

test('Wikimedia Commons image normalization accepts only openly reusable licences and HTTPS images', () => {
  const base = {
    title: 'File:Red apple.jpg',
    imageinfo: [{
      thumburl: 'https://upload.wikimedia.org/thumb/apple.jpg',
      url: 'https://upload.wikimedia.org/apple.jpg',
      descriptionurl: 'https://commons.wikimedia.org/wiki/File:Red_apple.jpg',
      width: 1200, height: 900,
      extmetadata: {
        LicenseShortName: { value: 'CC BY-SA 4.0' },
        Artist: { value: 'Example Photographer' },
        LicenseUrl: { value: 'https://creativecommons.org/licenses/by-sa/4.0/' },
      },
    }],
  };
  const images = normalizeCommonsImages({
    '1': { ...base, pageid: 1 },
    '2': { ...base, pageid: 2, imageinfo: [{ ...base.imageinfo[0], extmetadata: { LicenseShortName: { value: 'CC BY-NC 4.0' } } }] },
    '3': { ...base, pageid: 3, imageinfo: [{ ...base.imageinfo[0], thumburl: 'http://insecure.test/a.jpg' }] },
  });
  assert.equal(images.length, 1);
  assert.equal(images[0].source, 'Wikimedia Commons');
  assert.equal(images[0].license, 'CC BY-SA 4.0');
  assert.equal(images[0].creator, 'Example Photographer');
});


test('picture-word image filtering rejects related but incorrect objects', () => {
  const base = {
    thumbnail: 'https://example.test/thumb.jpg',
    url: 'https://example.test/full.jpg',
    license: 'cc0',
    width: 1200,
    height: 900,
  };
  const commonsPages = {
    '1': { title: 'File:Mediterranean house exterior.jpg', pageid: 1, imageinfo: [{
      thumburl: base.thumbnail, url: base.url, width: base.width, height: base.height,
      extmetadata: { LicenseShortName: { value: 'CC0 1.0' } },
    }] },
    '2': { title: 'File:Wooden front door closeup.jpg', pageid: 2, imageinfo: [{
      thumburl: base.thumbnail, url: base.url, width: base.width, height: base.height,
      extmetadata: { LicenseShortName: { value: 'CC0 1.0' } },
    }] },
  };
  const houseResults = normalizeCommonsImages(commonsPages, 'Mediterranean house exterior');
  assert.equal(houseResults.length, 1);
  assert.match(houseResults[0].title.toLowerCase(), /house/);

  const openverseResults = normalizeOpenverseImages([
    { id: 'door', title: 'Wooden front door', ...base },
    { id: 'house', title: 'Mediterranean house exterior', ...base },
  ], 'Mediterranean house exterior');
  assert.equal(openverseResults.length, 1);
  assert.equal(openverseResults[0].id, 'house');
});



test('live oral examiner follows the task-specific DELE and SIELE speaking formats', async () => {
  const { getCertificationSpeakingExaminerProtocol } = await import('./certificationExamValidation');
  const siele1 = getCertificationSpeakingExaminerProtocol('SIELE', 'ALL', 1);
  const siele2 = getCertificationSpeakingExaminerProtocol('SIELE', 'ALL', 2);
  const siele3 = getCertificationSpeakingExaminerProtocol('SIELE', 'ALL', 3);
  const siele4 = getCertificationSpeakingExaminerProtocol('SIELE', 'ALL', 4);
  const siele5 = getCertificationSpeakingExaminerProtocol('SIELE', 'ALL', 5);
  assert.match(siele1, /exactly four personal questions/i);
  assert.match(siele2, /monologue, not an interview/i);
  assert.match(siele2, /do not ask follow-up questions/i);
  assert.match(siele3, /exactly two simulated role-play situations/i);
  assert.match(siele4, /only the three questions belonging to that selected topic/i);
  assert.match(siele4, /ask exactly these three questions and no extra follow-ups/i);
  assert.match(siele5, /3-4-minute argument/i);
  assert.match(siele5, /generic 4-6-exchange ending rule does not apply/i);

  assert.match(getCertificationSpeakingExaminerProtocol('DELE', 'A2', 2), /Photograph description/i);
  assert.match(getCertificationSpeakingExaminerProtocol('DELE', 'B2', 3), /Survey and opinion/i);
  assert.equal(getCertificationSpeakingExaminerProtocol('SIELE', 'ALL', 6), '');
});

test('SIELE speaking blueprints follow the five official interaction and expression tasks', async () => {
  const { getOfficialTaskBlueprint } = await import('./certificationExamValidation');
  const notes = Array.from({ length: 5 }, (_, index) =>
    getOfficialTaskBlueprint('SIELE', 'ALL', 'speaking', index).formatNoteEs
  );
  assert.match(notes[0], /four recorded personal questions/i);
  assert.match(notes[0], /1 minute 30 seconds/i);
  assert.match(notes[1], /choose ONE of two everyday-life photographs/i);
  assert.match(notes[1], /1 minute 30 seconds/i);
  assert.match(notes[2], /two simulated situations, one personal and one public/i);
  assert.match(notes[2], /2-3 minutes/i);
  assert.match(notes[3], /80-120 words/i);
  assert.match(notes[3], /three spoken questions/i);
  assert.match(notes[3], /2-3 minutes/i);
  assert.match(notes[4], /C1 expression/i);
  assert.match(notes[4], /structured 3-4-minute monologue/i);
  assert.match(notes[4], /two minutes to prepare/i);
});

test('SIELE practice levels retain the official Global exam structure', () => {
  for (const level of ['A1', 'A2', 'B1', 'B2', 'C1'] as const) {
    const spec = getCertificationExamSpec('SIELE', level);
    assert.equal(spec.level, 'ALL');
    assert.equal(spec.sections[0].itemCount, 38);
    assert.equal(spec.sections[1].itemCount, 38);
    assert.equal(spec.sections.reduce((sum, section) => sum + section.scoreMax, 0), 1000);
  }
});

test('parseExamListeningScript assigns two distinct natural voices to DELE/SIELE dialogues and strips labels/stage directions', () => {
  const script = `HOMBRE: Hola, perdone, ¿dónde está la biblioteca central? [pausa]\nMUJER: Está justo al final de esta calle, frente a la plaza.\nHOMBRE: ¡Muchas gracias! (ríe)\nMUJER: De nada, que tengas buen día.`;
  const parsed = parseExamListeningScript(script, 'DELE', 1);
  assert.equal(parsed.mode, 'dialogue');
  assert.equal(parsed.speakerCount, 2);
  assert.equal(parsed.variety, 'es-ES');
  assert.equal(parsed.turns.length, 4);
  assert.notEqual(parsed.speakers[0].voice, parsed.speakers[1].voice);
  assert.equal(parsed.speakers[0].gender, 'male');
  assert.equal(parsed.speakers[1].gender, 'female');
  assert.ok(!parsed.turns[0].text.includes('HOMBRE'));
  assert.ok(!parsed.turns[0].text.includes('[pausa]'));
  assert.ok(!parsed.turns[2].text.includes('(ríe)'));
});

test('parseExamListeningScript splits inline two-speaker paragraphs and multi-monologue SIELE tasks with distinct voices', () => {
  const inlineDialogue = 'Carlos: Disculpa, ¿podemos platicar ahorita sobre el proyecto? Elena: Claro, tengo el boleto para la oficina en CDMX.';
  const parsedInline = parseExamListeningScript(inlineDialogue, 'SIELE', 2);
  assert.equal(parsedInline.mode, 'dialogue');
  assert.equal(parsedInline.speakerCount, 2);
  assert.equal(parsedInline.variety, 'es-MX');
  assert.notEqual(parsedInline.speakers[0].voice, parsedInline.speakers[1].voice);

  const multi = [
    'HABLANTE 1: Prefiero viajar en tren porque es cómodo y rápido.',
    'HABLANTE 2: A mí me encanta conducir por la costa durante el verano.',
    'HABLANTE 3: Normalmente tomo el colectivo para ir al trabajo en Buenos Aires.',
    'HABLANTE 4: Siempre compro billetes con antelación para ahorrar dinero.',
  ].join('\n');
  const parsedMulti = parseExamListeningScript(multi, 'SIELE', 3);
  assert.equal(parsedMulti.mode, 'multi_monologue');
  assert.equal(parsedMulti.speakerCount, 4);
  assert.equal(parsedMulti.variety, 'es-AR');
  assert.equal(new Set(parsedMulti.speakers.map((s) => s.voice)).size, 4);

  const dashScript = '— Buenos días, ¿tiene una mesa libre cerca de la ventana?\n— Sí, pase por aquí, por favor.';
  const parsedDash = parseExamListeningScript(dashScript, 'DELE', 0);
  assert.equal(parsedDash.mode, 'dialogue');
  assert.equal(parsedDash.speakerCount, 2);
  assert.notEqual(parsedDash.speakers[0].voice, parsedDash.speakers[1].voice);

  assert.equal(detectExamSpanishVariety('Hoy vamos al metro de Madrid.', 'DELE'), 'es-ES');
  assert.equal(cleanSpokenText('**MUJER:** Hola [pausa] (ríe)'), 'MUJER: Hola');
});

test('parseExamListeningScript keeps metadata-prefixed monologues single-voice', () => {
  const announcement = 'Aviso: El tren de las diez y media saldrá por la vía cuatro.\nHora: 10:30.\nRecuerda llevar tu billete.';
  const parsed = parseExamListeningScript(announcement, 'DELE', 0);
  assert.equal(parsed.mode, 'single');
  assert.equal(parsed.speakerCount, 1);
  assert.equal(parsed.turns.length, 1);
});

test('parseRetryAfterMs and selectExamTtsModels skip cooling-down models immediately', async () => {
  const { parseRetryAfterMs, selectExamTtsModels } = await import('./examAudioLogic');

  assert.equal(parseRetryAfterMs('Please retry in 3h20m41s'), (3 * 3600 + 20 * 60 + 41) * 1000);
  assert.equal(parseRetryAfterMs('Please retry in 12.5s'), 60 * 1000); // clamped minimum 60s
  assert.equal(parseRetryAfterMs('Please retry in 48h'), 6 * 60 * 60 * 1000); // clamped maximum 6h
  assert.equal(parseRetryAfterMs('no hint here', 99000), 99000);

  const now = 1_000_000;
  const cooldowns = new Map<string, number>([
    ['gemini-3.8-flash-lite-tts', now + 60_000],
    ['gemini-3.8-flash-tts', now + 60_000],
    ['gemini-2.5-pro-preview-tts', now + 60_000],
  ]);

  const multiModels = selectExamTtsModels('multi_monologue', cooldowns, now);
  assert.deepEqual(multiModels, ['gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts']);

  const dialogueModels = selectExamTtsModels('dialogue', cooldowns, now);
  assert.deepEqual(dialogueModels, ['gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts']);

  const expiredCooldowns = new Map<string, number>([['gemini-3.8-flash-tts', now - 1]]);
  assert.ok(selectExamTtsModels('dialogue', expiredCooldowns, now).includes('gemini-3.8-flash-tts'));
});

test('parseExamListeningScript assigns 8 unique voices including Orus and parses Task 3 dash and numbered monologues', () => {
  const eightSpeakers = [
    'HABLANTE 1: Me encanta cocinar platos tradicionales los domingos.',
    'HABLANTE 2: Suelo correr por el parque antes de ir a trabajar.',
    'HABLANTE 3: Prefiero leer novelas históricas en mi tiempo libre.',
    'HABLANTE 4: Los fines de semana visito museos con mi familia.',
    'HABLANTE 5: Estoy aprendiendo a tocar la guitarra clásica en casa.',
    'HABLANTE 6: Viajo en bicicleta para evitar el tráfico de la ciudad.',
    'HABLANTE 7: Me interesa mucho la fotografía de paisajes naturales.',
    'HABLANTE 8: Siempre veo documentales sobre ciencia por la noche.',
  ].join('\n');
  const parsedEight = parseExamListeningScript(eightSpeakers, 'DELE', 3);
  assert.equal(parsedEight.mode, 'multi_monologue');
  assert.equal(parsedEight.speakerCount, 8);
  const eightVoices = parsedEight.speakers.map((s) => s.voice);
  assert.equal(new Set(eightVoices).size, 8);
  assert.ok(eightVoices.includes('Orus'));

  const dashMulti = [
    '— Creo que deberíamos mejorar el transporte público del barrio.',
    '— Yo opino que hacen falta más zonas verdes cerca del río.',
    '— A mí me preocupa principalmente el precio del alquiler.',
    '— Pienso que la biblioteca debería abrir también los domingos.',
  ].join('\n');
  const parsedDashMulti = parseExamListeningScript(dashMulti, 'SIELE', 3);
  assert.equal(parsedDashMulti.mode, 'multi_monologue');
  assert.equal(parsedDashMulti.speakerCount, 4);
  assert.equal(new Set(parsedDashMulti.speakers.map((s) => s.voice)).size, 4);

  const numberedMulti = [
    '1. Trabajo en una oficina en el centro y salgo a las seis.',
    '2. Estudio medicina en la universidad y estudio por las noches.',
    '3. Soy diseñadora gráfica y trabajo desde casa los lunes.',
  ].join('\n');
  const parsedNumbered = parseExamListeningScript(numberedMulti, 'DELE', 3);
  assert.equal(parsedNumbered.mode, 'multi_monologue');
  assert.equal(parsedNumbered.speakerCount, 3);
  assert.equal(new Set(parsedNumbered.speakers.map((s) => s.voice)).size, 3);
});

test('exam audio assigns 8 unique voices even for all-male or all-female casts, adds pure speaker numbers, and chunks long SIELE text', async () => {
  const { buildSpeakerAnnouncementEs, minExpectedPcmBytesForText, splitTextIntoSpeakableChunks } = await import('./examAudioLogic');

  assert.equal(buildSpeakerAnnouncementEs(1), 'Uno.');
  assert.equal(buildSpeakerAnnouncementEs(2), 'Dos.');
  assert.equal(buildSpeakerAnnouncementEs(8), 'Ocho.');
  assert.ok(minExpectedPcmBytesForText('Uno.') >= 8000);
  assert.ok(minExpectedPcmBytesForText('En primer lugar creemos que este proyecto de movilidad urbana beneficiará a todas las familias.') >= 48000);

  const allMale = [
    'Carlos: Me encanta correr por las mañanas antes de entrar a la oficina.',
    'Juan: Prefiero nadar en la piscina cubierta los martes y jueves.',
    'Pedro: Suelo montar en bicicleta por el campo todos los domingos.',
    'Miguel: Juego al fútbol con mis compañeros de trabajo los viernes.',
    'Diego: Estoy aprendiendo a escalar en un rocódromo del barrio.',
    'Pablo: Camino una hora diaria escuchando música o pódcasts.',
    'Luis: Practico tenis desde que tenía quince años.',
    'Javier: Me gusta hacer yoga en casa para relajar la espalda.',
  ].join('\n');
  const parsedAllMale = parseExamListeningScript(allMale, 'SIELE', 3);
  assert.equal(parsedAllMale.speakerCount, 8);
  assert.equal(new Set(parsedAllMale.speakers.map((s) => s.voice)).size, 8);
  assert.deepEqual(parsedAllMale.turns.map((t) => t.speakerNumber), [1, 2, 3, 4, 5, 6, 7, 8]);

  const allFemale = [
    'Ana: Me apasiona la cocina mediterránea y pruebo recetas nuevas.',
    'Lucía: Leo una novela distinta cada mes en mi biblioteca local.',
    'Elena: Pinto acuarelas de paisajes cuando voy a la costa.',
    'Sofía: Viajo en tren siempre que puedo para ver los pueblos.',
    'Carmen: Asisto a clases de teatro dos tardes por semana.',
    'Laura: Me gusta cuidar las plantas de mi terraza cada mañana.',
    'Marta: Estudio fotografía digital y edito mis propias fotos.',
    'Paula: Colecciono vinilos antiguos de música jazz española.',
  ].join('\n');
  const parsedAllFemale = parseExamListeningScript(allFemale, 'DELE', 3);
  assert.equal(parsedAllFemale.speakerCount, 8);
  assert.equal(new Set(parsedAllFemale.speakers.map((s) => s.voice)).size, 8);

  // Presenter intro before numbered speakers leaves presenter unnumbered so Speaker 1 still gets 1
  const presenterScript = [
    'LOCUTOR: Escuche a cuatro personas hablando sobre su fin de semana.',
    'HABLANTE 1:\nMe gusta ir al cine con mis amigos los viernes por la noche.',
    'HABLANTE 2:\nPrefiero cocinar en casa y probar recetas tradicionales.',
    'HABLANTE 3:\nSuelo hacer senderismo por la sierra todos los domingos.',
    'HABLANTE 4:\nAprovecho el sábado para leer novelas en el jardín.',
  ].join('\n');
  const parsedPresenter = parseExamListeningScript(presenterScript, 'DELE', 3);
  assert.equal(parsedPresenter.turns.length, 5);
  assert.deepEqual(
    parsedPresenter.turns.map((t) => t.speakerNumber),
    [undefined, 1, 2, 3, 4]
  );

  // Unlabeled dialogue opener before labeled speaker turns is preserved instead of dropped
  const unlabeledOpener = [
    '¡Buenos días, Lucía! ¿Qué tal fue tu viaje por Andalucía?',
    'LUCÍA: ¡Hola, Carlos! Fue inolvidable, visitamos Sevilla y Córdoba.',
    'CARLOS: Qué maravilla, me encantaría ir la próxima primavera.',
  ].join('\n');
  const parsedOpener = parseExamListeningScript(unlabeledOpener, 'DELE', 1);
  assert.equal(parsedOpener.turns.length, 3);
  assert.ok(parsedOpener.turns[0].text.includes('Andalucía'));

  const longSiele =
    'En primer lugar, creo que el trabajo a distancia ha transformado por completo la vida cotidiana de miles de familias en España y América Latina. ' +
    'Muchas personas ahora pueden ahorrar dos horas diarias de transporte y dedicar ese tiempo a la formación o al descanso. ' +
    'Sin embargo, también existen retos importantes relacionados con la desconexión digital y la falta de contacto directo con los compañeros. ' +
    'Por esa razón, numerosas empresas están apostando por un modelo híbrido que combina tres días presenciales con dos días en casa. ' +
    'Al final, la clave consiste en organizar bien los horarios y mantener una comunicación clara con todo el equipo.';
  const chunks = splitTextIntoSpeakableChunks(longSiele, 220);
  assert.ok(chunks.length >= 3);
  assert.ok(chunks.every((c) => c.length <= 220));
  assert.equal(chunks.join(' '), longSiele);
});

test('SIELE matching formats, candidate selections and writing lengths follow the official task specifications', async () => {
  const {
    isGroupedMatchingBankForCertification,
    isMatchingOptionSelectedByAnotherItem,
    expectedTaskFormatForCertification,
    expectedMatchingBankSizeForCertification,
    getOfficialTaskBlueprint,
  } = await import('./certificationExamValidation');
  const shared = { taskFormat: 'matching' as const, optionBankSize: 10 };
  assert.equal(isGroupedMatchingBankForCertification({
    family: 'SIELE', section: 'reading', taskNumber: 4, ...shared,
  }), true);
  assert.equal(isGroupedMatchingBankForCertification({
    family: 'DELE', section: 'listening', taskNumber: 4, ...shared,
  }), false);
  assert.equal(isGroupedMatchingBankForCertification({
    family: 'SIELE', section: 'listening', taskNumber: 4, ...shared,
  }), false);

  const selected = { '6-0': 3, '6-2': 7, '3-1': 4, '1-0': 9 };
  assert.equal(isMatchingOptionSelectedByAnotherItem(selected, 6, 1, 3), true);
  assert.equal(isMatchingOptionSelectedByAnotherItem(selected, 3, 0, 4), true);
  assert.equal(isMatchingOptionSelectedByAnotherItem(selected, 1, 1, 9), true);
  assert.equal(isMatchingOptionSelectedByAnotherItem(selected, 6, 0, 3), false);
  assert.equal(isMatchingOptionSelectedByAnotherItem(selected, 5, 1, 3), false);

  assert.equal(expectedTaskFormatForCertification('SIELE', 'listening', 5, 'C1'), 'matching');
  assert.equal(expectedMatchingBankSizeForCertification('SIELE', 'C1', 'listening', 5), 12);
  const sieleReadingNotes = Array.from({ length: 5 }, (_, index) =>
    getOfficialTaskBlueprint('SIELE', 'ALL', 'reading', index).formatNoteEs
  );
  assert.match(sieleReadingNotes[0], /each 40-80 words/i);
  assert.match(sieleReadingNotes[1], /250-300 words/i);
  assert.match(sieleReadingNotes[2], /100-120 words/i);
  assert.match(sieleReadingNotes[3], /230-280 words each/i);
  assert.match(sieleReadingNotes[4], /375-425 words/i);
  assert.match(sieleReadingNotes[4], /four grammar items, four vocabulary items and four cohesion items/i);

  const sieleListeningNotes = Array.from({ length: 6 }, (_, index) =>
    getOfficialTaskBlueprint('SIELE', 'ALL', 'listening', index).formatNoteEs
  );
  assert.match(sieleListeningNotes[0], /150-170 words/i);
  assert.match(sieleListeningNotes[1], /250-300 words total/i);
  assert.match(sieleListeningNotes[2], /50-70 words/i);
  assert.match(sieleListeningNotes[3], /550-600 words/i);
  assert.match(sieleListeningNotes[4], /two items are B2 and four are C1/i);
  assert.match(sieleListeningNotes[5], /six main ideas/i);

  assert.match(getOfficialTaskBlueprint('SIELE', 'B1', 'writing', 0).formatNoteEs, /100-150 words/i);
  assert.match(getOfficialTaskBlueprint('SIELE', 'C1', 'writing', 1).formatNoteEs, /250-300 words/i);
});

test('DELE task formats and matching banks follow each official level blueprint', async () => {
  const {
    expectedTaskFormatForCertification,
    expectedMatchingBankSizeForCertification,
    getOfficialTaskBlueprint,
    normalizeAndValidateCertificationTasks,
  } = await import('./certificationExamValidation');

  const expectedMatching: Array<[string, 'reading' | 'listening', number, number]> = [
    ['A1', 'reading', 1, 9], ['A1', 'reading', 2, 9],
    ['A1', 'listening', 1, 8], ['A1', 'listening', 2, 11], ['A1', 'listening', 3, 8],
    ['A2', 'reading', 2, 3], ['A2', 'listening', 2, 3], ['A2', 'listening', 3, 10],
    ['B1', 'reading', 0, 9], ['B1', 'reading', 2, 3], ['B1', 'reading', 3, 8],
    ['B1', 'listening', 3, 9],
    ['B2', 'reading', 1, 4], ['B2', 'reading', 2, 8],
    ['B2', 'listening', 1, 3], ['B2', 'listening', 3, 9],
  ];
  for (const [level, section, taskIndex, bankSize] of expectedMatching) {
    assert.equal(expectedTaskFormatForCertification('DELE', section, taskIndex, level), 'matching');
    assert.equal(expectedMatchingBankSizeForCertification('DELE', level, section, taskIndex), bankSize);
  }
  assert.equal(expectedTaskFormatForCertification('DELE', 'reading', 3, 'A1'), 'multiple-choice');
  assert.match(getOfficialTaskBlueprint('DELE', 'A1', 'reading', 3).formatNoteEs, /eight three-option factual questions/i);
  assert.match(getOfficialTaskBlueprint('DELE', 'B1', 'listening', 4).formatNoteEs, /HOMBRE, MUJER, and NINGUNO DE LOS DOS/i);
  assert.equal(expectedTaskFormatForCertification('DELE', 'listening', 4, 'B1'), 'multiple-choice');
  assert.equal(expectedMatchingBankSizeForCertification('DELE', 'B1', 'listening', 4), 0);

  const makeMcqTask = (count: number, number: number) => ({
    taskNumber: number,
    taskFormat: 'multiple-choice' as const,
    optionBankEs: [],
    stimulusEs: 'Texto de prueba suficientemente claro.',
    items: Array.from({ length: count }, (_, index) => ({
      promptFa: `سؤال ${number}-${index + 1}`,
      promptEs: `Pregunta ${number}-${index + 1}`,
      options: ['una respuesta', 'otra respuesta', 'una tercera respuesta'],
      correctIndex: 0,
      explanationFa: 'توضیح پاسخ.',
    })),
  });
  const a2ReadingTasks = [
    makeMcqTask(5, 1),
    makeMcqTask(8, 2),
    {
      taskNumber: 3,
      taskFormat: 'matching' as const,
      optionBankEs: ['Texto A', 'Texto B', 'Texto C'],
      stimulusEs: 'Tres textos breves de prueba.',
      items: Array.from({ length: 6 }, (_, index) => ({
        promptFa: `عبارت تطبیقی ${index + 1}`,
        promptEs: `Enunciado ${index + 1}`,
        options: [],
        correctIndex: index % 3,
        explanationFa: 'این گزاره با متن مربوط تطبیق دارد.',
      })),
    },
    makeMcqTask(6, 4),
  ];
  const validated = normalizeAndValidateCertificationTasks(a2ReadingTasks, {
    family: 'DELE',
    level: 'A2',
    section: 'reading',
    taskCount: 4,
    distribution: [5, 8, 6, 6],
    itemCount: 25,
  });
  assert.deepEqual(validated.map((task) => task.taskFormat), [
    'multiple-choice', 'multiple-choice', 'matching', 'multiple-choice',
  ]);
  assert.equal(validated[2].optionBankEs.length, 3);
  assert.ok(validated[2].items.every((item) => item.options.length === 0));
});

test('certification exam validator normalizes SIELE Task 4 omitted optionGroup, global indices, and reports exact failing task', async () => {
  const { normalizeAndValidateCertificationTasks } = await import('./certificationExamValidation');

  const mkMcqItems = (count: number) =>
    Array.from({ length: count }, (_, idx) => ({
      promptFa: `سؤال ${idx + 1}`,
      promptEs: '',
      options: ['a', 'b', 'c'],
      correctIndex: 1,
      explanationFa: 'توضیح کوتاه.',
    }));

  const sieleReadingRaw = [
    { taskFormat: 'multiple-choice' as const, optionBankEs: [], items: mkMcqItems(5) },
    { taskFormat: 'multiple-choice' as const, optionBankEs: [], items: mkMcqItems(5) },
    {
      taskFormat: 'matching' as const,
      optionBankEs: ['Texto A', 'Texto B', 'Texto C'],
      items: Array.from({ length: 8 }, (_, idx) => ({
        promptFa: `عبارت ${idx + 1}`,
        promptEs: '',
        // Accidental echoed local options should be stripped safely
        options: ['Texto A', 'Texto B', 'Texto C'],
        correctIndex: idx % 3,
        explanationFa: 'توضیح کوتاه.',
      })),
    },
    {
      taskFormat: 'matching' as const,
      optionBankEs: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10'],
      // Intentionally omit optionGroup and use global indices 5..9 for second text
      items: [0, 1, 2, 3, 5, 6, 7, 8].map((globalIdx, idx) => ({
        promptFa: `جای خالی ${idx + 1}`,
        promptEs: '',
        options: [],
        correctIndex: globalIdx,
        explanationFa: 'توضیح کوتاه.',
      })),
    },
    { taskFormat: 'gap-fill' as const, optionBankEs: [], items: mkMcqItems(12) },
  ];

  const validated = normalizeAndValidateCertificationTasks(sieleReadingRaw, {
    family: 'SIELE',
    section: 'reading',
    taskCount: 5,
    distribution: [5, 5, 8, 8, 12],
    itemCount: 38,
  });

  assert.equal(validated.length, 5);
  assert.deepEqual(validated[2].items.map((it) => it.options.length), [0, 0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(validated[2].optionBankEs, ['Texto A', 'Texto B', 'Texto C']);
  assert.deepEqual(validated[3].items.map((it) => it.optionGroup), [1, 1, 1, 1, 2, 2, 2, 2]);
  const resolvedFragments = validated[3].items.map((it) => {
    const base = it.optionGroup === 2 ? 5 : 0;
    return validated[3].optionBankEs[base + it.correctIndex];
  });
  assert.deepEqual(resolvedFragments, ['f1', 'f2', 'f3', 'f4', 'f6', 'f7', 'f8', 'f9']);
  assert.equal(new Set(validated[3].optionBankEs.slice(0, 5)).size, 5);
  assert.equal(new Set(validated[3].optionBankEs.slice(5, 10)).size, 5);

  // Ensure an error in Task 5 names Task 5 (not Task 3)
  const brokenTask5 = sieleReadingRaw.map((task, idx) =>
    idx === 4
      ? {
          ...task,
          items: task.items.map((item, itemIdx) =>
            itemIdx === 0 ? { ...item, options: ['same', 'same', 'other'] } : item
          ),
        }
      : task
  );
  assert.throws(
    () =>
      normalizeAndValidateCertificationTasks(brokenTask5, {
        family: 'SIELE',
        section: 'reading',
        taskCount: 5,
        distribution: [5, 5, 8, 8, 12],
        itemCount: 38,
      }),
    /تکلیف 5/
  );
});

test('exam audio parser alternates generic numbered slots and avoids phantom 3rd speaker on 2-speaker opener', () => {
  const genericSlots = [
    'LOCUTOR 1: El tren de las nueve saldrá desde el andén cuatro.',
    'LOCUTOR 2: La biblioteca cerrará este viernes por mantenimiento.',
    'LOCUTOR 3: Se ofrece habitación luminosa cerca de la universidad.',
    'LOCUTOR 4: Recuerde validar su billete antes de subir al autobús.',
    'LOCUTOR 5: La exposición de fotografía abrirá hasta las ocho.',
  ].join('\n');
  const parsedGeneric = parseExamListeningScript(genericSlots, 'SIELE', 2);
  assert.equal(parsedGeneric.speakerCount, 5);
  assert.equal(new Set(parsedGeneric.speakers.map((s) => s.voice)).size, 5);
  assert.deepEqual(
    parsedGeneric.speakers.map((s) => s.gender),
    ['male', 'female', 'male', 'female', 'male']
  );

  const openerTwoSpeaker = [
    'Hola María, ¿ya compraste las entradas para el museo del domingo?',
    'MARÍA: Todavía no, Carlos, estaba esperando tu confirmación.',
    'CARLOS: Perfecto, entonces las saco esta tarde por internet.',
    'MARÍA: Genial, así evitamos hacer cola en la puerta.',
  ].join('\n');
  const parsedTwo = parseExamListeningScript(openerTwoSpeaker, 'DELE', 1);
  assert.equal(parsedTwo.mode, 'dialogue');
  assert.equal(parsedTwo.speakerCount, 2);
  assert.equal(parsedTwo.turns.length, 4);
  assert.notEqual(parsedTwo.speakers[0].gender, parsedTwo.speakers[1].gender);
});

test('listening validator shuffles DELE MCQ answers away from index 0 and scrambles SIELE matching banks', async () => {
  const { normalizeAndValidateCertificationTasks, isSpeakingPhotoTask } = await import(
    './certificationExamValidation'
  );

  const speakerAttributionBank = ['HOMBRE', 'MUJER', 'NINGUNO DE LOS DOS'];
  const a2MessageBank = Array.from({ length: 10 }, (_, index) => `Enunciado ${index + 1}`);
  const deleListeningRaw = Array.from({ length: 4 }, (_, taskIdx) => ({
    taskFormat: taskIdx === 2 || taskIdx === 3 ? 'matching' as const : 'multiple-choice' as const,
    optionBankEs: taskIdx === 2 ? speakerAttributionBank : taskIdx === 3 ? a2MessageBank : [],
    items: Array.from({ length: 6 }, (__, idx) => ({
      promptFa: `سؤال شنیداری ${taskIdx + 1}-${idx + 1}`,
      promptEs: `Pregunta ${taskIdx + 1}-${idx + 1}`,
      options: taskIdx === 2 || taskIdx === 3
        ? []
        : [
            `Correcta ${taskIdx + 1}-${idx + 1}`,
            `Distractor A ${idx + 1}`,
            `Distractor B ${idx + 1}`,
          ],
      correctIndex: taskIdx === 2 ? idx % 3 : taskIdx === 3 ? idx : 0,
      explanationFa: 'توضیح کوتاه.',
    })),
  }));

  const validatedDele = normalizeAndValidateCertificationTasks(deleListeningRaw, {
    family: 'DELE',
    section: 'listening',
    taskCount: 4,
    distribution: [6, 6, 6, 6],
    itemCount: 24,
  });
  const indices = validatedDele.flatMap((t) => t.items.map((it) => it.correctIndex));
  assert.ok(new Set(indices).size >= 2, 'DELE answers must spread across indices, not stay all 0');
  validatedDele.forEach((t, tIdx) => {
    t.items.forEach((it, iIdx) => {
      if (tIdx === 2) {
        assert.equal(t.optionBankEs[it.correctIndex], speakerAttributionBank[iIdx % 3]);
        assert.deepEqual(it.options, []);
      } else if (tIdx === 3) {
        assert.equal(t.optionBankEs[it.correctIndex], a2MessageBank[iIdx]);
        assert.deepEqual(it.options, []);
      } else {
        assert.equal(it.options[it.correctIndex], `Correcta ${tIdx + 1}-${iIdx + 1}`);
      }
    });
  });

  // SIELE Listening matching banks must scramble sequential answers while keeping resolved text identical
  const sieleListeningRaw = [
    {
      taskFormat: 'matching' as const,
      optionBankEs: Array.from({ length: 15 }, (_, i) => `Opt-${i}`),
      items: [0, 1, 2, 3, 4].map((ci, i) => ({
        promptFa: `عبارت ${i + 1}`,
        promptEs: '',
        options: [],
        correctIndex: ci,
        explanationFa: 'توضیح کوتاه.',
      })),
    },
    {
      taskFormat: 'multiple-choice' as const,
      optionBankEs: [],
      items: Array.from({ length: 5 }, (_, i) => ({
        promptFa: `S2-${i}`,
        promptEs: '',
        options: ['ok', 'd1', 'd2'],
        correctIndex: 0,
        explanationFa: 'توضیح.',
      })),
    },
    {
      taskFormat: 'matching' as const,
      optionBankEs: Array.from({ length: 11 }, (_, i) => `Desc-${i}`),
      items: [0, 1, 2, 3, 4, 5, 6, 7].map((ci, i) => ({
        promptFa: `گوینده ${i + 1}`,
        promptEs: '',
        options: [],
        correctIndex: ci,
        explanationFa: 'توضیح کوتاه.',
      })),
    },
    ...([8, 6] as const).map((cnt, tIdx) => ({
      taskFormat: 'multiple-choice' as const,
      optionBankEs: [],
      items: Array.from({ length: cnt }, (_, i) => ({
        promptFa: `T${tIdx + 4}-${i}`,
        promptEs: '',
        options: ['correct', 'wrong1', 'wrong2'],
        correctIndex: 0,
        explanationFa: 'توضیح.',
      })),
    })),
    {
      taskFormat: 'matching' as const,
      optionBankEs: Array.from({ length: 12 }, (_, i) => `Idea-${i}`),
      items: Array.from({ length: 6 }, (_, i) => ({
        promptFa: `ایدهٔ سخنرانی ${i + 1}`,
        promptEs: `Idea ${i + 1}`,
        options: [],
        correctIndex: i,
        explanationFa: 'ایده در سخنرانی بیان شده است.',
      })),
    },
  ];

  const validatedSiele = normalizeAndValidateCertificationTasks(sieleListeningRaw, {
    family: 'SIELE',
    section: 'listening',
    taskCount: 6,
    distribution: [5, 5, 8, 8, 6, 6],
    itemCount: 38,
  });
  const t1Resolved = validatedSiele[0].items.map((it) => validatedSiele[0].optionBankEs[it.correctIndex]);
  assert.deepEqual(t1Resolved, ['Opt-0', 'Opt-1', 'Opt-2', 'Opt-3', 'Opt-4']);
  assert.notDeepEqual(validatedSiele[0].items.map((it) => it.correctIndex), [0, 1, 2, 3, 4]);

  const t3Resolved = validatedSiele[2].items.map((it) => validatedSiele[2].optionBankEs[it.correctIndex]);
  assert.deepEqual(t3Resolved, ['Desc-0', 'Desc-1', 'Desc-2', 'Desc-3', 'Desc-4', 'Desc-5', 'Desc-6', 'Desc-7']);
  assert.notDeepEqual(validatedSiele[2].items.map((it) => it.correctIndex), [0, 1, 2, 3, 4, 5, 6, 7]);
  const t6Resolved = validatedSiele[5].items.map((it) => validatedSiele[5].optionBankEs[it.correctIndex]);
  assert.deepEqual(t6Resolved, ['Idea-0', 'Idea-1', 'Idea-2', 'Idea-3', 'Idea-4', 'Idea-5']);
  assert.equal(new Set(validatedSiele[5].items.map((it) => it.correctIndex)).size, 6);
  assert.equal(validatedSiele[5].optionBankEs.length, 12);

  // Official speaking photo task detection
  assert.equal(isSpeakingPhotoTask({ taskNumber: 2, titleEs: 'Descripción de una foto' }, 'DELE', 'A2', 'speaking'), true);
  assert.equal(isSpeakingPhotoTask({ taskNumber: 3, titleEs: 'Descripción de una fotografía' }, 'DELE', 'B1', 'speaking'), true);
  assert.equal(isSpeakingPhotoTask({ taskNumber: 2, titleEs: 'Tarea 2' }, 'SIELE', 'B1', 'speaking'), true);
  assert.equal(isSpeakingPhotoTask({ taskNumber: 2, titleEs: 'Exposición de un tema' }, 'DELE', 'A1', 'speaking'), false);
  assert.equal(isSpeakingPhotoTask({ taskNumber: 2, titleEs: 'Audio' }, 'SIELE', 'B1', 'listening'), false);
});

test('isExamPhotoTask detects image-based writing and speaking tasks without affecting reading or listening', async () => {
  const { isExamPhotoTask } = await import('./certificationExamValidation');

  assert.equal(
    isExamPhotoTask(
      { taskNumber: 1, titleEs: 'Redacción', imagePromptEs: 'Una familia cenando en una terraza al atardecer.' },
      'DELE',
      'B1',
      'writing'
    ),
    true
  );
  assert.equal(
    isExamPhotoTask(
      { taskNumber: 2, titleEs: 'Tarea 2', instructionsFa: 'با توجه به تصویر زیر یک متن بنویسید.' },
      'DELE',
      'A2',
      'writing'
    ),
    true
  );
  assert.equal(
    isExamPhotoTask(
      { taskNumber: 2, titleEs: 'Descripción de una fotografía', instructionsFa: 'متنی کوتاه بنویسید.' },
      'SIELE',
      'B2',
      'writing'
    ),
    true
  );
  assert.equal(
    isExamPhotoTask(
      { taskNumber: 1, titleEs: 'Anuncio', stimulusEs: 'Observa el cartel y responde al correo.' },
      'DELE',
      'A2',
      'writing'
    ),
    true
  );
  assert.equal(
    isExamPhotoTask(
      { taskNumber: 1, titleEs: 'Correo electrónico', instructionsFa: 'به ایمیل دوستتان پاسخ دهید.' },
      'DELE',
      'A2',
      'writing'
    ),
    false
  );
  assert.equal(
    isExamPhotoTask({ taskNumber: 2, titleEs: 'Descripción de una foto' }, 'DELE', 'A2', 'speaking'),
    true
  );
  assert.equal(
    isExamPhotoTask(
      { taskNumber: 1, titleEs: 'Audio', imagePromptEs: 'Una escena en una estación de tren.' },
      'SIELE',
      'B1',
      'listening'
    ),
    false
  );
  assert.equal(
    isExamPhotoTask(
      { taskNumber: 1, titleEs: 'Lectura', instructionsFa: 'با توجه به تصویر زیر پاسخ دهید.' },
      'DELE',
      'A2',
      'reading'
    ),
    false
  );
});

test('certification exam mistake builder extracts wrong answers, correct answers, and explanations for Mistakes tab', async () => {
  const { buildCertificationExamMistakes } = await import('./certificationExamValidation');
  const { upsertMistakesBatch } = await import('./mistakeLog');

  const listeningTask = {
    taskNumber: 1,
    titleFa: 'گفت‌وگوی روزمره',
    titleEs: 'Conversación cotidiana',
    instructionsFa: 'گوش دهید',
    stimulusEs: 'HOMBRE: Llegamos a las diez.\nMUJER: Vale.',
    taskFormat: 'multiple-choice' as const,
    optionBankEs: [],
    items: [
      {
        promptFa: 'قطار چه ساعتی می‌رسد؟',
        promptEs: '¿A qué hora llega el tren?',
        options: ['A las ocho', 'A las diez', 'A las doce'],
        correctIndex: 1,
        explanationFa: 'گوینده می‌گوید ساعت ده می‌رسند.',
      },
      {
        promptFa: 'سؤال بدون پاسخ',
        promptEs: '',
        options: ['Sí', 'No', 'Tal vez'],
        correctIndex: 0,
        explanationFa: 'موافق است.',
      },
    ],
    minWords: 0,
    maxWords: 0,
    followUpsEs: [],
    preparationSeconds: 0,
  };

  const groupedReadingTask = {
    taskNumber: 4,
    titleFa: 'جای‌گذازی متن',
    titleEs: 'Completar textos',
    instructionsFa: 'انتخاب کنید',
    stimulusEs: 'Texto con hueco.',
    taskFormat: 'matching' as const,
    optionBankEs: ['frag A', 'frag B', 'frag C', 'frag D', 'frag E', 'frag F', 'frag G', 'frag H', 'frag I', 'frag J'],
    items: [
      {
        promptFa: 'جای خالی ۵',
        promptEs: 'Hueco 5',
        options: [],
        correctIndex: 2,
        optionGroup: 2,
        explanationFa: 'عبارت H ادامه منطقی پاراگراف است.',
      },
    ],
    minWords: 0,
    maxWords: 0,
    followUpsEs: [],
    preparationSeconds: 0,
  };

  const objMistakes = buildCertificationExamMistakes({
    family: 'SIELE',
    level: 'B1',
    section: 'listening',
    tasks: [listeningTask],
    answers: { '1-0': 0 }, // 1-1 left unanswered should not pollute Mistakes
  });
  assert.equal(objMistakes.length, 1);
  assert.equal(objMistakes[0].wrongText, 'A las ocho');
  assert.equal(objMistakes[0].correctedText, 'A las diez');
  assert.ok(objMistakes[0].explanationFa.includes('ساعت ده'));
  assert.ok(objMistakes[0].explanationFa.includes('A las diez'));
  assert.ok(objMistakes[0].sourceLabel.includes('SIELE B1'));

  const readMistakes = buildCertificationExamMistakes({
    family: 'SIELE',
    level: 'B1',
    section: 'reading',
    tasks: [groupedReadingTask],
    answers: { '4-0': 0 }, // picked group-2 index 0 ('frag F') instead of index 2 ('frag H')
  });
  assert.equal(readMistakes.length, 1);
  assert.equal(readMistakes[0].category, 'reading');
  assert.equal(readMistakes[0].wrongText, 'frag F');
  assert.equal(readMistakes[0].correctedText, 'frag H');

  const writingMistakes = buildCertificationExamMistakes({
    family: 'DELE',
    level: 'A2',
    section: 'writing',
    tasks: [
      {
        ...listeningTask,
        taskNumber: 1,
        titleFa: 'ایمیل به دوست',
        titleEs: 'Correo electrónico',
      },
    ],
    evaluationMistakes: [
      {
        taskNumber: 1,
        original: 'Yo soy muy cansado ayer',
        corrected: 'Yo estuve muy cansado ayer',
        category: 'verb',
        explanationFa: 'برای حالت موقت در گذشته از estar استفاده می‌شود نه ser.',
        ruleTipFa: 'estar + صفت برای وضعیت و احساس',
      },
    ],
  });
  assert.equal(writingMistakes.length, 1);
  assert.equal(writingMistakes[0].category, 'verb');
  assert.equal(writingMistakes[0].correctedText, 'Yo estuve muy cansado ayer');

  const saved = upsertMistakesBatch([], [...objMistakes, ...readMistakes, ...writingMistakes]);
  assert.equal(saved.length, 3);
});

test('listening validator enforces official task audio kinds (dialogue, single, multi_monologue) and speaker-to-item counts', async () => {
  const {
    normalizeAndValidateCertificationTasks,
    countNumberedMonologueSpeakers,
    getOfficialTaskBlueprint,
  } = await import('./certificationExamValidation');
  const { parseExamListeningScript } = await import('./examAudioLogic');

  const mkSpeakers = (n: number) =>
    Array.from({ length: n }, (_, i) => `HABLANTE ${i + 1}: Me gusta viajar en tren porque es cómodo.`).join('\n');
  const dialogueScript = 'HOMBRE: ¿Qué hiciste el domingo?\nMUJER: Fui al museo con mi hermana.';

  assert.equal(countNumberedMonologueSpeakers(mkSpeakers(8)), 8);
  assert.equal(countNumberedMonologueSpeakers(mkSpeakers(6)), 6);
  assert.equal(getOfficialTaskBlueprint('DELE', 'A2', 'listening', 0).listeningAudioKind, 'dialogue');
  assert.equal(getOfficialTaskBlueprint('DELE', 'A2', 'listening', 1).listeningAudioKind, 'multi_monologue');
  assert.equal(getOfficialTaskBlueprint('DELE', 'A2', 'listening', 2).listeningAudioKind, 'dialogue');
  assert.equal(getOfficialTaskBlueprint('DELE', 'A2', 'listening', 3).listeningAudioKind, 'multi_monologue');
  assert.equal(getOfficialTaskBlueprint('DELE', 'B1', 'listening', 1).listeningAudioKind, 'single');
  assert.equal(getOfficialTaskBlueprint('SIELE', 'C1', 'listening', 5).listeningAudioKind, 'single');

  const mkDeleA2ListeningTasks = (
    overrides: Partial<Record<number, { stimulusEs?: string; options?: string[] }>> = {}
  ) =>
    [6, 6, 6, 7].map((cnt, tIdx) => {
      const isSpeakerMatching = tIdx === 2;
      const isMessageMatching = tIdx === 3;
      return {
        taskFormat: isSpeakerMatching || isMessageMatching ? 'matching' as const : 'multiple-choice' as const,
        optionBankEs: isSpeakerMatching
          ? ['HOMBRE', 'MUJER', 'NINGUNO DE LOS DOS']
          : isMessageMatching
            ? Array.from({ length: 10 }, (_, i) => `Enunciado ${i + 1}`)
            : [],
        stimulusEs:
          overrides[tIdx]?.stimulusEs ??
          (tIdx === 1 ? mkSpeakers(6) : tIdx === 3 ? mkSpeakers(7) : dialogueScript),
        items: Array.from({ length: cnt }, (__, i) => ({
          promptFa: `سؤال ${i + 1}`,
          promptEs: `Pregunta ${i + 1}`,
          options: isSpeakerMatching || isMessageMatching
            ? []
            : overrides[tIdx]?.options ? [...overrides[tIdx]!.options!] : ['Opción uno', 'Opción dos', 'Opción tres'],
          correctIndex: isSpeakerMatching ? i % 3 : isMessageMatching ? i : 0,
          explanationFa: 'توضیح کوتاه.',
        })),
      };
    });

  // Rejects 8 speakers when DELE A2 Task 2 (multi_monologue) only has 6 items
  assert.throws(
    () =>
      normalizeAndValidateCertificationTasks(
        mkDeleA2ListeningTasks({ 1: { stimulusEs: mkSpeakers(8) } }),
        {
          family: 'DELE',
          level: 'A2',
          section: 'listening',
          taskCount: 4,
          distribution: [6, 6, 6, 7],
          itemCount: 25,
        }
      ),
    /تعداد گوینده‌های تکلیف 2/
  );

  // Rejects numbered monologues on DELE A2 Task 3 (must be a 2-speaker dialogue)
  assert.throws(
    () =>
      normalizeAndValidateCertificationTasks(
        mkDeleA2ListeningTasks({ 2: { stimulusEs: mkSpeakers(6) } }),
        {
          family: 'DELE',
          level: 'A2',
          section: 'listening',
          taskCount: 4,
          distribution: [6, 6, 6, 7],
          itemCount: 25,
        }
      ),
    /تکلیف 3 باید گفتگوی دونفره باشد/
  );

  // Rejects multi-speaker scripts on DELE B1 Task 2 (must be 1 continuous monologue)
  const mkDeleB1Tasks = (task2Stimulus: string) =>
    [6, 6, 6, 6, 6].map((cnt, tIdx) => {
      const isMessageMatching = tIdx === 3;
      const isSpeakerAttribution = tIdx === 4;
      return {
        taskFormat: isMessageMatching ? 'matching' as const : 'multiple-choice' as const,
        optionBankEs: isMessageMatching
          ? Array.from({ length: 9 }, (_, i) => `Descripción ${i + 1}`)
          : [],
        stimulusEs:
          tIdx === 1
            ? task2Stimulus
            : tIdx === 0 || tIdx === 3
              ? mkSpeakers(6)
              : tIdx === 2
                ? 'LOCUTOR: En esta emisión escuchará seis noticias breves sobre la vida cotidiana.'
                : dialogueScript,
        items: Array.from({ length: cnt }, (__, i) => ({
          promptFa: `سؤال ${i + 1}`,
          promptEs: `Pregunta ${i + 1}`,
          options: isMessageMatching
            ? []
            : isSpeakerAttribution
              ? ['HOMBRE', 'MUJER', 'NINGUNO DE LOS DOS']
              : ['Opción uno', 'Opción dos', 'Opción tres'],
          correctIndex: isMessageMatching ? i : isSpeakerAttribution ? i % 3 : 0,
          explanationFa: 'توضیح کوتاه.',
        })),
      };
    });

  assert.throws(
    () =>
      normalizeAndValidateCertificationTasks(mkDeleB1Tasks(mkSpeakers(6)), {
        family: 'DELE',
        level: 'B1',
        section: 'listening',
        taskCount: 5,
        distribution: [6, 6, 6, 6, 6],
        itemCount: 30,
      }),
    /تکلیف 2 باید یک تک‌گویی پیوسته با یک گوینده باشد/
  );

  // Accepts DELE B1 when Task 2 is a 1-speaker monologue, Task 4 has six matched voices, and Task 5 is a 2-speaker conversation with MCQs
  const validB1 = normalizeAndValidateCertificationTasks(
    mkDeleB1Tasks('LOCUTORA: El verano pasado viajé sola por el norte de España y conocí pueblos preciosos.'),
    {
      family: 'DELE',
      level: 'B1',
      section: 'listening',
      taskCount: 5,
      distribution: [6, 6, 6, 6, 6],
      itemCount: 30,
    }
  );
  assert.equal(validB1.length, 5);
  assert.equal(validB1[4].taskFormat, 'multiple-choice');
  assert.equal(validB1[4].optionBankEs.length, 0);
  assert.ok(validB1[4].items.every((item) =>
    [...item.options].sort().join('|') === ['HOMBRE', 'MUJER', 'NINGUNO DE LOS DOS'].sort().join('|')
  ));

  // Rejects 1-option matching leakage without fabricating "No aparece en la grabación"
  assert.throws(
    () =>
      normalizeAndValidateCertificationTasks(
        mkDeleA2ListeningTasks({ 1: { options: ['Prefiere el tren'] } }),
        {
          family: 'DELE',
          level: 'A2',
          section: 'listening',
          taskCount: 4,
          distribution: [6, 6, 6, 7],
          itemCount: 25,
        }
      ),
    /باید دقیقاً ۳ گزینهٔ متفاوت داشته باشد/
  );

  // Rejects Persian text inside options
  assert.throws(
    () =>
      normalizeAndValidateCertificationTasks(
        mkDeleA2ListeningTasks({ 1: { options: ['ساعت شش صبح', 'Opción dos', 'Opción tres'] } }),
        {
          family: 'DELE',
          level: 'A2',
          section: 'listening',
          taskCount: 4,
          distribution: [6, 6, 6, 7],
          itemCount: 25,
        }
      ),
    /باید به زبان اسپانیایی باشند/
  );

  // Passes when DELE A2 follows official audio modes (2-speaker dialogues + 6/7 numbered announcements)
  const valid = normalizeAndValidateCertificationTasks(mkDeleA2ListeningTasks(), {
    family: 'DELE',
    level: 'A2',
    section: 'listening',
    taskCount: 4,
    distribution: [6, 6, 6, 7],
    itemCount: 25,
  });
  assert.equal(valid.length, 4);
  assert.equal(countNumberedMonologueSpeakers(valid[1].stimulusEs), 6);
  assert.equal(countNumberedMonologueSpeakers(valid[3].stimulusEs), 7);

  // Also detects & splits inline concatenated labels without whitespace ("...equipo.HABLANTE 2: ...")
  const inlineSix = Array.from({ length: 6 }, (_, i) => `HABLANTE ${i + 1}: El tren sale a las ${i + 1}.`).join('');
  assert.equal(countNumberedMonologueSpeakers(inlineSix), 6);
  const parsedInline = parseExamListeningScript(inlineSix, 'DELE', 3);
  assert.equal(parsedInline.mode, 'multi_monologue');
  assert.equal(parsedInline.speakerCount, 6);
  assert.equal(parsedInline.turns.length, 6);
});

test('picture-word curated catalog covers all 42 words and filters out multi-character or unrelated photos', async () => {
  const { CURATED_SINGLE_SUBJECT_IMAGES } = await import('./openverseImages');
  const expectedIds = [
    'pw-manzana', 'pw-platano', 'pw-cereza', 'pw-pescado', 'pw-cafe', 'pw-comida',
    'pw-casa', 'pw-puerta', 'pw-silla', 'pw-lampara', 'pw-libro', 'pw-lapiz',
    'pw-perro', 'pw-gato', 'pw-pajaro', 'pw-flor', 'pw-sol', 'pw-luna',
    'pw-arbol', 'pw-montana', 'pw-playa', 'pw-lluvia', 'pw-nieve', 'pw-viento',
    'pw-coche', 'pw-bici', 'pw-tren', 'pw-avion', 'pw-autobus', 'pw-paraguas',
    'pw-camisa', 'pw-zapatos', 'pw-mochila', 'pw-reloj', 'pw-telefono', 'pw-camara',
    'pw-llave', 'pw-maletin', 'pw-guitarra', 'pw-paleta', 'pw-pastillas', 'pw-medico',
  ];
  for (const id of expectedIds) {
    const entries = CURATED_SINGLE_SUBJECT_IMAGES[id];
    assert.ok(Array.isArray(entries) && entries.length >= 1, `Missing curated image for ${id}`);
    assert.ok(entries[0].thumbnail.startsWith('https://'), `Invalid URL for ${id}`);
  }

  const base = {
    thumbnail: 'https://example.test/thumb.jpg',
    url: 'https://example.test/full.jpg',
    license: 'cc0',
    width: 1200,
    height: 900,
  };
  const shirtFiltered = normalizeOpenverseImages([
    { id: 'bad1', title: 'Smiling woman wearing a button up shirt', ...base },
    { id: 'bad2', title: 'Group of friends in neon shirts', ...base },
    { id: 'bad3', title: 'DSC27457 trip photo', ...base },
    { id: 'good1', title: 'Folded white dress shirt', ...base },
  ], 'folded dress shirt');
  assert.deepEqual(shirtFiltered.map((x) => x.id), ['good1']);

  const bagFiltered = normalizeOpenverseImages([
    { id: 'badbag1', title: 'Kim and Khloe Kardashian Handbag', ...base },
    { id: 'badbag2', title: 'Five soccer players photoshopped with handbags', ...base },
    { id: 'goodbag1', title: 'Brown leather handbag on table', ...base },
  ], 'handbag tote bag');
  assert.deepEqual(bagFiltered.map((x) => x.id), ['goodbag1']);

  const dogFiltered = normalizeOpenverseImages([
    { id: 'baddog', title: 'Family with dog in park', ...base },
    { id: 'gooddog', title: 'Golden retriever dog portrait', ...base },
  ], 'single dog');
  assert.deepEqual(dogFiltered.map((x) => x.id), ['gooddog']);
});

test('scientific and literary library texts cover A1-B2 evenly and filter/group cleanly', async () => {
  const { SCIENTIFIC_LITERARY_TEXTS, filterAcademicTexts, groupTextsByLevel } = await import('../data/scientificLiteraryTexts');
  assert.equal(SCIENTIFIC_LITERARY_TEXTS.length, 16);
  const ids = new Set(SCIENTIFIC_LITERARY_TEXTS.map((item) => item.id));
  assert.equal(ids.size, 16, 'All scientific and literary text IDs must be unique');

  for (const level of ['A1', 'A2', 'B1', 'B2'] as const) {
    const atLevel = SCIENTIFIC_LITERARY_TEXTS.filter((item) => item.level === level);
    assert.equal(atLevel.length, 4, `Level ${level} should have 4 texts`);
    assert.equal(atLevel.filter((item) => item.genre === 'scientific').length, 2, `Level ${level} should have 2 scientific texts`);
    assert.equal(atLevel.filter((item) => item.genre === 'literary').length, 2, `Level ${level} should have 2 literary texts`);
  }

  for (const item of SCIENTIFIC_LITERARY_TEXTS) {
    assert.ok(item.titleEs.trim() && item.titleFa.trim(), `Missing bilingual title for ${item.id}`);
    assert.ok(item.disciplineFa?.trim() && item.disciplineEs?.trim(), `Missing discipline for ${item.id}`);
    assert.ok(item.paragraphs.length >= 4, `${item.id} needs >= 4 paragraphs`);
    assert.ok(item.glossary.length >= 4, `${item.id} needs >= 4 glossary items`);
    assert.equal(item.readingQuestions?.length, 3, `${item.id} must define 3 comprehension questions`);
    const questions = getReadingQuestionsForStory(item);
    assert.ok(questions.length >= 3, `${item.id} must return at least 3 comprehension questions`);
    for (const q of questions) {
      assert.equal(q.options.length, 3);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    }
  }

  const onlyScientificB2 = filterAcademicTexts(SCIENTIFIC_LITERARY_TEXTS, { genre: 'scientific', level: 'B2' });
  assert.equal(onlyScientificB2.length, 2);
  assert.ok(onlyScientificB2.every((item) => item.genre === 'scientific' && item.level === 'B2'));

  const searchGps = filterAcademicTexts(SCIENTIFIC_LITERARY_TEXTS, { query: 'GPS' });
  assert.equal(searchGps.length, 1);
  assert.equal(searchGps[0].id, 'sci-b2-relatividad-gps');

  const grouped = groupTextsByLevel(filterAcademicTexts(SCIENTIFIC_LITERARY_TEXTS, { genre: 'literary' }));
  assert.deepEqual(grouped.map((g) => g.level), ['A1', 'A2', 'B1', 'B2']);
  assert.ok(grouped.every((g) => g.items.length === 2));
});

test('mergeAcademicLibraryTexts separates stories, preserves overrides, puts custom uploads first, and respects hidden IDs', async () => {
  const {
    SCIENTIFIC_LITERARY_TEXTS,
    isAcademicLibraryItem,
    mergeAcademicLibraryTexts,
  } = await import('../data/scientificLiteraryTexts');

  const customSci = {
    ...SCIENTIFIC_LITERARY_TEXTS[0],
    id: 'custom-acad-1',
    titleEs: 'La energía solar',
    titleFa: 'انرژی خورشیدی',
    genre: 'scientific' as const,
    isCustom: true,
  };
  const builtInOverride = {
    ...SCIENTIFIC_LITERARY_TEXTS[1],
    coverImage: 'idb://sci-a1-plantas-respiran',
  };
  const customStory = {
    ...SCIENTIFIC_LITERARY_TEXTS[0],
    id: 'custom-st-99',
    genre: undefined,
    isCustom: true,
  };

  assert.equal(isAcademicLibraryItem(customSci), true);
  assert.equal(isAcademicLibraryItem(customStory), false);

  const merged = mergeAcademicLibraryTexts(
    SCIENTIFIC_LITERARY_TEXTS,
    [customSci, builtInOverride, customStory],
    ['lit-a1-molinos-mancha']
  );

  assert.equal(merged.length, 16, '1 custom added + 16 built-in - 1 hidden = 16');
  assert.equal(merged[0].id, 'custom-acad-1', 'Newly uploaded academic text appears first');
  assert.equal(merged.some((item) => item.id === 'custom-st-99'), false, 'Non-academic stories stay excluded');
  assert.equal(merged.some((item) => item.id === 'lit-a1-molinos-mancha'), false, 'Hidden IDs are filtered out');
  const overridden = merged.filter((item) => item.id === SCIENTIFIC_LITERARY_TEXTS[1].id);
  assert.equal(overridden.length, 1, 'Overridden built-in text must not duplicate');
  assert.equal(overridden[0].coverImage, 'idb://sci-a1-plantas-respiran');
});

test('academic cover classifier assigns all 12 dedicated categories to built-in and uploaded texts', async () => {
  const {
    ACADEMIC_COVER_CATEGORIES,
    ACADEMIC_COVER_CATEGORY_META,
    classifyAcademicCoverCategory,
    inferAcademicGenreFromText,
    resolveAcademicCoverCategory,
    SCIENTIFIC_LITERARY_TEXTS,
  } = await import('../data/scientificLiteraryTexts');

  assert.equal(ACADEMIC_COVER_CATEGORIES.length, 12, 'Expected 12 dedicated academic cover categories');

  const expectedBuiltIns: Record<string, string> = {
    'sci-a1-ciclo-agua': 'sci-earth',
    'sci-a1-plantas-respiran': 'sci-botany',
    'sci-a2-luz-arcoiris': 'sci-physics',
    'sci-a2-abejas-polinizacion': 'sci-botany',
    'sci-b1-memoria-cerebro': 'sci-biology',
    'sci-b1-corrientes-oceanicas': 'sci-ocean',
    'sci-b2-relatividad-gps': 'sci-space',
    'sci-b2-ia-lenguaje': 'sci-computing',
    'lit-a1-molinos-mancha': 'lit-classic',
    'lit-a1-luna-olivar': 'lit-poetry',
    'lit-a2-cartas-pueblo': 'lit-chronicle',
    'lit-a2-reloj-estacion': 'lit-travel',
    'lit-b1-espejo-palabras': 'lit-essay',
    'lit-b1-lluvia-cristales': 'lit-poetry',
    'lit-b2-caminos-castilla': 'lit-classic',
    'lit-b2-biblioteca-memoria': 'lit-essay',
  };

  const usedCategories = new Set<string>();
  for (const item of SCIENTIFIC_LITERARY_TEXTS) {
    const category = resolveAcademicCoverCategory(item);
    usedCategories.add(category);
    assert.equal(category, expectedBuiltIns[item.id], `Unexpected cover category for ${item.id}`);
    assert.equal(ACADEMIC_COVER_CATEGORY_META[category].genre, item.genre);
  }
  assert.equal(usedCategories.size, 12, 'Every built-in academic cover category should be represented');

  assert.equal(
    classifyAcademicCoverCategory({
      titleEs: 'La refracción de la luz y los prismas ópticos',
      titleFa: 'شکست نور و منشورهای نوری',
      paragraphs: [{ es: 'La física estudia la óptica y la energía cuántica.', fa: 'فیزیک اپتیک و انرژی کوانتومی را بررسی می‌کند.' }],
    }),
    'sci-physics'
  );
  assert.equal(
    classifyAcademicCoverCategory({
      titleEs: 'Los agujeros negros y las galaxias lejanas',
      titleFa: 'سیاه‌چاله‌ها و کهکشان‌های دوردست',
      paragraphs: [{ es: 'La astronomía espacial estudia la órbita de cada planeta.', fa: 'نجوم فضایی مدار هر سیاره را بررسی می‌کند.' }],
    }),
    'sci-space'
  );
  assert.equal(
    classifyAcademicCoverCategory({
      titleEs: 'Algoritmos de inteligencia artificial y código',
      titleFa: 'الگوریتم‌های هوش مصنوعی و رایانه',
      paragraphs: [{ es: 'El software y la computación transforman la tecnología moderna.', fa: 'نرم‌افزار و فناوری دیجیتال جهان را دگرگون می‌کنند.' }],
    }),
    'sci-computing'
  );
  assert.equal(
    classifyAcademicCoverCategory({
      titleEs: 'El deshielo de los glaciares y el clima',
      titleFa: 'ذوب یخچال‌ها و اقلیم زمین',
      paragraphs: [{ es: 'La geología y la atmósfera regulan las lluvias.', fa: 'زمین‌شناسی و اتمسفر بارش را تنظیم می‌کنند.' }],
    }),
    'sci-earth'
  );
  assert.equal(
    classifyAcademicCoverCategory({
      titleEs: 'Las corrientes del océano y los arrecifes marinos',
      titleFa: 'جریان‌های اقیانوسی و مرجان‌های دریایی',
      paragraphs: [{ es: 'La oceanografía estudia la salinidad y la profundidad marina.', fa: 'اقیانوس‌شناسی شوری آب دریا را بررسی می‌کند.' }],
    }),
    'sci-ocean'
  );
  assert.equal(
    classifyAcademicCoverCategory({
      titleEs: 'La fotosíntesis en los bosques y las flores',
      titleFa: 'فتوسنتز در جنگل‌ها و گیاهان',
      paragraphs: [{ es: 'Las abejas y la polinización protegen el ecosistema.', fa: 'زنبورها و گرده‌افشانی اکوسیستم را حفظ می‌کنند.' }],
    }),
    'sci-botany'
  );
  assert.equal(
    classifyAcademicCoverCategory({
      titleEs: 'Las neuronas y la genética celular',
      titleFa: 'نورون‌ها و ژنتیک سلولی',
      paragraphs: [{ es: 'La biología explica cómo el cerebro guarda recuerdos.', fa: 'زیست‌شناسی توضیح می‌دهد مغز چگونه خاطره می‌سازد.' }],
    }),
    'sci-biology'
  );
  assert.equal(
    classifyAcademicCoverCategory({
      titleEs: 'Crónica de caballeros en Castilla',
      titleFa: 'روایت شوالیه‌ها در کاستیا',
      paragraphs: [{ es: 'Una novela clásica de Cervantes y los molinos.', fa: 'رمانی کلاسیک درباره سروانتس.' }],
    }),
    'lit-classic'
  );
  assert.equal(
    classifyAcademicCoverCategory({
      titleEs: 'Poemas nocturnos bajo la luna',
      titleFa: 'شعرهای شبانه زیر نور ماه',
      paragraphs: [{ es: 'Versos de poesía lírica entre hojas de otoño.', fa: 'سروده‌هایی شاعرانه در پاییز.' }],
    }),
    'lit-poetry'
  );
  assert.equal(
    classifyAcademicCoverCategory({
      titleEs: 'Ensayo sobre la filosofía del lenguaje',
      titleFa: 'جستاری در فلسفه زبان و کتابخانه',
      paragraphs: [{ es: 'Los manuscritos antiguos enriquecen nuestra lectura crítica.', fa: 'نسخه‌های خطی خوانش نقادانه ما را غنی می‌کنند.' }],
    }),
    'lit-essay'
  );
  assert.equal(
    classifyAcademicCoverCategory({
      titleEs: 'Diario de viaje en tren por el otoño',
      titleFa: 'سفرنامه قطار در فصل پاییز',
      paragraphs: [{ es: 'En el andén de la estación espera el viajero con su maleta.', fa: 'مسافر با چمدان روی سکوی ایستگاه منتظر است.' }],
    }),
    'lit-travel'
  );
  assert.equal(
    classifyAcademicCoverCategory({
      titleEs: 'Crónica del pueblo y los balcones con geranios',
      titleFa: 'گزارش ادبی از روستا و بالکن‌های شمعدانی',
      paragraphs: [{ es: 'En la plaza del barrio antiguo la tradición popular sigue viva.', fa: 'در میدان محله قدیمی سنت بومی زنده است.' }],
    }),
    'lit-chronicle'
  );

  assert.equal(
    inferAcademicGenreFromText({
      titleEs: 'Antología de poesía y versos románticos',
      paragraphs: [{ es: 'Cada poema canta la melancolía de la lluvia.', fa: 'هر شعر اندوه باران را می‌سراید.' }],
    }),
    'literary'
  );
  assert.equal(
    inferAcademicGenreFromText({
      titleEs: 'La fotosíntesis en los bosques húmedos',
      paragraphs: [{ es: 'Las plantas producen oxígeno mediante energía solar.', fa: 'گیاهان با انرژی خورشیدی اکسیژن می‌سازند.' }],
    }),
    'scientific'
  );

  assert.equal(
    resolveAcademicCoverCategory({ genre: 'scientific', coverCategory: 'sci-ocean', titleEs: 'Texto general' }),
    'sci-ocean'
  );
  assert.equal(
    resolveAcademicCoverCategory({ genre: 'literary', coverCategory: 'sci-space', titleEs: 'Poema de otoño' }),
    'lit-poetry'
  );
});

test('webLibraryLogic validates URLs, extracts citations, deduplicates results, and builds StoryItems', async () => {
  const {
    buildStoryItemFromWebExtract,
    extractUrlCitationsFromInteractionSteps,
    isSafeHttpUrl,
    normalizeWebSearchResults,
  } = await import('./webLibraryLogic');

  assert.equal(isSafeHttpUrl('https://cvc.cervantes.es/aula/lecturas/'), true);
  assert.equal(isSafeHttpUrl('http://example.org/story'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>'), false);
  assert.equal(isSafeHttpUrl(''), false);

  const citations = extractUrlCitationsFromInteractionSteps([
    {
      type: 'model_output',
      content: [
        {
          type: 'text',
          text: 'Result',
          annotations: [
            { type: 'url_citation', url: 'https://www.agenciasinc.es/Noticias/Espacio', title: 'Agencia SINC' },
            { type: 'url_citation', url: 'https://www.agenciasinc.es/Noticias/Espacio', title: 'Duplicate' },
            { type: 'url_citation', url: 'javascript:void(0)', title: 'Unsafe' },
          ],
        },
      ],
    },
  ]);
  assert.equal(citations.length, 1);
  assert.equal(citations[0].title, 'Agencia SINC');

  const normalized = normalizeWebSearchResults({
    rawItems: [
      {
        titleEs: 'Los misterios de los océanos profundos',
        titleFa: 'رازهای اعماق اقیانوس‌ها',
        summaryFa: 'مقاله‌ای درباره جریان‌های دریایی و موجودات اعماق.',
        excerptEs: 'El océano cubre más del setenta por ciento de la Tierra.',
        level: 'B1',
        kind: 'scientific',
        sourceUrl: 'javascript:bad()',
      },
      {
        titleEs: 'Los misterios de los océanos profundos',
        titleFa: 'تکراری',
      },
      {
        titleEs: '   ',
      },
    ],
    citations,
    requestedLevel: 'B1',
    requestedKind: 'scientific',
  });
  assert.equal(normalized.length, 1, 'Duplicates and blank titles must be skipped');
  assert.equal(normalized[0].coverCategory, 'sci-ocean', 'Auto cover category matches ocean topic');
  assert.equal(normalized[0].sourceUrl, 'https://www.agenciasinc.es/Noticias/Espacio', 'Unsafe URL falls back to citation URL');

  const storyItem = buildStoryItemFromWebExtract({
    id: 'web-acad-test-1',
    searchResult: normalized[0],
    extracted: {
      titleEs: 'Los misterios de los océanos profundos',
      titleFa: 'رازهای اعماق اقیانوس‌ها',
      summaryFa: 'مقاله علمی دوزبانه درباره اقیانوس‌ها.',
      paragraphs: [
        { es: 'El océano profundo guarda ecosistemas fascinantes.', fa: 'اعماق اقیانوس اکوسیستم‌های شگفت‌انگیزی دارد.', speaker: 'narrator' },
      ],
      glossary: [{ word: 'ecosistema', meaningFa: 'اکوسیستم', pronunciation: 'اِکوسیستما' }],
      readingQuestions: [
        {
          questionFa: 'اعماق اقیانوس چه چیزی دارد؟',
          questionEs: '¿Qué guarda el océano profundo?',
          options: ['Ecosistemas fascinantes.', 'Montañas secas.', 'Ciudades antiguas.'],
          correctIndex: 0,
          explanationFa: 'در بند اول متن ذکر شده است.',
        },
        {
          questionFa: 'سؤال ناقص با گزینه تکراری',
          questionEs: 'Invalid duplicate',
          options: ['Igual', 'Igual', 'Otro'],
          correctIndex: 0,
          explanationFa: 'باید فیلتر شود.',
        },
      ],
    },
  });

  assert.equal(storyItem.id, 'web-acad-test-1');
  assert.equal(storyItem.genre, 'scientific');
  assert.equal(storyItem.coverCategory, 'sci-ocean');
  assert.equal(storyItem.sourceUrl, 'https://www.agenciasinc.es/Noticias/Espacio');
  assert.equal(storyItem.paragraphs.length, 1);
  assert.equal(storyItem.glossary.length, 1);
  assert.equal(storyItem.readingQuestions?.length, 1, 'Duplicate-option quiz question must be filtered out');
});

test('freeWebLibrary pure helpers clean HTML, split extracts, detect Persian, and pick glossary terms', async () => {
  const {
    cleanSnippetText,
    cleanWikisourceSnippet,
    extractCandidateGlossaryWords,
    getCanonicalWorkKey,
    hasPersianScript,
    splitSpanishExtractIntoParagraphs,
  } = await import('../../server/freeWebLibrary');

  assert.equal(hasPersianScript('فضا و نجوم'), true);
  assert.equal(hasPersianScript('astronomía y planetas'), false);
  assert.equal(cleanSnippetText('<span class="searchmatch">Quijote</span> &amp; Sancho'), 'Quijote & Sancho');
  assert.equal(
    cleanWikisourceSnippet('i: i ← Advertencia Obras de Cervantes descargar como →'),
    'Obras de Cervantes'
  );
  assert.equal(
    getCanonicalWorkKey('Misterio (Bazán)/11'),
    getCanonicalWorkKey('Misterio (Bazán)/18')
  );
  assert.equal(
    getCanonicalWorkKey('El ingenioso hidalgo Don Quijote (1842)/Tomo I'),
    getCanonicalWorkKey('El ingenioso hidalgo Don Quijote/Tomo II')
  );

  const rawExtract = `== Introducción ==\nLos agujeros negros son regiones del espacio con una gravedad extremadamente intensa [1]. Ni siquiera la luz puede escapar una vez que cruza el horizonte de sucesos.\n\n== Formación ==\nSe forman cuando estrellas muy masivas agotan su combustible nuclear y colapsan bajo su propio peso gravitatorio en el centro de las galaxias.`;
  const paragraphs = splitSpanishExtractIntoParagraphs(rawExtract, 4, 240);
  assert.equal(paragraphs.length, 2);
  assert.equal(paragraphs[0].includes('=='), false, 'Wiki headings must be stripped');
  assert.equal(paragraphs[0].includes('[1]'), false, 'Citation brackets must be stripped');

  const glossary = extractCandidateGlossaryWords(paragraphs.join(' '), 5);
  assert.ok(glossary.length >= 3, 'Should extract meaningful Spanish glossary words');
  assert.equal(glossary.includes('puede'), false, 'Stopwords must be excluded');
});

test('freeWebLibrary open-web parser enforces domain diversity, SSRF guards, and clean article extraction', async () => {
  const {
    extractGutenbergBody,
    extractReadableTextFromHtml,
    isBlockedWebDomain,
    isPrivateIpAddress,
    parseDuckDuckGoHtmlResults,
    selectDiverseCandidates,
  } = await import('../../server/freeWebLibrary');

  assert.equal(isBlockedWebDomain('https://es.scribd.com/doc/123'), true);
  assert.equal(isBlockedWebDomain('https://www.youtube.com/watch?v=abc'), true);
  assert.equal(isBlockedWebDomain('https://example.org/file.pdf'), true);
  assert.equal(isBlockedWebDomain('https://ciencia.nasa.gov/universo/'), false);

  assert.equal(isPrivateIpAddress('127.0.0.1'), true);
  assert.equal(isPrivateIpAddress('169.254.169.254'), true);
  assert.equal(isPrivateIpAddress('10.0.0.5'), true);
  assert.equal(isPrivateIpAddress('192.168.1.10'), true);
  assert.equal(isPrivateIpAddress('::1'), true);
  assert.equal(isPrivateIpAddress('93.184.216.34'), false);

  const mockHtml = `
    <html><head><style>body{}</style><script>alert(1)</script></head>
    <body>
      <nav>Menú principal Buscar Inicio</nav>
      <article>
        <p>La exploración espacial moderna nos permite estudiar planetas lejanos con una precisión extraordinaria.</p>
        <p>Gracias a los telescopios orbitales, los astrónomos observan galaxias formadas hace miles de millones de años.</p>
        <p>Cookies: acepta nuestra política de privacidad para continuar navegando por el sitio web.</p>
      </article>
      <footer>Todos los derechos reservados © 2026</footer>
    </body></html>`;
  const extracted = extractReadableTextFromHtml(mockHtml, 1000);
  assert.equal(extracted.includes('exploración espacial moderna'), true);
  assert.equal(extracted.includes('telescopios orbitales'), true);
  assert.equal(extracted.includes('Cookies'), false, 'Boilerplate lines must be excluded');
  assert.equal(extracted.includes('alert(1)'), false, 'Scripts must be stripped');

  const gutenbergRaw = `Header info\n*** START OF THE PROJECT GUTENBERG EBOOK CUENTOS ***\n\nEn una tarde tranquila de otoño, el viajero llegó a la pequeña estación del norte con un libro viejo bajo el brazo.\n\nLas luces de la ciudad brillaban detrás de la niebla mientras esperaba el último tren hacia Madrid.\n\n*** END OF THE PROJECT GUTENBERG EBOOK CUENTOS ***\nFooter`;
  const gBody = extractGutenbergBody(gutenbergRaw, 1000);
  assert.equal(gBody.includes('pequeña estación del norte'), true);
  assert.equal(gBody.includes('Header info'), false);

  const ddgHtml = `
    <a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fciencia.nasa.gov%2Funiverso%2F">Universo - NASA Ciencia</a>
    <a class="result__snippet">Explora galaxias, planetas y agujeros negros en español con artículos actualizados.</a>
    <a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fwww.scribd.com%2Fdoc%2F9">Documento bloqueado</a>
    <a class="result__snippet">No debe aparecer este resultado.</a>
    <a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fes.wikipedia.org%2Fwiki%2FAstronom%C3%ADa">Astronomía - Wikipedia</a>
    <a class="result__snippet">La astronomía es la ciencia natural que estudia los cuerpos celestes.</a>
  `;
  const parsed = parseDuckDuckGoHtmlResults(ddgHtml, 'scientific', 8);
  assert.equal(parsed.length, 2, 'Blocked Scribd domain must be filtered out');
  assert.equal(parsed[0].sourceName, 'NASA Ciencia');
  assert.ok(parsed[0].priority > parsed[1].priority, 'Non-wiki web sources should outrank Wikipedia');

  const diverse = selectDiverseCandidates([
    { titleEs: 'Wiki Uno', excerptEs: '...', sourceName: 'Wikipedia (es)', sourceUrl: 'https://es.wikipedia.org/wiki/Uno', disciplineEs: 'Enc', disciplineFa: '', priority: 35 },
    { titleEs: 'Wiki Dos', excerptEs: '...', sourceName: 'Wikipedia (es)', sourceUrl: 'https://es.wikipedia.org/wiki/Dos', disciplineEs: 'Enc', disciplineFa: '', priority: 35 },
    { titleEs: 'NASA Uno', excerptEs: '...', sourceName: 'NASA Ciencia', sourceUrl: 'https://ciencia.nasa.gov/1', disciplineEs: 'Sci', disciplineFa: '', priority: 100 },
    { titleEs: 'SINC Uno', excerptEs: '...', sourceName: 'Agencia SINC', sourceUrl: 'https://www.agenciasinc.es/1', disciplineEs: 'Sci', disciplineFa: '', priority: 100 },
    { titleEs: 'BBC Uno', excerptEs: '...', sourceName: 'BBC Mundo', sourceUrl: 'https://www.bbc.com/mundo/1', disciplineEs: 'Sci', disciplineFa: '', priority: 100 },
    { titleEs: 'DOAJ Uno', excerptEs: '...', sourceName: 'Revista Física', sourceUrl: 'https://revistas.usal.es/1', disciplineEs: 'Sci', disciplineFa: '', priority: 88 },
    { titleEs: 'Cultura Uno', excerptEs: '...', sourceName: 'Cultura Genial', sourceUrl: 'https://www.culturagenial.com/es/1', disciplineEs: 'Sci', disciplineFa: '', priority: 100 },
  ], 8);
  const wikiCount = diverse.filter((d) => d.sourceUrl.includes('wikipedia.org')).length;
  assert.equal(wikiCount, 1, 'Wikipedia must be capped at 1 result when diverse sources exist');
  assert.equal(diverse[0].sourceName, 'NASA Ciencia');
});

test('freeWebLibrary blocks blurb/catalog domains, filters listicles, and summarizes extractively in order', async () => {
  const {
    cleanSnippetText,
    countWords,
    isBlockedWebDomain,
    isLowQualityListicleOrBlurb,
    summarizeSpanishTextExtractively,
  } = await import('../../server/freeWebLibrary');

  assert.equal(
    cleanSnippetText('EL EXTRA&Ntilde;O d&iacute;a &laquo;ocurri&oacute;&raquo; &#x00E9;xito'),
    'EL EXTRAÑO día «ocurrió» éxito'
  );
  assert.equal(isLowQualityListicleOrBlurb('Los 25 libros de misterio que más nos gustan', 'https://www.hola.com/x'), true);
  assert.equal(isLowQualityListicleOrBlurb('Reseña y sinopsis de la novela', 'https://example.org/post'), true);
  assert.equal(isLowQualityListicleOrBlurb('El almohadón de plumas', 'https://ciudadseva.com/texto/el-almohadon-de-plumas/'), false);

  assert.equal(isBlockedWebDomain('https://openlibrary.org/works/OL1W'), true);
  assert.equal(isBlockedWebDomain('https://www.goodreads.com/book/show/1'), true);
  assert.equal(isBlockedWebDomain('https://news.google.com/rss/articles/abc'), true);
  assert.equal(isBlockedWebDomain('https://www.hola.com/actualidad/2025'), true);
  assert.equal(isBlockedWebDomain('https://www.scielo.cl/scielo.php'), true);
  assert.equal(isBlockedWebDomain('https://ciudadseva.com/texto/el-almohadon-de-plumas/'), false);
  assert.equal(isBlockedWebDomain('https://theconversation.com/es/ciencia-123'), false);

  const { isGoodPersianTranslation } = await import('../../server/freeWebLibrary');
  const { normalizeSummaryPercent } = await import('./webLibraryLogic');

  assert.equal(normalizeSummaryPercent('full'), 100);
  assert.equal(normalizeSummaryPercent('light'), 70);
  assert.equal(normalizeSummaryPercent('medium'), 40);
  assert.equal(normalizeSummaryPercent('short'), 20);
  assert.equal(normalizeSummaryPercent(60), 60);
  assert.equal(normalizeSummaryPercent(35), 40);
  assert.equal(normalizeSummaryPercent(10), 100);

  assert.equal(isGoodPersianTranslation('این یک ترجمه روان و کامل فارسی است.'), true);
  assert.equal(isGoodPersianTranslation('En una estación antigua de Toledo el reloj marcaba las siete.'), false);
  assert.equal(isGoodPersianTranslation('یا El hecho ocurrió en un día crudo y ventoso de marzo en Madrid.'), false);
  assert.equal(isGoodPersianTranslation(''), false);

  const paragraphs = [
    'En una estación antigua de Toledo, el reloj de la torre marcaba las siete de la tarde. La lluvia fina cubría los adoquines grises y el olor del café recién hecho salía de la pequeña cafetería cercana.',
    'El viajero guardó su cuaderno azul en el abrigo y observó cómo llegaba el último tren nocturno desde Madrid con luces cálidas en cada ventanilla.',
    'Dentro del vagón había silencio, salvo el murmullo constante de las ruedas sobre el hierro húmedo y el sonido de un periódico doblándose despacio.',
    'Una mujer mayor leía una carta amarillenta junto a la ventana empañada mientras los olivares desaparecían en la oscuridad de la llanura manchega.',
    'Al llegar a Ciudad Real subió un joven violinista que llevaba una funda desgastada y una sonrisa cansada tras horas de concierto.',
    'Cuando el conductor anunció la próxima parada en Córdoba, el cielo ya estaba completamente despejado y las estrellas iluminaban todo el valle.',
    'El viajero recordó la promesa que había escrito cinco años atrás en ese mismo tren y sacó su bolígrafo negro para añadir una línea nueva.',
    'Al amanecer caminó lentamente por el patio de los naranjos y comprendió que algunos viajes terminan justo cuando volvemos a escuchar nuestra propia historia.',
  ];
  const longText = paragraphs.join('\n\n');

  const fullWords = countWords(longText);
  const fullOut = summarizeSpanishTextExtractively(longText, 100);
  const p80Out = summarizeSpanishTextExtractively(longText, 80);
  const p50Out = summarizeSpanishTextExtractively(longText, 50);
  const p20Out = summarizeSpanishTextExtractively(longText, 20);

  assert.deepEqual(fullOut, paragraphs, 'Full mode (100%) must keep original paragraphs verbatim');
  assert.equal(p20Out[0], paragraphs[0], 'Condensed fallback must keep the opening paragraph');
  assert.equal(p20Out[p20Out.length - 1], paragraphs[paragraphs.length - 1], 'Condensed fallback must keep the closing paragraph');
  assert.ok(countWords(p80Out.join(' ')) <= fullWords, '80% must not exceed full text');
  assert.ok(countWords(p50Out.join(' ')) < countWords(p80Out.join(' ')), '50% must be shorter than 80%');
  assert.ok(countWords(p20Out.join(' ')) < countWords(p50Out.join(' ')), '20% must be shorter than 50%');

  const p50Indices = p50Out.map((p) => paragraphs.indexOf(p));
  assert.ok(p50Indices.every((idx) => idx >= 0), 'Every paragraph must remain intact (no choppy fragments)');
  for (let i = 1; i < p50Indices.length; i++) {
    assert.ok(p50Indices[i] > p50Indices[i - 1], 'Paragraphs must preserve chronological narrative order');
  }
});

test('getPictureWordPronunciationOnAnswer pronounces target Spanish word only on correct answers', async () => {
  const { getPictureWordPronunciationOnAnswer } = await import('./pictureWordLogic');

  assert.deepEqual(
    getPictureWordPronunciationOnAnswer({
      choice: 'la manzana',
      targetWordEs: 'la manzana',
    }),
    {
      isCorrect: true,
      shouldPronounce: true,
      textToPronounce: 'la manzana',
      activeKey: 'Kore::la manzana',
    }
  );

  assert.deepEqual(
    getPictureWordPronunciationOnAnswer({
      choice: 'el coche',
      targetWordEs: 'la manzana',
    }),
    {
      isCorrect: false,
      shouldPronounce: false,
      textToPronounce: null,
      activeKey: null,
    }
  );

  assert.deepEqual(
    getPictureWordPronunciationOnAnswer({
      choice: '   ',
      targetWordEs: '   ',
    }),
    {
      isCorrect: false,
      shouldPronounce: false,
      textToPronounce: null,
      activeKey: null,
    }
  );
});

test('splitSpanishSentences respects abbreviations, decimals, dialogue tags, and Spanish punctuation', async () => {
  const { splitSpanishSentences } = await import('./storyParagraphs');

  const sample =
    'El Sr. Morales midió 3.5 litros en el laboratorio (p. ej. agua pura). ' +
    '¿Cuántos viajes hizo a EE. UU. ese año? ' +
    '«¡No lo creo!», exclamó Ana con sorpresa. ' +
    'Después regresaron a casa —dijo Laura en voz baja— y cerraron la puerta.';

  const sentences = splitSpanishSentences(sample);
  assert.equal(sentences.length, 4, `Expected 4 sentences, got ${sentences.length}: ${JSON.stringify(sentences)}`);
  assert.ok(sentences[0].includes('Sr. Morales') && sentences[0].includes('3.5') && sentences[0].includes('p. ej.'));
  assert.ok(sentences[1].includes('EE. UU.'));
  assert.ok(sentences[2].includes('«¡No lo creo!»'));
  assert.ok(sentences[3].includes('—dijo Laura en voz baja—'));
});

test('splitSpanishExtractIntoParagraphs caps every paragraph at most 6 sentences cleanly', async () => {
  const { splitSpanishExtractIntoParagraphs } = await import('../../server/freeWebLibrary');
  const { splitSpanishSentences } = await import('./storyParagraphs');

  const tenSentences = [
    'Uno de los astrónomos miró el cielo despejado.',
    'La noche era fría pero tranquila en la montaña.',
    'Encendió la lámpara pequeña sobre el escritorio.',
    'Anotó las coordenadas exactas en su cuaderno azul.',
    'Más tarde escuchó pasos lentos fuera de la cabaña.',
    'Su compañera Sofía llegó con dos tazas de té caliente.',
    'Ambos observaron el paso luminoso del cometa.',
    'El brillo verde cruzó el horizonte durante varios segundos.',
    'Guardaron las fotografías digitales en la carpeta principal.',
    'Al amanecer bajaron juntos hacia el pueblo cercano.',
  ].join(' ');

  const defaultSplit = splitSpanishExtractIntoParagraphs(tenSentences);
  assert.ok(defaultSplit.length >= 2);
  assert.ok(defaultSplit.every((p) => splitSpanishSentences(p).length <= 6));
  assert.equal(defaultSplit.join(' '), tenSentences, 'No words should be dropped when splitting');

  // Even when character budget is high, 6-sentence cap forces clean balanced split (5 + 5)
  const charBypassSplit = splitSpanishExtractIntoParagraphs(tenSentences, 20, 2000);
  assert.equal(charBypassSplit.length, 2, '10 sentences should split cleanly into 2 balanced paragraphs');
  assert.equal(splitSpanishSentences(charBypassSplit[0]).length, 5);
  assert.equal(splitSpanishSentences(charBypassSplit[1]).length, 5);
  assert.ok(charBypassSplit.every((p) => splitSpanishSentences(p).length <= 6));
  assert.equal(charBypassSplit.join(' '), tenSentences, 'No words should be dropped when splitting');
});

test('normalizeStoryParagraphs & buildStoryItemFromWebExtract enforce <= 6 sentences per paragraph with Persian translations', async () => {
  const {
    MAX_LIBRARY_PARAGRAPH_SENTENCES,
    normalizeStoryParagraphs,
    splitSpanishSentences,
  } = await import('./storyParagraphs');
  const { buildStoryItemFromWebExtract } = await import('./webLibraryLogic');

  const eightEs = [
    'Clara abrió la ventana de la biblioteca antigua.',
    'La luz de la mañana iluminó los estantes de madera.',
    'Sobre la mesa descansaba un mapa olvidado de Madrid.',
    'Buscó su lupa dentro del bolsillo del abrigo.',
    'Encontró una nota escrita con tinta violeta.',
    'Decía que la llave estaba detrás del reloj grande.',
    'Caminó despacio hasta la pared del fondo.',
    'Al girar la manecilla descubrió una caja pequeña.',
  ].join(' ');

  const eightFa = [
    'کلارا پنجره کتابخانه قدیمی را باز کرد.',
    'نور صبح قفسه‌های چوبی را روشن نمود.',
    'روی میز نقشه‌ای فراموش‌شده از مادرید قرار داشت.',
    'ذره‌بینش را داخل جیب پالتویش جستجو کرد.',
    'یادداشتی با جوهر بنفش پیدا کرد.',
    'نوشته بود کلید پشت ساعت بزرگ قرار دارد.',
    'آهسته به سمت دیوار انتهایی رفت.',
    'با چرخاندن عقربه جعبه کوچکی کشف کرد.',
  ].join(' ');

  const normalized = normalizeStoryParagraphs([
    { es: eightEs, fa: eightFa, speaker: 'narrator' },
  ]);

  assert.equal(normalized.length, 2);
  assert.equal(splitSpanishSentences(normalized[0].es).length, 4);
  assert.equal(splitSpanishSentences(normalized[1].es).length, 4);
  assert.ok(normalized.every((p) => splitSpanishSentences(p.es).length <= MAX_LIBRARY_PARAGRAPH_SENTENCES));
  assert.ok(normalized[0].fa.trim().length > 0 && normalized[1].fa.trim().length > 0);
  assert.ok(normalized[0].fa.includes('کلارا') && normalized[1].fa.includes('جعبه کوچکی'));

  const storyItem = buildStoryItemFromWebExtract({
    extracted: {
      titleEs: 'El mapa secreto',
      titleFa: 'نقشه پنهان',
      summaryFa: 'داستانی کوتاه درباره کشف یک نقشه.',
      paragraphs: [{ es: eightEs, fa: eightFa, speaker: 'narrator' }],
      glossary: [],
      readingQuestions: [],
    },
    searchResult: {
      id: 'ext-test-1',
      titleEs: 'El mapa secreto',
      titleFa: 'نقشه پنهان',
      summaryFa: 'داستانی کوتاه',
      excerptEs: eightEs,
      level: 'B1',
      kind: 'story',
      genre: 'story',
      disciplineFa: 'داستان کوتاه',
      disciplineEs: 'Cuento',
      sourceName: 'Test',
      sourceUrl: 'https://example.com',
      readingMinutes: 2,
    },
  });

  assert.equal(storyItem.paragraphs.length, 2);
  assert.ok(
    storyItem.paragraphs.every((p) => splitSpanishSentences(p.es).length <= 6),
    'Saved web story paragraphs must never exceed 6 sentences'
  );
});

test('all built-in Library stories and scientific/literary texts enforce at most 6 sentences per paragraph', async () => {
  const { normalizeStoryParagraphs, splitSpanishSentences } = await import('./storyParagraphs');
  const { INITIAL_STORIES } = await import('../data/curriculum');
  const { EXTENDED_STORIES } = await import('../data/extendedStories');
  const { MORE_STORIES } = await import('../data/moreStories');
  const { SCIENTIFIC_LITERARY_TEXTS } = await import('../data/scientificLiteraryTexts');

  const allBuiltIn = [
    ...INITIAL_STORIES,
    ...EXTENDED_STORIES,
    ...MORE_STORIES,
    ...SCIENTIFIC_LITERARY_TEXTS,
  ];

  assert.ok(allBuiltIn.length >= 40, 'Expected full built-in Library catalog');
  for (const item of allBuiltIn) {
    const normalized = normalizeStoryParagraphs(item.paragraphs, 6);
    assert.ok(normalized.length >= 1, `Story ${item.id} should have paragraphs`);
    for (const para of item.paragraphs) {
      assert.ok(
        splitSpanishSentences(para.es).length <= 6,
        `Built-in item ${item.id} has paragraph with > 6 sentences`
      );
    }
    for (const para of normalized) {
      assert.ok(splitSpanishSentences(para.es).length <= 6);
    }
  }
});

test('DELE and SIELE listening game bank covers all exam formats and A1-B2 levels cleanly', async () => {
  const { LISTENING_GAME_BANK } = await import('../data/listeningGameBank');
  const { parseExamListeningScript } = await import('./examAudioLogic');

  assert.ok(LISTENING_GAME_BANK.length >= 24);
  for (const examFormat of ['DELE', 'SIELE'] as const) {
    for (const level of ['A1', 'A2', 'B1', 'B2'] as const) {
      const subset = LISTENING_GAME_BANK.filter(
        (item) => item.examFormat === examFormat && item.level === level
      );
      assert.ok(
        subset.length >= 3,
        `Expected at least 3 tracks for ${examFormat} ${level}, found ${subset.length}`
      );
    }
  }

  for (const item of LISTENING_GAME_BANK) {
    assert.ok(item.id.trim() && item.topicKey.trim());
    assert.ok(item.titleFa.trim() && item.titleEs.trim());
    assert.ok(item.scriptEs.trim().length >= 50);
    assert.ok(item.transcriptFa.trim().length >= 30);
    const parsed = parseExamListeningScript(item.scriptEs, item.examFormat, item.taskNumber);
    assert.ok(parsed.turns.length >= 1, `Track ${item.id} script should parse cleanly`);
    if (item.audioFormat === 'dialogue' || item.audioFormat === 'interview') {
      assert.equal(parsed.mode, 'dialogue', `Track ${item.id} (${item.audioFormat}) must parse in dialogue mode`);
      assert.ok(parsed.speakerCount >= 2, `Track ${item.id} (${item.audioFormat}) must have >= 2 distinct speakers`);
      assert.ok(parsed.turns.length >= 2, `Track ${item.id} (${item.audioFormat}) must have >= 2 speaker turns`);
      const speakerVoices = new Set(parsed.speakers.map((s) => s.voice));
      assert.equal(
        speakerVoices.size,
        parsed.speakers.length,
        `Track ${item.id} must assign a unique voice per speaker`
      );
    }
    assert.equal(item.questions.length, 4, `Track ${item.id} should have 4 questions`);
    for (const q of item.questions) {
      assert.ok(q.questionFa.trim() && q.questionEs.trim());
      assert.equal(/[\u0600-\u06FF]/.test(q.questionEs), false, `Question ${item.id}/${q.id} questionEs must be Spanish`);
      assert.ok(q.options.length >= 3 && q.options.length <= 4);
      for (const opt of q.options) {
        assert.equal(/[\u0600-\u06FF]/.test(opt), false, `Option "${opt}" in ${item.id}/${q.id} must be Spanish`);
      }
      assert.equal(new Set(q.options).size, q.options.length, `Duplicate options in ${item.id}/${q.id}`);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
      assert.ok(q.explanationFa.trim());
    }
  }
});

test('listening game enforces 2-listen reveal gate, Spanish Q&A, and non-repeating unseen selection', async () => {
  const { LISTENING_GAME_BANK } = await import('../data/listeningGameBank');
  const {
    REQUIRED_LISTENING_PLAYS,
    buildListeningMistakesFromRound,
    canRevealListeningQuestions,
    normalizeAndValidateListeningChallenge,
    recordListeningHistory,
    selectNextUnseenListeningChallenge,
  } = await import('./listeningGameLogic');

  assert.equal(REQUIRED_LISTENING_PLAYS, 2);
  assert.equal(canRevealListeningQuestions({ stage: 'setup', hasCompletedListening: false, playsUsed: 0 }), false);
  assert.equal(canRevealListeningQuestions({ stage: 'loading', hasCompletedListening: false, playsUsed: 0 }), false);
  assert.equal(canRevealListeningQuestions({ stage: 'listening', hasCompletedListening: false, playsUsed: 0 }), false);
  assert.equal(canRevealListeningQuestions({ stage: 'listening', hasCompletedListening: false, playsUsed: 1 }), false);
  assert.equal(canRevealListeningQuestions({ stage: 'listening', hasCompletedListening: true, playsUsed: 1 }), false);
  assert.equal(canRevealListeningQuestions({ stage: 'listening', hasCompletedListening: true, playsUsed: 2 }), true);
  assert.equal(canRevealListeningQuestions({ stage: 'answering', hasCompletedListening: true, playsUsed: 2 }), true);
  assert.equal(canRevealListeningQuestions({ stage: 'summary', hasCompletedListening: true, playsUsed: 2 }), true);

  let history = { seenIds: [] as string[], seenTopics: [] as string[] };
  const pickedA2Ids: string[] = [];
  for (let i = 0; i < 3; i++) {
    const picked = selectNextUnseenListeningChallenge({
      bank: LISTENING_GAME_BANK,
      formatFilter: 'DELE',
      levelFilter: 'A2',
      history,
      seed: 100 + i * 17,
    });
    assert.equal(picked.examFormat, 'DELE');
    assert.equal(picked.level, 'A2');
    assert.equal(pickedA2Ids.includes(picked.id), false, 'Consecutive DELE A2 tracks must not repeat');
    pickedA2Ids.push(picked.id);
    history = recordListeningHistory(history, picked);
  }
  // Even after exhausting all 3 DELE A2 tracks, next pick must never be the immediately previous one
  const fourth = selectNextUnseenListeningChallenge({
    bank: LISTENING_GAME_BANK,
    formatFilter: 'DELE',
    levelFilter: 'A2',
    history,
    seed: 999,
  });
  assert.notEqual(fourth.id, pickedA2Ids[pickedA2Ids.length - 1]);

  const validated = normalizeAndValidateListeningChallenge(
    {
      examFormat: 'SIELE',
      level: 'B1',
      audioFormat: 'interview',
      variety: 'es-MX',
      topicKey: 'test-topic',
      titleFa: 'گفت‌وگو درباره حمل‌ونقل شهری',
      titleEs: 'Movilidad urbana',
      scriptEs: '[Locutor]: ¿Cómo ha cambiado el metro este año? [Invitada]: Ahora pasa cada cuatro minutos y tiene paneles solares.',
      transcriptFa: 'مجری می‌پرسد مترو چطور تغییر کرده و مهمان توضیح می‌دهد هر چهار دقیقه می‌آید.',
      questions: [
        { questionFa: 'س۱', questionEs: '¿Cada cuánto pasa el metro ahora?', options: ['Cada 4 minutos', 'Cada 10 minutos', 'Cada hora'], correctIndex: 0, explanationFa: 'در متن هر چهار دقیقه آمده است.' },
        { questionFa: 'س۲', questionEs: '¿Qué tiene el metro este año?', options: ['Paneles solares', 'Más ruido', 'Menos trenes'], correctIndex: 0, explanationFa: 'پنل خورشیدی.' },
        { questionFa: 'س۳', questionEs: '¿Cuándo cambió el servicio?', options: ['Este año', 'En 2010', 'Nunca'], correctIndex: 0, explanationFa: 'امسال.' },
      ],
    },
    { sourceEngine: 'ai', seed: 42 }
  );
  assert.equal(validated.sourceEngine, 'ai');
  assert.equal(validated.examFormat, 'SIELE');
  assert.equal(validated.questions.length, 3);
  for (const q of validated.questions) {
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    assert.ok(q.questionEs.length > 0);
  }

  const wrongIdx = validated.questions[0].correctIndex === 0 ? 1 : 0;
  const mistakes = buildListeningMistakesFromRound({
    challenge: validated,
    selectedAnswers: { [validated.questions[0].id]: wrongIdx },
  });
  assert.equal(mistakes.length, 1);
  assert.equal(mistakes[0].wrongText, validated.questions[0].options[wrongIdx]);
  assert.equal(mistakes[0].correctedText, validated.questions[0].options[validated.questions[0].correctIndex]);
  assert.equal(mistakes[0].level, 'B1');
});

test('listening option cleanup keeps the semantically correct answer after blanks and duplicates', async () => {
  const { normalizeAndValidateListeningChallenge, shuffleQuestionOptions } = await import('./listeningGameLogic');

  const challenge = normalizeAndValidateListeningChallenge(
    {
      examFormat: 'DELE',
      level: 'A2',
      titleEs: 'Una visita al mercado',
      scriptEs: 'Esta mañana he visitado el mercado y he comprado fruta fresca para preparar la comida.',
      questions: [
        {
          id: 'duplicate-before-correct',
          questionFa: 'کدام گزینه درست است؟',
          questionEs: '¿Qué opción es correcta?',
          options: ['Incorrecta', 'Incorrecta', 'Respuesta correcta', 'Otra opción'],
          correctIndex: 2,
          explanationFa: 'پاسخ در متن آمده است.',
        },
        {
          id: 'blank-before-correct',
          questionFa: 'کدام گزینه درست است؟',
          questionEs: '¿Qué opción es correcta?',
          options: ['', 'Opción equivocada', 'Respuesta correcta', 'Otra opción'],
          correctIndex: 2,
          explanationFa: 'پاسخ در متن آمده است.',
        },
        {
          id: 'invalid-entry-before-correct',
          questionFa: 'کدام گزینه درست است؟',
          questionEs: '¿Qué opción es correcta?',
          options: ['Incorrecta', null, 'Respuesta correcta', 'Otra opción'],
          correctIndex: 2,
          explanationFa: 'پاسخ در متن آمده است.',
        },
      ],
    },
    { sourceEngine: 'ai', seed: 531 }
  );

  assert.equal(challenge.questions.length, 3);
  for (const question of challenge.questions) {
    assert.equal(
      question.options[question.correctIndex],
      'Respuesta correcta',
      'Question ' + question.id + ' must keep its original correct answer'
    );
  }

  const shuffled = shuffleQuestionOptions(
    {
      id: 'direct-cleanup',
      questionFa: 'سؤال',
      questionEs: '¿Qué opción es correcta?',
      options: ['', 'Incorrecta', 'Correcta', 'Incorrecta'],
      correctIndex: 2,
      explanationFa: 'پاسخ درست.',
    },
    19
  );
  assert.equal(shuffled.options[shuffled.correctIndex], 'Correcta');
});

test('multi-speaker listening scripts assign distinct voices across formats and fallback tiers', async () => {
  const { parseExamListeningScript, getSpeakerPlaybackProfile } = await import('./examAudioLogic');
  const { pickGenderedSpeechVoice, resolveVoiceGender } = await import('./offlineVoices');

  // 1) Bracketed turns without colon ([Speaker] ...) + genuine stage cues stripped cleanly
  const bracketDialogue = parseExamListeningScript(
    '[Dependienta] ¡Buenos días! [pausa] ¿En qué puedo ayudarle? [Cliente] Quiero un billete para Toledo, por favor. [Dependienta] Aquí tiene, sale del andén cuatro.',
    'DELE',
    2
  );
  assert.equal(bracketDialogue.mode, 'dialogue');
  assert.equal(bracketDialogue.speakerCount, 2);
  assert.equal(bracketDialogue.turns.length, 3);
  assert.ok(!bracketDialogue.turns[0].text.toLowerCase().includes('pausa'));
  assert.notEqual(bracketDialogue.speakers[0].voice, bracketDialogue.speakers[1].voice);
  assert.notEqual(bracketDialogue.speakers[0].gender, bracketDialogue.speakers[1].gender);

  // 2) Inline bracketed turns with colons ([Lucía]: ... [Carlos]: ...)
  const colonDialogue = parseExamListeningScript(
    '[Lucía]: ¿Reservaste la mesa para mañana? [Carlos]: Sí, a las nueve en el restaurante del centro.',
    'SIELE',
    3
  );
  assert.equal(colonDialogue.mode, 'dialogue');
  assert.equal(colonDialogue.speakerCount, 2);
  assert.notEqual(colonDialogue.speakers[0].voice, colonDialogue.speakers[1].voice);

  // 3) Epicene role contrast (Huésped vs Recepcionista)
  const hotelDialogue = parseExamListeningScript(
    'Huésped: Buenas tardes, tengo una reserva.\nRecepcionista: Perfecto, aquí tiene la llave de la habitación 302.',
    'DELE',
    1
  );
  assert.equal(hotelDialogue.speakerCount, 2);
  assert.notEqual(hotelDialogue.speakers[0].gender, hotelDialogue.speakers[1].gender);
  assert.notEqual(hotelDialogue.speakers[0].voice, hotelDialogue.speakers[1].voice);

  // 4) Same-gender two-speaker dialogue + 3+ speaker monologue set assign distinct voices for all speakers
  const twoWomen = parseExamListeningScript(
    'Ana: ¿Vas al cine hoy?\nLucía: Sí, a la sesión de las siete.',
    'DELE',
    2
  );
  assert.equal(twoWomen.speakerCount, 2);
  assert.notEqual(twoWomen.speakers[0].voice, twoWomen.speakers[1].voice);

  const multiMonologue = parseExamListeningScript(
    'HABLANTE 1: Me encanta viajar en tren.\nHABLANTE 2: Yo prefiero la bicicleta para ir al trabajo.\nHABLANTE 3: A mí me resulta más cómodo caminar.',
    'DELE',
    4
  );
  assert.equal(multiMonologue.mode, 'multi_monologue');
  assert.equal(multiMonologue.speakerCount, 3);
  assert.equal(new Set(multiMonologue.speakers.map((s) => s.voice)).size, 3);

  // 5) Fallback acoustic separation profile
  const studioMale = getSpeakerPlaybackProfile({ engine: 'studio', gender: 'male', sameGenderRank: 0, speakerIndex: 0 });
  assert.equal(studioMale.rateMultiplier, 1);
  assert.equal(studioMale.preservePitch, true);

  const mp3Male = getSpeakerPlaybackProfile({ engine: 'mp3', gender: 'male', sameGenderRank: 0, speakerIndex: 0 });
  const mp3Female = getSpeakerPlaybackProfile({ engine: 'mp3', gender: 'female', sameGenderRank: 0, speakerIndex: 1 });
  assert.equal(mp3Male.preservePitch, false);
  assert.notEqual(mp3Male.rateMultiplier, mp3Female.rateMultiplier);

  const onnxFemale0 = getSpeakerPlaybackProfile({ engine: 'onnx', gender: 'female', sameGenderRank: 0, speakerIndex: 0 });
  const onnxFemale1 = getSpeakerPlaybackProfile({ engine: 'onnx', gender: 'female', sameGenderRank: 1, speakerIndex: 1 });
  assert.equal(onnxFemale0.rateMultiplier, 1);
  assert.notEqual(onnxFemale1.rateMultiplier, onnxFemale0.rateMultiplier);
  assert.equal(onnxFemale1.preservePitch, false);

  // 6) Offline voice gender detection covers all 8 male Gemini voices & voice rotation
  for (const maleVoice of ['Puck', 'Charon', 'Fenrir', 'Orus', 'Algenib', 'Umbriel', 'Schedar', 'Iapetus']) {
    assert.equal(resolveVoiceGender(maleVoice), 'male', `${maleVoice} must resolve to male`);
  }
  const fakeBrowserVoices = [
    { name: 'Lucía', lang: 'es-ES' },
    { name: 'Mónica', lang: 'es-ES' },
    { name: 'Jorge', lang: 'es-ES' },
    { name: 'Carlos', lang: 'es-ES' },
  ];
  assert.notEqual(
    pickGenderedSpeechVoice(fakeBrowserVoices, 'female', 0)?.name,
    pickGenderedSpeechVoice(fakeBrowserVoices, 'female', 1)?.name
  );
  assert.notEqual(
    pickGenderedSpeechVoice(fakeBrowserVoices, 'male', 0)?.name,
    pickGenderedSpeechVoice(fakeBrowserVoices, 'male', 1)?.name
  );
});

test('appThemes exposes 6 unique palettes with valid hex swatches and safe normalization', async () => {
  const {
    APP_THEMES,
    DEFAULT_APP_THEME_ID,
    getAppThemeMeta,
    normalizeAppThemeId,
  } = await import('./appThemes');

  assert.equal(DEFAULT_APP_THEME_ID, 'royal');
  assert.equal(APP_THEMES.length, 6);

  const ids = new Set(APP_THEMES.map((item) => item.id));
  assert.equal(ids.size, APP_THEMES.length);

  for (const item of APP_THEMES) {
    assert.ok(item.nameFa.trim().length > 0);
    assert.ok(item.nameEn.trim().length > 0);
    assert.ok(item.nameEs.trim().length > 0);
    assert.equal(getAppThemeMeta(item.id).id, item.id);
    assert.equal(normalizeAppThemeId(`  ${item.id.toUpperCase()}  `), item.id);
    for (const hex of [
      item.canvasLight,
      item.canvasDark,
      item.themeColorLight,
      item.themeColorDark,
      item.preview.canvasLight,
      item.preview.cardLight,
      item.preview.canvasDark,
      item.preview.cardDark,
      item.preview.primary,
      item.preview.secondary,
      item.preview.accent,
      ...item.navGradient,
    ]) {
      assert.match(hex, /^#[0-9a-fA-F]{6}$/);
    }
  }

  assert.equal(normalizeAppThemeId('rosa'), 'rosa');
  assert.equal(normalizeAppThemeId('lavanda'), 'lavanda');
  assert.equal(normalizeAppThemeId('sol'), 'sol');
  assert.equal(normalizeAppThemeId('alhambra'), 'royal');
  assert.equal(normalizeAppThemeId('atlantico'), 'royal');
  assert.equal(normalizeAppThemeId('madrid'), 'royal');
  assert.equal(normalizeAppThemeId('unknown-theme'), 'royal');
  assert.equal(normalizeAppThemeId(null), 'royal');
  assert.equal(normalizeAppThemeId(123), 'royal');
});

test('saved listening tracks helpers manage bookmarks, scores, filenames, and WAV merging cleanly', async () => {
  const {
    buildListeningDownloadFilename,
    concatPcmWavBuffers,
    isListeningTrackSaved,
    toggleSavedListeningTrack,
    updateSavedListeningMeta,
  } = await import('./listeningGameLogic');

  const sampleChallenge = {
    id: 'dele-a2-cafeteria-1',
    examFormat: 'DELE' as const,
    level: 'A2' as const,
    taskNumber: 1,
    audioFormat: 'dialogue' as const,
    variety: 'es-ES' as const,
    topicKey: 'cafeteria',
    titleFa: 'گفت‌وگو در کافه مادرید',
    titleEs: 'Charla en el café de Madrid',
    taskLabelFa: 'DELE A2',
    contextFa: 'متن زمینه',
    scriptEs: 'HOMBRE: Hola.\nMUJER: Buenos días.',
    transcriptFa: 'سلام.',
    estimatedDurationSec: 18,
    questions: [
      {
        id: 'q1',
        questionFa: 'سؤال',
        questionEs: '¿Dónde están?',
        options: ['Café', 'Museo', 'Parque'],
        correctIndex: 0,
        explanationFa: 'در کافه هستند.',
      },
    ],
    sourceEngine: 'curated' as const,
  };

  const added = toggleSavedListeningTrack([], sampleChallenge, { now: 12345, hasOfflineAudio: true });
  assert.equal(added.saved, true);
  assert.equal(added.entries.length, 1);
  assert.equal(isListeningTrackSaved(added.entries, sampleChallenge.id), true);
  assert.equal(added.entries[0].hasOfflineAudio, true);

  const scored = updateSavedListeningMeta(added.entries, sampleChallenge.id, {
    lastScore: { correct: 1, total: 1 },
  });
  assert.deepEqual(scored[0].lastScore, { correct: 1, total: 1 });

  const removed = toggleSavedListeningTrack(scored, sampleChallenge);
  assert.equal(removed.saved, false);
  assert.equal(removed.entries.length, 0);
  assert.equal(isListeningTrackSaved(removed.entries, sampleChallenge.id), false);

  assert.equal(
    buildListeningDownloadFilename(sampleChallenge, 'wav'),
    'dele-a2-charla-en-el-cafe-de-madrid.wav'
  );

  // Build two tiny 24kHz mono 16-bit PCM WAV buffers and verify valid merged header/size
  const makeWav = (sampleCount: number, fillValue: number) => {
    const sampleRate = 24000;
    const dataBytes = sampleCount * 2;
    const buf = new ArrayBuffer(44 + dataBytes);
    const v = new DataView(buf);
    const write = (o: number, s: string) => {
      for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
    };
    write(0, 'RIFF');
    v.setUint32(4, 36 + dataBytes, true);
    write(8, 'WAVE');
    write(12, 'fmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, sampleRate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    write(36, 'data');
    v.setUint32(40, dataBytes, true);
    for (let i = 0; i < sampleCount; i++) v.setInt16(44 + i * 2, fillValue, true);
    return buf;
  };

  const merged = concatPcmWavBuffers([makeWav(100, 500), makeWav(120, -500)]);
  assert.ok(merged);
  const mergedView = new DataView(merged.buffer, merged.byteOffset, merged.byteLength);
  // Expect 100 + 120 samples + 0.35s silence (8400 samples) = 8620 samples * 2 bytes
  assert.equal(mergedView.getUint32(40, true), (100 + 120 + 8400) * 2);
  assert.equal(merged.byteLength, 44 + (100 + 120 + 8400) * 2);
  assert.equal(mergedView.getInt16(44, true), 500);
});

test('listening history tracks titles, normalizes topic suffixes, and never repeats exhausted offline tracks', async () => {
  const {
    normalizeListeningTopicBase,
    pickUnseenOfflineListeningChallenge,
    recordListeningHistory,
  } = await import('./listeningGameLogic');

  assert.equal(
    normalizeListeningTopicBase('ai-neighborhood-library-club-5024'),
    'ai-neighborhood-library-club'
  );
  assert.equal(normalizeListeningTopicBase('cafeteria-madrid'), 'cafeteria-madrid');

  const mkTrack = (id: string, topicKey: string, titleEs: string) => ({
    id,
    examFormat: 'DELE' as const,
    level: 'A2' as const,
    taskNumber: 1,
    audioFormat: 'dialogue' as const,
    variety: 'es-ES' as const,
    topicKey,
    titleFa: id,
    titleEs,
    taskLabelFa: 'DELE A2',
    contextFa: 'context',
    scriptEs: 'HOMBRE: Hola, ¿qué tal?\nMUJER: Muy bien, gracias.',
    transcriptFa: 'سلام',
    estimatedDurationSec: 12,
    questions: [
      {
        id: `${id}-q1`,
        questionFa: 'سؤال',
        questionEs: '¿Cómo está?',
        options: ['Bien', 'Mal', 'Cansada'],
        correctIndex: 0,
        explanationFa: 'توضیح',
      },
    ],
    sourceEngine: 'curated' as const,
  });

  const bank = [
    mkTrack('t1', 'museum-tour', 'Visita al museo'),
    mkTrack('t2', 'train-delay', 'Retraso en la estación'),
  ];

  let hist = recordListeningHistory(
    { seenIds: [], seenTopics: [], seenTitles: [] },
    { id: 'ai-1', topicKey: 'museum-tour-4912', titleEs: 'Visita al museo' }
  );
  assert.deepEqual(hist.seenTitles, ['Visita al museo']);

  // Topic base matches museum-tour-4912 -> prefers t2
  const firstPick = pickUnseenOfflineListeningChallenge({
    bank,
    formatFilter: 'DELE',
    levelFilter: 'A2',
    history: hist,
    seed: 7,
  });
  assert.equal(firstPick?.id, 't2');

  // Exhaust both IDs -> strictly returns null instead of repeating
  hist = recordListeningHistory(hist, bank[0]);
  hist = recordListeningHistory(hist, bank[1]);
  const exhausted = pickUnseenOfflineListeningChallenge({
    bank,
    formatFilter: 'DELE',
    levelFilter: 'A2',
    history: hist,
    seed: 99,
  });
  assert.equal(exhausted, null);
});

test('DELE/SIELE writing photo detection handles ZWNJ, charts, and followUpsEs; chart SVG fallback renders safely', async () => {
  const { isExamPhotoTask, isChartOrDataPhotoPrompt } = await import('./certificationExamValidation');
  const {
    buildFallbackChartSvg,
    buildFallbackSceneQueryFromSpanish,
    extractChartDataFromText,
  } = await import('../../server/examPhotoFallback');

  // Detects Persian ZWNJ & chart wording even when imagePromptEs is empty
  assert.equal(
    isExamPhotoTask(
      {
        taskNumber: 2,
        titleFa: 'نوشتن متن استدلالی',
        titleEs: 'Artículo de opinión',
        instructionsFa: 'با توجه به نمودار و اطلاعات ارائه\u200cشده متنی بنویسید.',
        stimulusEs: 'Según la encuesta reciente...',
        imagePromptEs: '',
      },
      'DELE',
      'B2',
      'writing'
    ),
    true
  );

  // Detects photo cues placed in followUpsEs
  assert.equal(
    isExamPhotoTask(
      {
        taskNumber: 2,
        titleFa: 'توصیف',
        titleEs: 'Tarea 2',
        instructionsFa: 'یک متن بنویسید.',
        stimulusEs: 'Escribe un texto.',
        followUpsEs: ['Observa la escena de la imagen y explica qué sucede.'],
        imagePromptEs: '',
      },
      'DELE',
      'A2',
      'writing'
    ),
    true
  );

  // Does NOT falsely flag plain email writing tasks
  assert.equal(
    isExamPhotoTask(
      {
        taskNumber: 1,
        titleFa: 'پاسخ به ایمیل',
        titleEs: 'Tarea 1: Correo electrónico',
        instructionsFa: 'به ایمیل دوستت پاسخ بده.',
        stimulusEs: 'Hola, ¿qué tal estás?',
        imagePromptEs: '',
      },
      'DELE',
      'A2',
      'writing'
    ),
    false
  );

  assert.equal(isChartOrDataPhotoPrompt('Un gráfico de barras sobre teletrabajo'), true);
  assert.equal(isChartOrDataPhotoPrompt('Una familia en un supermercado'), false);

  // Extracts labeled percentages from stimulusEs and escapes XML safely
  const extracted = extractChartDataFromText(
    'Gráfico de barras',
    'Híbrido: 60%, Teletrabajo: 25%, Presencial: 15%.'
  );
  assert.equal(extracted.length, 3);
  assert.equal(extracted[0].value, 60);

  const svg = buildFallbackChartSvg(
    'Gráfico de barras',
    'Híbrido: 60%, Teletrabajo: 25%, Presencial: 15%.',
    'Preferencias <laborales> & futuras'
  );
  assert.equal(svg.mimeType, 'image/svg+xml');
  const decoded = Buffer.from(svg.imageBase64, 'base64').toString('utf8');
  assert.ok(decoded.includes('<svg'));
  assert.ok(decoded.includes('60%'));
  assert.ok(decoded.includes('&lt;laborales&gt; &amp; futuras'));
  assert.equal(decoded.includes('<laborales>'), false);

  assert.equal(
    buildFallbackSceneQueryFromSpanish('Una familia joven en un supermercado'),
    'supermarket grocery aisle'
  );
  assert.equal(
    buildFallbackSceneQueryFromSpanish('Dos personas con café en la cafetería'),
    'coffee shop friends'
  );
});

test('examPhotoFallback filters non-Latin/storefront/archival candidates, infers categories, and renders Spanish posters safely', async () => {
  const { isPosterOrNoticePhotoPrompt } = await import('./certificationExamValidation');
  const {
    VERIFIED_SCENE_PHOTOS,
    buildFallbackPosterSvg,
    inferSceneCategory,
    isCleanDocumentaryCandidateMeta,
  } = await import('../../server/examPhotoFallback');

  // Rejects Chinese/Japanese/Korean signage, storefronts, historical archival photos, small images, and non-CC licenses
  assert.equal(
    isCleanDocumentaryCandidateMeta({
      title: 'File:Restaurante chino 餐厅 Madrid.jpg',
      description: 'Chinese restaurant storefront sign in Madrid',
      mime: 'image/jpeg',
      width: 1200,
      height: 800,
      license: 'CC BY-SA 4.0',
    }),
    false
  );
  assert.equal(
    isCleanDocumentaryCandidateMeta({
      title: 'File:Taipei bus station.jpg',
      description: 'Bus with 台北市 signs',
      mime: 'image/jpeg',
      width: 1200,
      height: 800,
      license: 'CC BY 2.0',
    }),
    false
  );
  assert.equal(
    isCleanDocumentaryCandidateMeta({
      title: 'File:Madrid_Retiro_1914.jpg',
      description: 'Historical NARA archival photograph from 1914',
      mime: 'image/jpeg',
      width: 1200,
      height: 800,
      license: 'Public domain',
    }),
    false
  );
  assert.equal(
    isCleanDocumentaryCandidateMeta({
      title: 'File:Morrisons_signage.jpg',
      description: 'Exterior supermarket storefront logo',
      mime: 'image/jpeg',
      width: 1200,
      height: 800,
      license: 'CC BY-SA 4.0',
    }),
    false
  );
  assert.equal(
    isCleanDocumentaryCandidateMeta({
      title: 'File:Tiny_thumbnail.jpg',
      description: 'People in park',
      mime: 'image/jpeg',
      width: 400,
      height: 260,
      license: 'CC0',
    }),
    false
  );

  // Accepts clean modern documentary scene photos
  assert.equal(
    isCleanDocumentaryCandidateMeta({
      title: 'File:Friends_talking_Madrid_cafe.jpg',
      description: 'Two friends talking over coffee in a sunny Madrid terrace',
      categories: 'Cafes in Madrid',
      mime: 'image/jpeg',
      width: 1600,
      height: 1066,
      license: 'CC BY-SA 4.0',
    }),
    true
  );

  // Infers scene categories across common DELE/SIELE prompts
  assert.equal(inferSceneCategory('Una mujer comprando en el supermercado con un carrito'), 'supermarket');
  assert.equal(inferSceneCategory('Pasajeros esperando el tren en el andén'), 'train_station');
  assert.equal(inferSceneCategory('Estudiantes leyendo libros en la biblioteca'), 'library_study');
  assert.equal(inferSceneCategory('Reunión de trabajo en la oficina con ordenador'), 'office');
  assert.equal(inferSceneCategory('Personas paseando bajo los árboles en el parque'), 'park');
  assert.equal(inferSceneCategory('Una familia cenando juntos en casa'), 'family_home');

  // Curated catalog covers all 14 categories with HTTPS URLs
  for (const [cat, entries] of Object.entries(VERIFIED_SCENE_PHOTOS)) {
    assert.ok(entries.length >= 1, `category ${cat} should have at least one curated photo`);
    for (const entry of entries) {
      assert.match(entry.url, /^https:\/\//);
    }
  }

  // Poster detection matches notices/posters/brochures while excluding statistical charts
  assert.equal(isPosterOrNoticePhotoPrompt('Responde al cartel de cursos de verano en Madrid'), true);
  assert.equal(isPosterOrNoticePhotoPrompt('با توجه به آگهی و بروشور رویداد ایمیل بنویسید'), true);
  assert.equal(isPosterOrNoticePhotoPrompt('Gráfico de encuesta sobre el uso del transporte'), false);

  // Poster SVG generation escapes XML safely
  const poster = buildFallbackPosterSvg(
    'Cartel informativo',
    'Curso intensivo de español <nivel B1> & cultura urbana. Inscripción abierta.',
    'Anuncio <Oficial> & Horario'
  );
  assert.equal(poster.mimeType, 'image/svg+xml');
  const decodedPoster = Buffer.from(poster.imageBase64, 'base64').toString('utf8');
  assert.ok(decodedPoster.includes('<svg'));
  assert.ok(decodedPoster.includes('Anuncio &lt;Oficial&gt; &amp; Horario'));
  assert.ok(decodedPoster.includes('&lt;nivel B1&gt; &amp; cultura urbana'));
  assert.equal(decodedPoster.includes('<nivel B1>'), false);
});

test('certification exam anti-repeat history accumulates unique signatures across runs and caps at 24', async () => {
  const {
    buildCertificationExamScopeKey,
    extractTopicSignaturesFromTasks,
    loadCertificationExamHistory,
    recordCertificationExamHistory,
  } = await import('./certificationExamValidation');

  assert.equal(buildCertificationExamScopeKey('DELE', 'b1', 'reading'), 'DELE:B1:reading');
  assert.equal(buildCertificationExamScopeKey('SIELE', 'ALL', 'writing'), 'SIELE:GLOBAL:writing');

  const sigs = extractTopicSignaturesFromTasks([
    { titleEs: 'Carta sobre vacaciones', stimulusEs: 'Hola Ana, te escribo desde Valencia para contarte...' },
    { titleEs: '  Carta   sobre   vacaciones ', stimulusEs: 'Hola Ana, te escribo desde Valencia para contarte...' },
    { titleEs: '', stimulusEs: '' },
  ]);
  assert.equal(sigs.length, 1);
  assert.ok(sigs[0].includes('Carta sobre vacaciones'));

  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };

  const scopeKey = buildCertificationExamScopeKey('DELE', 'A2', 'reading');
  assert.deepEqual(loadCertificationExamHistory(scopeKey, mockStorage), { topics: [], attempts: 0 });

  for (let round = 1; round <= 14; round++) {
    recordCertificationExamHistory(
      scopeKey,
      [
        { titleEs: `Tema A ${round}`, stimulusEs: `Texto breve de prueba número ${round} en Madrid` },
        { titleEs: `Tema B ${round}`, stimulusEs: `Artículo informativo distinto número ${round} en Sevilla` },
      ],
      mockStorage
    );
  }

  const loaded = loadCertificationExamHistory(scopeKey, mockStorage);
  assert.equal(loaded.attempts, 14);
  assert.equal(loaded.topics.length, 24);
  assert.equal(new Set(loaded.topics).size, 24);
  assert.ok(loaded.topics.some((t) => t.startsWith('Tema B 14')));
  assert.equal(loaded.topics.some((t) => t.startsWith('Tema A 1 —')), false);
});

test('buildExamDeck avoids repeating questions across 3 consecutive runs when excludeIds and excludePrompts are tracked', () => {
  const allVocab = [...INITIAL_VOCAB, ...EXPANDED_VOCAB];
  const allGrammar = [
    ...INITIAL_GRAMMAR_LESSONS,
    ...FOUNDATION_GRAMMAR_LESSONS,
    ...EXTENDED_GRAMMAR_LESSONS,
  ];
  const allVerbs = [...INITIAL_VERBS, ...EXPANDED_VERBS];

  const seenIds: string[] = [];
  const seenPrompts: string[] = [];

  for (let round = 1; round <= 3; round++) {
    const deck = buildExamDeck({
      vocab: allVocab,
      grammar: allGrammar,
      verbs: allVerbs,
      scopeType: 'level',
      level: 'ALL',
      difficulty: 'hard',
      questionCount: 8,
      seed: round * 17,
      excludeIds: seenIds,
      excludePrompts: seenPrompts,
    });
    assert.equal(deck.length, 8);
    for (const q of deck) {
      assert.equal(seenIds.includes(q.id), false, `Round ${round} repeated question id ${q.id}`);
      const normPrompt = q.promptEs.trim().toLowerCase();
      assert.equal(
        seenPrompts.includes(normPrompt),
        false,
        `Round ${round} repeated promptEs "${q.promptEs}"`
      );
      seenIds.push(q.id);
      seenPrompts.push(normPrompt);
    }
  }

  // Grammar-lesson scope also produces non-repeating questions across consecutive runs
  const grammarIds: string[] = [];
  const grammarPrompts: string[] = [];
  const targetLesson = INITIAL_GRAMMAR_LESSONS[0];
  for (let round = 1; round <= 2; round++) {
    const deck = buildExamDeck({
      vocab: allVocab,
      grammar: allGrammar,
      verbs: allVerbs,
      scopeType: 'grammar',
      grammarLessonId: targetLesson.id,
      questionCount: 6,
      seed: round * 31,
      excludeIds: grammarIds,
      excludePrompts: grammarPrompts,
    });
    assert.equal(deck.length, 6);
    for (const q of deck) {
      assert.equal(grammarIds.includes(q.id), false, `Grammar round ${round} repeated id ${q.id}`);
      grammarIds.push(q.id);
      grammarPrompts.push(q.promptEs.trim().toLowerCase());
    }
  }
});

test('extractCoreImageSearchTerms strips prompt filler/adjectives and extracts EN/ES Wikipedia candidates', async () => {
  const { extractCoreImageSearchTerms } = await import('./pictureWordLogic');

  const accordion = extractCoreImageSearchTerms(
    'wooden accordion isolated on white background',
    'el acordeón'
  );
  assert.equal(accordion.primaryEnglish, 'accordion');
  assert.ok(accordion.wikiEnTitles.includes('Accordion'));
  assert.equal(accordion.wikiEnTitles.some((t) => /^wood/i.test(t)), false);
  assert.ok(accordion.wikiEsTitles.includes('Acordeón'));
  assert.equal(accordion.wikiEsTitles.some((t) => /^el\s+/i.test(t)), false);

  const wateringCan = extractCoreImageSearchTerms(
    'metal watering can studio shot single isolated',
    'la regadera'
  );
  assert.equal(wateringCan.primaryEnglish, 'watering can');
  assert.ok(wateringCan.wikiEnTitles.includes('Watering can'));
  assert.ok(wateringCan.wikiEsTitles.includes('Regadera'));
  assert.ok(wateringCan.commonsQueries.includes('watering can'));

  const hourglass = extractCoreImageSearchTerms('glass hourglass high resolution', 'el reloj de arena');
  assert.equal(hourglass.primaryEnglish, 'hourglass');
  assert.ok(hourglass.wikiEnTitles.includes('Hourglass'));
  assert.ok(hourglass.wikiEsTitles.includes('Reloj de arena'));

  const artichoke = extractCoreImageSearchTerms('fresh green globe artichoke vegetable isolated', 'la alcachofa');
  assert.ok(artichoke.wikiEnTitles.includes('Artichoke'));
  assert.equal(artichoke.wikiEnTitles.includes('Globe'), false);

  const padlock = extractCoreImageSearchTerms('metal padlock with a key locked on a chain', 'el candado');
  assert.equal(padlock.primaryEnglish, 'padlock');
  assert.deepEqual(padlock.wikiEnTitles, ['Padlock']);
});

test('normalizeOpenverseImages avoids substring concept collisions and normalizeWikipediaPages filters/ranks cleanly', async () => {
  const { normalizeOpenverseImages, normalizeWikipediaPages } = await import('./openverseImages');

  const base = {
    thumbnail: 'https://example.test/thumb.jpg',
    url: 'https://example.test/full.jpg',
    license: 'cc0',
    width: 1000,
    height: 800,
  };

  // Substring collision check: "train" != "rain", "carrot" != "car", "monkey" != "key"
  const carrotResults = normalizeOpenverseImages(
    [{ id: 'car1', title: 'Fresh orange carrot vegetable', ...base }],
    'fresh carrot'
  );
  assert.deepEqual(carrotResults.map((r) => r.id), ['car1']);

  const monkeyResults = normalizeOpenverseImages(
    [{ id: 'mon1', title: 'Capuchin monkey on branch', ...base }],
    'monkey'
  );
  assert.deepEqual(monkeyResults.map((r) => r.id), ['mon1']);

  const trainFiltered = normalizeOpenverseImages(
    [
      { id: 'rain-only', title: 'Raindrops falling on window', ...base },
      { id: 'train-1', title: 'Red passenger train at station', ...base },
    ],
    'passenger train'
  );
  assert.deepEqual(trainFiltered.map((r) => r.id), ['train-1']);

  // Wikipedia PageImages normalization: drops missing, disambiguation, tiny thumbs, flags/maps/diagrams, and ranks raster before SVG
  const wikiResults = normalizeWikipediaPages(
    [
      { pageid: 1, title: 'Missing', missing: true, thumbnail: { source: 'https://upload.wikimedia.org/a.jpg', width: 900, height: 600 } },
      { pageid: 2, title: 'Disambig', pageprops: { disambiguation: '' }, thumbnail: { source: 'https://upload.wikimedia.org/b.jpg', width: 900, height: 600 } },
      { pageid: 3, title: 'Tiny', thumbnail: { source: 'https://upload.wikimedia.org/c.jpg', width: 120, height: 120 } },
      { pageid: 4, title: 'Spain', pageimage: 'Flag_of_Spain.svg', thumbnail: { source: 'https://upload.wikimedia.org/flag.png', width: 800, height: 500 } },
      { pageid: 5, title: 'MapPage', pageimage: 'Locator_map_accordion.svg', thumbnail: { source: 'https://upload.wikimedia.org/map.png', width: 800, height: 500 } },
      { pageid: 6, title: 'Acordeón', pageimage: 'Accordion_vector.svg', thumbnail: { source: 'https://upload.wikimedia.org/acc.png', width: 800, height: 600 } },
      { pageid: 7, title: 'Accordion', pageimage: 'Accordion_photo.jpg', thumbnail: { source: 'https://thumb.wikimedia.org/acc_real.jpg', width: 960, height: 720 }, original: { source: 'https://upload.wikimedia.org/acc_orig.jpg', width: 2000, height: 1500 } },
    ],
    'accordion',
    'en'
  );
  assert.deepEqual(wikiResults.map((r) => r.id), ['wiki-en-7', 'wiki-en-6']);
  assert.equal(wikiResults[0].imageUrl, 'https://upload.wikimedia.org/acc_orig.jpg');

  // Accented Spanish Wikipedia page title matches NFD-normalized English/Spanish concept terms cleanly
  const spanishLamp = normalizeWikipediaPages(
    [
      {
        pageid: 99,
        title: 'Lámpara',
        pageimage: 'Lampara_mesa.jpg',
        thumbnail: { source: 'https://thumb.wikimedia.org/lampara.jpg', width: 800, height: 600 },
      },
    ],
    'desk lamp',
    'es'
  );
  assert.equal(spanishLamp.length, 1);
  assert.equal(spanishLamp[0].id, 'wiki-es-99');

  // Preferred exact title ranks before generic/partial title regardless of API pageid order
  const rankedSandglass = normalizeWikipediaPages(
    [
      { pageid: 10, title: 'Reloj', pageimage: 'Clock.jpg', thumbnail: { source: 'https://thumb.wikimedia.org/clock.jpg', width: 800, height: 600 } },
      { pageid: 500, title: 'Reloj de arena', pageimage: 'Hourglass.jpg', thumbnail: { source: 'https://thumb.wikimedia.org/sand.jpg', width: 800, height: 600 } },
    ],
    'hourglass',
    'es',
    ['Reloj de arena', 'Reloj']
  );
  assert.deepEqual(rankedSandglass.map((r) => r.title), ['Reloj de arena', 'Reloj']);
});

test('picture-word theme rotation, exclusion stem normalization, and multi-batch filtering prevent stale word exhaustion', async () => {
  const {
    normalizeSpanishWordStem,
    selectPictureWordThemes,
    buildPictureWordExcludePromptList,
    mergeUniqueGeneratedPictureWords,
  } = await import('./pictureWordLogic');

  assert.equal(normalizeSpanishWordStem('El Acordeón'), 'acordeon');
  assert.equal(normalizeSpanishWordStem('la alcachofa'), 'alcachofa');
  assert.equal(normalizeSpanishWordStem('los zapatos'), 'zapatos');
  assert.equal(normalizeSpanishWordStem('la montaña'), 'montaña');

  const themes0 = selectPictureWordThemes(42, 0, 3);
  const themes1 = selectPictureWordThemes(42, 1, 3);
  assert.equal(themes0.length, 3);
  assert.equal(themes1.length, 3);
  assert.notDeepEqual(themes0, themes1);

  const promptList = buildPictureWordExcludePromptList(
    ['la manzana', 'el perro', 'la alcachofa'],
    ['La Alcachofa', 'el erizo', 'el colador'],
    10
  );
  // Deduplicates across savedWords and excludeWords cleanly using bare stems
  assert.deepEqual(promptList, ['colador', 'erizo', 'alcachofa', 'perro', 'manzana']);

  const blocked = new Set(['alcachofa', 'erizo']);
  const merged = mergeUniqueGeneratedPictureWords(
    [
      [
        { es: 'la alcachofa', fa: 'کنگر فرنگی', level: 'B1', category: 'غذا', imageQuery: 'artichoke', sceneCategory: 'food', emoji: '🥬' },
        { es: 'el dedال', fa: 'انگشتانه', level: 'B1', category: 'اشیا', imageQuery: 'thimble', sceneCategory: 'object', emoji: '🧵' },
        { es: 'el yunque', fa: 'سندان', level: 'B1', category: 'اشیا', imageQuery: 'anvil', sceneCategory: 'object', emoji: '🔨' },
      ],
      [
        { es: 'EL YUNQUE', fa: 'سندان', level: 'B1', category: 'اشیا', imageQuery: 'anvil', sceneCategory: 'object', emoji: '🔨' },
        { es: 'la veleta', fa: 'بادنما', level: 'B1', category: 'طبیعت', imageQuery: 'weather vane', sceneCategory: 'nature', emoji: '🐓' },
      ],
    ],
    blocked,
    10
  );
  assert.deepEqual(merged.map((m) => m.es), ['el yunque', 'la veleta']);
});





