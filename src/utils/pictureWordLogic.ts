export interface PictureWordAnswerSpeechPlan {
  isCorrect: boolean;
  shouldPronounce: boolean;
  textToPronounce: string | null;
  activeKey: string | null;
}

export function getPictureWordPronunciationOnAnswer(params: {
  choice: string;
  targetWordEs: string;
  voiceName?: string;
}): PictureWordAnswerSpeechPlan {
  const trimmedTarget = params.targetWordEs.trim();
  const isCorrect = params.choice === params.targetWordEs && trimmedTarget.length > 0;
  if (!isCorrect) {
    return {
      isCorrect: false,
      shouldPronounce: false,
      textToPronounce: null,
      activeKey: null,
    };
  }
  const voiceName = params.voiceName || 'Kore';
  return {
    isCorrect: true,
    shouldPronounce: true,
    textToPronounce: trimmedTarget,
    activeKey: `${voiceName}::${trimmedTarget}`,
  };
}

const IMAGE_PROMPT_FILLER_REGEX =
  /\b(isolated on white background|on white background|white background|plain background|clean background|studio shot|studio lighting|high resolution|high quality|close[- ]?up|photograph of|picture of|image of|photo of|illustration of|single|isolated|background|realistic|object|item)\b/gi;

const SCENE_TAIL_CLAUSE_REGEX =
  /\b(?:in|on|at|with|by|from|under|over|near|between|beside|against|into|onto|flying|walking|resting|spinning|crawling|strung|mounted|locked|hanging|sitting|standing|floating|blowing|falling|lying|pouring|holding|wearing|slowly|brightly)\b.*$/i;

const LEADING_SPANISH_ARTICLE_REGEX = /^(?:el|la|los|las|un|una|unos|unas)\s+/i;

const ADJECTIVE_NOISE_WORDS = new Set([
  'a', 'an', 'the', 'of', 'in', 'on', 'at', 'with', 'without', 'for', 'and', 'or',
  'wooden', 'metal', 'metallic', 'plastic', 'glass', 'ceramic', 'stone', 'leather',
  'paper', 'cotton', 'brass', 'iron', 'silver', 'gold', 'golden', 'stainless', 'steel',
  'fabric', 'woven', 'rubber', 'clay', 'porcelain', 'crystal', 'bamboo',
  'red', 'green', 'blue', 'yellow', 'orange', 'purple', 'pink', 'black', 'white',
  'brown', 'gray', 'grey', 'colorful', 'bright', 'dark', 'pale', 'vivid',
  'fresh', 'ripe', 'raw', 'cooked', 'small', 'large', 'big', 'cute', 'wild',
  'little', 'tiny', 'giant', 'old', 'antique', 'modern', 'vintage', 'classic',
  'tall', 'short', 'round', 'square', 'empty', 'full', 'open', 'closed', 'coastal',
  'tropical', 'domestic', 'electronic', 'electric', 'digital', 'analog', 'magnetic',
  'musical', 'instrument', 'vegetable', 'fruit', 'food', 'animal', 'tool', 'device',
  'erupting', 'flying', 'floating', 'parked', 'standing', 'perched', 'blooming',
  'glowing', 'folded', 'whole', 'halved', 'sliced', 'garden', 'kitchen', 'outdoor',
]);

