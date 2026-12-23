export interface OpenverseImage {
  id: string;
  title: string;
  thumbnail: string;
  imageUrl: string;
  creator: string;
  creatorUrl: string;
  source: string;
  landingUrl: string;
  license: string;
  licenseVersion: string;
  licenseUrl: string;
}

interface OpenverseApiImage {
  id?: unknown; title?: unknown; thumbnail?: unknown; url?: unknown; creator?: unknown;
  creator_url?: unknown; source?: unknown; foreign_landing_url?: unknown; license?: unknown;
  license_version?: unknown; license_url?: unknown; width?: unknown; height?: unknown;
}
interface OpenverseSearchResponse { results?: OpenverseApiImage[]; page_count?: number; page?: number; }
interface CommonsPage {
  pageid?: number; title?: string;
  imageinfo?: Array<{
    thumburl?: string; url?: string; descriptionurl?: string; width?: number; height?: number;
    extmetadata?: Record<string, { value?: string }>;
  }>;
}
interface CommonsSearchResponse {
  query?: { pages?: Record<string, CommonsPage> };
}
interface CachedImageResults {
  savedAt: number; page: number; pageCount: number; images: OpenverseImage[]; seenIds: string[];
}

const OPENVERSE_API = 'https://api.openverse.org/v1/images/';
const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PAGE_SIZE = 20;
const inflight = new Map<string, Promise<OpenverseImage | null>>();
const prefetched = new Map<string, OpenverseImage>();
const allowedLicenses = new Set(['cc0', 'pdm', 'by', 'by-sa']);

function isHttpsUrl(value: unknown): value is string {
  return typeof value === 'string' && /^https:\/\//i.test(value);
}
function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}

export function buildOpenverseSearchUrl(query: string, page = 1): string {
  const params = new URLSearchParams({
    q: query.trim().slice(0, 180), page: String(Math.max(1, Math.floor(page))),
    page_size: String(PAGE_SIZE), license_type: 'commercial', license: 'cc0,pdm,by,by-sa',
    filter_dead: 'true', mature: 'false',
  });
  return OPENVERSE_API + '?' + params.toString();
}

export function buildCommonsSearchUrl(query: string): string {
  const params = new URLSearchParams({
    action: 'query', generator: 'search', gsrsearch: 'filetype:bitmap ' + query.trim().slice(0, 140),
    gsrnamespace: '6', gsrlimit: '50', prop: 'imageinfo', iiprop: 'url|extmetadata',
    iiurlwidth: '640', format: 'json', formatversion: '2', origin: '*',
  });
  return COMMONS_API + '?' + params.toString();
}

