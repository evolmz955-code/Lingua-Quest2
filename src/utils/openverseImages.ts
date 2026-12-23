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
  id?: unknown;
  title?: unknown;
  thumbnail?: unknown;
  url?: unknown;
  creator?: unknown;
  creator_url?: unknown;
  source?: unknown;
  foreign_landing_url?: unknown;
  license?: unknown;
  license_version?: unknown;
  license_url?: unknown;
  width?: unknown;
  height?: unknown;
}

interface OpenverseSearchResponse {
  results?: OpenverseApiImage[];
  page_count?: number;
  page?: number;
}

interface CachedImageResults {
  savedAt: number;
  page: number;
  pageCount: number;
  images: OpenverseImage[];
  seenIds: string[];
}

const API_ROOT = 'https://api.openverse.org/v1/images/';
const CACHE_TTL_MS = 12 * 60 * 60 * 1000;
const PAGE_SIZE = 20;
const inflight = new Map<string, Promise<OpenverseImage | null>>();

const allowedLicenses = new Set(['cc0', 'pdm', 'by', 'by-sa']);

function isHttpsUrl(value: unknown): value is string {
  return typeof value === 'string' && /^https:\/\//i.test(value);
}

export function buildOpenverseSearchUrl(query: string, page = 1): string {
  const params = new URLSearchParams({
    q: query.trim().slice(0, 180),
    page: String(Math.max(1, Math.floor(page))),
    page_size: String(PAGE_SIZE),
    license_type: 'commercial',
    license: 'cc0,pdm,by,by-sa',
    filter_dead: 'true',
    mature: 'false',
  });
  return API_ROOT + '?' + params.toString();
}

export function normalizeOpenverseImages(items: OpenverseApiImage[] | undefined): OpenverseImage[] {
  if (!Array.isArray(items)) return [];
  const seen = new Set<string>();
  const normalized: OpenverseImage[] = [];
  for (const item of items) {
    const id = typeof item.id === 'string' ? item.id : '';
    const thumbnail = isHttpsUrl(item.thumbnail) ? item.thumbnail : isHttpsUrl(item.url) ? item.url : '';
    const imageUrl = isHttpsUrl(item.url) ? item.url : thumbnail;
    const license = typeof item.license === 'string' ? item.license.toLowerCase() : '';
    const width = Number(item.width) || 0;
    const height = Number(item.height) || 0;
    if (!id || seen.has(id) || !thumbnail || !imageUrl || !allowedLicenses.has(license) || width < 360 || height < 260) continue;
    seen.add(id);
    normalized.push({
      id,
      title: typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'Untitled image',
      thumbnail,
      imageUrl,
      creator: typeof item.creator === 'string' ? item.creator : '',
      creatorUrl: isHttpsUrl(item.creator_url) ? item.creator_url : '',
      source: typeof item.source === 'string' ? item.source : 'Openverse',
      landingUrl: isHttpsUrl(item.foreign_landing_url) ? item.foreign_landing_url : imageUrl,
      license,
      licenseVersion: typeof item.license_version === 'string' ? item.license_version : '',
      licenseUrl: isHttpsUrl(item.license_url) ? item.license_url : '',
    });
  }
  return normalized;
}

export function chooseUnseenOpenverseImage(images: OpenverseImage[], seenIds: string[]): OpenverseImage | null {
  const unseen = images.filter((item) => !seenIds.includes(item.id));
  const candidates = unseen.length ? unseen : images;
  if (!candidates.length) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function cacheKey(wordId: string): string {
  return 'lq_openverse_images_v1_' + wordId;
}

function readCache(wordId: string): CachedImageResults | null {
  try {
    const raw = window.localStorage.getItem(cacheKey(wordId));
    if (!raw) return null;
    const cache = JSON.parse(raw) as CachedImageResults;
    if (!cache || !Array.isArray(cache.images) || Date.now() - cache.savedAt > CACHE_TTL_MS) return null;
    return cache;
  } catch {
    return null;
  }
}

function writeCache(wordId: string, cache: CachedImageResults): void {
  try {
    window.localStorage.setItem(cacheKey(wordId), JSON.stringify(cache));
  } catch {
    // The game still works if browser storage is disabled or full.
  }
}

async function fetchPage(query: string, page: number): Promise<{ images: OpenverseImage[]; pageCount: number }> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(buildOpenverseSearchUrl(query, page), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      mode: 'cors',
      credentials: 'omit',
    });
    if (!response.ok) {
      if (response.status === 429) throw new Error('OPENVERSE_RATE_LIMIT');
      throw new Error('OPENVERSE_REQUEST_FAILED');
    }
    const data = await response.json() as OpenverseSearchResponse;
    return {
      images: normalizeOpenverseImages(data.results),
      pageCount: Math.max(1, Number(data.page_count) || 1),
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function getFreshOpenverseImage(wordId: string, query: string): Promise<OpenverseImage | null> {
  const existing = inflight.get(wordId);
  if (existing) return existing;

  const promise = (async () => {
    let cache = readCache(wordId);
    if (!cache) {
      const first = await fetchPage(query, 1);
      cache = {
        savedAt: Date.now(),
        page: 1,
        pageCount: first.pageCount,
        images: first.images,
        seenIds: [],
      };
    }

    let image = chooseUnseenOpenverseImage(cache.images, cache.seenIds);
    if (!image && cache.page < cache.pageCount) {
      const next = await fetchPage(query, cache.page + 1);
      cache = {
        savedAt: Date.now(),
        page: cache.page + 1,
        pageCount: next.pageCount,
        images: next.images,
        seenIds: [],
      };
      image = chooseUnseenOpenverseImage(cache.images, cache.seenIds);
    }

    if (!image) return null;
    cache.seenIds = [...cache.seenIds, image.id].slice(-PAGE_SIZE);
    cache.savedAt = Date.now();
    writeCache(wordId, cache);
    return image;
  })().catch(() => null).finally(() => inflight.delete(wordId));

  inflight.set(wordId, promise);
  return promise;
}