function toWikiTitleCase(phrase: string): string {
  const clean = phrase.trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export interface ExtractedImageSearchTerms {
  primaryEnglish: string;
  wikiEnTitles: string[];
  wikiEsTitles: string[];
  commonsQueries: string[];
}

export function extractCoreImageSearchTerms(
  query: string,
  wordEs = ''
): ExtractedImageSearchTerms {
  const withoutFiller = String(query || '')
    .replace(IMAGE_PROMPT_FILLER_REGEX, ' ')
    .replace(/[^a-zA-Z0-9\u00C0-\u024F\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const subjectOnlyEn = withoutFiller.replace(SCENE_TAIL_CLAUSE_REGEX, '').trim();
  const cleanedEn = subjectOnlyEn.length >= 3 ? subjectOnlyEn : withoutFiller;

  const words = cleanedEn
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 1 && !['a', 'an', 'the', 'of', 'on', 'in', 'at', 'with'].includes(w.toLowerCase()));

  const nounWords = words.filter((w) => !ADJECTIVE_NOISE_WORDS.has(w.toLowerCase()));
  const effectiveWords = nounWords.length > 0 ? nounWords : words;

  const enCandidatesRaw: string[] = [];
  if (effectiveWords.length > 0) {
    enCandidatesRaw.push(effectiveWords.slice(0, 3).join(' '));
  }
  if (effectiveWords.length >= 3) {
    // Sliding 2-word pairs from right to left (head noun compounds first)
    for (let i = effectiveWords.length - 2; i >= 0; i--) {
      enCandidatesRaw.push(`${effectiveWords[i]} ${effectiveWords[i + 1]}`);
    }
  }
  // In English noun phrases ("globe artichoke", "padlock"), the rightmost word is the head noun;
  // avoid splitting short 2-word phrases into an unrelated leading modifier ("globe").
  if (effectiveWords.length === 1 && effectiveWords[0].length >= 3) {
    enCandidatesRaw.push(effectiveWords[0]);
  } else if (effectiveWords.length >= 2) {
    const headNoun = effectiveWords[effectiveWords.length - 1];
    if (headNoun.length >= 4) {
      enCandidatesRaw.push(headNoun);
    }
  }
  if (cleanedEn && enCandidatesRaw.length === 0) {
    enCandidatesRaw.push(cleanedEn);
  }

  const wikiEnTitles = Array.from(
    new Set(enCandidatesRaw.map(toWikiTitleCase).filter((t) => t.length >= 2))
  ).slice(0, 6);

  const primaryEnglish =
    (effectiveWords.length > 0
      ? effectiveWords.slice(0, 3).join(' ')
      : cleanedEn) || String(query || '').trim();

  const strippedEs = String(wordEs || '')
    .trim()
    .replace(LEADING_SPANISH_ARTICLE_REGEX, '')
    .replace(/[¡!¿?.,;:()[\]"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const wikiEsTitles: string[] = [];
  if (strippedEs.length >= 2) {
    wikiEsTitles.push(toWikiTitleCase(strippedEs));
    const lowerEs = strippedEs.toLowerCase();
    if (lowerEs !== wikiEsTitles[0].toLowerCase()) {
      wikiEsTitles.push(lowerEs);
    }
    const esParts = strippedEs.split(/\s+/).filter((p) => p.length >= 3);
    if (esParts.length > 1) {
      wikiEsTitles.push(toWikiTitleCase(esParts[0]));
    }
  }

  const commonsQueries = Array.from(
    new Set(
      [
        primaryEnglish,
        effectiveWords.slice(0, 2).join(' '),
        effectiveWords[0] || '',
        strippedEs,
      ]
        .map((s) => s.trim())
        .filter((s) => s.length >= 2)
    )
  ).slice(0, 4);

  return {
    primaryEnglish: primaryEnglish.slice(0, 120),
    wikiEnTitles,
    wikiEsTitles: Array.from(new Set(wikiEsTitles)).slice(0, 4),
    commonsQueries,
  };
}

export function normalizeSpanishWordStem(value: string): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/n\u0303/gi, 'ñ')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .replace(/^(?:el|la|los|las|un|una|unos|unas)\s+/i, '')
    .replace(/[^a-zñ\s-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const PICTURE_WORD_THEMES: readonly string[] = [
  'kitchen utensils, cookware, and dining table objects',
  'exotic and everyday fruits, vegetables, nuts, and spices',
  'marine animals, sea creatures, shells, and coastal ships',
  'wild mammals, songbirds, reptiles, and insects',
  'carpentry, masonry, plumbing, and workshop hand tools',
  'sewing, knitting, fabrics, buttons, and artisan crafts',
  'orchestral, folk, brass, string, and percussion musical instruments',
  'astronomy, optics, clocks, measuring instruments, and laboratory glassware',
  'bakery pastries, café drinks, cheeses, and Mediterranean dishes',
  'botany, flowers, trees, mushrooms, and gardening equipment',
  'outdoor sports, mountain climbing, camping, and adventure gear',
  'clothing, hats, footwear, jewelry, and personal accessories',
  'historic architecture, arches, staircases, roofs, and interior furniture',
  'railways, vintage transport, street fixtures, signage, and city bridges',
  'painting, sculpture, pottery, calligraphy, and stationery supplies',
  'weather phenomena, gemstones, volcanoes, waterfalls, and geological formations',
];

export function selectPictureWordThemes(seed: number, attempt = 0, pickCount = 3): string[] {
  const total = PICTURE_WORD_THEMES.length;
  const safeCount = Math.max(1, Math.min(total, pickCount));
  const safeSeed = Math.abs(Math.floor(Number.isFinite(seed) ? seed : 0));
  const start = (safeSeed + Math.max(0, attempt) * safeCount) % total;
  const picked: string[] = [];
  for (let i = 0; i < safeCount; i++) {
    picked.push(PICTURE_WORD_THEMES[(start + i * 5) % total]);
  }
  return Array.from(new Set(picked));
}

export function buildPictureWordExcludePromptList(
  savedWords: string[],
  excludeWords: string[],
  maxItems = 550
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  // Prioritize most recent session exclusions first, then saved Vocab words so nothing is dropped blindly
  const ordered = [...excludeWords.slice().reverse(), ...savedWords.slice().reverse()];
  for (const raw of ordered) {
    const stem = normalizeSpanishWordStem(raw);
    if (!stem || seen.has(stem)) continue;
    seen.add(stem);
    out.push(stem);
    if (out.length >= maxItems) break;
  }
  return out;
}

export interface GeneratedPictureWordCandidate {
  es: string;
  fa: string;
  level: 'A1' | 'A2' | 'B1' | 'B2';
  category: string;
  imageQuery: string;
  sceneCategory: string;
  emoji: string;
}

const VALID_CEFR = new Set(['A1', 'A2', 'B1', 'B2']);
const VALID_SCENES = new Set(['object', 'nature', 'food', 'travel', 'animal', 'city', 'science', 'music']);

export function mergeUniqueGeneratedPictureWords(
  batches: Array<Array<Record<string, unknown>>>,
  blockedStems: Set<string>,
  limit: number
): GeneratedPictureWordCandidate[] {
  const unique = new Set<string>();
  const result: GeneratedPictureWordCandidate[] = [];
  for (const batch of batches) {
    if (!Array.isArray(batch)) continue;
    for (const entry of batch) {
      if (!entry || typeof entry !== 'object') continue;
      const es = typeof entry.es === 'string' ? entry.es.trim().slice(0, 80) : '';
      const fa = typeof entry.fa === 'string' ? entry.fa.trim().slice(0, 100) : '';
      // Reject mixed Arabic/Persian script typos inside Spanish words (e.g. "el dedال")
      if (!es || !fa || /[\u0600-\u06FF]/.test(es)) continue;
      const stem = normalizeSpanishWordStem(es);
      if (!stem || blockedStems.has(stem) || unique.has(stem)) continue;
      unique.add(stem);
      const rawLevel = typeof entry.level === 'string' ? entry.level.trim().toUpperCase() : '';
      const rawScene = typeof entry.sceneCategory === 'string' ? entry.sceneCategory.trim().toLowerCase() : '';
      result.push({
        es,
        fa,
        level: VALID_CEFR.has(rawLevel) ? (rawLevel as 'A1' | 'A2' | 'B1' | 'B2') : 'A2',
        category: typeof entry.category === 'string' && entry.category.trim() ? entry.category.trim().slice(0, 40) : 'واژگان',
        imageQuery: typeof entry.imageQuery === 'string' && entry.imageQuery.trim() ? entry.imageQuery.trim().slice(0, 120) : es,
        sceneCategory: VALID_SCENES.has(rawScene) ? rawScene : 'object',
        emoji: typeof entry.emoji === 'string' ? entry.emoji.trim().slice(0, 12) : '',
      });
      if (result.length >= limit) return result;
    }
  }
  return result;
}

