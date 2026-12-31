import dns from 'node:dns/promises';
import net from 'node:net';
import {
  WEB_LIBRARY_TOPIC_PRESETS,
  extractDomainLabel,
  isSafeHttpUrl,
  normalizeSummaryPercent,
  normalizeWebSearchResults,
  type WebLibrarySearchKind,
  type WebLibrarySearchResult,
  type WebSearchCitation,
  type WebSummaryMode,
} from '../src/utils/webLibraryLogic.ts';
import {
  MAX_LIBRARY_PARAGRAPH_SENTENCES,
  splitTextBlockToMaxSentences,
} from '../src/utils/storyParagraphs.ts';

const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const API_USER_AGENT = 'LinguaQuest/1.0 (Spanish-Persian Educational Library)';
const FETCH_TIMEOUT_MS = 9000;
const MAX_ARTICLE_BYTES = 1_800_000;
const MAX_FULL_SOURCE_CHARS = 22_000;
const MAX_FULL_PARAGRAPHS = 120;
const MAX_RESULTS = 8;

const SPANISH_STOPWORDS = new Set([
  'sobre', 'entre', 'donde', 'cuando', 'como', 'porque', 'desde', 'hasta', 'hacia',
  'puede', 'pueden', 'tienen', 'tiene', 'están', 'estos', 'estas', 'aquel', 'aquella',
  'todos', 'todas', 'mucho', 'mucha', 'muchos', 'muchas', 'mismo', 'misma', 'otros',
  'otras', 'antes', 'después', 'siempre', 'nunca', 'también', 'aunque', 'durante',
  'según', 'contra', 'bajo', 'para', 'pero', 'más', 'menos', 'este', 'esta', 'esos',
  'esas', 'unos', 'unas', 'había', 'fueron', 'siendo', 'hacer', 'forma', 'parte',
  'gran', 'grande', 'años', 'solo', 'sólo', 'sido', 'cada', 'todo', 'toda',
  'ellos', 'ellas', 'nosotros', 'vosotros', 'algunos', 'algunas', 'alguno', 'alguna',
  'ninguno', 'ninguna', 'ningún', 'muy', 'bien', 'aquí', 'allí', 'entonces', 'además',
]);

const DISALLOWED_TITLE_RE =
  /^(anexo:|categoría:|plantilla:|ayuda:|wikiproyecto:|portal:|desambiguación|discusión:|archivo:|módulo:)|\(desambiguación\)$/i;

const BLOCKED_WEB_DOMAINS = [
  'youtube.com',
  'youtu.be',
  'tiktok.com',
  'instagram.com',
  'facebook.com',
  'x.com',
  'twitter.com',
  'pinterest.com',
  'linkedin.com',
  'reddit.com',
  'scribd.com',
  'studocu.com',
  'coursehero.com',
  'academia.edu',
  'researchgate.net',
  'openlibrary.org',
  'goodreads.com',
  'casadellibro.com',
  'fnac.es',
  'babelio.com',
  'lecturalia.com',
  'quelibroleo.com',
  'amazon.',
  'mercadolibre.',
  'aliexpress.',
  'ebay.',
  'brainly.',
  'slideshare.net',
  'issuu.com',
  'calameo.com',
  'wattpad.com',
  'spotify.com',
  'apple.com',
  'play.google.com',
  'duckduckgo.com',
  'news.google.com',
  'hola.com',
  'scielo.cl', // Cloudflare challenge blocks automated fetches
  'scielo.br',
];

const LISTICLE_OR_BLURB_TITLE_RE =
  /(?:\b\d+\s+(?:mejores\s+)?(?:libros|cuentos|novelas|poemas|artículos|historias|relatos|títulos|obras|razones|ejemplos)\b|\b(?:mejores|imperdibles|recomendados|imprescindibles)\s+(?:libros|novelas|cuentos)\b|\btop\s+\d+\b|\blibros\s+(?:de\s+[\wáéíóúñ]+\s+)?que\s+(?:te|debes|no)\b|\bresumen\s+del?\s+libro\b|\breseña\s+de\b|\bsinopsis\s+de\b|\bguía\s+de\s+lectura\b|\bdónde\s+leer\b|\bcomprar\b|\baudiolibro\b|\bdescargar\s+pdf\b|\btráiler\b)/i;

const BOILERPLATE_LINE_RE =
  /^(?:cookies?|política de privacidad|aviso legal|términos y condiciones|suscríbete|inicia sesión|regístrate|compartir en|síguenos en|todos los derechos reservados|copyright|©|publicidad|menú|ir al contenido|buscar|leer más|comentarios|deja un comentario|you are using an outdated browser|please upgrade your browser|¡gracias por leer|apoya nuestro periodismo|lee también:|también te puede interesar|fuente:|derechos de autor)/i;

const DISCIPLINE_ES_TO_FA: Record<string, string> = {
  'divulgación científica': 'مقاله علمی',
  'artículo académico': 'مقاله علمی دانشگاهی',
  'literatura y cultura': 'ادبیات و فرهنگ',
  'literatura clásica': 'ادبیات کلاسیک',
  'literatura y relatos': 'ادبیات و داستان',
  'narrativa en español': 'داستان و روایت',
  'relato en español': 'داستان کوتاه',
  'cuento clásico': 'داستان کامل کلاسیک',
  'enciclopedia': 'دانشنامه',
};

export interface SourceTextResult {
  text: string;
  totalWords: number;
  wasTruncated: boolean;
  sourceKind: 'full_page' | 'feed_full' | 'gutenberg' | 'wiki_api' | 'excerpt';
}

export function hasPersianScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

export function isGoodPersianTranslation(text: string): boolean {
  const clean = String(text || '').trim();
  if (!clean) return false;
  const faChars = (clean.match(/[\u0600-\u06FF]/g) || []).length;
  if (faChars === 0) return false;
  const latinChars = (clean.match(/[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]/g) || []).length;
  // Allow occasional proper nouns/acronyms inside Persian sentences,
  // but reject untranslated Spanish paragraphs with tiny accidental Persian fragments.
  if (latinChars > 25 && faChars < latinChars * 0.4) return false;
  return true;
}

export function countWords(text: string): number {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

const HTML_NAMED_ENTITIES: Record<string, string> = {
  aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', uuml: 'ü', ntilde: 'ñ', ccedil: 'ç',
  Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Uuml: 'Ü', Ntilde: 'Ñ', Ccedil: 'Ç',
  agrave: 'à', egrave: 'è', igrave: 'ì', ograve: 'ò', ugrave: 'ù',
  Agrave: 'À', Egrave: 'È', Igrave: 'Ì', Ograve: 'Ò', Ugrave: 'Ù',
  acirc: 'â', ecirc: 'ê', icirc: 'î', ocirc: 'ô', ucirc: 'û',
  iquest: '¿', iexcl: '¡', laquo: '«', raquo: '»', hellip: '…',
  ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', ndash: '–', mdash: '—',
  ordf: 'ª', ordm: 'º', deg: '°', copy: '©', reg: '®', middot: '·',
  nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
  frac12: '½', frac14: '¼', frac34: '¾', times: '×', divide: '÷',
  szlig: 'ß', oelig: 'œ', OElig: 'Œ', aelig: 'æ', AElig: 'Æ',
};

export function cleanSnippetText(raw: string): string {
  return String(raw || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&([a-zA-Z][a-zA-Z0-9]+);/g, (full, name) =>
      Object.prototype.hasOwnProperty.call(HTML_NAMED_ENTITIES, name) ? HTML_NAMED_ENTITIES[name] : full
    )
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : ' ';
    })
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : ' ';
    })
    .replace(/&([a-zA-Z]+);/g, (full, name) =>
      Object.prototype.hasOwnProperty.call(HTML_NAMED_ENTITIES, name) ? HTML_NAMED_ENTITIES[name] : full
    )
    .replace(/\s+/g, ' ')
    .trim();
}

