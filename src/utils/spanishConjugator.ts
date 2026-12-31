import type { ConjugationForm, VerbEntry, VerbTenseKey } from '../types.ts';

export const SPANISH_PRONOUNS = [
  'yo',
  'tú',
  'él/ella',
  'nosotros',
  'vosotros',
  'ellos',
] as const;

const PRESENT_IRREGULAR: Record<string, string[]> = {
  ser: ['soy', 'eres', 'es', 'somos', 'sois', 'son'],
  estar: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'],
  ir: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'],
  tener: ['tengo', 'tienes', 'tiene', 'tenemos', 'tenéis', 'tienen'],
  hacer: ['hago', 'haces', 'hace', 'hacemos', 'hacéis', 'hacen'],
  decir: ['digo', 'dices', 'dice', 'decimos', 'decís', 'dicen'],
  venir: ['vengo', 'vienes', 'viene', 'venimos', 'venís', 'vienen'],
  poner: ['pongo', 'pones', 'pone', 'ponemos', 'ponéis', 'ponen'],
  salir: ['salgo', 'sales', 'sale', 'salimos', 'salís', 'salen'],
  poder: ['puedo', 'puedes', 'puede', 'podemos', 'podéis', 'pueden'],
  querer: ['quiero', 'quieres', 'quiere', 'queremos', 'queréis', 'quieren'],
  dormir: ['duermo', 'duermes', 'duerme', 'dormimos', 'dormís', 'duermen'],
  pedir: ['pido', 'pides', 'pide', 'pedimos', 'pedís', 'piden'],
  jugar: ['juego', 'juegas', 'juega', 'jugamos', 'jugáis', 'juegan'],
  saber: ['sé', 'sabes', 'sabe', 'sabemos', 'sabéis', 'saben'],
  ver: ['veo', 'ves', 've', 'vemos', 'veis', 'ven'],
  dar: ['doy', 'das', 'da', 'damos', 'dais', 'dan'],
  haber: ['he', 'has', 'ha', 'hemos', 'habéis', 'han'],
  caber: ['quepo', 'cabes', 'cabe', 'cabemos', 'cabéis', 'caben'],
  valer: ['valgo', 'vales', 'vale', 'valemos', 'valéis', 'valen'],
  satisfacer: ['satisfago', 'satisfaces', 'satisface', 'satisfacemos', 'satisfacéis', 'satisfacen'],
  elegir: ['elijo', 'eliges', 'elige', 'elegimos', 'elegís', 'eligen'],
  seguir: ['sigo', 'sigues', 'sigue', 'seguimos', 'seguís', 'siguen'],
  conseguir: ['consigo', 'consigues', 'consigue', 'conseguimos', 'conseguís', 'consiguen'],
  corregir: ['corrijo', 'corriges', 'corrige', 'corregimos', 'corregís', 'corrigen'],
  oír: ['oigo', 'oyes', 'oye', 'oímos', 'oís', 'oyen'],
  reír: ['río', 'ríes', 'ríe', 'reímos', 'reís', 'ríen'],
  sonreír: ['sonrío', 'sonríes', 'sonríe', 'sonreímos', 'sonreís', 'sonríen'],
  freír: ['frío', 'fríes', 'fríe', 'freímos', 'freís', 'fríen'],
  caer: ['caigo', 'caes', 'cae', 'caemos', 'caéis', 'caen'],
  traer: ['traigo', 'traes', 'trae', 'traemos', 'traéis', 'traen'],
  conocer: ['conozco', 'conoces', 'conoce', 'conocemos', 'conocéis', 'conocen'],
  conducir: ['conduzco', 'conduces', 'conduce', 'conducimos', 'conducís', 'conducen'],
  ofrecer: ['ofrezco', 'ofreces', 'ofrece', 'ofrecemos', 'ofrecéis', 'ofrecen'],
  traducir: ['traduzco', 'traduces', 'traduce', 'traducimos', 'traducís', 'traducen'],
  producir: ['produzco', 'produces', 'produce', 'producimos', 'producís', 'producen'],
  reducir: ['reduzco', 'reduces', 'reduce', 'reducimos', 'reducís', 'reducen'],
};

const PRETERITE_IRREGULAR: Record<string, string[]> = {
  ser: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
  ir: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
  estar: ['estuve', 'estuviste', 'estuvo', 'estuvimos', 'estuvisteis', 'estuvieron'],
  tener: ['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvisteis', 'tuvieron'],
  hacer: ['hice', 'hiciste', 'hizo', 'hicimos', 'hicisteis', 'hicieron'],
  decir: ['dije', 'dijiste', 'dijo', 'dijimos', 'dijisteis', 'dijeron'],
  venir: ['vine', 'viniste', 'vino', 'vinimos', 'vinisteis', 'vinieron'],
  poner: ['puse', 'pusiste', 'puso', 'pusimos', 'pusisteis', 'pusieron'],
  poder: ['pude', 'pudiste', 'pudo', 'pudimos', 'pudisteis', 'pudieron'],
  querer: ['quise', 'quisiste', 'quiso', 'quisimos', 'quisisteis', 'quisieron'],
  saber: ['supe', 'supiste', 'supo', 'supimos', 'supisteis', 'supieron'],
  traer: ['traje', 'trajiste', 'trajo', 'trajimos', 'trajisteis', 'trajeron'],
  dar: ['di', 'diste', 'dio', 'dimos', 'disteis', 'dieron'],
  ver: ['vi', 'viste', 'vio', 'vimos', 'visteis', 'vieron'],
  haber: ['hube', 'hubiste', 'hubo', 'hubimos', 'hubisteis', 'hubieron'],
  satisfacer: ['satisfice', 'satisficiste', 'satisfizo', 'satisficimos', 'satisficisteis', 'satisficieron'],
  andar: ['anduve', 'anduviste', 'anduvo', 'anduvimos', 'anduvisteis', 'anduvieron'],
  caber: ['cupe', 'cupiste', 'cupo', 'cupimos', 'cupisteis', 'cupieron'],
  conducir: ['conduje', 'condujiste', 'condujo', 'condujimos', 'condujisteis', 'condujeron'],
  producir: ['produje', 'produjiste', 'produjo', 'produjimos', 'produjisteis', 'produjeron'],
  traducir: ['traduje', 'tradujiste', 'tradujo', 'tradujimos', 'tradujisteis', 'tradujeron'],
  seguir: ['seguí', 'seguiste', 'siguió', 'seguimos', 'seguisteis', 'siguieron'],
  conseguir: ['conseguí', 'conseguiste', 'consiguió', 'conseguimos', 'conseguisteis', 'consiguieron'],
  elegir: ['elegí', 'elegiste', 'eligió', 'elegimos', 'elegisteis', 'eligieron'],
  corregir: ['corregí', 'corregiste', 'corrigió', 'corregimos', 'corregisteis', 'corrigieron'],
};

const SUBJUNCTIVE_IRREGULAR: Record<string, string[]> = {
  ser: ['sea', 'seas', 'sea', 'seamos', 'seáis', 'sean'],
  estar: ['esté', 'estés', 'esté', 'estemos', 'estéis', 'estén'],
  ir: ['vaya', 'vayas', 'vaya', 'vayamos', 'vayáis', 'vayan'],
  haber: ['haya', 'hayas', 'haya', 'hayamos', 'hayáis', 'hayan'],
  saber: ['sepa', 'sepas', 'sepa', 'sepamos', 'sepáis', 'sepan'],
  dar: ['dé', 'des', 'dé', 'demos', 'deis', 'den'],
  tener: ['tenga', 'tengas', 'tenga', 'tengamos', 'tengáis', 'tengan'],
  hacer: ['haga', 'hagas', 'haga', 'hagamos', 'hagáis', 'hagan'],
  decir: ['diga', 'digas', 'diga', 'digamos', 'digáis', 'digan'],
  venir: ['venga', 'vengas', 'venga', 'vengamos', 'vengáis', 'vengan'],
  poner: ['ponga', 'pongas', 'ponga', 'pongamos', 'pongáis', 'pongan'],
  salir: ['salga', 'salgas', 'salga', 'salgamos', 'salgáis', 'salgan'],
  poder: ['pueda', 'puedas', 'pueda', 'podamos', 'podáis', 'puedan'],
  querer: ['quiera', 'quieras', 'quiera', 'queramos', 'queráis', 'quieran'],
  dormir: ['duerma', 'duermas', 'duerma', 'durmamos', 'durmáis', 'duerman'],
  pedir: ['pida', 'pidas', 'pida', 'pidamos', 'pidáis', 'pidan'],
  elegir: ['elija', 'elijas', 'elija', 'elijamos', 'elijáis', 'elijan'],
  seguir: ['siga', 'sigas', 'siga', 'sigamos', 'sigáis', 'sigan'],
  corregir: ['corrija', 'corrijas', 'corrija', 'corrijamos', 'corrijáis', 'corrijan'],
  oír: ['oiga', 'oigas', 'oiga', 'oigamos', 'oigáis', 'oigan'],
  reír: ['ría', 'rías', 'ría', 'riamos', 'riáis', 'rían'],
  sonreír: ['sonría', 'sonrías', 'sonría', 'sonriamos', 'sonriáis', 'sonrían'],
  freír: ['fría', 'frías', 'fría', 'friamos', 'friáis', 'frían'],
  caer: ['caiga', 'caigas', 'caiga', 'caigamos', 'caigáis', 'caigan'],
  traer: ['traiga', 'traigas', 'traiga', 'traigamos', 'traigáis', 'traigan'],
  conocer: ['conozca', 'conozcas', 'conozca', 'conozcamos', 'conozcáis', 'conozcan'],
  conducir: ['conduzca', 'conduzcas', 'conduzca', 'conduzcamos', 'conduzcáis', 'conduzcan'],
  ofrecer: ['ofrezca', 'ofrezcas', 'ofrezca', 'ofrezcamos', 'ofrezcáis', 'ofrezcan'],
  traducir: ['traduzca', 'traduzcas', 'traduzca', 'traduzcamos', 'traduzcáis', 'traduzcan'],
  producir: ['produzca', 'produzcas', 'produzca', 'produzcamos', 'produzcáis', 'produzcan'],
  reducir: ['reduzca', 'reduzcas', 'reduzca', 'reduzcamos', 'reduzcáis', 'reduzcan'],
  caber: ['quepa', 'quepas', 'quepa', 'quepamos', 'quepáis', 'quepan'],
  valer: ['valga', 'valgas', 'valga', 'valgamos', 'valgáis', 'valgan'],
  satisfacer: ['satisfaga', 'satisfagas', 'satisfaga', 'satisfagamos', 'satisfagáis', 'satisfagan'],
};

