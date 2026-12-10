const DB_NAME = 'lingua-quest-story-covers';
const DB_VERSION = 1;
const STORE_NAME = 'covers';

function openCoverDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('ذخیره‌سازی محلی تصویر در این مرورگر در دسترس نیست.'));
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
    request.onerror = () => reject(request.error || new Error('بازکردن حافظهٔ کاورها ناموفق بود.'));
  });
}

export async function saveStoryCoverBlob(storyId: string, blob: Blob): Promise<void> {
  const db = await openCoverDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, storyId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('ذخیرهٔ کاور ناموفق بود.'));
      tx.onabort = () => reject(tx.error || new Error('ذخیرهٔ کاور لغو شد.'));
    });
  } finally {
    db.close();
  }
}

export async function getStoryCoverBlob(storyId: string): Promise<Blob | null> {
  const db = await openCoverDb();
  try {
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const request = tx.objectStore(STORE_NAME).get(storyId);
      request.onsuccess = () => resolve(request.result instanceof Blob ? request.result : null);
      request.onerror = () => reject(request.error || new Error('خواندن کاور ناموفق بود.'));
    });
  } finally {
    db.close();
  }
}


export async function deleteStoryCoverBlob(storyId: string): Promise<void> {
  const db = await openCoverDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(storyId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('حذف کاور ناموفق بود.'));
      tx.onabort = () => reject(tx.error || new Error('حذف کاور لغو شد.'));
    });
  } finally {
    db.close();
  }
}