const CONCEPT_TERMS: Record<string, string[]> = {
  house: ['house', 'building', 'home', 'residential'], door: ['door', 'doorway', 'entrance'],
  chair: ['chair', 'armchair', 'seat'], lamp: ['lamp', 'lighting', 'light fixture'],
  book: ['book'], pencil: ['pencil'], dog: ['dog'], cat: ['cat'], bird: ['bird'],
  flower: ['flower'], sun: ['sun'], moon: ['moon'], tree: ['tree'], mountain: ['mountain'],
  beach: ['beach'], rain: ['rain'], snow: ['snow'], wind: ['wind'], car: ['car', 'automobile'],
  bicycle: ['bicycle', 'bike'], train: ['train'], airplane: ['airplane', 'aircraft', 'plane'],
  bus: ['bus'], umbrella: ['umbrella'], shirt: ['shirt'], shoe: ['shoe', 'shoes', 'footwear'],
  backpack: ['backpack', 'rucksack'], watch: ['watch', 'wristwatch'],
  smartphone: ['smartphone', 'mobile phone', 'cell phone'], camera: ['camera'], key: ['key'],
  handbag: ['handbag', 'purse', 'bag'], guitar: ['guitar'], palette: ['palette'],
  pills: ['pills', 'tablets', 'medicine'], stethoscope: ['stethoscope'],
};
function getRequiredConceptTerms(query: string): string[] {
  const clean = query.toLowerCase();
  const entry = Object.entries(CONCEPT_TERMS).find(([key]) => clean.includes(key));
  return entry?.[1] || clean.split(/[^a-z]+/).filter((word) => word.length > 3).slice(-2);
}
const CONCEPT_EXCLUSIONS: Record<string, string[]> = {
  house: ['door', 'doorway', 'window', 'room', 'interior', 'furniture'],
  chair: ['wheelchair', 'chairlift'],
  car: ['carpet', 'cartoon'],
};
function matchesConcept(title: string, query: string): boolean {
  const normalized = title.toLowerCase().replace(/[_-]+/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const words = new Set(normalized.split(' '));
  const terms = getRequiredConceptTerms(query);
  const key = Object.keys(CONCEPT_TERMS).find((candidate) => query.toLowerCase().includes(candidate));
  const excluded = key ? CONCEPT_EXCLUSIONS[key] || [] : [];
  const hasConflictingSubject = excluded.some((term) => term.includes(' ') ? normalized.includes(term) : words.has(term));
  // Search engines already rank by the requested concept. Requiring an exact
  // English token in the file title rejects valid photos whose titles are IDs,
  // scientific names, or non-English captions. Keep strong negative filters
  // (e.g. house must not resolve to a door) without discarding all useful hits.
  return !hasConflictingSubject;
}
export function normalizeOpenverseImages(items: OpenverseApiImage[] | undefined, query = ''): OpenverseImage[] {
  if (!Array.isArray(items)) return [];
  const seen = new Set<string>();
  const normalized: OpenverseImage[] = [];
  for (const item of items) {
    const id = typeof item.id === 'string' ? item.id : '';
    const thumbnail = isHttpsUrl(item.thumbnail) ? item.thumbnail : isHttpsUrl(item.url) ? item.url : '';
    const imageUrl = isHttpsUrl(item.url) ? item.url : thumbnail;
    const license = typeof item.license === 'string' ? item.license.toLowerCase() : '';
    if (!id || seen.has(id) || !thumbnail || !imageUrl || !allowedLicenses.has(license)
      || (Number(item.width) || 0) < 360 || (Number(item.height) || 0) < 260
      || (query && !matchesConcept(String(item.title || ''), query))) continue;
    seen.add(id);
    normalized.push({
      id, title: typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'Untitled image',
      thumbnail, imageUrl, creator: typeof item.creator === 'string' ? item.creator : '',
      creatorUrl: isHttpsUrl(item.creator_url) ? item.creator_url : '',
      source: typeof item.source === 'string' ? item.source : 'Openverse',
      landingUrl: isHttpsUrl(item.foreign_landing_url) ? item.foreign_landing_url : imageUrl,
      license, licenseVersion: typeof item.license_version === 'string' ? item.license_version : '',
      licenseUrl: isHttpsUrl(item.license_url) ? item.license_url : '',
    });
  }
  return normalized;
}

export function normalizeCommonsImages(pages: Record<string, CommonsPage> | undefined, query = ''): OpenverseImage[] {
  if (!pages) return [];
  const seen = new Set<string>();
  const results: OpenverseImage[] = [];
  for (const page of Object.values(pages)) {
    const info = page.imageinfo?.[0];
    const meta = info?.extmetadata || {};
    const thumb = info?.thumburl;
    const full = info?.url;
    const licenseName = stripHtml(meta.LicenseShortName?.value || meta.License?.value || '');
    const normalizedLicense = licenseName.toLowerCase().replace(/\s+/g, '');
    const isAllowed = /^(cc0(1\.0)?|publicdomain|pd|ccby([1-4](\.0)?)?|ccby-sa([1-4](\.0)?)?)$/.test(normalizedLicense);
    const id = String(page.pageid || page.title || '');
    if (!id || seen.has(id) || !isAllowed || !isHttpsUrl(thumb) || !isHttpsUrl(full)
      || (info?.width || 0) < 360 || (info?.height || 0) < 260
      || (query && !matchesConcept(page.title || '', query))) continue;
    seen.add(id);
    const creator = stripHtml(meta.Artist?.value || '');
    const licenseUrl = meta.LicenseUrl?.value || '';
    results.push({
      id: 'commons-' + id,
      title: page.title?.replace(/^File:/, '') || 'Wikimedia Commons image',
      thumbnail: thumb, imageUrl: full, creator,
      creatorUrl: '', source: 'Wikimedia Commons',
      landingUrl: isHttpsUrl(info?.descriptionurl) ? info.descriptionurl : full,
      license: licenseName || 'Public domain', licenseVersion: '',
      licenseUrl: isHttpsUrl(licenseUrl) ? licenseUrl : '',
    });
  }
  return results;
}

export function chooseUnseenOpenverseImage(images: OpenverseImage[], seenIds: string[]): OpenverseImage | null {
  const unseen = images.filter((item) => !seenIds.includes(item.id));
  const candidates = unseen.length ? unseen : images;
  if (!candidates.length) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function cacheKey(wordId: string): string { return 'lq_openverse_images_v7_' + wordId; }
function readCache(wordId: string): CachedImageResults | null {
  try {
    const raw = window.localStorage.getItem(cacheKey(wordId));
    if (!raw) return null;
    const cache = JSON.parse(raw) as CachedImageResults;
    if (!cache || !Array.isArray(cache.images) || Date.now() - cache.savedAt > CACHE_TTL_MS) return null;
    return cache;
  } catch { return null; }
}
function writeCache(wordId: string, cache: CachedImageResults): void {
  try { window.localStorage.setItem(cacheKey(wordId), JSON.stringify(cache)); } catch { /* storage is optional */ }
}

async function requestJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch(url, {
      method: 'GET', headers: { Accept: 'application/json' },
      signal: controller.signal, mode: 'cors', credentials: 'omit',
    });
    if (!response.ok) throw new Error('IMAGE_SOURCE_' + response.status);
    return await response.json() as T;
  } finally { window.clearTimeout(timeout); }
}