export function cleanWikisourceSnippet(raw: string): string {
  return cleanSnippetText(raw)
    .replace(/^\s*(?:[ivxlcdm]+\s*[:.\-–]\s*)+(?:[ivxlcdm]+\s+)?/i, '')
    .replace(/[←→↑↓•·►◄]+/g, ' ')
    .replace(/\b(?:descargar como|advertencia|índice|siguiente|anterior|obra de dominio público)\b/gi, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function getCanonicalWorkKey(titleEs: string): string {
  return String(titleEs || '')
    .split('/')[0]
    .replace(/\(\d{4}\)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function isLowQualityListicleOrBlurb(title: string, url?: string): boolean {
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) return true;
  if (LISTICLE_OR_BLURB_TITLE_RE.test(cleanTitle)) return true;
  if (url) {
    const lowUrl = url.toLowerCase();
    if (/\/(?:tag|tags|categoria|category|temas|autor|author|buscar|search|busqueda|etiqueta)\//.test(lowUrl)) {
      return true;
    }
    if (/(?:mejores-libros|libros-de-misterio|resumen-del-libro|resena-de-)/.test(lowUrl)) {
      return true;
    }
  }
  return false;
}

export function isBlockedWebDomain(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return true;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) return true;
    if (/\.(?:pdf|doc|docx|ppt|pptx|xls|xlsx|zip|rar|mp3|mp4|jpg|jpeg|png|webp|svg)$/i.test(parsed.pathname)) {
      return true;
    }
    return BLOCKED_WEB_DOMAINS.some((blocked) =>
      blocked.endsWith('.') ? host.includes(blocked) : host === blocked || host.endsWith(`.${blocked}`)
    );
  } catch {
    return true;
  }
}

export function isPrivateIpAddress(ip: string): boolean {
  const clean = ip.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (net.isIPv4(clean)) {
    const [a, b] = clean.split('.').map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a >= 224
    );
  }
  if (net.isIPv6(clean)) {
    if (clean === '::1' || clean === '::' || clean.startsWith('fe80:') || clean.startsWith('fc') || clean.startsWith('fd')) {
      return true;
    }
    const mapped = clean.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
    if (mapped) return isPrivateIpAddress(mapped[1]);
    return false;
  }
  return true;
}

export function extractReadableTextFromHtml(html: string, maxChars = MAX_FULL_SOURCE_CHARS): string {
  const source = String(html || '');
  if (!source) return '';

  const stripped = source
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(
      /<(?:script|style|noscript|svg|iframe|form|nav|header|footer|aside|menu|figure|figcaption|button|select|textarea)\b[\s\S]*?<\/(?:script|style|noscript|svg|iframe|form|nav|header|footer|aside|menu|figure|figcaption|button|select|textarea)>/gi,
      ' '
    );

  // Prefer <article> or <main> body when present
  const articleMatch = stripped.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  const mainMatch = stripped.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const scope =
    articleMatch && articleMatch[1].length > 350
      ? articleMatch[1]
      : mainMatch && mainMatch[1].length > 350
        ? mainMatch[1]
        : stripped;

  const paragraphBlocks: string[] = [];
  const seen = new Set<string>();
  const pMatches = scope.matchAll(/<(?:p|blockquote|h2|h3)\b[^>]*>([\s\S]*?)<\/(?:p|blockquote|h2|h3)>/gi);
  for (const m of pMatches) {
    const text = cleanSnippetText(m[1]);
    if (text.length < 22) continue;
    if (BOILERPLATE_LINE_RE.test(text)) continue;
    // Skip short all-caps nav headers
    if (text.length < 40 && text === text.toUpperCase()) continue;
    const letters = (text.match(/[a-záéíóúüñA-ZÁÉÍÓÚÜÑ]/g) || []).length;
    if (letters < text.length * 0.45) continue;
    const dedupeKey = text.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    paragraphBlocks.push(text);
    if (paragraphBlocks.join('\n\n').length >= maxChars) break;
  }

  const joined = paragraphBlocks.join('\n\n');
  if (joined.length <= maxChars) return joined.trim();
  const sliced = joined.slice(0, maxChars);
  const lastParaBreak = sliced.lastIndexOf('\n\n');
  if (lastParaBreak >= maxChars * 0.65) {
    return sliced.slice(0, lastParaBreak).trim();
  }
  const lastSentenceEnd = Math.max(
    sliced.lastIndexOf('. '),
    sliced.lastIndexOf('! '),
    sliced.lastIndexOf('? '),
    sliced.lastIndexOf('.\n')
  );
  if (lastSentenceEnd >= maxChars * 0.65) {
    return sliced.slice(0, lastSentenceEnd + 1).trim();
  }
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > maxChars * 0.8 ? sliced.slice(0, lastSpace) : sliced).trim();
}

export function extractGutenbergBody(rawText: string, maxChars = MAX_FULL_SOURCE_CHARS): string {
  const text = String(rawText || '').replace(/\r/g, '');
  const startMatch = text.match(/\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*\*\*/i);
  const afterStart = startMatch ? text.slice((startMatch.index || 0) + startMatch[0].length) : text;
  const endMatch = afterStart.match(/\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK/i);
  const body = endMatch ? afterStart.slice(0, endMatch.index) : afterStart;

  const paras = body
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(
      (p) =>
        p.length >= 40 &&
        !/^(?:índice|contenido|capítulo|chapter|produced by|transcriber|e-book|http|all rights reserved|copyright|impreso en|imprenta|editorial|prólogo del editor)/i.test(p) &&
        !/^\[ilustraci/i.test(p)
    );

  return paras.join('\n\n').slice(0, maxChars).trim();
}

export function splitSpanishExtractIntoParagraphs(
  rawText: string,
  maxParagraphs = MAX_FULL_PARAGRAPHS,
  targetCharsPerPara = 460
): string[] {
  const normalized = String(rawText || '')
    .replace(/={2,}[^=\n]+={2,}/g, '\n')
    .replace(/\[\d+\]/g, '')
    .replace(/\r/g, '')
    .trim();
  if (!normalized) return [];

  // First try splitting by double newline or paragraph markers
  let blocks = normalized
    .split(/\n{2,}/)
    .map((b) => b.replace(/\s+/g, ' ').trim())
    .filter((b) => b.length >= 15 && !BOILERPLATE_LINE_RE.test(b));

  // If we only got 1 massive block (common in poetry/Wikisource), split by sentences / punctuation
  if (blocks.length <= 1) {
    const rawSentences = normalized.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [normalized];
    blocks = [];
    let chunk = '';
    for (const s of rawSentences) {
      const trimmed = s.trim();
      if (!trimmed) continue;
      if (chunk.length + trimmed.length + 1 > targetCharsPerPara) {
        blocks.push(chunk.trim());
        chunk = trimmed;
      } else {
        chunk = chunk ? `${chunk} ${trimmed}` : trimmed;
      }
    }
    if (chunk.trim()) {
      blocks.push(chunk.trim());
    }
  }

  const out: string[] = [];
  for (const block of blocks) {
    if (out.length >= maxParagraphs) break;
    const clean = block.replace(/\s+/g, ' ').trim();
    if (clean.length >= 15 && !BOILERPLATE_LINE_RE.test(clean)) {
      const sentenceCapped = splitTextBlockToMaxSentences(clean, MAX_LIBRARY_PARAGRAPH_SENTENCES);
      for (const piece of sentenceCapped) {
        if (out.length >= maxParagraphs) break;
        if (piece.length >= 10) {
          out.push(piece);
        }
      }
    }
  }
  if (out.length === 0 && normalized.length > 0) {
    out.push(...splitTextBlockToMaxSentences(normalized.slice(0, 1500), MAX_LIBRARY_PARAGRAPH_SENTENCES));
  }
  return out.slice(0, maxParagraphs);
}

/**
 * Deterministic zero-quota narrative-preserving fallback condenser.
 * Supports any percentage from 20% to 100% by keeping contiguous story beats
 * (opening intact + evenly spaced complete narrative paragraphs + closing intact)
 * instead of plucking isolated disconnected sentences.
 */
export function summarizeSpanishTextExtractively(
  sourceText: string,
  mode: WebSummaryMode
): string[] {
  const fullParas = splitSpanishExtractIntoParagraphs(sourceText, MAX_FULL_PARAGRAPHS, 480);
  const pct = normalizeSummaryPercent(mode);
  if (pct >= 100 || fullParas.length <= 2) return fullParas;

  const totalWords = countWords(fullParas.join(' '));
  const ratio = pct / 100;
  const targetWords =
    totalWords <= 90
      ? Math.max(25, Math.round(totalWords * ratio))
      : Math.max(45, Math.round(totalWords * ratio));

  if (fullParas.length <= 4) {
    // Small texts: trim sentences smoothly from the middle while keeping lead and ending
    const keepCount = Math.max(2, Math.min(fullParas.length - 1, Math.round(fullParas.length * ratio)));
    if (keepCount >= fullParas.length) return fullParas;
    const out: string[] = [fullParas[0]];
    if (keepCount >= 3) out.push(fullParas[Math.floor(fullParas.length / 2)]);
    out.push(fullParas[fullParas.length - 1]);
    return out;
  }

  // Group into contiguous narrative scenes while preserving opening and closing paragraphs
  const pickedIndices = new Set<number>([0, fullParas.length - 1]);
  let usedWords = countWords(fullParas[0]) + countWords(fullParas[fullParas.length - 1]);

  if (usedWords < targetWords) {
    const middleIndices: number[] = [];
    for (let i = 1; i < fullParas.length - 1; i++) middleIndices.push(i);

    // Choose evenly spaced anchors across the full middle narrative arc so every act stays represented
    const avgWords = Math.max(25, totalWords / fullParas.length);
    const desiredCount = Math.max(1, Math.min(middleIndices.length, Math.round((targetWords - usedWords) / avgWords)));
    const step = middleIndices.length / desiredCount;

    for (let k = 0; k < desiredCount; k++) {
      const idx = middleIndices[Math.min(middleIndices.length - 1, Math.floor(k * step))];
      if (pickedIndices.has(idx)) continue;
      pickedIndices.add(idx);
      usedWords += countWords(fullParas[idx]);
      if (usedWords >= targetWords) break;
    }

    // If still notably under target, fill adjacent consecutive paragraphs first so prose flows naturally
    if (usedWords < targetWords * 0.9) {
      for (const idx of middleIndices) {
        if (pickedIndices.has(idx)) continue;
        if (pickedIndices.has(idx - 1) || pickedIndices.has(idx + 1)) {
          pickedIndices.add(idx);
          usedWords += countWords(fullParas[idx]);
          if (usedWords >= targetWords) break;
        }
      }
    }
  }

  // Merge strictly contiguous paragraphs in original chronological order
  const sorted = Array.from(pickedIndices).sort((a, b) => a - b);
  return sorted.map((idx) => fullParas[idx]);
}

export function extractCandidateGlossaryWords(spanishText: string, maxCount = 8): string[] {
  const freq = new Map<string, number>();
  const words = String(spanishText || '')
    .toLowerCase()
    .match(/[a-záéíóúüñ]{5,}/g) || [];
  for (const word of words) {
    if (SPANISH_STOPWORDS.has(word)) continue;
    freq.set(word, (freq.get(word) || 0) + 1);
  }
  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, maxCount)
    .map(([word]) => word);
}