const FUTURE_STEMS: Record<string, string> = {
  tener: 'tendr',
  salir: 'saldr',
  poner: 'pondr',
  venir: 'vendr',
  poder: 'podr',
  saber: 'sabr',
  querer: 'querr',
  hacer: 'har',
  decir: 'dir',
  caber: 'cabr',
  haber: 'habr',
  valer: 'valdr',
  satisfacer: 'satisfar',
};

const FUTURE_ENDINGS = ['é', 'ás', 'á', 'emos', 'éis', 'án'];
const CONDITIONAL_ENDINGS = ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'];

const IRREGULAR_PARTICIPLES: Record<string, string> = {
  abrir: 'abierto',
  descubrir: 'descubierto',
  devolver: 'devuelto',
  decir: 'dicho',
  escribir: 'escrito',
  hacer: 'hecho',
  morir: 'muerto',
  resolver: 'resuelto',
  satisfacer: 'satisfecho',
  poner: 'puesto',
  romper: 'roto',
  ver: 'visto',
  volver: 'vuelto',
  cubrir: 'cubierto',
};

const HABER_AUX = ['he', 'has', 'ha', 'hemos', 'habéis', 'han'];
const HABER_IMPERFECT = ['había', 'habías', 'había', 'habíamos', 'habíais', 'habían'];
const HABER_FUTURE = ['habré', 'habrás', 'habrá', 'habremos', 'habréis', 'habrán'];
const HABER_CONDITIONAL = ['habría', 'habrías', 'habría', 'habríamos', 'habríais', 'habrían'];
const HABER_IMPERFECT_SUBJUNCTIVE = ['hubiera', 'hubieras', 'hubiera', 'hubiéramos', 'hubierais', 'hubieran'];
const HABER_SUBJUNCTIVE = ['haya', 'hayas', 'haya', 'hayamos', 'hayáis', 'hayan'];

function accentLastVowel(value: string): string {
  const accented: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
  const chars = value.split('');
  for (let index = chars.length - 1; index >= 0; index--) {
    if (accented[chars[index]]) {
      chars[index] = accented[chars[index]];
      return chars.join('');
    }
  }
  return value;
}

function getParticiple(verb: string): string {
  const ending = verb.slice(-2);
  const stem = verb.slice(0, -2);
  const hiatusParticiples: Record<string, string> = {
    caer: 'caído',
    creer: 'creído',
    freír: 'freído',
    leer: 'leído',
    oír: 'oído',
    poseer: 'poseído',
    reír: 'reído',
    sonreír: 'sonreído',
    traer: 'traído',
  };
  return IRREGULAR_PARTICIPLES[verb] || hiatusParticiples[verb] || `${stem}${ending === 'ar' ? 'ado' : 'ido'}`;
}

const IMPERATIVE_OVERRIDES: Record<string, string[]> = {
  ser: ['sé', 'sea', 'seamos', 'sed', 'sean'],
  ir: ['ve', 'vaya', 'vayamos', 'id', 'vayan'],
  tener: ['ten', 'tenga', 'tengamos', 'tened', 'tengan'],
  hacer: ['haz', 'haga', 'hagamos', 'haced', 'hagan'],
  decir: ['di', 'diga', 'digamos', 'decid', 'digan'],
  venir: ['ven', 'venga', 'vengamos', 'venid', 'vengan'],
  poner: ['pon', 'ponga', 'pongamos', 'poned', 'pongan'],
  salir: ['sal', 'salga', 'salgamos', 'salid', 'salgan'],
  oír: ['oye', 'oiga', 'oigamos', 'oíd', 'oigan'],
  reír: ['ríe', 'ría', 'riamos', 'reíd', 'rían'],
  sonreír: ['sonríe', 'sonría', 'sonriamos', 'sonreíd', 'sonrían'],
  freír: ['fríe', 'fría', 'friamos', 'freíd', 'frían'],
};

const STEM_CHANGE_RULES: Record<string, { from: 'e' | 'o'; to: 'ie' | 'ue' | 'i'; toStem: 'i' | 'u' }> = {
  dormir: { from: 'o', to: 'ue', toStem: 'u' },
  pedir: { from: 'e', to: 'i', toStem: 'i' },
  pensar: { from: 'e', to: 'ie', toStem: 'i' },
  sentar: { from: 'e', to: 'ie', toStem: 'i' },
  despertar: { from: 'e', to: 'ie', toStem: 'i' },
  cerrar: { from: 'e', to: 'ie', toStem: 'i' },
  empezar: { from: 'e', to: 'ie', toStem: 'i' },
  comenzar: { from: 'e', to: 'ie', toStem: 'i' },
  entender: { from: 'e', to: 'ie', toStem: 'i' },
  perder: { from: 'e', to: 'ie', toStem: 'i' },
  sentir: { from: 'e', to: 'ie', toStem: 'i' },
  mentir: { from: 'e', to: 'ie', toStem: 'i' },
  preferir: { from: 'e', to: 'ie', toStem: 'i' },
  convertir: { from: 'e', to: 'ie', toStem: 'i' },
  advertir: { from: 'e', to: 'ie', toStem: 'i' },
  divertir: { from: 'e', to: 'ie', toStem: 'i' },
  repetir: { from: 'e', to: 'i', toStem: 'i' },
  servir: { from: 'e', to: 'i', toStem: 'i' },
  vestir: { from: 'e', to: 'i', toStem: 'i' },
  medir: { from: 'e', to: 'i', toStem: 'i' },
  seguir: { from: 'e', to: 'i', toStem: 'i' },
  conseguir: { from: 'e', to: 'i', toStem: 'i' },
  elegir: { from: 'e', to: 'i', toStem: 'i' },
  corregir: { from: 'e', to: 'i', toStem: 'i' },
  competir: { from: 'e', to: 'i', toStem: 'i' },
  encontrar: { from: 'o', to: 'ue', toStem: 'u' },
  acostar: { from: 'o', to: 'ue', toStem: 'u' },
  acordar: { from: 'o', to: 'ue', toStem: 'u' },
  contar: { from: 'o', to: 'ue', toStem: 'u' },
  recordar: { from: 'o', to: 'ue', toStem: 'u' },
  costar: { from: 'o', to: 'ue', toStem: 'u' },
  mostrar: { from: 'o', to: 'ue', toStem: 'u' },
  volver: { from: 'o', to: 'ue', toStem: 'u' },
  devolver: { from: 'o', to: 'ue', toStem: 'u' },
  llover: { from: 'o', to: 'ue', toStem: 'u' },
  resolver: { from: 'o', to: 'ue', toStem: 'u' },
  morir: { from: 'o', to: 'ue', toStem: 'u' },
  sonar: { from: 'o', to: 'ue', toStem: 'u' },
  volar: { from: 'o', to: 'ue', toStem: 'u' },
};

function applyPresentStemChange(
  verb: string,
  forms: string[],
  tense: 'Presente' | 'Presente de Subjuntivo',
  ending: string
): string[] {
  const rule = STEM_CHANGE_RULES[verb];
  if (!rule) return forms;
  const stem = verb.slice(0, -2);
  const vowelIndex = stem.lastIndexOf(rule.from);
  if (vowelIndex < 0) return forms;

  return forms.map((form, index) => {
    const isNosotrosOrVosotros = index === 3 || index === 4;
    const changeMiddleStem = tense === 'Presente de Subjuntivo' && ending === 'ir' && isNosotrosOrVosotros;
    if (isNosotrosOrVosotros && !changeMiddleStem) return form;
    const replacement = changeMiddleStem ? rule.toStem : rule.to;
    const changedStem = stem.slice(0, vowelIndex) + replacement + stem.slice(vowelIndex + 1);
    return changedStem + form.slice(stem.length);
  });
}

const REGULAR_ENDINGS: Record<string, string[]> = {
  Presente_ar: ['o', 'as', 'a', 'amos', 'áis', 'an'],
  Presente_er: ['o', 'es', 'e', 'emos', 'éis', 'en'],
  Presente_ir: ['o', 'es', 'e', 'imos', 'ís', 'en'],
  'Pretérito Indefinido_ar': ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'],
  'Pretérito Indefinido_er': ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
  'Pretérito Indefinido_ir': ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
  'Pretérito Imperfecto_ar': ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'],
  'Pretérito Imperfecto_er': ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  'Pretérito Imperfecto_ir': ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  'Presente de Subjuntivo_ar': ['e', 'es', 'e', 'emos', 'éis', 'en'],
  'Presente de Subjuntivo_er': ['a', 'as', 'a', 'amos', 'áis', 'an'],
  'Presente de Subjuntivo_ir': ['a', 'as', 'a', 'amos', 'áis', 'an'],
};