async function fetchPage(query: string, page: number): Promise<{ images: OpenverseImage[]; pageCount: number }> {
  if (page > 1) {
    const data = await requestJson<OpenverseSearchResponse>(buildOpenverseSearchUrl(query, page));
    return { images: normalizeOpenverseImages(data.results, query), pageCount: Math.max(1, Number(data.page_count) || 1) };
  }
  // Ask both free providers at once. The first provider returning relevant, licensed
  // results wins; a slow or unreachable provider no longer blocks the other one.
  const commonsRequest = requestJson<CommonsSearchResponse>(buildCommonsSearchUrl(query))
    .then((commons) => {
      const images = normalizeCommonsImages(commons.query?.pages, query);
      if (!images.length) throw new Error('NO_RELEVANT_COMMONS_IMAGES');
      return { images, pageCount: 1 };
    });
  const openverseRequest = requestJson<OpenverseSearchResponse>(buildOpenverseSearchUrl(query, 1))
    .then((data) => {
      const images = normalizeOpenverseImages(data.results, query);
      if (!images.length) throw new Error('NO_RELEVANT_OPENVERSE_IMAGES');
      return { images, pageCount: Math.max(1, Number(data.page_count) || 1) };
    });
  try {
    return await Promise.any([commonsRequest, openverseRequest]);
  } catch {
    return { images: [], pageCount: 1 };
  }
}

export async function prefetchOpenverseImage(wordId: string, query: string): Promise<OpenverseImage | null> {
  const ready = prefetched.get(wordId);
  if (ready) return ready;
  const image = await getFreshOpenverseImage(wordId, query);
  if (image) prefetched.set(wordId, image);
  return image;
}

export async function getFreshOpenverseImage(wordId: string, query: string): Promise<OpenverseImage | null> {
  const ready = prefetched.get(wordId);
  if (ready) {
    prefetched.delete(wordId);
    return ready;
  }
  const existing = inflight.get(wordId);
  if (existing) return existing;
  const promise = (async () => {
    let cache = readCache(wordId);
    if (!cache) {
      const first = await fetchPage(query, 1);
      cache = { savedAt: Date.now(), page: 1, pageCount: first.pageCount, images: first.images, seenIds: [] };
    }
    let image = chooseUnseenOpenverseImage(cache.images, cache.seenIds);
    if (!image && cache.page < cache.pageCount) {
      const next = await fetchPage(query, cache.page + 1);
      cache = { savedAt: Date.now(), page: cache.page + 1, pageCount: next.pageCount, images: next.images, seenIds: [] };
      image = chooseUnseenOpenverseImage(cache.images, cache.seenIds);
    }
    if (!image) return null;
    cache.seenIds = [...cache.seenIds, image.id].slice(-Math.max(PAGE_SIZE, cache.images.length));
    cache.savedAt = Date.now();
    writeCache(wordId, cache);
    return image;
  })().catch(() => null).finally(() => inflight.delete(wordId));
  inflight.set(wordId, promise);
  return promise;
}
