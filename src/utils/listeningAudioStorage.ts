const DB_NAME = 'lingua-quest-listening-audio';
const DB_VERSION = 1;
const STORE_NAME = 'tracks';

function openListeningAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('ذخیره‌سازی محلی فایل صوتی در این مرورگر در دسترس نیست.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('بازکردن حافظهٔ صوتی ناموفق بود.'));
  });
}

export async function saveListeningAudioBlob(trackId: string, blob: Blob): Promise<void> {
  const db = await openListeningAudioDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, trackId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('ذخیرهٔ فایل صوتی ناموفق بود.'));
      tx.onabort = () => reject(tx.error || new Error('ذخیرهٔ فایل صوتی لغو شد.'));
    });
  } finally {
    db.close();
  }
}

export async function getListeningAudioBlob(trackId: string): Promise<Blob | null> {
  const db = await openListeningAudioDb();
  try {
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const request = tx.objectStore(STORE_NAME).get(trackId);
      request.onsuccess = () => resolve(request.result instanceof Blob ? request.result : null);
      request.onerror = () => reject(request.error || new Error('خواندن فایل صوتی ناموفق بود.'));
    });
  } finally {
    db.close();
  }
}

export async function deleteListeningAudioBlob(trackId: string): Promise<void> {
  const db = await openListeningAudioDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(trackId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('حذف فایل صوتی ناموفق بود.'));
      tx.onabort = () => reject(tx.error || new Error('حذف فایل صوتی لغو شد.'));
    });
  } finally {
    db.close();
  }
}