export function buildFallbackReadingQuestions(
  paragraphs: Array<{ es: string; fa: string }>,
  titleEs: string,
  titleFa: string
): Array<{
  questionFa: string;
  questionEs: string;
  options: [string, string, string];
  correctIndex: number;
  explanationFa: string;
}> {
  const firstSentenceEs =
    (paragraphs[0]?.es.match(/[^.!?]+[.!?]/)?.[0] || paragraphs[0]?.es || titleEs)
      .trim()
      .slice(0, 120);
  const words = extractCandidateGlossaryWords(paragraphs.map((p) => p.es).join(' '), 5);
  const keyWord = words[0] || 'tema principal';
  const secondWord = words[1] || 'contexto';

  return [
    {
      questionFa: `موضوع اصلی متن «${titleFa}» کدام مورد است؟`,
      questionEs: '¿Cuál es el tema principal del texto leído?',
      options: [
        titleEs.slice(0, 95),
        'Una receta tradicional de cocina.',
        'Las reglas del fútbol europeo.',
      ],
      correctIndex: 0,
      explanationFa: `عنوان و محور اصلی این متن «${titleFa}» است.`,
    },
    {
      questionFa: 'بر اساس بند اول متن، کدام جمله با محتوای آن هماهنگ است؟',
      questionEs: 'Según el primer párrafo, ¿qué afirmación coincide con el texto?',
      options: [
        'El texto no menciona ningún dato.',
        firstSentenceEs,
        'Todo ocurre en un planeta inventado sin explicación.',
      ],
      correctIndex: 1,
      explanationFa: 'این جمله مستقیماً در بخش آغازین متن بیان شده است.',
    },
    {
      questionFa: 'کدام یک از واژه‌های کلیدی زیر در متن به کار رفته است؟',
      questionEs: '¿Qué término clave aparece en el texto?',
      options: [
        'automóvil eléctrico espacial',
        'guitarra flamenca azul',
        `${keyWord} / ${secondWord}`,
      ],
      correctIndex: 2,
      explanationFa: `واژهٔ «${keyWord}» از واژگان اصلی تکرارشده در این متن است.`,
    },
  ];
}

async function fetchTextWithTimeout(
  url: string,
  timeoutMs = FETCH_TIMEOUT_MS,
  headers: Record<string, string> = {}
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        'Accept-Language': 'es-ES,es;q=0.9,en;q=0.5',
        ...headers,
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${url}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<T> {
  const text = await fetchTextWithTimeout(url, timeoutMs, {
    'User-Agent': API_USER_AGENT,
    Accept: 'application/json',
  });
  return JSON.parse(text) as T;
}

async function assertPublicHost(hostname: string): Promise<void> {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Blocked private host');
  }
  if (net.isIP(host)) {
    if (isPrivateIpAddress(host)) throw new Error('Blocked private IP');
    return;
  }
  const records = await dns.lookup(host, { all: true });
  if (!records.length || records.some((r) => isPrivateIpAddress(r.address))) {
    throw new Error('Blocked DNS target');
  }
}