function getReflexiveBaseVerb(verbInput: string): { verb: string; reflexive: boolean } {
  const normalized = verbInput.trim().toLowerCase().replace(/\s+/g, '');
  if (/(?:ar|er|ir|ír)se$/.test(normalized)) {
    return { verb: normalized.slice(0, -2), reflexive: true };
  }
  return { verb: normalized, reflexive: false };
}

export function isKnownIrregularVerb(verbInput: string): boolean {
  const { verb: v } = getReflexiveBaseVerb(verbInput);
  return Boolean(
    PRESENT_IRREGULAR[v] ||
      PRETERITE_IRREGULAR[v] ||
      SUBJUNCTIVE_IRREGULAR[v] ||
      v.endsWith('uir') ||
      ['oír', 'reír', 'sonreír', 'freír'].includes(v) ||
      STEM_CHANGE_RULES[v] ||
      FUTURE_STEMS[v] ||
      IRREGULAR_PARTICIPLES[v] ||
      IMPERATIVE_OVERRIDES[v]
  );
}

function conjugateSpanishBaseOffline(verbInput: string, tense: VerbTenseKey): string[] {
  const verb = verbInput.trim().toLowerCase().replace(/\s+/g, '');
  const rawEnding = verb.slice(-2);
  // Spanish infinitives ending in -ír (oír, reír, sonreír, freír) use
  // the same conjugation family as -ir, while retaining the written accent.
  const ending = rawEnding === 'ír' ? 'ir' : rawEnding;
  if (!['ar', 'er', 'ir'].includes(ending)) return [];
  const stem = verb.slice(0, -2);

  if (tense === 'Presente') {
    if (PRESENT_IRREGULAR[verb]) return PRESENT_IRREGULAR[verb];
    const forms = REGULAR_ENDINGS[`Presente_${ending}`].map((suffix) => stem + suffix);
    if (ending === 'ir' && stem.endsWith('u')) {
      return [
        stem + 'yo',
        stem + 'yes',
        stem + 'ye',
        forms[3],
        forms[4],
        stem + 'yen',
      ];
    }
    return applyPresentStemChange(verb, forms, 'Presente', ending);
  }

  if (tense === 'Pretérito Indefinido') {
    if (PRETERITE_IRREGULAR[verb]) return PRETERITE_IRREGULAR[verb];
    const forms = REGULAR_ENDINGS[`Pretérito Indefinido_${ending}`].map((suffix) => stem + suffix);
    if (['reír', 'sonreír', 'freír'].includes(verb)) {
      const irregularStem = stem.slice(0, -1);
      // These verbs retain the written accent in 1st/2nd person endings:
      // reí, reíste, rió, reímos, reísteis, rieron.
      forms[1] = stem + 'íste';
      forms[3] = stem + 'ímos';
      forms[4] = stem + 'ísteis';
      forms[2] = verb === 'reír'
        ? 'rio'
        : verb === 'freír'
          ? 'frio'
          : irregularStem + 'ió';
      forms[5] = irregularStem + 'ieron';
    } else if (
      (ending === 'er' || ending === 'ir') &&
      /[aeou]$/.test(stem)
    ) {
      // Leer, caer, creer and oír have an accented -íste/-ímos/-ísteis,
      // while -uir verbs keep the unaccented regular endings.
      const hiatusVerbs = new Set(['leer', 'caer', 'creer', 'oír', 'poseer', 'proveer', 'roer']);
      if (hiatusVerbs.has(verb)) {
        forms[1] = stem + 'íste';
        forms[3] = stem + 'ímos';
        forms[4] = stem + 'ísteis';
      }
      // Both groups use y in third-person forms: leyó/leyeron, construyó/construyeron.
      forms[2] = stem + 'yó';
      forms[5] = stem + 'yeron';
    }
    if (verb.endsWith('car')) forms[0] = stem.slice(0, -1) + 'qué';
    else if (verb.endsWith('gar')) forms[0] = stem + 'ué';
    else if (verb.endsWith('zar')) forms[0] = stem.slice(0, -1) + 'cé';

    const preteriteStemRule = STEM_CHANGE_RULES[verb];
    if (ending === 'ir' && preteriteStemRule) {
      // Only third-person singular/plural stem-change in the preterite.
      // Use the verb's known changing vowel, not the last vowel in the spelling:
      // seguir -> siguió/siguieron (the final "u" in "segu-" is not the changing vowel).
      const vowelIndex = stem.lastIndexOf(preteriteStemRule.from);
      if (vowelIndex >= 0) {
        const changedStem =
          stem.slice(0, vowelIndex) +
          preteriteStemRule.toStem +
          stem.slice(vowelIndex + 1);
        forms[2] = changedStem + 'ió';
        forms[5] = changedStem + 'ieron';
      }
    }
    return forms;
  }

  if (tense === 'Pretérito Imperfecto') {
    if (verb === 'ser') return ['era', 'eras', 'era', 'éramos', 'erais', 'eran'];
    if (verb === 'ir') return ['iba', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'];
    if (verb === 'ver') return ['veía', 'veías', 'veía', 'veíamos', 'veíais', 'veían'];
    return REGULAR_ENDINGS[`Pretérito Imperfecto_${ending}`].map((s) => stem + s);
  }

  if (tense === 'Futuro Simple' || tense === 'Condicional Simple') {
    // The written accent in infinitives ending in -ír disappears before future endings:
    // oír -> oiré; reír -> reiría.
    const base = FUTURE_STEMS[verb] || verb.replace(/í/g, 'i');
    const endings = tense === 'Futuro Simple' ? FUTURE_ENDINGS : CONDITIONAL_ENDINGS;
    return endings.map((s) => base + s);
  }

  if (tense === 'Futuro Próximo (Ir a + infinitivo)') {
    return PRESENT_IRREGULAR.ir.map((form) => `${form} a ${verb}`);
  }

  if (
    tense === 'Pretérito Perfecto' ||
    tense === 'Pretérito Perfecto de Subjuntivo' ||
    tense === 'Pretérito Pluscuamperfecto' ||
    tense === 'Futuro Perfecto' ||
    tense === 'Condicional Perfecto' ||
    tense === 'Pluscuamperfecto de Subjuntivo'
  ) {
    const auxiliary =
      tense === 'Pretérito Perfecto' ? HABER_AUX :
      tense === 'Pretérito Perfecto de Subjuntivo' ? HABER_SUBJUNCTIVE :
      tense === 'Pretérito Pluscuamperfecto' ? HABER_IMPERFECT :
      tense === 'Futuro Perfecto' ? HABER_FUTURE :
      tense === 'Condicional Perfecto' ? HABER_CONDITIONAL :
      HABER_IMPERFECT_SUBJUNCTIVE;
    const participle = getParticiple(verb);
    return auxiliary.map((aux) => `${aux} ${participle}`);
  }

  if (tense === 'Imperfecto de Subjuntivo') {
    const preteriteThirdPersonPlural = conjugateSpanishBaseOffline(verb, 'Pretérito Indefinido')[5];
    if (!preteriteThirdPersonPlural || !preteriteThirdPersonPlural.endsWith('ron')) return [];
    const stem = preteriteThirdPersonPlural.slice(0, -3);
    return [
      `${stem}ra`,
      `${stem}ras`,
      `${stem}ra`,
      `${accentLastVowel(stem)}ramos`,
      `${stem}rais`,
      `${stem}ran`,
    ];
  }

  if (tense === 'Presente de Subjuntivo') {
    if (SUBJUNCTIVE_IRREGULAR[verb]) return SUBJUNCTIVE_IRREGULAR[verb];
    let forms = REGULAR_ENDINGS[`Presente de Subjuntivo_${ending}`].map((suffix) => stem + suffix);
    if (ending === 'ir' && stem.endsWith('u')) {
      return ['ya', 'yas', 'ya', 'yamos', 'yáis', 'yan'].map((suffix) => stem + suffix);
    }
    // Apply the vowel alternation first, then the orthographic change:
    // empezar -> empiece / empecemos / empecéis (never *empieze).
    forms = applyPresentStemChange(verb, forms, 'Presente de Subjuntivo', ending);
    if (verb.endsWith('car')) forms = forms.map((form) => form.replace(/c(?=[eé])/g, 'qu'));
    else if (verb.endsWith('gar')) forms = forms.map((form) => form.replace(/g(?=[eé])/g, 'gu'));
    else if (verb.endsWith('zar')) forms = forms.map((form) => form.replace(/z(?=[eé])/g, 'c'));
    return forms;
  }

  if (tense === 'Imperativo negativo') {
    const subjunctive = conjugateSpanishBaseOffline(verb, 'Presente de Subjuntivo');
    return ['—', ...subjunctive.slice(1).map((form) => `no ${form}`)];
  }

  if (tense === 'Imperativo') {
    if (IMPERATIVE_OVERRIDES[verb]) {
      const ov = IMPERATIVE_OVERRIDES[verb];
      return ['—', ov[0], ov[1], ov[2], ov[3], ov[4]];
    }
    const present = conjugateSpanishBaseOffline(verb, 'Presente');
    const subjunctive = conjugateSpanishBaseOffline(verb, 'Presente de Subjuntivo');
    const vosotrosCmd = `${stem}${ending === 'ar' ? 'ad' : ending === 'er' ? 'ed' : 'id'}`;
    return ['—', present[2], subjunctive[2], subjunctive[3], vosotrosCmd, subjunctive[5]];
  }

  return [];
}


const REFLEXIVE_PRONOUNS = ['me', 'te', 'se', 'nos', 'os', 'se'] as const;

function getSpanishSyllableNuclei(value: string): Array<{ start: number; end: number }> {
  const chars = value.toLowerCase().split('');
  const nuclei: Array<{ start: number; end: number }> = [];
  const isVowel = (char: string) => /[aeiouáéíóúü]/.test(char);
  const isStrong = (char: string) => /[aeoáéó]/.test(char);
  const hasAccentedWeakVowel = (char: string) => /[íú]/.test(char);

  for (let index = 0; index < chars.length; index++) {
    if (!isVowel(chars[index])) continue;
    const previous = nuclei[nuclei.length - 1];
    if (previous && previous.end === index - 1) {
      const previousChar = chars[previous.end];
      const currentChar = chars[index];
      const hiatus =
        (isStrong(previousChar) && isStrong(currentChar)) ||
        hasAccentedWeakVowel(previousChar) ||
        hasAccentedWeakVowel(currentChar);
      if (!hiatus) {
        previous.end = index;
        continue;
      }
    }
    nuclei.push({ start: index, end: index });
  }
  return nuclei;
}

function getDefaultStressSyllable(word: string, nuclei: Array<{ start: number; end: number }>): number {
  if (!nuclei.length) return -1;
  const accentedIndex = word.search(/[áéíóú]/);
  if (accentedIndex >= 0) {
    return nuclei.findIndex((nucleus) => accentedIndex >= nucleus.start && accentedIndex <= nucleus.end);
  }
  return /[aeiouns]$/i.test(word) ? Math.max(0, nuclei.length - 2) : nuclei.length - 1;
}

function getStressedVowelIndex(word: string): number {
  const nuclei = getSpanishSyllableNuclei(word);
  if (!nuclei.length) return -1;
  const accentedIndex = word.search(/[áéíóú]/);
  if (accentedIndex >= 0) return accentedIndex;
  const stressedNucleus = getDefaultStressSyllable(word, nuclei);
  const nucleus = nuclei[stressedNucleus];
  if (!nucleus) return -1;
  const chars = word.toLowerCase().split('');
  // In a diphthong, stress normally falls on the strong vowel.
  for (let index = nucleus.start; index <= nucleus.end; index++) {
    if (/[aeoáéó]/.test(chars[index])) return index;
  }
  return nucleus.start;
}

function addAcuteAccent(char: string): string {
  const accents: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
  return accents[char.toLowerCase()] || char;
}

/** Attach an imperative clitic while preserving the original command's stress. */
function attachImperativeClitic(baseForm: string, clitic: string, removeFinal = ''): string {
  const stressedIndex = getStressedVowelIndex(baseForm);
  const combined = baseForm.slice(0, removeFinal ? -removeFinal.length : undefined) + clitic;
  const nuclei = getSpanishSyllableNuclei(combined);
  const originalStressSyllable = nuclei.findIndex(
    (nucleus) => stressedIndex >= nucleus.start && stressedIndex <= nucleus.end
  );
  const defaultStress = getDefaultStressSyllable(combined, nuclei);
  if (stressedIndex < 0 || originalStressSyllable < 0 || originalStressSyllable === defaultStress) {
    return combined;
  }
  const chars = combined.split('');
  chars[stressedIndex] = addAcuteAccent(chars[stressedIndex]);
  return chars.join('');
}

function applyReflexivePronoun(
  form: string,
  pronounIndex: number,
  tense: VerbTenseKey,
  baseVerb: string
): string {
  if (!form || form === '—' || pronounIndex === 0 && (tense === 'Imperativo' || tense === 'Imperativo negativo')) {
    return form || '—';
  }
  const pronoun = REFLEXIVE_PRONOUNS[pronounIndex];

  if (tense === 'Imperativo negativo') {
    const command = form.replace(/^no\s+/i, '');
    return `no ${pronoun} ${command}`;
  }

  if (tense === 'Imperativo') {
    if (baseVerb === 'ir') {
      const irCommands = ['—', 'vete', 'váyase', 'vámonos', 'idos', 'váyanse'];
      return irCommands[pronounIndex] || form;
    }
    if (pronounIndex === 3 && form.endsWith('s')) {
      // levantemos + nos -> levantémonos; vistamos + nos -> vistámonos
      return attachImperativeClitic(form, 'nos', 's');
    }
    if (pronounIndex === 4 && form.endsWith('d')) {
      if (baseVerb.endsWith('ir')) {
        // vestid + os -> vestíos (accent keeps the original stress and hiatus)
        return attachImperativeClitic(form, 'os', 'd');
      }
      // levantad + os -> levantaos; comed + os -> comeos
      return attachImperativeClitic(form, 'os', 'd');
    }
    return attachImperativeClitic(form, pronoun);
  }

  if (tense === 'Futuro Próximo (Ir a + infinitivo)') {
    return form.replace(/ a ([^ ]+)$/, (_match, infinitive: string) => ` a ${infinitive}${pronoun}`);
  }

  // In compound tenses the clitic goes before haber: "me he levantado".
  // In all other finite tenses it also precedes the conjugated verb.
  return `${pronoun} ${form}`;
}

export function conjugateSpanishOffline(verbInput: string, tense: VerbTenseKey): string[] {
  const { verb, reflexive } = getReflexiveBaseVerb(verbInput);
  const forms = conjugateSpanishBaseOffline(verb, tense);
  if (!reflexive || forms.length === 0) return forms;
  return forms.map((form, index) => applyReflexivePronoun(form, index, tense, verb));
}

const PRONOUN_PREFIX_FA = ['من', 'تو', 'او', 'ما', 'شما', 'آن‌ها'] as const;

export function buildPersianConjugationHint(
  translationFa: string,
  tense: VerbTenseKey,
  pronounIdx: number
): string {
  const who = PRONOUN_PREFIX_FA[pronounIdx] || '';
  if (tense === 'Imperativo' || tense === 'Imperativo negativo') {
    if (pronounIdx === 0) return 'حالت اول‌شخص ندارد';
    const polarity = tense === 'Imperativo negativo' ? 'منفی ' : '';
    if (pronounIdx === 1) return `امر ${polarity}(تو): ${translationFa}`;
    if (pronounIdx === 2) return `امر ${polarity}محترمانه: ${translationFa}`;
    if (pronounIdx === 3) return `پیشنهاد ${polarity}جمع (بیایید): ${translationFa}`;
    if (pronounIdx === 4) return `امر ${polarity}جمع (شما): ${translationFa}`;
    return `امر ${polarity}محترمانه جمع: ${translationFa}`;
  }
  const tenseHint: Record<Exclude<VerbTenseKey, 'Imperativo' | 'Imperativo negativo'>, string> = {
    Presente: 'حال',
    'Pretérito Indefinido': 'گذشته ساده',
    'Pretérito Imperfecto': 'گذشته استمراری',
    'Futuro Simple': 'آینده',
    'Condicional Simple': 'شرطی / مؤدبانه',
    'Pretérito Perfecto': 'ماضی نقلی',
    'Pretérito Perfecto de Subjuntivo': 'ماضی نقلیِ التزامی',
    'Futuro Próximo (Ir a + infinitivo)': 'آینده نزدیک (ir a + مصدر)',
    'Pretérito Pluscuamperfecto': 'ماضی بعید',
    'Futuro Perfecto': 'آینده کامل',
    'Condicional Perfecto': 'شرطی کامل',
    'Presente de Subjuntivo': 'التزامی حال',
    'Imperfecto de Subjuntivo': 'التزامی گذشته',
    'Pluscuamperfecto de Subjuntivo': 'التزامی ماضی بعید',
  };
  return `${who} · ${translationFa} (${tenseHint[tense]})`;
}

export function buildOfflineVerbEntry(
  infinitive: string,
  translationFa: string
): VerbEntry {
  const clean = infinitive.trim().toLowerCase();
  const tensesList: VerbTenseKey[] = [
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
  ];

  const tenses = {} as Record<VerbTenseKey, ConjugationForm[]>;
  for (const t of tensesList) {
    const forms = conjugateSpanishOffline(clean, t);
    const pronouns = t === 'Imperativo' || t === 'Imperativo negativo'
      ? ['yo', 'tú', 'usted', 'nosotros', 'vosotros', 'ustedes']
      : SPANISH_PRONOUNS;
    tenses[t] = pronouns.map((pronoun, idx) => ({
      pronoun,
      form: forms[idx] || '—',
      translationFa: buildPersianConjugationHint(translationFa, t, idx),
    }));
  }

  return {
    infinitive: clean,
    translationFa,
    type: isKnownIrregularVerb(clean) ? 'بی‌قاعده' : 'منظم (-ar/-er/-ir)',
    tenses,
  };
}

/**
 * Upgrade a saved verb from an older app version without losing its custom
 * conjugations or example sentences. Missing/new tenses are generated offline.
 */
export function normalizeVerbEntry(entry: VerbEntry): VerbEntry {
  const generated = buildOfflineVerbEntry(entry.infinitive, entry.translationFa);
  const savedTenses: Partial<Record<VerbTenseKey, ConjugationForm[]>> =
    entry.tenses && typeof entry.tenses === 'object'
      ? (entry.tenses as Partial<Record<VerbTenseKey, ConjugationForm[]>>)
      : {};
  // Start from the current supported tense set. This intentionally drops obsolete
  // keys that may still exist in snapshots saved by older app versions.
  const tenses: Record<VerbTenseKey, ConjugationForm[]> = { ...generated.tenses };

  for (const key of Object.keys(generated.tenses) as VerbTenseKey[]) {
    const rows = savedTenses[key];
    const expectedPronouns =
      key === 'Imperativo' || key === 'Imperativo negativo'
        ? ['yo', 'tú', 'usted', 'nosotros', 'vosotros', 'ustedes']
        : [...SPANISH_PRONOUNS];
    const hasExpectedPronouns =
      Array.isArray(rows) &&
      rows.length === expectedPronouns.length &&
      rows.every((row, index) => row?.pronoun === expectedPronouns[index]);
    const hasUsableForms =
      hasExpectedPronouns &&
      rows.every((row, index) => {
        if (typeof row?.form !== 'string') return false;
        const isImperativePlaceholder =
          (key === 'Imperativo' || key === 'Imperativo negativo') && index === 0;
        return isImperativePlaceholder
          ? row.form === '—'
          : row.form.trim().length > 0 && row.form !== '—';
      });
    // These entries previously had incorrect offline irregular forms. Regenerate
    // them on upgrade so older saved conjugation tables cannot retain the mistakes.
    const normalizedBaseVerb = getReflexiveBaseVerb(entry.infinitive).verb;
    const mustRefreshCorrectedIrregular =
      ['haber', 'caber', 'valer', 'satisfacer'].includes(normalizedBaseVerb);
    if (hasUsableForms && !mustRefreshCorrectedIrregular) {
      tenses[key] = rows as ConjugationForm[];
    }
  }

  return {
    ...generated,
    ...entry,
    tenses,
    exampleSentences: { ...entry.exampleSentences },
  };
}

const CORE_VERB_EXAMPLES: Record<
  string,
  Partial<Record<VerbTenseKey, { es: string; fa: string }>>
> = {
  hablar: {
    Presente: { es: 'Hoy hablo español con mis amigos en Madrid.', fa: 'امروز با دوستانم در مادرید اسپانیایی صحبت می‌کنم.' },
    'Pretérito Indefinido': { es: 'Ayer hablé con Sofía por teléfono.', fa: 'دیروز با سوفیا تلفنی صحبت کردم.' },
    'Pretérito Imperfecto': { es: 'De niño hablaba muy rápido.', fa: 'در کودکی خیلی تند صحبت می‌کردم.' },
    'Futuro Simple': { es: 'Mañana hablaré con el profesor.', fa: 'فردا با استاد صحبت خواهم کرد.' },
    'Condicional Simple': { es: 'Yo hablaría más despacio en clase.', fa: 'من در کلاس آرام‌تر صحبت می‌کردم.' },
    'Pretérito Perfecto': { es: 'Esta semana he hablado mucho en español.', fa: 'این هفته خیلی به اسپانیایی صحبت کرده‌ام.' },
    'Pretérito Pluscuamperfecto': { es: 'Cuando llegaste, ya había hablado con Ana.', fa: 'وقتی رسیدی، قبلاً با آنا صحبت کرده بودم.' },
    'Futuro Perfecto': { es: 'Para mañana ya habré hablado con el profesor.', fa: 'تا فردا حتماً با استاد صحبت کرده خواهم بود.' },
    'Condicional Perfecto': { es: 'Con más tiempo, habría hablado con todos.', fa: 'با وقت بیشتر، با همه صحبت کرده بودم.' },
    'Presente de Subjuntivo': { es: 'Espero que hables pronto con ella.', fa: 'امیدوارم زودتر با او صحبت کنی.' },
    'Imperfecto de Subjuntivo': { es: 'Esperaba que hablaras con ella.', fa: 'امیدوار بودم با او صحبت کنی.' },
    'Pluscuamperfecto de Subjuntivo': { es: 'Ojalá hubiera hablado con ella antes.', fa: 'ای کاش زودتر با او صحبت کرده بودم.' },
    Imperativo: { es: '¡Habla más alto, por favor!', fa: 'لطفاً بلندتر صحبت کن!' },
  },
  comer: {
    Presente: { es: 'Normalmente como paella los domingos.', fa: 'معمولاً یکشنبه‌ها پائیا می‌خورم.' },
    'Pretérito Indefinido': { es: 'Anoche comimos en una terraza del centro.', fa: 'دیشب در تراس یک رستوران مرکز شهر غذا خوردیم.' },
    'Pretérito Imperfecto': { es: 'Antes comía fruta todos los días.', fa: 'قبلاً هر روز میوه می‌خوردم.' },
    'Futuro Simple': { es: 'Luego comeremos juntos en casa.', fa: 'بعداً با هم در خانه غذا می‌خوریم.' },
    'Condicional Simple': { es: 'Me comería unos churros ahora mismo.', fa: 'الان با کمال میل کمی چوروس می‌خوردم.' },
    'Pretérito Perfecto': { es: 'Hoy ya he comido bastante.', fa: 'امروز دیگر به اندازه کافی غذا خورده‌ام.' },
    'Pretérito Pluscuamperfecto': { es: 'Cuando llegué, ya había comido.', fa: 'وقتی رسیدم، قبلاً غذا خورده بودم.' },
    'Futuro Perfecto': { es: 'Para las tres ya habré comido.', fa: 'تا ساعت سه غذا خورده خواهم بود.' },
    'Condicional Perfecto': { es: 'Habría comido contigo, pero no pude.', fa: 'با تو غذا می‌خوردم، اما نتوانستم.' },
    'Presente de Subjuntivo': { es: 'Quiero que comas algo antes de salir.', fa: 'می‌خواهم قبل از بیرون رفتن چیزی بخوری.' },
    Imperativo: { es: '¡Come despacio, que está muy caliente!', fa: 'آرام بخور که خیلی داغ است!' },
  },
  vivir: {
    Presente: { es: 'Vivo cerca de la Plaza Mayor.', fa: 'نزدیک میدان پلاسا مایور زندگی می‌کنم.' },
    'Pretérito Indefinido': { es: 'Viví dos años en Valencia.', fa: 'دو سال در والنسیا زندگی کردم.' },
    'Pretérito Imperfecto': { es: 'Cuando era joven vivía con mis abuelos.', fa: 'وقتی جوان بودم با پدربزرگ و مادربزرگم زندگی می‌کردم.' },
    'Futuro Simple': { es: 'El año que viene viviré en España.', fa: 'سال آینده در اسپانیا زندگی خواهم کرد.' },
    'Condicional Simple': { es: 'Viviría encantado frente al mar.', fa: 'با کمال میل روبه‌روی دریا زندگی می‌کردم.' },
    'Pretérito Perfecto': { es: 'Siempre he vivido en esta ciudad.', fa: 'همیشه در این شهر زندگی کرده‌ام.' },
    'Presente de Subjuntivo': { es: 'Ojalá vivas una experiencia increíble.', fa: 'امیدوارم تجربه شگفت‌انگیزی را زندگی/تجربه کنی.' },
    Imperativo: { es: '¡Vive cada día con alegría!', fa: 'هر روز را با شادی زندگی کن!' },
  },
  ser: {
    Presente: { es: 'Soy estudiante de español en Madrid.', fa: 'من دانشجوی زبان اسپانیایی در مادرید هستم.' },
    'Pretérito Indefinido': { es: 'Ayer fue un día inolvidable.', fa: 'دیروز روز فراموش‌نشدنی‌ای بود.' },
    'Pretérito Imperfecto': { es: 'De pequeño era bastante tímido.', fa: 'در بچگی خیلی خجالتی بودم.' },
    'Futuro Simple': { es: 'Mañana será un gran día para vosotros.', fa: 'فردا برای شما روز بزرگی خواهد بود.' },
    'Condicional Simple': { es: 'Sería genial visitar Sevilla en primavera.', fa: 'عالی می‌شد بهار به سویا سفر کنیم.' },
    'Pretérito Perfecto': { es: 'Este viaje ha sido maravilloso.', fa: 'این سفر فوق‌العاده بوده است.' },
    'Presente de Subjuntivo': { es: 'Espero que todo sea fácil para ti.', fa: 'امیدوارم همه‌چیز برایت آسان باشد.' },
    Imperativo: { es: '¡Sé paciente y practica un poco cada día!', fa: 'صبور باش و هر روز کمی تمرین کن!' },
  },
  estar: {
    Presente: { es: 'Hoy estoy muy contento con mi progreso.', fa: 'امروز از پیشرفتم خیلی خوشحالم.' },
    'Pretérito Indefinido': { es: 'El sábado estuve en el Museo del Prado.', fa: 'شنبه در موزه پرادو بودم.' },
    'Pretérito Imperfecto': { es: 'Antes estaba nervioso al hablar.', fa: 'قبلاً موقع صحبت کردن استرس داشتم.' },
    'Futuro Simple': { es: 'A las ocho estaré en la estación.', fa: 'ساعت هشت در ایستگاه خواهم بود.' },
    'Condicional Simple': { es: 'Estaría mejor si descansara un rato.', fa: 'اگر کمی استراحت می‌کردم، حالم بهتر می‌شد.' },
    'Pretérito Perfecto': { es: 'Nunca he estado en Toledo.', fa: 'تا حالا در تولدو نبوده‌ام.' },
    'Presente de Subjuntivo': { es: 'Avísame cuando estés listo.', fa: 'وقتی آماده بودی به من خبر بده.' },
    Imperativo: { es: '¡Estate tranquilo, lo haces muy bien!', fa: 'آرام باش، خیلی خوب انجامش می‌دهی!' },
  },
  tener: {
    Presente: { es: 'Tengo clase de español por la tarde.', fa: 'بعدازظهر کلاس اسپانیایی دارم.' },
    'Pretérito Indefinido': { es: 'Tuve mucha suerte con el tiempo.', fa: 'درباره آب‌وهوا خیلی شانس آوردم.' },
    'Pretérito Imperfecto': { es: 'De niño tenía una bicicleta azul.', fa: 'در کودکی یک دوچرخه آبی داشتم.' },
    'Futuro Simple': { es: 'Pronto tendrás tu propio piso.', fa: 'به‌زودی آپارتمان خودت را خواهی داشت.' },
    'Condicional Simple': { es: 'Tendría que estudiar un poco más.', fa: 'باید کمی بیشتر مطالعه می‌کردم.' },
    'Pretérito Perfecto': { es: 'Esta mañana he tenido una reunión.', fa: 'امروز صبح یک جلسه داشته‌ام.' },
    'Presente de Subjuntivo': { es: 'Espero que tengáis un buen viaje.', fa: 'امیدوارم سفر خوبی داشته باشید.' },
    Imperativo: { es: '¡Ten cuidado al cruzar la calle!', fa: 'موقع رد شدن از خیابان مواظب باش!' },
  },
  ir: {
    Presente: { es: 'Voy al trabajo en metro cada mañana.', fa: 'هر صبح با مترو سر کار می‌روم.' },
    'Pretérito Indefinido': { es: 'El domingo fuimos al Parque del Retiro.', fa: 'یکشنبه به پارک رتیرو رفتیم.' },
    'Pretérito Imperfecto': { es: 'Antes iba al gimnasio los lunes.', fa: 'قبلاً دوشنبه‌ها به باشگاه می‌رفتم.' },
    'Futuro Simple': { es: 'Este verano iré a Granada.', fa: 'این تابستان به گرانادا خواهم رفت.' },
    'Condicional Simple': { es: 'Yo iría contigo sin pensarlo.', fa: 'من بی‌درنگ همراه تو می‌رفتم.' },
    'Pretérito Perfecto': { es: 'Ya he ido dos veces a Barcelona.', fa: 'تا الان دو بار به بارسلونا رفته‌ام.' },
    'Presente de Subjuntivo': { es: 'Quiero que vayamos al cine hoy.', fa: 'می‌خواهم امروز به سینما برویم.' },
    Imperativo: { es: '¡Ve recto y gira a la derecha!', fa: 'مستقیم برو و بپیچ به راست!' },
  },
  hacer: {
    Presente: { es: 'Hoy hace un tiempo estupendo en España.', fa: 'امروز هوای اسپانیا فوق‌العاده است.' },
    'Pretérito Indefinido': { es: 'Ayer hice todos los ejercicios.', fa: 'دیروز همه تمرین‌ها را انجام دادم.' },
    'Pretérito Imperfecto': { es: 'Siempre hacía los deberes después de cenar.', fa: 'همیشه تکالیفم را بعد از شام انجام می‌دادم.' },
    'Futuro Simple': { es: 'Mañana haré una tortilla española.', fa: 'فردا یک تورتیلای اسپانیایی درست خواهم کرد.' },
    'Condicional Simple': { es: '¿Qué harías tú en mi lugar?', fa: 'تو جای من بودی چکار می‌کردی؟' },
    'Pretérito Perfecto': { es: 'Ya he hecho la maleta para el viaje.', fa: 'چمدان سفر را از قبل بسته‌ام.' },
    'Presente de Subjuntivo': { es: 'Es importante que hagas una pausa.', fa: 'مهم است که یک استراحت کوتاه بکنی.' },
    Imperativo: { es: '¡Haz la prueba ahora mismo!', fa: 'همین الان امتحان را انجام بده!' },
  },
};

const ADDITIONAL_CORE_VERB_EXAMPLES: typeof CORE_VERB_EXAMPLES = {
  hablar: {
    'Pretérito Perfecto de Subjuntivo': { es: 'Espero que hayas hablado con Ana.', fa: 'امیدوارم با آنا صحبت کرده باشی.' },
    'Futuro Próximo (Ir a + infinitivo)': { es: 'Esta tarde voy a hablar con el profesor.', fa: 'امروز بعدازظهر قرار است با استاد صحبت کنم.' },
    'Imperativo negativo': { es: '¡No hables tan deprisa, por favor!', fa: 'لطفاً این‌قدر تند صحبت نکن!' },
  },
  comer: {
    'Pretérito Perfecto de Subjuntivo': { es: 'Me alegra que hayas comido algo.', fa: 'خوشحالم که چیزی خورده‌ای.' },
    'Futuro Próximo (Ir a + infinitivo)': { es: 'Esta noche voy a comer con mis amigos.', fa: 'امشب قرار است با دوستانم غذا بخورم.' },
    'Imperfecto de Subjuntivo': { es: 'Si comieras más despacio, disfrutarías más.', fa: 'اگر آهسته‌تر غذا می‌خوردی، بیشتر لذت می‌بردی.' },
    'Pluscuamperfecto de Subjuntivo': { es: 'Ojalá hubiera comido antes de salir.', fa: 'ای کاش پیش از بیرون رفتن غذا خورده بودم.' },
    'Imperativo negativo': { es: '¡No comas tan deprisa!', fa: 'این‌قدر باعجله غذا نخور!' },
  },
  vivir: {
    'Pretérito Perfecto de Subjuntivo': { es: 'Me alegra que hayas vivido esta experiencia.', fa: 'خوشحالم که این تجربه را داشته‌ای.' },
    'Futuro Próximo (Ir a + infinitivo)': { es: 'El año que viene voy a vivir en España.', fa: 'سال آینده قرار است در اسپانیا زندگی کنم.' },
    'Pretérito Pluscuamperfecto': { es: 'Antes de mudarme, había vivido en Valencia.', fa: 'پیش از نقل مکان، در والنسیا زندگی کرده بودم.' },
    'Futuro Perfecto': { es: 'Para 2030, habré vivido diez años en España.', fa: 'تا سال ۲۰۳۰، ده سال در اسپانیا زندگی کرده خواهم بود.' },
    'Condicional Perfecto': { es: 'Habría vivido allí más tiempo si hubiera podido.', fa: 'اگر می‌توانستم، مدت بیشتری آنجا زندگی می‌کردم.' },
    'Imperfecto de Subjuntivo': { es: 'Si vivieras cerca, nos veríamos más a menudo.', fa: 'اگر نزدیک زندگی می‌کردی، بیشتر همدیگر را می‌دیدیم.' },
    'Pluscuamperfecto de Subjuntivo': { es: 'Ojalá hubiera vivido esa experiencia antes.', fa: 'ای کاش پیش‌تر آن تجربه را از سر گذرانده بودم.' },
    'Imperativo negativo': { es: '¡No vivas con tantas prisas!', fa: 'این‌قدر با عجله زندگی نکن!' },
  },
  ser: {
    'Pretérito Perfecto de Subjuntivo': { es: 'Me alegra que hayas sido sincero conmigo.', fa: 'خوشحالم که با من صادق بوده‌ای.' },
    'Futuro Próximo (Ir a + infinitivo)': { es: 'El año que viene voy a ser estudiante en Madrid.', fa: 'سال آینده قرار است در مادرید دانشجو باشم.' },
    'Pretérito Pluscuamperfecto': { es: 'Cuando llegué, ya había sido elegido el nuevo director.', fa: 'وقتی رسیدم، مدیر جدید از قبل انتخاب شده بود.' },
    'Futuro Perfecto': { es: 'Para entonces, habré sido profesor durante diez años.', fa: 'تا آن زمان، ده سال خواهد بود که معلم بوده‌ام.' },
    'Condicional Perfecto': { es: 'Habría sido más fácil con tu ayuda.', fa: 'با کمک تو آسان‌تر می‌بود.' },
    'Imperfecto de Subjuntivo': { es: 'Si yo fuera tú, hablaría con ella.', fa: 'اگر جای تو بودم، با او صحبت می‌کردم.' },
    'Pluscuamperfecto de Subjuntivo': { es: 'Ojalá hubiera sido más claro desde el principio.', fa: 'ای کاش از همان ابتدا واضح‌تر رفتار کرده بودم.' },
    'Imperativo negativo': { es: 'No seas tan duro contigo mismo.', fa: 'با خودت این‌قدر سخت‌گیر نباش.' },
  },
  estar: {
    'Pretérito Perfecto de Subjuntivo': { es: 'Me alegra que hayas estado aquí.', fa: 'خوشحالم که اینجا بوده‌ای.' },
    'Futuro Próximo (Ir a + infinitivo)': { es: 'Mañana voy a estar en la biblioteca.', fa: 'فردا قرار است در کتابخانه باشم.' },
    'Pretérito Pluscuamperfecto': { es: 'Cuando llegaste, yo ya había estado en la oficina.', fa: 'وقتی رسیدی، من پیش‌تر در اداره بودم.' },
    'Futuro Perfecto': { es: 'Para las ocho, ya habré estado en casa.', fa: 'تا ساعت هشت، به خانه رسیده و آنجا بوده‌ام.' },
    'Condicional Perfecto': { es: 'Habría estado más tranquilo con tu ayuda.', fa: 'با کمک تو آرام‌تر می‌بودم.' },
    'Imperfecto de Subjuntivo': { es: 'Esperaba que estuvieras bien.', fa: 'امیدوار بودم حالت خوب باشد.' },
    'Pluscuamperfecto de Subjuntivo': { es: 'Ojalá hubiera estado allí para ayudarte.', fa: 'ای کاش آنجا بودم تا کمکت کنم.' },
    'Imperativo negativo': { es: '¡No estés triste!', fa: 'غمگین نباش!' },
  },
  tener: {
    'Pretérito Perfecto de Subjuntivo': { es: 'Me alegra que hayas tenido tiempo para descansar.', fa: 'خوشحالم که برای استراحت وقت داشته‌ای.' },
    'Futuro Próximo (Ir a + infinitivo)': { es: 'Esta tarde voy a tener una reunión.', fa: 'امروز بعدازظهر قرار است جلسه‌ای داشته باشم.' },
    'Pretérito Pluscuamperfecto': { es: 'Antes de mudarme, ya había tenido varias entrevistas.', fa: 'پیش از نقل مکان، چند مصاحبه داشته بودم.' },
    'Futuro Perfecto': { es: 'Para el viernes, habré tenido tiempo de terminarlo.', fa: 'تا جمعه وقت کافی برای تمام کردنش داشته خواهم بود.' },
    'Condicional Perfecto': { es: 'Habría tenido más oportunidades con mejor preparación.', fa: 'با آمادگی بهتر فرصت‌های بیشتری می‌داشتم.' },
    'Imperfecto de Subjuntivo': { es: 'Esperaba que tuvieras tiempo para venir.', fa: 'امیدوار بودم برای آمدن وقت داشته باشی.' },
    'Pluscuamperfecto de Subjuntivo': { es: 'Ojalá hubiera tenido más tiempo.', fa: 'ای کاش وقت بیشتری داشتم.' },
    'Imperativo negativo': { es: 'No tengas miedo de preguntar.', fa: 'از پرسیدن نترس.' },
  },
  ir: {
    'Pretérito Perfecto de Subjuntivo': { es: 'Me alegra que hayas ido a la reunión.', fa: 'خوشحالم که به جلسه رفته‌ای.' },
    'Futuro Próximo (Ir a + infinitivo)': { es: 'Mañana voy a ir a Granada.', fa: 'فردا قرار است به گرانادا بروم.' },
    'Pretérito Pluscuamperfecto': { es: 'Cuando llamaste, ya había ido al supermercado.', fa: 'وقتی زنگ زدی، من قبلاً به سوپرمارکت رفته بودم.' },
    'Futuro Perfecto': { es: 'Para final de año, habré ido tres veces a Madrid.', fa: 'تا پایان سال، سه بار به مادرید رفته خواهم بود.' },
    'Condicional Perfecto': { es: 'Habría ido contigo, pero estaba enfermo.', fa: 'با تو می‌آمدم، اما بیمار بودم.' },
    'Imperfecto de Subjuntivo': { es: 'Esperaba que fueras conmigo.', fa: 'امیدوار بودم با من بیایی.' },
    'Pluscuamperfecto de Subjuntivo': { es: 'Ojalá hubiera ido contigo.', fa: 'ای کاش با تو رفته بودم.' },
    'Imperativo negativo': { es: 'No vayas por ese camino.', fa: 'از آن مسیر نرو.' },
  },
  hacer: {
    'Pretérito Perfecto de Subjuntivo': { es: 'Me alegra que hayas hecho los ejercicios.', fa: 'خوشحالم که تمرین‌ها را انجام داده‌ای.' },
    'Futuro Próximo (Ir a + infinitivo)': { es: 'Voy a hacer la compra después del trabajo.', fa: 'بعد از کار قرار است خرید کنم.' },
    'Pretérito Pluscuamperfecto': { es: 'Antes de salir, ya había hecho la maleta.', fa: 'پیش از بیرون رفتن، چمدانم را بسته بودم.' },
    'Futuro Perfecto': { es: 'Para mañana, habré hecho todos los deberes.', fa: 'تا فردا همهٔ تکالیف را انجام داده خواهم بود.' },
    'Condicional Perfecto': { es: 'Habría hecho más si hubiera tenido tiempo.', fa: 'اگر وقت داشتم، کارهای بیشتری انجام داده بودم.' },
    'Imperfecto de Subjuntivo': { es: 'Quería que hicieras una pausa.', fa: 'می‌خواستم کمی استراحت کنی.' },
    'Pluscuamperfecto de Subjuntivo': { es: 'Ojalá hubiera hecho algo diferente.', fa: 'ای کاش کار متفاوتی انجام داده بودم.' },
    'Imperativo negativo': { es: 'No hagas ruido, por favor.', fa: 'لطفاً سر و صدا نکن.' },
  },
  poder: {
    Presente: { es: 'Hoy puedo resolver este ejercicio sin ayuda.', fa: 'امروز می‌توانم این تمرین را بدون کمک حل کنم.' },
    'Pretérito Indefinido': { es: 'Ayer pude terminar el informe a tiempo.', fa: 'دیروز توانستم گزارش را به‌موقع تمام کنم.' },
    'Pretérito Imperfecto': { es: 'Antes podía correr durante una hora.', fa: 'قبلاً می‌توانستم یک ساعت بدوم.' },
    'Futuro Simple': { es: 'Mañana podré explicártelo mejor.', fa: 'فردا می‌توانم آن را بهتر برایت توضیح بدهم.' },
    'Condicional Simple': { es: 'Podría ayudarte si tuviera tiempo.', fa: 'اگر وقت داشتم، می‌توانستم کمکت کنم.' },
    'Pretérito Perfecto': { es: 'Esta semana he podido practicar todos los días.', fa: 'این هفته توانسته‌ام هر روز تمرین کنم.' },
    'Pretérito Perfecto de Subjuntivo': { es: 'Me alegra que hayas podido venir a clase.', fa: 'خوشحالم که توانسته‌ای به کلاس بیایی.' },
    'Futuro Próximo (Ir a + infinitivo)': { es: 'Esta tarde voy a poder hablar contigo.', fa: 'امروز بعدازظهر قرار است بتوانم با تو صحبت کنم.' },
    'Pretérito Pluscuamperfecto': { es: 'Cuando llegaste, ya había podido resolver el problema.', fa: 'وقتی رسیدی، من قبلاً توانسته بودم مشکل را حل کنم.' },
    'Futuro Perfecto': { es: 'Para mañana, habré podido terminar el informe.', fa: 'تا فردا توانسته خواهم بود گزارش را تمام کنم.' },
    'Condicional Perfecto': { es: 'Habría podido ayudarte, pero no tenía tus datos.', fa: 'می‌توانستم کمکت کنم، اما اطلاعاتت را نداشتم.' },
    'Presente de Subjuntivo': { es: 'Espero que puedas venir mañana.', fa: 'امیدوارم بتوانی فردا بیایی.' },
    'Imperfecto de Subjuntivo': { es: 'Si pudieras elegir, ¿qué harías?', fa: 'اگر می‌توانستی انتخاب کنی، چه کار می‌کردی؟' },
    'Pluscuamperfecto de Subjuntivo': { es: 'Ojalá hubiera podido acompañarte.', fa: 'ای کاش می‌توانستم همراهت بیایم.' },
    Imperativo: { es: '¡Puede pasar, por favor!', fa: 'بفرمایید داخل، لطفاً!' },
    'Imperativo negativo': { es: 'No puedas con todo tú sola; pide ayuda.', fa: 'سعی نکن همه‌چیز را به‌تنهایی به دوش بکشی؛ کمک بخواه.' },
  },
  querer: {
    Presente: { es: 'Quiero aprender español con más soltura.', fa: 'می‌خواهم روان‌تر اسپانیایی یاد بگیرم.' },
    'Pretérito Indefinido': { es: 'Ayer quise llamar a Ana, pero era tarde.', fa: 'دیروز خواستم با آنا تماس بگیرم، اما دیر شده بود.' },
    'Pretérito Imperfecto': { es: 'Cuando era pequeño, quería ser astronauta.', fa: 'وقتی بچه بودم، می‌خواستم فضانورد شوم.' },
    'Futuro Simple': { es: 'Algún día querré volver a Madrid.', fa: 'روزی دوباره خواهم خواست به مادرید برگردم.' },
    'Condicional Simple': { es: 'Querría saber cuándo empieza la clase.', fa: 'می‌خواستم بدانم کلاس چه زمانی شروع می‌شود.' },
    'Pretérito Perfecto': { es: 'Siempre he querido conocer Andalucía.', fa: 'همیشه دلم می‌خواسته آندلس را بشناسم.' },
    'Pretérito Perfecto de Subjuntivo': { es: 'Me alegra que hayas querido ayudarme.', fa: 'خوشحالم که خواسته‌ای کمکم کنی.' },
    'Futuro Próximo (Ir a + infinitivo)': { es: 'Cuando llegue, voy a querer hablar contigo.', fa: 'وقتی برسم، دلم می‌خواهد با تو صحبت کنم.' },
    'Pretérito Pluscuamperfecto': { es: 'Antes de conocerte, nunca había querido viajar solo.', fa: 'پیش از آشنایی با تو، هرگز نخواسته بودم تنها سفر کنم.' },
    'Futuro Perfecto': { es: 'Para entonces, habré querido intentarlo varias veces.', fa: 'تا آن زمان، چند بار خواسته‌ام آن را امتحان کنم.' },
    'Condicional Perfecto': { es: 'Habría querido acompañarte, pero no pude.', fa: 'می‌خواستم همراهت بیایم، اما نتوانستم.' },
    'Presente de Subjuntivo': { es: 'Espero que quieras venir.', fa: 'امیدوارم بخواهی بیایی.' },
    'Imperfecto de Subjuntivo': { es: 'Quería que quisieras venir.', fa: 'می‌خواستم تو هم بخواهی بیایی.' },
    'Pluscuamperfecto de Subjuntivo': { es: 'Ojalá hubiera querido escucharme.', fa: 'ای کاش می‌خواستم به حرفم گوش بدهم.' },
    Imperativo: { es: '¡Quiere a tu familia y cuida de ella!', fa: 'خانواده‌ات را دوست داشته باش و از آن مراقبت کن!' },
    'Imperativo negativo': { es: 'No quieras hacerlo todo a la vez.', fa: 'نخواه که همه‌چیز را یک‌باره انجام بدهی.' },
  },
  decir: {
    Presente: { es: 'Siempre digo la verdad.', fa: 'همیشه حقیقت را می‌گویم.' },
    'Pretérito Indefinido': { es: 'Ayer dije lo que pensaba.', fa: 'دیروز چیزی را که فکر می‌کردم گفتم.' },
    'Pretérito Imperfecto': { es: 'De pequeño decía lo que pensaba.', fa: 'در کودکی آنچه را فکر می‌کردم می‌گفتم.' },
    'Futuro Simple': { es: 'Mañana diré toda la verdad.', fa: 'فردا تمام حقیقت را خواهم گفت.' },
    'Condicional Simple': { es: 'Yo diría que esta opción es mejor.', fa: 'من می‌گویم که این گزینه بهتر است.' },
    'Pretérito Perfecto': { es: 'Ya he dicho todo lo necesario.', fa: 'هرچه لازم بوده گفته‌ام.' },
    'Pretérito Perfecto de Subjuntivo': { es: 'Me alegra que hayas dicho la verdad.', fa: 'خوشحالم که حقیقت را گفته‌ای.' },
    'Futuro Próximo (Ir a + infinitivo)': { es: 'Voy a decirte algo importante.', fa: 'قرار است چیز مهمی به تو بگویم.' },
    'Pretérito Pluscuamperfecto': { es: 'Ya te había dicho que no era buena idea.', fa: 'قبلاً به تو گفته بودم که فکر خوبی نیست.' },
    'Futuro Perfecto': { es: 'Para mañana, te habré dicho mi decisión.', fa: 'تا فردا تصمیمم را به تو گفته خواهم بود.' },
    'Condicional Perfecto': { es: 'Te habría dicho la verdad, pero no me preguntaste.', fa: 'حقیقت را به تو می‌گفتم، اما نپرسیدی.' },
    'Presente de Subjuntivo': { es: 'Espero que digas lo que piensas.', fa: 'امیدوارم چیزی را که فکر می‌کنی بگویی.' },
    'Imperfecto de Subjuntivo': { es: 'Quería que me dijeras la verdad.', fa: 'می‌خواستم حقیقت را به من بگویی.' },
    'Pluscuamperfecto de Subjuntivo': { es: 'Ojalá me hubieras dicho la verdad antes.', fa: 'ای کاش زودتر حقیقت را به من گفته بودی.' },
    Imperativo: { es: '¡Di la verdad, por favor!', fa: 'لطفاً حقیقت را بگو!' },
    'Imperativo negativo': { es: 'No digas nada todavía.', fa: 'فعلاً چیزی نگو.' },
  },
  saber: {
    Presente: { es: 'No sé la respuesta.', fa: 'جواب را نمی‌دانم.' },
    'Pretérito Indefinido': { es: 'Al final supe la verdad.', fa: 'در نهایت حقیقت را فهمیدم.' },
    'Pretérito Imperfecto': { es: 'De pequeña sabía muchas canciones.', fa: 'در کودکی آهنگ‌های زیادی بلد بودم.' },
    'Futuro Simple': { es: 'Mañana sabré la respuesta.', fa: 'فردا جواب را خواهم دانست.' },
    'Condicional Simple': { es: 'Yo sabría qué hacer en tu lugar.', fa: 'می‌دانستم جای تو چه کار کنم.' },
    'Pretérito Perfecto': { es: 'Nunca he sabido explicar esto con claridad.', fa: 'هیچ‌وقت نتوانسته‌ام این را روشن توضیح بدهم.' },
    'Pretérito Perfecto de Subjuntivo': { es: 'Espero que hayas sabido aprovechar la oportunidad.', fa: 'امیدوارم توانسته باشی از فرصت استفاده کنی.' },
    'Futuro Próximo (Ir a + infinitivo)': { es: 'Pronto voy a saber el resultado.', fa: 'به‌زودی نتیجه را خواهم دانست.' },
    'Pretérito Pluscuamperfecto': { es: 'Cuando me llamaste, ya había sabido la noticia.', fa: 'وقتی با من تماس گرفتی، خبر را قبلاً فهمیده بودم.' },
    'Futuro Perfecto': { es: 'Para entonces, ya habré sabido el resultado.', fa: 'تا آن موقع، نتیجه را خواهم فهمید.' },
    'Condicional Perfecto': { es: 'Nunca lo habría sabido sin ti.', fa: 'بدون تو هرگز آن را نمی‌فهمیدم.' },
    'Presente de Subjuntivo': { es: 'Es posible que sepas la respuesta.', fa: 'ممکن است جواب را بدانی.' },
    'Imperfecto de Subjuntivo': { es: 'Si supieras la respuesta, podrías ayudarme.', fa: 'اگر جواب را می‌دانستی، می‌توانستی کمکم کنی.' },
    'Pluscuamperfecto de Subjuntivo': { es: 'Ojalá hubiera sabido la verdad.', fa: 'ای کاش حقیقت را می‌دانستم.' },
    Imperativo: { es: '¡Sabe escuchar antes de responder!', fa: 'پیش از پاسخ دادن، خوب گوش کن!' },
    'Imperativo negativo': { es: 'No lo sepas todo de memoria; pregunta si tienes dudas.', fa: 'همه‌چیز را طوطی‌وار حفظ نکن؛ اگر تردید داری بپرس.' },
  },
};

for (const [verb, examples] of Object.entries(ADDITIONAL_CORE_VERB_EXAMPLES)) {
  CORE_VERB_EXAMPLES[verb] = { ...CORE_VERB_EXAMPLES[verb], ...examples };
}

export function buildVerbTenseExample(
  entry: VerbEntry,
  tense: VerbTenseKey
): { es: string; fa: string } {
  const customSaved = entry.exampleSentences?.[tense];
  if (customSaved && customSaved.es.trim()) {
    return customSaved;
  }

  const cleanInf = entry.infinitive.trim().toLowerCase();
  const preset = CORE_VERB_EXAMPLES[cleanInf]?.[tense];
  if (preset) return preset;

  const forms = entry.tenses[tense] || [];
  const formYo = forms[0]?.form && forms[0].form !== '—' ? forms[0].form : cleanInf;
  const formTu = forms[1]?.form && forms[1].form !== '—' ? forms[1].form : formYo;
  const meaningfulFa = entry.translationFa.replace(/^فعل\s+/, '').trim();

  switch (tense) {
    case 'Presente':
      return {
        es: `Hoy ${formYo} con tranquilidad en Madrid.`,
        fa: `امروز با خیال راحت در مادرید ${meaningfulFa} را انجام می‌دهم.`,
      };
    case 'Pretérito Indefinido':
      return {
        es: `Ayer ${formYo} durante la tarde.`,
        fa: `دیروز عصر این کار (${meaningfulFa}) را انجام دادم.`,
      };
    case 'Pretérito Imperfecto':
      return {
        es: `Antes ${formYo} cada fin de semana.`,
        fa: `قبلاً هر آخر هفته ${meaningfulFa} را انجام می‌دادم.`,
      };
    case 'Futuro Simple':
      return {
        es: `Mañana ${formYo} sin falta.`,
        fa: `فردا حتماً ${meaningfulFa} را انجام خواهم داد.`,
      };
    case 'Condicional Simple':
      return {
        es: `Con más tiempo, yo ${formYo} ahora mismo.`,
        fa: `با زمان بیشتر، همین الان ${meaningfulFa} را انجام می‌دادم.`,
      };
    case 'Pretérito Perfecto':
      return {
        es: `Esta semana ya ${formYo} dos veces.`,
        fa: `این هفته تا الان دو بار ${meaningfulFa} را انجام داده‌ام.`,
      };
    case 'Pretérito Perfecto de Subjuntivo':
      return {
        es: `Espero que tú ${formTu} antes de salir.`,
        fa: `امیدوارم پیش از بیرون رفتن ${meaningfulFa} را انجام داده باشی.`,
      };
    case 'Futuro Próximo (Ir a + infinitivo)':
      return {
        es: `Mañana ${formYo} en casa.`,
        fa: `فردا قرار است در خانه ${meaningfulFa} را انجام بدهم.`,
      };
    case 'Pretérito Pluscuamperfecto':
      return {
        es: `Cuando llegaste, yo ya ${formYo}.`,
        fa: `وقتی رسیدی، من قبلاً ${meaningfulFa} را انجام داده بودم.`,
      };
    case 'Futuro Perfecto':
      return {
        es: `Para mañana, ya ${formYo}.`,
        fa: `تا فردا، ${meaningfulFa} را انجام داده خواهم بود.`,
      };
    case 'Condicional Perfecto':
      return {
        es: `Con más tiempo, yo ${formYo} antes.`,
        fa: `اگر وقت بیشتری داشتم، پیش‌تر ${meaningfulFa} را انجام داده بودم.`,
      };
    case 'Presente de Subjuntivo':
      return {
        es: `Espero que tú ${formTu} pronto.`,
        fa: `امیدوارم تو به‌زودی ${meaningfulFa} را انجام بدهی.`,
      };
    case 'Imperfecto de Subjuntivo':
      return {
        es: `Esperaba que tú ${formTu} pronto.`,
        fa: `امیدوار بودم تو به‌زودی ${meaningfulFa} را انجام بدهی.`,
      };
    case 'Pluscuamperfecto de Subjuntivo':
      return {
        es: `Ojalá yo ${formYo} antes.`,
        fa: `ای کاش پیش‌تر ${meaningfulFa} را انجام داده بودم.`,
      };
    case 'Imperativo':
      return {
        es: `¡${formTu.charAt(0).toUpperCase() + formTu.slice(1)} ahora mismo, por favor!`,
        fa: `لطفاً همین الان انجامش بده (${meaningfulFa})!`,
      };
    case 'Imperativo negativo':
      return {
        es: `¡${formTu.charAt(0).toUpperCase() + formTu.slice(1)} ahora mismo!`,
        fa: `این کار را انجام نده (${meaningfulFa})!`,
      };
  }
}
