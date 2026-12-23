const DB_NAME = 'linguaquest_picture_images_v1';
const STORE_NAME = 'images';
const CACHE_VERSION = 'v2_fantasy';

const memoryCache = new Map<string, string>();
let dbPromise: Promise<IDBDatabase | null> | null = null;

export function normalizePictureWordKey(wordEs: string): string {
  const cleaned = String(wordEs || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^(el|la|los|las|un|una|unos|unas)\s+/i, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${CACHE_VERSION}_${cleaned || 'word'}`;
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || typeof window.indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function getCachedPictureImage(wordEs: string): Promise<string | null> {
  const key = normalizePictureWordKey(wordEs);
  const mem = memoryCache.get(key);
  if (mem) return mem;

  const db = await openDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const val = typeof req.result === 'string' && req.result.startsWith('data:image/') ? req.result : null;
        if (val) memoryCache.set(key, val);
        resolve(val);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function setCachedPictureImage(wordEs: string, dataUrl: string): Promise<void> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return;
  const key = normalizePictureWordKey(wordEs);
  memoryCache.set(key, dataUrl);

  const db = await openDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(dataUrl, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function clearMemoryPictureCache(): void {
  memoryCache.clear();
}