async function fetchExternalPageSafe(rawUrl: string): Promise<{ text: string; contentType: string }> {
  let current = new URL(rawUrl);
  for (let hop = 0; hop <= 3; hop++) {
    if (current.protocol !== 'https:' && current.protocol !== 'http:') {
      throw new Error('Unsupported protocol');
    }
    if (current.username || current.password) throw new Error('Blocked credentials');
    await assertPublicHost(current.hostname);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8500);
    try {
      const resp = await fetch(current.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,text/plain,application/xhtml+xml;q=0.9,*/*;q=0.1',
          'Accept-Language': 'es-ES,es;q=0.9',
        },
      });
      if (resp.status >= 300 && resp.status < 400) {
        const loc = resp.headers.get('location');
        if (!loc || hop === 3) throw new Error('Too many redirects');
        current = new URL(loc, current);
        continue;
      }
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const contentType = (resp.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('text/html') && !contentType.includes('text/plain') && !contentType.includes('xhtml')) {
        throw new Error(`Unsupported content-type: ${contentType}`);
      }
      const reader = resp.body?.getReader();
      if (!reader) {
        const full = await resp.text();
        return { text: full.slice(0, MAX_ARTICLE_BYTES), contentType };
      }
      const chunks: Uint8Array[] = [];
      let total = 0;
      while (total < MAX_ARTICLE_BYTES) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          total += value.byteLength;
        }
      }
      reader.cancel().catch(() => undefined);
      const buf = Buffer.concat(chunks.map((c) => Buffer.from(c)));
      return { text: buf.toString('utf8'), contentType };
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error('Redirect limit exceeded');
}

function splitTextIntoTranslationChunks(text: string, maxChars = 820): string[] {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];
  const sentences = clean.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [clean];
  const chunks: string[] = [];
  let current = '';
  for (const s of sentences) {
    const piece = s.trim();
    if (!piece) continue;
    if (piece.length > maxChars) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      for (let i = 0; i < piece.length; i += maxChars) {
        chunks.push(piece.slice(i, i + maxChars).trim());
      }
      continue;
    }
    if (current && current.length + piece.length + 1 > maxChars) {
      chunks.push(current.trim());
      current = piece;
    } else {
      current = current ? `${current} ${piece}` : piece;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

async function sleepMs(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function translateSingleChunk(
  chunk: string,
  from: 'fa' | 'es',
  to: 'fa' | 'es'
): Promise<string> {
  const clean = chunk.trim();
  if (!clean) return '';

  const accept = (candidate: string | undefined): string | null => {
    if (!candidate) return null;
    const cleaned = cleanSnippetText(candidate);
    if (!cleaned) return null;
    if (to === 'fa' && !isGoodPersianTranslation(cleaned)) return null;
    return cleaned;
  };

  // 1) Primary: free Google Translate GTX endpoint (up to 2 attempts)
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const gtxUrl =
        `https://translate.googleapis.com/translate_a/single?client=gtx` +
        `&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(clean)}`;
      const gtxData = await fetchJsonWithTimeout<unknown>(gtxUrl, 8000);
      if (Array.isArray(gtxData) && Array.isArray(gtxData[0])) {
        const joined = (gtxData[0] as unknown[])
          .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
          .join('')
          .trim();
        const ok = accept(joined);
        if (ok) return ok;
      }
    } catch {
      if (attempt === 0) await sleepMs(350);
    }
  }

  // 2) Secondary: Google Translate dict-chrome-ex endpoint
  try {
    const c5Url =
      `https://clients5.google.com/translate_a/t?client=dict-chrome-ex` +
      `&sl=${from}&tl=${to}&q=${encodeURIComponent(clean)}`;
    const c5Data = await fetchJsonWithTimeout<unknown>(c5Url, 7500);
    let candidate = '';
    if (Array.isArray(c5Data)) {
      if (typeof c5Data[0] === 'string') candidate = c5Data[0];
      else if (Array.isArray(c5Data[0]) && typeof c5Data[0][0] === 'string') candidate = c5Data[0][0];
    }
    const ok = accept(candidate);
    if (ok) return ok;
  } catch {
    // Fall through to MyMemory
  }

  return '';
}

export async function translateFreeText(
  text: string,
  from: 'fa' | 'es',
  to: 'fa' | 'es'
): Promise<string> {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean || from === to) return clean;

  const chunks = splitTextIntoTranslationChunks(clean, 820);
  const translatedChunks: string[] = [];
  for (const chunk of chunks) {
    const res = await translateSingleChunk(chunk, from, to);
    if (res) {
      translatedChunks.push(res);
    } else if (to === 'fa') {
      // Split failing chunk into individual sentences and retry each
      const sents = chunk.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [chunk];
      const sentOut: string[] = [];
      for (const s of sents) {
        if (!s.trim()) continue;
        const sr = await translateSingleChunk(s.trim(), from, to);
        if (sr) sentOut.push(sr);
      }
      if (sentOut.length > 0) translatedChunks.push(sentOut.join(' '));
    } else {
      translatedChunks.push(chunk);
    }
  }

  const combined = translatedChunks.join(' ').replace(/\s+/g, ' ').trim();
  if (to === 'fa') {
    return isGoodPersianTranslation(combined) ? combined : '';
  }
  return combined || clean;
}

/**
 * Translates an array of Spanish paragraphs into Persian reliably with gentle concurrency
 * and an automatic sentence-level retry pass so Spanish text never leaks into Persian fields.
 */
export async function translateSpanishParagraphsBatch(paragraphs: string[]): Promise<string[]> {
  const results: string[] = new Array(paragraphs.length).fill('');
  const CONCURRENCY = 4;
  for (let i = 0; i < paragraphs.length; i += CONCURRENCY) {
    const slice = paragraphs.slice(i, i + CONCURRENCY);
    const translated = await Promise.all(
      slice.map((p) => translateFreeText(p, 'es', 'fa'))
    );
    translated.forEach((t, idx) => {
      results[i + idx] = t;
    });
    if (i + CONCURRENCY < paragraphs.length) await sleepMs(100);
  }

  // Targeted retry pass for any paragraph still missing valid Persian script
  const missingIndices = results
    .map((fa, idx) => (isGoodPersianTranslation(fa) ? -1 : idx))
    .filter((idx) => idx >= 0);

  for (let i = 0; i < missingIndices.length; i += 2) {
    const batch = missingIndices.slice(i, i + 2);
    await Promise.all(
      batch.map(async (idx) => {
        const retried = await translateFreeText(paragraphs[idx], 'es', 'fa');
        if (isGoodPersianTranslation(retried)) {
          results[idx] = retried;
        }
      })
    );
    if (i + 2 < missingIndices.length) await sleepMs(250);
  }

  return results;
}

export async function translateQueryToSpanish(query: string): Promise<string> {
  const trimmed = query.trim();
  if (!trimmed) return '';
  if (!hasPersianScript(trimmed)) return trimmed;

  const exactPreset = WEB_LIBRARY_TOPIC_PRESETS.find(
    (p) => p.queryFa.trim() === trimmed
  );
  if (exactPreset) return exactPreset.queryEs;

  const partialPreset = WEB_LIBRARY_TOPIC_PRESETS.find(
    (p) => trimmed.includes(p.queryFa) || p.queryFa.includes(trimmed)
  );
  if (partialPreset && trimmed.length <= 28) return partialPreset.queryEs;

  const translated = await translateFreeText(trimmed, 'fa', 'es');
  return hasPersianScript(translated) ? trimmed : translated;
}

export interface RawCandidate {
  titleEs: string;
  excerptEs: string;
  sourceName: string;
  sourceUrl: string;
  disciplineEs: string;
  disciplineFa: string;
  priority: number;
}

/* ==================== IN-MEMORY FULL-TEXT FEED CACHES ==================== */
interface CachedFeedArticle {
  titleEs: string;
  url: string;
  summaryEs: string;
  fullText: string;
  sourceName: string;
  disciplineEs: string;
}

let theConvCache: { fetchedAt: number; articles: CachedFeedArticle[] } = { fetchedAt: 0, articles: [] };
let sincCache: { fetchedAt: number; articles: CachedFeedArticle[] } = { fetchedAt: 0, articles: [] };
const FEED_CACHE_TTL_MS = 10 * 60 * 1000;

async function loadTheConversationEsFeed(): Promise<CachedFeedArticle[]> {
  if (theConvCache.articles.length > 0 && Date.now() - theConvCache.fetchedAt < FEED_CACHE_TTL_MS) {
    return theConvCache.articles;
  }
  try {
    const xml = await fetchTextWithTimeout('https://theconversation.com/es/articles.atom', 8500);
    const entries = xml.split('<entry>').slice(1);
    const articles: CachedFeedArticle[] = [];
    for (const entry of entries) {
      const title = cleanSnippetText(entry.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
      const url = entry.match(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/i)?.[1]
        || entry.match(/<link[^>]*href="([^"]+)"/i)?.[1]
        || '';
      const rawContent = entry.match(/<content[^>]*>([\s\S]*?)<\/content>/i)?.[1] || '';
      const decodedHtml = rawContent
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&');
      const fullText = extractReadableTextFromHtml(decodedHtml, MAX_FULL_SOURCE_CHARS);
      if (!title || !isSafeHttpUrl(url) || fullText.length < 400) continue;
      articles.push({
        titleEs: title,
        url,
        summaryEs: fullText.split(/\n+/)[0]?.slice(0, 300) || title,
        fullText,
        sourceName: 'The Conversation ES',
        disciplineEs: 'Divulgación científica',
      });
    }
    theConvCache = { fetchedAt: Date.now(), articles };
    return articles;
  } catch {
    return theConvCache.articles;
  }
}

async function loadAgenciaSincFeed(): Promise<CachedFeedArticle[]> {
  if (sincCache.articles.length > 0 && Date.now() - sincCache.fetchedAt < FEED_CACHE_TTL_MS) {
    return sincCache.articles;
  }
  try {
    const xml = await fetchTextWithTimeout('https://www.agenciasinc.es/feed/noticias', 8500);
    const items = xml.split('<item>').slice(1, 50);
    const articles: CachedFeedArticle[] = [];
    for (const item of items) {
      const title = cleanSnippetText(item.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '');
      const url = cleanSnippetText(item.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '');
      const desc = cleanSnippetText(item.match(/<description>([\s\S]*?)<\/description>/i)?.[1] || '');
      const encoded = item.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/i)?.[1] || '';
      const cleanHtml = encoded.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, '$1');
      const fullText = extractReadableTextFromHtml(cleanHtml, MAX_FULL_SOURCE_CHARS);
      if (!title || !isSafeHttpUrl(url) || fullText.length < 350) continue;
      articles.push({
        titleEs: title,
        url,
        summaryEs: desc.length >= 40 ? desc.slice(0, 300) : fullText.slice(0, 300),
        fullText,
        sourceName: 'Agencia SINC',
        disciplineEs: 'Divulgación científica',
      });
    }
    sincCache = { fetchedAt: Date.now(), articles };
    return articles;
  } catch {
    return sincCache.articles;
  }
}

function getCachedFullArticleByUrl(url: string): CachedFeedArticle | undefined {
  return [...theConvCache.articles, ...sincCache.articles].find((a) => a.url === url);
}

function scoreFeedMatch(article: CachedFeedArticle, keywords: string[]): number {
  if (keywords.length === 0) return 0;
  const hayTitle = article.titleEs.toLowerCase();
  const hayBody = article.fullText.toLowerCase();
  let score = 0;
  for (const kw of keywords) {
    if (hayTitle.includes(kw)) score += 5;
    else if (hayBody.includes(kw)) score += 1.5;
  }
  return score;
}

async function searchCachedFullFeeds(queryEs: string, limit = 4): Promise<RawCandidate[]> {
  const keywords = queryEs
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 4 && !SPANISH_STOPWORDS.has(w));
  const rawKeywords = queryEs
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 4 && !SPANISH_STOPWORDS.has(w));
  const allKeywords = Array.from(new Set([...rawKeywords, ...keywords]));

  const [convArticles, sincArticles] = await Promise.all([
    loadTheConversationEsFeed(),
    loadAgenciaSincFeed(),
  ]);

  const ranked = [...convArticles, ...sincArticles]
    .map((article) => ({ article, score: scoreFeedMatch(article, allKeywords) }))
    .filter((entry) => entry.score >= 1.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return ranked.map(({ article }) => ({
    titleEs: article.titleEs.slice(0, 140),
    excerptEs: article.summaryEs,
    sourceName: article.sourceName,
    sourceUrl: article.url,
    disciplineEs: article.disciplineEs,
    disciplineFa: '',
    priority: article.sourceName === 'The Conversation ES' ? 105 : 102,
  }));
}

async function searchCiudadSeva(queryEs: string, limit = 5): Promise<RawCandidate[]> {
  const primaryWord = buildPrimaryKeyword(queryEs);
  const attempts = Array.from(new Set([queryEs.trim(), primaryWord].filter(Boolean)));
  for (const q of attempts) {
    try {
      const html = await fetchTextWithTimeout(
        `https://ciudadseva.com/?s=${encodeURIComponent(q)}`,
        7500
      );
      const blocks = html.split(/<article\b/i).slice(1);
      const out: RawCandidate[] = [];
      const seen = new Set<string>();
      for (const block of blocks) {
        const headingMatch = block.match(/<h[123][^>]*>[\s\S]*?href="(https:\/\/ciudadseva\.com\/texto\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
        if (!headingMatch) continue;
        const url = headingMatch[1].trim();
        const title = cleanSnippetText(headingMatch[2]);
        if (!title || seen.has(url) || isLowQualityListicleOrBlurb(title, url)) continue;
        seen.add(url);
        const excerptMatch = block.match(/<div[^>]*class="[^"]*entry-summary[^"]*"[^>]*>([\s\S]*?)<\/div>/i)
          || block.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
        const snippet = cleanSnippetText(excerptMatch?.[1] || '').replace(/\s*Continued\s*$/i, '').trim();
        out.push({
          titleEs: title.slice(0, 140),
          excerptEs:
            snippet.length >= 30 && !BOILERPLATE_LINE_RE.test(snippet)
              ? snippet.slice(0, 320)
              : `Texto literario completo en español disponible en Ciudad Seva: ${title}.`,
          sourceName: 'Ciudad Seva',
          sourceUrl: url,
          disciplineEs: 'Cuento clásico',
          disciplineFa: '',
          priority: 112,
        });
        if (out.length >= limit) break;
      }
      if (out.length >= 2) return out;
    } catch {
      // try next query variant
    }
  }
  return [];
}

function resolveDdgHref(rawHref: string): string {
  const decoded = rawHref.replace(/&amp;/g, '&').trim();
  if (!decoded) return '';
  try {
    if (decoded.includes('uddg=')) {
      const full = decoded.startsWith('//') ? `https:${decoded}` : decoded;
      const parsed = new URL(full);
      const target = parsed.searchParams.get('uddg');
      if (target) return target;
    }
    return decoded;
  } catch {
    return '';
  }
}

function prettifySourceName(url: string): string {
  const host = extractDomainLabel(url);
  if (!host) return 'Web (es)';
  const known: Record<string, string> = {
    'ciudadseva.com': 'Ciudad Seva',
    'theconversation.com': 'The Conversation ES',
    'agenciasinc.es': 'Agencia SINC',
    'es.wikipedia.org': 'Wikipedia (es)',
    'es.wikisource.org': 'Wikisource (es)',
    'gutenberg.org': 'Project Gutenberg',
    'ciencia.nasa.gov': 'NASA Ciencia',
    'bbc.com': 'BBC Mundo',
    'elpais.com': 'El País',
    'nationalgeographic.com.es': 'National Geographic ES',
    'culturagenial.com': 'Cultura Genial',
    'cervantesvirtual.com': 'Cervantes Virtual',
    'cvc.cervantes.es': 'Instituto Cervantes',
    'rtve.es': 'RTVE',
    'muyinteresante.com': 'Muy Interesante',
    'aprenderespanol.es': 'Aprender Español',
    'poemas-del-alma.com': 'Poemas del Alma',
    'poemario.com': 'Poemario',
    'cuentoscortos.com': 'Cuentos Cortos',
  };
  if (known[host]) return known[host];
  for (const [k, label] of Object.entries(known)) {
    if (host.endsWith(`.${k}`)) return label;
  }
  return host;
}

export function parseDuckDuckGoHtmlResults(html: string, kind: WebLibrarySearchKind, limit = 10): RawCandidate[] {
  const results: RawCandidate[] = [];
  const blockRe = /class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  const snippets = Array.from(html.matchAll(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g)).map((m) =>
    cleanSnippetText(m[1])
  );
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = blockRe.exec(html)) !== null && results.length < limit) {
    const href = resolveDdgHref(match[1]);
    const title = cleanSnippetText(match[2]).replace(/\s*[|\-–]\s*(?:Wikipedia.*|Scribd.*|YouTube.*)$/i, '').trim();
    const snippet = snippets[idx] || '';
    idx += 1;
    if (!href || !title || !isSafeHttpUrl(href) || isBlockedWebDomain(href)) continue;
    if (isLowQualityListicleOrBlurb(title, href)) continue;
    const host = extractDomainLabel(href);
    const isWiki = host === 'es.wikipedia.org' || host === 'es.wikisource.org';
    results.push({
      titleEs: title.slice(0, 140),
      excerptEs:
        snippet.length >= 25
          ? snippet.slice(0, 320)
          : `Artículo o lectura en español publicada en ${prettifySourceName(href)}.`,
      sourceName: prettifySourceName(href),
      sourceUrl: href,
      disciplineEs:
        kind === 'scientific'
          ? 'Divulgación científica'
          : kind === 'literary'
            ? 'Literatura y cultura'
            : 'Relato en español',
      disciplineFa: '',
      priority: isWiki ? 40 : 96,
    });
  }
  return results;
}

function parseDuckDuckGoLiteResults(html: string, kind: WebLibrarySearchKind, limit = 8): RawCandidate[] {
  const results: RawCandidate[] = [];
  const linkRe = /<a[^>]+href="([^"]+)"[^>]*class='result-link'[^>]*>([\s\S]*?)<\/a>/gi;
  const snippets = Array.from(html.matchAll(/class='result-snippet'[^>]*>([\s\S]*?)<\/td>/gi)).map((m) =>
    cleanSnippetText(m[1])
  );
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = linkRe.exec(html)) !== null && results.length < limit) {
    const href = resolveDdgHref(match[1]);
    const title = cleanSnippetText(match[2]);
    const snippet = snippets[idx] || '';
    idx += 1;
    if (!href || !title || !isSafeHttpUrl(href) || isBlockedWebDomain(href)) continue;
    if (isLowQualityListicleOrBlurb(title, href)) continue;
    const host = extractDomainLabel(href);
    const isWiki = host === 'es.wikipedia.org' || host === 'es.wikisource.org';
    results.push({
      titleEs: title.slice(0, 140),
      excerptEs: snippet.length >= 25 ? snippet.slice(0, 320) : `Lectura en español en ${prettifySourceName(href)}.`,
      sourceName: prettifySourceName(href),
      sourceUrl: href,
      disciplineEs:
        kind === 'scientific'
          ? 'Divulgación científica'
          : kind === 'literary'
            ? 'Literatura y cultura'
            : 'Relato en español',
      disciplineFa: '',
      priority: isWiki ? 40 : 92,
    });
  }
  return results;
}

async function searchDuckDuckGoSpanishWeb(
  queryEs: string,
  kind: WebLibrarySearchKind,
  level: 'A1' | 'A2' | 'B1' | 'B2'
): Promise<RawCandidate[]> {
  const shortQuery = queryEs.replace(/\s+/g, ' ').trim();
  const hasKindWord =
    kind === 'scientific'
      ? /ciencia|astronom|biolog|tecnolog|físic|fisic|medicin|océan|ocean|cerebr|inteligencia/i.test(shortQuery)
      : kind === 'literary'
        ? /poes|poema|literatur|ensayo|novela|cervantes|lorca|machado/i.test(shortQuery)
        : /cuento|relato|historia|fábula|fabula/i.test(shortQuery);
  const kindSuffix = hasKindWord
    ? ''
    : kind === 'scientific'
      ? 'artículo ciencia'
      : kind === 'literary'
        ? 'texto literario'
        : `cuento completo ${level === 'A1' ? 'corto' : ''}`.trim();
  const searchQuery = [shortQuery, kindSuffix].filter(Boolean).join(' ').trim();

  try {
    const html = await fetchTextWithTimeout(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(searchQuery)}&kl=es-es`,
      7000
    );
    const parsed = parseDuckDuckGoHtmlResults(html, kind, 10);
    if (parsed.length >= 2) return parsed;
  } catch {
    // Fall through to lite
  }

  try {
    const liteHtml = await fetchTextWithTimeout(
      `https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(searchQuery)}&kl=es-es`,
      6500
    );
    return parseDuckDuckGoLiteResults(liteHtml, kind, 8);
  } catch {
    return [];
  }
}

async function searchDoajSpanishArticles(queryEs: string, limit = 3): Promise<RawCandidate[]> {
  try {
    const url = `https://doaj.org/api/search/articles/${encodeURIComponent(queryEs)}?pageSize=${limit + 5}`;
    const data = await fetchJsonWithTimeout<{
      results?: Array<{
        bibjson?: {
          title?: string;
          abstract?: string;
          link?: Array<{ url?: string; type?: string }>;
          journal?: { title?: string };
        };
      }>;
    }>(url, 6500);
    const items = Array.isArray(data?.results) ? data.results : [];
    const out: RawCandidate[] = [];
    for (const item of items) {
      const b = item.bibjson;
      const title = cleanSnippetText(b?.title || '');
      const fulltextLink = b?.link?.find((l) => l.type === 'fulltext' && isSafeHttpUrl(l.url))?.url || b?.link?.[0]?.url;
      if (!title || !isSafeHttpUrl(fulltextLink) || isBlockedWebDomain(fulltextLink)) continue;
      if (isLowQualityListicleOrBlurb(title, fulltextLink)) continue;
      const abstract = cleanSnippetText(b?.abstract || '');
      if (abstract && !/[áéíóúñ¿¡]|\b(?:el|la|los|las|que|del|para|con|una)\b/i.test(`${title} ${abstract}`)) {
        continue;
      }
      const journal = cleanSnippetText(b?.journal?.title || '');
      out.push({
        titleEs: title.slice(0, 140),
        excerptEs:
          abstract.length >= 40
            ? abstract.slice(0, 320)
            : `Artículo académico de acceso abierto publicado en ${journal || prettifySourceName(fulltextLink)}.`,
        sourceName: journal ? journal.slice(0, 42) : prettifySourceName(fulltextLink),
        sourceUrl: fulltextLink,
        disciplineEs: 'Artículo académico',
        disciplineFa: '',
        priority: 86,
      });
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function searchGutenbergSpanish(queryEs: string, limit = 3): Promise<RawCandidate[]> {
  try {
    const xml = await fetchTextWithTimeout(
      `https://www.gutenberg.org/ebooks/search.opds/?query=${encodeURIComponent(queryEs)}&lang=es`,
      7000
    );
    const entries = xml.split('<entry>').slice(1);
    const out: RawCandidate[] = [];
    for (const entry of entries) {
      const rawTitle = cleanSnippetText(entry.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '');
      if (/\((?:German|Portuguese|French|English|Italian|Dutch|Latin|Finnish|Esperanto|Catalan|Polish|Russian|Swedish|Tagalog)\)/i.test(rawTitle)) {
        continue;
      }
      const isTaggedSpanish =
        /\(Spanish\)/i.test(rawTitle) ||
        /[áéíóúñ¿¡]|\b(?:el|la|los|las|de|del|cuentos|relatos|poesías|poesias|historia|libro|vida|don|quijote|español)\b/i.test(rawTitle);
      if (!isTaggedSpanish) continue;
      const title = rawTitle.replace(/\s*\(Spanish\)\s*$/i, '').trim();
      const id = entry.match(/ebooks\/(\d+)/i)?.[1];
      const author = cleanSnippetText(entry.match(/<name>([\s\S]*?)<\/name>/i)?.[1] || '');
      if (!title || !id || isLowQualityListicleOrBlurb(title)) continue;
      out.push({
        titleEs: title.slice(0, 140),
        excerptEs: `Texto completo clásico en español${author ? ` de ${author}` : ''} (dominio público, Project Gutenberg).`,
        sourceName: 'Project Gutenberg',
        sourceUrl: `https://www.gutenberg.org/ebooks/${id}`,
        disciplineEs: 'Literatura clásica',
        disciplineFa: '',
        priority: 92,
      });
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function searchEsWikipedia(queryEs: string, limit = 1): Promise<RawCandidate[]> {
  try {
    const openSearchUrl =
      `https://es.wikipedia.org/w/api.php?action=opensearch` +
      `&search=${encodeURIComponent(queryEs)}&limit=${limit + 2}&namespace=0&format=json`;
    const osData = await fetchJsonWithTimeout<[string, string[], string[], string[]]>(openSearchUrl, 5500);
    const titles = Array.isArray(osData?.[1]) ? osData[1] : [];
    const urls = Array.isArray(osData?.[3]) ? osData[3] : [];

    const filtered = titles
      .map((title, idx) => ({ title: String(title || '').trim(), url: String(urls[idx] || '').trim() }))
      .filter((entry) => entry.title && !DISALLOWED_TITLE_RE.test(entry.title) && isSafeHttpUrl(entry.url))
      .slice(0, limit);

    const summaries = await Promise.all(
      filtered.map(async (entry): Promise<RawCandidate | null> => {
        try {
          const sumUrl = `https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(entry.title.replace(/\s+/g, '_'))}`;
          const sum = await fetchJsonWithTimeout<{
            type?: string;
            title?: string;
            description?: string;
            extract?: string;
            content_urls?: { desktop?: { page?: string } };
          }>(sumUrl, 5000);
          if (sum?.type === 'disambiguation') return null;
          const extract = cleanSnippetText(sum?.extract || '');
          if (extract.length < 40) return null;
          const pageUrl = sum?.content_urls?.desktop?.page || entry.url;
          if (!isSafeHttpUrl(pageUrl)) return null;
          return {
            titleEs: cleanSnippetText(sum?.title || entry.title),
            excerptEs: extract.slice(0, 320),
            sourceName: 'Wikipedia (es)',
            sourceUrl: pageUrl,
            disciplineEs: 'Enciclopedia',
            disciplineFa: '',
            priority: 35,
          };
        } catch {
          return null;
        }
      })
    );

    return summaries.filter((item): item is RawCandidate => item !== null);
  } catch {
    return [];
  }
}

async function searchEsWikisource(queryEs: string, limit = 2): Promise<RawCandidate[]> {
  try {
    const searchUrl =
      `https://es.wikisource.org/w/api.php?action=query&list=search` +
      `&srsearch=${encodeURIComponent(queryEs)}&srnamespace=0&srlimit=${limit + 6}&format=json`;
    const data = await fetchJsonWithTimeout<{
      query?: { search?: Array<{ title?: string; snippet?: string }> };
    }>(searchUrl, 5500);
    const items = Array.isArray(data?.query?.search) ? data.query.search : [];
    const results: RawCandidate[] = [];
    const seenWorkKeys = new Set<string>();
    for (const item of items) {
      const rawTitle = cleanSnippetText(item.title || '');
      if (!rawTitle || DISALLOWED_TITLE_RE.test(rawTitle)) continue;
      const workKey = getCanonicalWorkKey(rawTitle);
      if (!workKey || seenWorkKeys.has(workKey)) continue;
      seenWorkKeys.add(workKey);
      const url = `https://es.wikisource.org/wiki/${encodeURIComponent(rawTitle.replace(/\s+/g, '_'))}`;
      if (!isSafeHttpUrl(url)) continue;
      const displayTitle = rawTitle.replace(/\s*\/\s*\d+\s*$/, '').trim();
      const snippet = cleanWikisourceSnippet(item.snippet || '');
      results.push({
        titleEs: displayTitle || rawTitle,
        excerptEs:
          snippet.length >= 45
            ? snippet.slice(0, 300)
            : `Obra literaria completa disponible en Wikisource: ${displayTitle || rawTitle}.`,
        sourceName: 'Wikisource (es)',
        sourceUrl: url,
        disciplineEs: 'Literatura clásica',
        disciplineFa: '',
        priority: 68,
      });
      if (results.length >= limit) break;
    }
    return results;
  } catch {
    return [];
  }
}

export function selectDiverseCandidates(candidates: RawCandidate[], maxTotal = MAX_RESULTS): RawCandidate[] {
  const sorted = [...candidates]
    .filter((c) => !isLowQualityListicleOrBlurb(c.titleEs, c.sourceUrl) && !isBlockedWebDomain(c.sourceUrl))
    .sort((a, b) => b.priority - a.priority);
  const picked: RawCandidate[] = [];
  const seenKeys = new Set<string>();
  const domainCounts = new Map<string, number>();

  // Pass 1: strictly max 1 result per domain for wide diversity
  for (const c of sorted) {
    if (picked.length >= maxTotal) break;
    const key = getCanonicalWorkKey(c.titleEs);
    const domain = extractDomainLabel(c.sourceUrl) || c.sourceName.toLowerCase();
    if (!key || seenKeys.has(key)) continue;
    if ((domainCounts.get(domain) || 0) >= 1) continue;
    seenKeys.add(key);
    domainCounts.set(domain, 1);
    picked.push(c);
  }

  // Pass 2: allow up to 3 from full-text treasuries (Ciudad Seva / Gutenberg / Conversation / SINC) when pool is small
  if (picked.length < 6) {
    for (const c of sorted) {
      if (picked.length >= maxTotal) break;
      const key = getCanonicalWorkKey(c.titleEs);
      const domain = extractDomainLabel(c.sourceUrl) || c.sourceName.toLowerCase();
      if (!key || seenKeys.has(key)) continue;
      const isFullTextTreasury =
        domain === 'ciudadseva.com' ||
        domain === 'gutenberg.org' ||
        domain === 'theconversation.com' ||
        domain === 'agenciasinc.es';
      const isWiki = domain === 'es.wikipedia.org' || domain === 'es.wikisource.org';
      const cap = isWiki ? 1 : isFullTextTreasury ? 3 : 2;
      if ((domainCounts.get(domain) || 0) >= cap) continue;
      seenKeys.add(key);
      domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
      picked.push(c);
    }
  }

  return picked;
}

function buildPrimaryKeyword(queryEs: string): string {
  const clean = queryEs.replace(/[^\p{L}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ').trim();
  const primary = clean.split(/\s+/).filter((w) => w.length >= 4 && !SPANISH_STOPWORDS.has(w.toLowerCase()));
  return primary[0] || clean;
}

export async function searchFreeOpenWebLibrary(params: {
  query: string;
  level: 'A1' | 'A2' | 'B1' | 'B2';
  kind: WebLibrarySearchKind;
}): Promise<{ results: WebLibrarySearchResult[]; citations: WebSearchCitation[] }> {
  const queryEs = await translateQueryToSpanish(params.query);
  const shortTerm = buildPrimaryKeyword(queryEs);

  let candidates: RawCandidate[] = [];
  if (params.kind === 'scientific') {
    const [feeds, web, doaj, wiki] = await Promise.all([
      searchCachedFullFeeds(queryEs, 4),
      searchDuckDuckGoSpanishWeb(queryEs, 'scientific', params.level),
      searchDoajSpanishArticles(queryEs, 3),
      searchEsWikipedia(shortTerm, 1),
    ]);
    candidates = [...feeds, ...web, ...doaj, ...wiki];
  } else if (params.kind === 'literary') {
    const [seva, gutenberg, web, ws, wiki] = await Promise.all([
      searchCiudadSeva(queryEs, 4),
      searchGutenbergSpanish(shortTerm, 3),
      searchDuckDuckGoSpanishWeb(queryEs, 'literary', params.level),
      searchEsWikisource(shortTerm, 1),
      searchEsWikipedia(shortTerm, 1),
    ]);
    candidates = [...seva, ...gutenberg, ...web, ...ws, ...wiki];
  } else {
    // Stories: STRICTLY full-text story sources (Ciudad Seva, Gutenberg, direct web stories, Wikisource) — NO Open Library blurbs!
    const [seva, gutenberg, web, ws] = await Promise.all([
      searchCiudadSeva(queryEs, 5),
      searchGutenbergSpanish(shortTerm || 'cuentos', 3),
      searchDuckDuckGoSpanishWeb(queryEs, 'story', params.level),
      searchEsWikisource(shortTerm, 1),
    ]);
    candidates = [...seva, ...gutenberg, ...web, ...ws];
  }

  const unique = selectDiverseCandidates(candidates, MAX_RESULTS);
  if (unique.length === 0) {
    return { results: [], citations: [] };
  }

  // Translate titles and summaries cleanly via Google Translate GTX (fast, batched)
  const enriched: Array<Record<string, unknown>> = [];
  for (let i = 0; i < unique.length; i += 4) {
    const chunk = unique.slice(i, i + 4);
    const chunkResults = await Promise.all(
      chunk.map(async (item) => {
        const [rawTitleFa, summaryRaw] = await Promise.all([
          translateFreeText(item.titleEs, 'es', 'fa'),
          translateFreeText(item.excerptEs.slice(0, 260), 'es', 'fa'),
        ]);
        const titleFa = (rawTitleFa || item.titleEs).replace(/[.،؛:]+$/g, '').trim();
        const cleanedSummary = summaryRaw
          .replace(/\s+(?:و|یا|در|از|به|که|با|برای|تا|را)\s*$/g, '')
          .replace(/[,،؛:\s]+$/g, '')
          .trim();
        const isActuallyTranslated = Boolean(cleanedSummary) && hasPersianScript(cleanedSummary);
        const summaryFa = isActuallyTranslated
          ? cleanedSummary
          : `متن کامل به زبان اسپانیایی از ${item.sourceName}.`;

        const localDisc = DISCIPLINE_ES_TO_FA[item.disciplineEs.trim().toLowerCase()];
        return {
          titleEs: item.titleEs,
          titleFa: titleFa || item.titleEs,
          summaryFa,
          excerptEs: item.excerptEs,
          level: params.level,
          kind: params.kind,
          disciplineFa:
            localDisc ||
            (params.kind === 'scientific'
              ? 'مقاله علمی'
              : params.kind === 'literary'
                ? 'ادبیات و نثر'
                : 'داستان و روایت'),
          disciplineEs: item.disciplineEs,
          sourceName: item.sourceName,
          sourceUrl: item.sourceUrl,
          readingMinutes: params.level === 'A1' ? 3 : params.level === 'A2' ? 4 : params.level === 'B1' ? 5 : 7,
        };
      })
    );
    enriched.push(...chunkResults);
  }

  const citations: WebSearchCitation[] = unique.map((item) => ({
    url: item.sourceUrl,
    title: `${item.sourceName}: ${item.titleEs}`,
  }));

  const results = normalizeWebSearchResults({
    rawItems: enriched,
    citations,
    requestedLevel: params.level,
    requestedKind: params.kind,
  });

  return { results, citations };
}

export async function fetchFreeSpanishSourceText(
  sourceUrl: string | undefined,
  titleEs: string,
  excerptEs?: string
): Promise<SourceTextResult> {
  if (isSafeHttpUrl(sourceUrl) && !isBlockedWebDomain(sourceUrl)) {
    // 0) Instant hit from cached full-text RSS/Atom feeds (The Conversation ES & Agencia SINC)
    const cached = getCachedFullArticleByUrl(sourceUrl);
    if (cached && cached.fullText.length >= 300) {
      const words = countWords(cached.fullText);
      return {
        text: cached.fullText,
        totalWords: words,
        wasTruncated: cached.fullText.length >= MAX_FULL_SOURCE_CHARS,
        sourceKind: 'feed_full',
      };
    }

    try {
      const parsed = new URL(sourceUrl);
      const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();

      // 1) Wikipedia / Wikisource FULL plain-text extracts API
      const wikiMatch = parsed.pathname.match(/^\/wiki\/(.+)$/);
      if (wikiMatch && (host === 'es.wikipedia.org' || host === 'es.wikisource.org')) {
        const pageTitle = decodeURIComponent(wikiMatch[1]);
        const apiUrl =
          `https://${host}/w/api.php?action=query&prop=extracts&explaintext=1` +
          `&exchars=${MAX_FULL_SOURCE_CHARS}&titles=${encodeURIComponent(pageTitle)}&format=json`;
        const data = await fetchJsonWithTimeout<{
          query?: { pages?: Record<string, { extract?: string }> };
        }>(apiUrl, 9000);
        const pages = data?.query?.pages || {};
        const firstPage = Object.values(pages)[0];
        const extract = String(firstPage?.extract || '').trim();
        if (extract.length >= 180) {
          return {
            text: extract,
            totalWords: countWords(extract),
            wasTruncated: extract.length >= MAX_FULL_SOURCE_CHARS - 200,
            sourceKind: 'wiki_api',
          };
        }
      }

      // 2) Project Gutenberg full plain-text book extract
      const gutenbergMatch = host === 'gutenberg.org' ? parsed.pathname.match(/\/ebooks\/(\d+)/) : null;
      if (gutenbergMatch) {
        const id = gutenbergMatch[1];
        const rawBook = await fetchExternalPageSafe(`https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`);
        const fullRaw = rawBook.text;
        const body = extractGutenbergBody(fullRaw, MAX_FULL_SOURCE_CHARS);
        if (body.length >= 200) {
          const fullBodyCheck = extractGutenbergBody(fullRaw, MAX_FULL_SOURCE_CHARS + 5000);
          return {
            text: body,
            totalWords: countWords(body),
            wasTruncated: fullBodyCheck.length > body.length + 300,
            sourceKind: 'gutenberg',
          };
        }
      }

      // 3) Full web page extraction (Ciudad Seva, The Conversation, Agencia SINC, NASA Ciencia, Cultura Genial, Redalyc, etc.)
      const page = await fetchExternalPageSafe(sourceUrl);
      if (page.contentType.includes('text/plain')) {
        const plain = page.text.trim();
        if (plain.length >= 180) {
          const sliced = plain.slice(0, MAX_FULL_SOURCE_CHARS);
          return {
            text: sliced,
            totalWords: countWords(sliced),
            wasTruncated: plain.length > MAX_FULL_SOURCE_CHARS,
            sourceKind: 'full_page',
          };
        }
      } else {
        const readable = extractReadableTextFromHtml(page.text, MAX_FULL_SOURCE_CHARS);
        if (readable.length >= 220) {
          const wider = extractReadableTextFromHtml(page.text, MAX_FULL_SOURCE_CHARS + 5000);
          return {
            text: readable,
            totalWords: countWords(readable),
            wasTruncated: wider.length > readable.length + 120,
            sourceKind: 'full_page',
          };
        }
      }
    } catch {
      // Fall through to excerpt fallback
    }
  }

  const fallbackText =
    excerptEs && excerptEs.trim().length >= 80
      ? excerptEs.trim()
      : `${titleEs}. ${excerptEs || 'Este texto presenta ideas clave sobre el tema para estudiantes de español.'}`;
  return {
    text: fallbackText,
    totalWords: countWords(fallbackText),
    wasTruncated: false,
    sourceKind: 'excerpt',
  };
}

export async function buildFreeBilingualExtract(params: {
  sourceText: string;
  originalWordCount?: number;
  wasTruncated?: boolean;
  summaryMode: WebSummaryMode;
  titleEs: string;
  titleFa: string;
  summaryFa: string;
  sourceUrl: string;
  level: 'A1' | 'A2' | 'B1' | 'B2';
  kind: WebLibrarySearchKind;
  disciplineFa?: string;
  disciplineEs?: string;
}): Promise<Record<string, unknown>> {
  const pct = normalizeSummaryPercent(params.summaryMode);
  const esParagraphs =
    pct >= 100
      ? splitSpanishExtractIntoParagraphs(params.sourceText, MAX_FULL_PARAGRAPHS, 500)
      : summarizeSpanishTextExtractively(params.sourceText, pct);

  const safeParagraphs =
    esParagraphs.length > 0
      ? esParagraphs
      : [cleanSnippetText(params.sourceText).slice(0, 600) || params.titleEs];

  const candidateWords = extractCandidateGlossaryWords(safeParagraphs.join(' '), 8);

  const [faTranslations, translatedWords, cleanSummaryFa, cleanTitleFa] = await Promise.all([
    translateSpanishParagraphsBatch(safeParagraphs),
    Promise.all(
      candidateWords.map(async (word) => ({
        word,
        meaningFa: await translateFreeText(word, 'es', 'fa'),
      }))
    ),
    params.summaryFa?.trim() && isGoodPersianTranslation(params.summaryFa)
      ? Promise.resolve(params.summaryFa.trim())
      : translateFreeText(safeParagraphs[0].slice(0, 320), 'es', 'fa'),
    isGoodPersianTranslation(params.titleFa)
      ? Promise.resolve(params.titleFa.trim())
      : translateFreeText(params.titleEs, 'es', 'fa'),
  ]);

  const finalTitleFa = isGoodPersianTranslation(cleanTitleFa) ? cleanTitleFa.trim() : params.titleEs;

  const translatedParagraphs = safeParagraphs.map((es, idx) => ({
    es,
    fa:
      isGoodPersianTranslation(faTranslations[idx])
        ? faTranslations[idx]
        : 'ترجمهٔ فارسی این بند در دسترس نبود.',
    speaker: 'narrator' as const,
  }));

  const readingQuestions = buildFallbackReadingQuestions(
    translatedParagraphs,
    params.titleEs,
    finalTitleFa
  );

  const origWords = params.originalWordCount || countWords(params.sourceText);
  const dispWords = countWords(safeParagraphs.join(' '));

  return {
    titleEs: params.titleEs,
    titleFa: finalTitleFa,
    summaryFa: cleanSummaryFa || params.summaryFa || finalTitleFa,
    disciplineFa:
      params.disciplineFa ||
      (params.kind === 'scientific' ? 'مقاله علمی' : params.kind === 'literary' ? 'ادبیات و نثر' : 'داستان و روایت'),
    disciplineEs:
      params.disciplineEs ||
      (params.kind === 'scientific' ? 'Ciencia' : params.kind === 'literary' ? 'Literatura' : 'Narrativa'),
    sourceUrl: params.sourceUrl,
    paragraphs: translatedParagraphs,
    glossary: translatedWords.filter((g) => isGoodPersianTranslation(g.meaningFa) && g.meaningFa !== g.word),
    readingQuestions,
    summaryMode: pct,
    summaryPercent: pct,
    summaryEngine: pct >= 100 ? 'original' : 'extractive',
    originalWordCount: origWords,
    displayedWordCount: dispWords,
    wasTruncated: Boolean(params.wasTruncated),
  };
}
