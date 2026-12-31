import { createPiperPhonemize } from './piperPhonemize.js';

const HF_BASE = 'https://huggingface.co/diffusionstudio/piper-voices/resolve/main';
const ONNX_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/1.18.0/';
const WASM_BASE = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';
const ORT_WASM_JS_URLS = [
  `${ONNX_BASE}ort.wasm.min.js`,
  'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/ort.wasm.min.js',
] as const;

const PATH_MAP = {
  'es_ES-davefx-medium': 'es/es_ES/davefx/medium/es_ES-davefx-medium.onnx',
  'es_ES-sharvard-medium': 'es/es_ES/sharvard/medium/es_ES-sharvard-medium.onnx',
} as const;

interface OrtTensor {
  data: Float32Array | BigInt64Array | Int32Array | Uint8Array;
}

interface OrtInferenceSession {
  run(feeds: Record<string, OrtTensor>): Promise<Record<string, OrtTensor>>;
  release?: () => Promise<void>;
}

interface OrtRuntime {
  env: {
    wasm: {
      numThreads: number;
      proxy: boolean;
      wasmPaths: Record<string, string>;
    };
  };
  Tensor: new (
    type: string,
    data: BigInt64Array | Float32Array | Int32Array | Uint8Array,
    dims?: number[]
  ) => OrtTensor;
  InferenceSession: {
    create(buffer: ArrayBuffer): Promise<OrtInferenceSession>;
  };
}

export type VoiceGender = 'male' | 'female';

export const OFFLINE_MALE_VOICE_ID = 'offline-male';
export const OFFLINE_FEMALE_VOICE_ID = 'offline-female';

export const OFFLINE_PIPER_MALE_MODEL = 'es_ES-davefx-medium' as const;
export const OFFLINE_PIPER_FEMALE_MODEL = 'es_ES-sharvard-medium' as const;
export const OFFLINE_PIPER_PERSIAN_MODEL = 'fa_IR-amir-medium' as const;

const OFFLINE_DB_NAME = 'lq_offline_voices_v1';
const OFFLINE_DB_VERSION = 1;
const ASSETS_STORE = 'assets';
const CLIPS_STORE = 'clips';
const MAX_CACHED_CLIPS = 50;
const MAX_CACHED_CLIP_BASE64_CHARS = 24 * 1024 * 1024;

const ASSET_KEYS = {
  maleOnnx: `${OFFLINE_PIPER_MALE_MODEL}.onnx`,
  maleConfig: `${OFFLINE_PIPER_MALE_MODEL}.onnx.json`,
  femaleOnnx: `${OFFLINE_PIPER_FEMALE_MODEL}.onnx`,
  femaleConfig: `${OFFLINE_PIPER_FEMALE_MODEL}.onnx.json`,
  faOnnx: `${OFFLINE_PIPER_PERSIAN_MODEL}.onnx`,
  faConfig: `${OFFLINE_PIPER_PERSIAN_MODEL}.onnx.json`,
  phonemizeWasm: 'piper_phonemize.wasm',
  phonemizeData: 'piper_phonemize.data',
  ortJs: 'ort.wasm.min.js',
  ortSimdWasm: 'ort-wasm-simd.wasm',
  ortFallbackWasm: 'ort-wasm.wasm',
} as const;

export interface OfflineVoicePackStatus {
  ready: boolean;
  maleReady: boolean;
  femaleReady: boolean;
  runtimeReady: boolean;
  cachedClipsCount: number;
  downloading: boolean;
  progress: number;
  stageLabel: string;
  error: string | null;
}

export interface CachedAudioEntry {
  audioBase64: string;
  mimeType: string;
  gender?: VoiceGender;
}

interface StoredClipRecord {
  key: string;
  textNorm: string;
  gender: VoiceGender;
  audioBase64: string;
  mimeType: string;
  updatedAt: number;
}

interface PiperVoiceConfig {
  audio: { sample_rate: number };
  espeak: { voice: string };
  inference: {
    noise_scale: number;
    length_scale: number;
    noise_w: number;
  };
  speaker_id_map?: Record<string, number>;
  phoneme_id_map?: Record<string, number[]>;
}

const initialStatus: OfflineVoicePackStatus = {
  ready: false,
  maleReady: false,
  femaleReady: false,
  runtimeReady: false,
  cachedClipsCount: 0,
  downloading: false,
  progress: 0,
  stageLabel: '',
  error: null,
};

let currentStatus: OfflineVoicePackStatus = { ...initialStatus };
const statusListeners = new Set<(status: OfflineVoicePackStatus) => void>();
let activeDownloadPromise: Promise<OfflineVoicePackStatus> | null = null;

// In-memory runtime caches so repeated offline utterances synthesize quickly
const cachedBlobUrls = new Map<string, string>();
let ortLoadPromise: Promise<OrtRuntime> | null = null;
const loadedSessions = new Map<
  string,
  {
    ort: OrtRuntime;
    session: OrtInferenceSession;
    config: PiperVoiceConfig;
  }
>();

function emitStatus(patch: Partial<OfflineVoicePackStatus>): OfflineVoicePackStatus {
  currentStatus = { ...currentStatus, ...patch };
  statusListeners.forEach((listener) => {
    try {
      listener(currentStatus);
    } catch {
      // ignore UI listener errors
    }
  });
  return currentStatus;
}

const ALL_MALE_VOICE_NAMES = new Set([
  'puck',
  'charon',
  'fenrir',
  'orus',
  'algenib',
  'umbriel',
  'schedar',
  'iapetus',
  OFFLINE_MALE_VOICE_ID,
  'male',
]);

export function resolveVoiceGender(voiceName?: string): VoiceGender {
  const norm = (voiceName || '').trim().toLowerCase();
  if (
    ALL_MALE_VOICE_NAMES.has(norm) ||
    norm.includes('offline-male') ||
    norm.includes('davefx') ||
    norm.includes('carlfm') ||
    norm.includes('mateo') ||
    norm.includes('carlos')
  ) {
    return 'male';
  }
  return 'female';
}

export function isExplicitOfflineVoice(voiceName?: string): boolean {
  const norm = (voiceName || '').trim().toLowerCase();
  return norm === OFFLINE_MALE_VOICE_ID || norm === OFFLINE_FEMALE_VOICE_ID;
}

export function pickGenderedSpeechVoice<T extends { name: string; lang: string }>(
  voices: T[],
  gender: VoiceGender,
  sameGenderRank = 0
): T | null {
  const pool = voices.filter((v) => {
    const norm = (v.lang || '').replace('_', '-').toLowerCase();
    return norm === 'es-es' || norm.startsWith('es-es-');
  });
  if (pool.length === 0) return null;

  const malePattern =
    /\b(jorge|pablo|álvaro|alvaro|enrique|carlos|mateo|diego|antonio|pedro|javier|raúl|raul|miguel|manuel|sergio|francisco|dave|male|hombre|varón|david|hugo|álonso|alonso)\b/i;
  const femalePattern =
    /\b(mónica|monica|lucía|lucia|helena|elena|laura|marisol|conchita|sofía|sofia|sabina|paloma|paula|carmen|inés|ines|elvira|estrella|isabel|female|mujer|ana|marta)\b/i;

  const pickAt = (candidates: T[]) =>
    candidates.length > 0 ? candidates[Math.abs(sameGenderRank) % candidates.length] : null;

  if (gender === 'male') {
    const matchedMales = pool.filter((v) => malePattern.test(v.name));
    if (matchedMales.length > 0) return pickAt(matchedMales);
    const nonFemales = pool.filter((v) => !femalePattern.test(v.name));
    if (nonFemales.length > 0) return pickAt(nonFemales);
    return pool[(1 + Math.abs(sameGenderRank)) % pool.length];
  }

  const matchedFemales = pool.filter((v) => femalePattern.test(v.name));
  if (matchedFemales.length > 0) return pickAt(matchedFemales);
  const nonMales = pool.filter((v) => !malePattern.test(v.name));
  if (nonMales.length > 0) return pickAt(nonMales);
  return pickAt(pool);
}

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openOfflineDb(): Promise<IDBDatabase | null> {
  if (!hasIndexedDb()) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(OFFLINE_DB_NAME, OFFLINE_DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(ASSETS_STORE)) {
          db.createObjectStore(ASSETS_STORE);
        }
        if (!db.objectStoreNames.contains(CLIPS_STORE)) {
          db.createObjectStore(CLIPS_STORE, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGetAsset(key: string): Promise<Blob | null> {
  const db = await openOfflineDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(ASSETS_STORE, 'readonly');
      const req = tx.objectStore(ASSETS_STORE).get(key);
      req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbHasAsset(key: string): Promise<boolean> {
  const db = await openOfflineDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(ASSETS_STORE, 'readonly');
      const req = tx.objectStore(ASSETS_STORE).count(key);
      req.onsuccess = () => resolve((req.result || 0) > 0);
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function idbPutAsset(key: string, blob: Blob): Promise<boolean> {
  const db = await openOfflineDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(ASSETS_STORE, 'readwrite');
      tx.objectStore(ASSETS_STORE).put(blob, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function idbClearAssets(): Promise<void> {
  const db = await openOfflineDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(ASSETS_STORE, 'readwrite');
      tx.objectStore(ASSETS_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function idbClearFemaleClips(): Promise<void> {
  const db = await openOfflineDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(CLIPS_STORE, 'readwrite');
      const store = tx.objectStore(CLIPS_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const all = (req.result as StoredClipRecord[]) || [];
        for (const item of all) {
          if (item.gender === 'female' && item.key.startsWith('es-ES-offline::female::')) {
            store.delete(item.key);
          }
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function idbCountClips(): Promise<number> {
  const db = await openOfflineDb();
  if (!db) return 0;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(CLIPS_STORE, 'readonly');
      const req = tx.objectStore(CLIPS_STORE).count();
      req.onsuccess = () => resolve(req.result || 0);
      req.onerror = () => resolve(0);
    } catch {
      resolve(0);
    }
  });
}

export async function getPersistedAudioClip(
  cacheKey: string,
  fallbackText?: string,
  fallbackGender?: VoiceGender
): Promise<CachedAudioEntry | null> {
  const db = await openOfflineDb();
  if (!db) return null;

  const exact = await new Promise<StoredClipRecord | null>((resolve) => {
    try {
      const tx = db.transaction(CLIPS_STORE, 'readonly');
      const req = tx.objectStore(CLIPS_STORE).get(cacheKey);
      req.onsuccess = () => resolve((req.result as StoredClipRecord) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  if (exact?.audioBase64) {
    return {
      audioBase64: exact.audioBase64,
      mimeType: exact.mimeType,
      gender: exact.gender,
    };
  }

  if (fallbackText && fallbackGender) {
    const norm = fallbackText.trim().toLowerCase();
    const matched = await new Promise<StoredClipRecord | null>((resolve) => {
      try {
        const tx = db.transaction(CLIPS_STORE, 'readonly');
        const req = tx.objectStore(CLIPS_STORE).getAll();
        req.onsuccess = () => {
          const all = (req.result as StoredClipRecord[]) || [];
          const found = all.find((r) => r.textNorm === norm && r.gender === fallbackGender);
          resolve(found || null);
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });

    if (matched?.audioBase64) {
      return {
        audioBase64: matched.audioBase64,
        mimeType: matched.mimeType,
        gender: matched.gender,
      };
    }
  }

  return null;
}

export async function persistAudioClip(params: {
  cacheKey: string;
  text: string;
  gender: VoiceGender;
  audioBase64: string;
  mimeType: string;
}): Promise<void> {
  const db = await openOfflineDb();
  if (!db) return;

  const record: StoredClipRecord = {
    key: params.cacheKey,
    textNorm: params.text.trim().toLowerCase(),
    gender: params.gender,
    audioBase64: params.audioBase64,
    mimeType: params.mimeType || 'audio/wav',
    updatedAt: Date.now(),
  };

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(CLIPS_STORE, 'readwrite');
      const store = tx.objectStore(CLIPS_STORE);
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });

  // Bound persistent audio cache by both entry count and encoded size.
  // This prevents a few long clips from exhausting the WebView's storage quota.
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(CLIPS_STORE, 'readwrite');
      const store = tx.objectStore(CLIPS_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const all = ((req.result as StoredClipRecord[]) || []).sort(
          (a, b) => a.updatedAt - b.updatedAt
        );
        let totalChars = all.reduce((sum, item) => sum + item.audioBase64.length, 0);
        while (
          all.length > MAX_CACHED_CLIPS ||
          totalChars > MAX_CACHED_CLIP_BASE64_CHARS
        ) {
          const oldest = all.shift();
          if (!oldest) break;
          totalChars -= oldest.audioBase64.length;
          store.delete(oldest.key);
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore cleanup error
  }

  const cachedClipsCount = await idbCountClips();
  emitStatus({ cachedClipsCount });
}

export async function refreshOfflineVoiceStatus(): Promise<OfflineVoicePackStatus> {
  if (!hasIndexedDb()) {
    return emitStatus({
      ready: false,
      maleReady: false,
      femaleReady: false,
      runtimeReady: false,
      cachedClipsCount: 0,
    });
  }

  const [
    maleOnnx,
    maleCfg,
    femaleOnnx,
    femaleCfg,
    phWasm,
    phData,
    ortSimd,
    ortFallback,
    cachedClipsCount,
  ] = await Promise.all([
    idbHasAsset(ASSET_KEYS.maleOnnx),
    idbHasAsset(ASSET_KEYS.maleConfig),
    idbHasAsset(ASSET_KEYS.femaleOnnx),
    idbHasAsset(ASSET_KEYS.femaleConfig),
    idbHasAsset(ASSET_KEYS.phonemizeWasm),
    idbHasAsset(ASSET_KEYS.phonemizeData),
    idbHasAsset(ASSET_KEYS.ortSimdWasm),
    idbHasAsset(ASSET_KEYS.ortFallbackWasm),
    idbCountClips(),
  ]);

  const runtimeReady = phWasm && phData && (ortSimd || ortFallback);
  const maleReady = maleOnnx && maleCfg && runtimeReady;
  const femaleReady = femaleOnnx && femaleCfg && runtimeReady;

  if (!femaleReady) {
    await idbClearFemaleClips();
  }

  return emitStatus({
    maleReady,
    femaleReady,
    runtimeReady,
    ready: maleReady && femaleReady,
    cachedClipsCount: femaleReady ? cachedClipsCount : await idbCountClips(),
  });
}

export function getOfflineVoiceStatus(): OfflineVoicePackStatus {
  return currentStatus;
}

export function subscribeOfflineVoiceStatus(
  listener: (status: OfflineVoicePackStatus) => void
): () => void {
  statusListeners.add(listener);
  listener(currentStatus);
  if (hasIndexedDb() && !currentStatus.downloading) {
    void refreshOfflineVoiceStatus();
  }
  return () => {
    statusListeners.delete(listener);
  };
}

function getAssetUrl(key: string): string {
  switch (key) {
    case ASSET_KEYS.maleOnnx:
      return `${HF_BASE}/${PATH_MAP[OFFLINE_PIPER_MALE_MODEL]}`;
    case ASSET_KEYS.maleConfig:
      return `${HF_BASE}/${PATH_MAP[OFFLINE_PIPER_MALE_MODEL]}.json`;
    case ASSET_KEYS.femaleOnnx:
      return `${HF_BASE}/${PATH_MAP[OFFLINE_PIPER_FEMALE_MODEL]}`;
    case ASSET_KEYS.femaleConfig:
      return `${HF_BASE}/${PATH_MAP[OFFLINE_PIPER_FEMALE_MODEL]}.json`;
    case ASSET_KEYS.faOnnx:
      return `${HF_BASE}/fa/fa_IR/amir/medium/fa_IR-amir-medium.onnx`;
    case ASSET_KEYS.faConfig:
      return `${HF_BASE}/fa/fa_IR/amir/medium/fa_IR-amir-medium.onnx.json`;
    case ASSET_KEYS.phonemizeWasm:
      return `${WASM_BASE}.wasm`;
    case ASSET_KEYS.phonemizeData:
      return `${WASM_BASE}.data`;
    case ASSET_KEYS.ortJs:
      return ORT_WASM_JS_URLS[0];
    case ASSET_KEYS.ortSimdWasm:
      return `${ONNX_BASE}ort-wasm-simd.wasm`;
    case ASSET_KEYS.ortFallbackWasm:
      return `${ONNX_BASE}ort-wasm.wasm`;
    default:
      throw new Error(`Unknown offline voice asset: ${key}`);
  }
}

function loadScriptFromUrl(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('محیط مرورگر برای اجرای موتور صوتی در دسترس نیست.'));
      return;
    }
    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error('بارگذاری موتور پردازش گفتار انجام نشد.'));
    };
    document.head.appendChild(script);
  });
}

async function loadOnnxRuntimeWeb(allowFetchIfOnline: boolean): Promise<OrtRuntime> {
  const win = typeof window !== 'undefined' ? (window as unknown as { ort?: OrtRuntime }) : null;
  if (win?.ort && typeof win.ort.InferenceSession?.create === 'function') {
    return win.ort;
  }

  if (ortLoadPromise) {
    return ortLoadPromise;
  }

  ortLoadPromise = (async () => {
    const canFetchFromNetwork =
      allowFetchIfOnline || (typeof navigator === 'undefined' || navigator.onLine !== false);
    let blob = await idbGetAsset(ASSET_KEYS.ortJs);
    if ((!blob || blob.size === 0) && canFetchFromNetwork) {
      for (const candidateUrl of ORT_WASM_JS_URLS) {
        try {
          const downloaded = await fetchBlobWithProgress(candidateUrl, 'application/javascript');
          if (downloaded.size > 0) {
            blob = downloaded;
            await idbPutAsset(ASSET_KEYS.ortJs, downloaded);
            break;
          }
        } catch {
          // Try next CDN URL
        }
      }
    }

    if (blob && blob.size > 0) {
      const objectUrl = URL.createObjectURL(blob);
      try {
        await loadScriptFromUrl(objectUrl);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    } else if (canFetchFromNetwork) {
      let loaded = false;
      for (const candidateUrl of ORT_WASM_JS_URLS) {
        try {
          await loadScriptFromUrl(candidateUrl);
          loaded = true;
          break;
        } catch {
          // Try next CDN URL
        }
      }
      if (!loaded) {
        throw new Error('بارگذاری موتور پردازش گفتار از شبکه ناموفق بود.');
      }
    } else {
      throw new Error('موتور پردازش گفتار آفلاین هنوز ذخیره نشده است.');
    }

    const ort = (window as unknown as { ort?: OrtRuntime }).ort;
    if (!ort || typeof ort.InferenceSession?.create !== 'function') {
      throw new Error('موتور پردازش گفتار پس از بارگذاری مقداردهی نشد.');
    }
    return ort;
  })().finally(() => {
    ortLoadPromise = null;
  });

  return ortLoadPromise;
}

async function fetchBlobWithProgress(
  url: string,
  mimeType: string,
  onChunk?: (loadedBytes: number, totalBytes: number) => void
): Promise<Blob> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`خطا در دانلود فایل صوتی (${res.status})`);
  }
  const totalBytes = Number(res.headers.get('Content-Length') || 0);
  const reader = res.body?.getReader();
  if (!reader) {
    const buf = await res.arrayBuffer();
    onChunk?.(buf.byteLength, totalBytes || buf.byteLength);
    return new Blob([buf], { type: mimeType });
  }

  const chunks: Uint8Array[] = [];
  let loaded = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      loaded += value.length;
      onChunk?.(loaded, totalBytes);
    }
  }
  return new Blob(chunks as BlobPart[], { type: res.headers.get('Content-Type') || mimeType });
}

async function ensureAsset(
  key: string,
  mimeType: string,
  allowFetch: boolean,
  onChunk?: (loadedBytes: number, totalBytes: number) => void
): Promise<Blob> {
  const existing = await idbGetAsset(key);
  if (existing && existing.size > 0) return existing;

  if (!allowFetch || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    throw new Error('بسته صدای آفلاین هنوز ذخیره نشده است.');
  }

  const downloaded = await fetchBlobWithProgress(getAssetUrl(key), mimeType, onChunk);
  const stored = await idbPutAsset(key, downloaded);
  if (!stored) {
    throw new Error('فضای ذخیره‌سازی دستگاه کافی نیست یا IndexedDB اجازهٔ ذخیرهٔ بستهٔ صدا را نداد. فضای دستگاه را آزاد کن و دوباره تلاش کن.');
  }
  const verified = await idbGetAsset(key);
  if (!verified || verified.size !== downloaded.size) {
    throw new Error('ذخیرهٔ بستهٔ صدای آفلاین کامل نشد. دوباره دانلود کن.');
  }
  return verified;
}

async function getLocalBlobUrl(key: string, mimeType: string, allowFetch: boolean): Promise<string> {
  const existingUrl = cachedBlobUrls.get(key);
  if (existingUrl) return existingUrl;
  const blob = await ensureAsset(key, mimeType, allowFetch);
  const url = URL.createObjectURL(blob);
  cachedBlobUrls.set(key, url);
  return url;
}

export async function downloadOfflineVoicePack(): Promise<OfflineVoicePackStatus> {
  if (activeDownloadPromise) return activeDownloadPromise;

  activeDownloadPromise = (async () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return emitStatus({
        downloading: false,
        error: 'برای دانلود اولیه بسته صدای آفلاین، اتصال اینترنت لازم است.',
      });
    }

    emitStatus({
      downloading: true,
      progress: 2,
      stageLabel: 'آماده‌سازی هسته پردازش گفتار...',
      error: null,
    });

    try {
      const steps: Array<{
        key: string;
        mime: string;
        weightStart: number;
        weightEnd: number;
        label: string;
      }> = [
        {
          key: ASSET_KEYS.ortJs,
          mime: 'application/javascript',
          weightStart: 2,
          weightEnd: 4,
          label: 'دریافت هسته اجرایی صدا...',
        },
        {
          key: ASSET_KEYS.ortSimdWasm,
          mime: 'application/wasm',
          weightStart: 4,
          weightEnd: 10,
          label: 'دریافت موتور صوتی آفلاین...',
        },
        {
          key: ASSET_KEYS.ortFallbackWasm,
          mime: 'application/wasm',
          weightStart: 10,
          weightEnd: 16,
          label: 'دریافت موتور پشتیبان آفلاین...',
        },
        {
          key: ASSET_KEYS.phonemizeWasm,
          mime: 'application/wasm',
          weightStart: 16,
          weightEnd: 20,
          label: 'دریافت مبدل آوایی اسپانیایی...',
        },
        {
          key: ASSET_KEYS.phonemizeData,
          mime: 'application/octet-stream',
          weightStart: 20,
          weightEnd: 28,
          label: 'دریافت واژه‌نامه تلفظ کاستیلی...',
        },
        {
          key: ASSET_KEYS.femaleConfig,
          mime: 'application/json',
          weightStart: 28,
          weightEnd: 30,
          label: 'تنظیم صدای طبیعی زن (Elena)...',
        },
        {
          key: ASSET_KEYS.femaleOnnx,
          mime: 'application/octet-stream',
          weightStart: 30,
          weightEnd: 65,
          label: 'دانلود صدای طبیعی زن اسپانیایی (Elena)...',
        },
        {
          key: ASSET_KEYS.maleConfig,
          mime: 'application/json',
          weightStart: 65,
          weightEnd: 67,
          label: 'تنظیم صدای طبیعی مرد (Mateo)...',
        },
        {
          key: ASSET_KEYS.maleOnnx,
          mime: 'application/octet-stream',
          weightStart: 67,
          weightEnd: 99,
          label: 'دانلود صدای طبیعی مرد اسپانیایی (Mateo)...',
        },
      ];

      for (const step of steps) {
        emitStatus({ stageLabel: step.label, progress: step.weightStart });
        await ensureAsset(step.key, step.mime, true, (loaded, total) => {
          const ratio = total > 0 ? Math.min(1, loaded / total) : 0.5;
          const pct = Math.round(step.weightStart + (step.weightEnd - step.weightStart) * ratio);
          emitStatus({ progress: pct });
        });
        emitStatus({ progress: step.weightEnd });
      }

      await idbClearFemaleClips();
      const refreshed = await refreshOfflineVoiceStatus();
      if (!refreshed.maleReady || !refreshed.femaleReady) {
        throw new Error('فایل‌های صدا دانلود شدند، اما بسته در حافظهٔ دستگاه کامل ذخیره نشده است. دانلود را دوباره انجام بده.');
      }
      return emitStatus({
        ...refreshed,
        downloading: false,
        progress: 100,
        stageLabel: 'صداهای طبیعی مرد و زن آفلاین آماده هستند.',
        error: null,
      });
    } catch (err) {
      const message =
        err instanceof Error && err.message.trim()
          ? err.message
          : 'دانلود صداهای آفلاین با خطا مواجه شد.';
      return emitStatus({
        downloading: false,
        progress: 0,
        stageLabel: '',
        error: message,
      });
    } finally {
      activeDownloadPromise = null;
    }
  })();

  return activeDownloadPromise;
}

export async function removeOfflineVoicePack(): Promise<OfflineVoicePackStatus> {
  for (const [, url] of cachedBlobUrls) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }
  cachedBlobUrls.clear();
  for (const [, entry] of loadedSessions) {
    try {
      await (entry.session as unknown as { release?: () => Promise<void> }).release?.();
    } catch {
      // ignore
    }
  }
  loadedSessions.clear();
  await idbClearAssets();
  const refreshed = await refreshOfflineVoiceStatus();
  return emitStatus({
    ...refreshed,
    progress: 0,
    stageLabel: '',
    error: null,
  });
}

function encodeWavArrayBuffer(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 32768 : s * 32767, true);
    offset += 2;
  }
  return buffer;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

async function getSessionForGender(
  gender: VoiceGender,
  allowFetchIfOnline: boolean
): Promise<{
  ort: OrtRuntime;
  session: OrtInferenceSession;
  config: PiperVoiceConfig;
}> {
  const cached = loadedSessions.get(gender);
  if (cached) return cached;

  const otherKeys = Array.from(loadedSessions.keys()).filter((k) => k !== gender);
  for (const otherKey of otherKeys) {
    const otherSession = loadedSessions.get(otherKey);
    if (otherSession) {
      try {
        await otherSession.session.release?.();
      } catch {
        // Continue
      }
      loadedSessions.delete(otherKey);
    }
  }

  const modelKey = gender === 'male' ? ASSET_KEYS.maleOnnx : ASSET_KEYS.femaleOnnx;
  const configKey = gender === 'male' ? ASSET_KEYS.maleConfig : ASSET_KEYS.femaleConfig;

  const [ort, ortSimdUrl, ortFallbackUrl, configBlob, modelBlob] = await Promise.all([
    loadOnnxRuntimeWeb(allowFetchIfOnline),
    getLocalBlobUrl(ASSET_KEYS.ortSimdWasm, 'application/wasm', allowFetchIfOnline),
    getLocalBlobUrl(ASSET_KEYS.ortFallbackWasm, 'application/wasm', allowFetchIfOnline).catch(
      async () => getLocalBlobUrl(ASSET_KEYS.ortSimdWasm, 'application/wasm', allowFetchIfOnline)
    ),
    ensureAsset(configKey, 'application/json', allowFetchIfOnline),
    ensureAsset(modelKey, 'application/octet-stream', allowFetchIfOnline),
  ]);

  // Run single-threaded WASM cleanly inside iframe sandboxes without requiring COOP/COEP headers
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = false;
  ort.env.wasm.wasmPaths = {
    'ort-wasm.wasm': ortFallbackUrl,
    'ort-wasm-simd.wasm': ortSimdUrl,
  };

  const config = JSON.parse(await configBlob.text()) as PiperVoiceConfig;
  const modelBuffer = await modelBlob.arrayBuffer();
  const session = await ort.InferenceSession.create(modelBuffer);

  const entry = { ort, session, config };
  loadedSessions.set(gender, entry);
  return entry;
}

export async function isNeuralOfflineModelReady(gender: VoiceGender): Promise<boolean> {
  const status = await refreshOfflineVoiceStatus();
  return gender === 'male' ? status.maleReady : status.femaleReady;
}

export async function synthesizeOfflineNeuralWav(
  text: string,
  gender: VoiceGender,
  options?: { allowFetchIfOnline?: boolean }
): Promise<{ audioBase64: string; mimeType: string }> {
  const cleaned = text.trim();
  if (!cleaned) {
    throw new Error('متن خالی است.');
  }
  if (cleaned.length > 200) {
    throw new Error('برای جلوگیری از مصرف بیش از حد حافظه، متن صدای آفلاین باید به بخش‌های کوتاه‌تر تقسیم شود.');
  }

  const allowFetchIfOnline = Boolean(options?.allowFetchIfOnline);
  const [{ ort, session, config }, phWasmUrl, phDataUrl] = await Promise.all([
    getSessionForGender(gender, allowFetchIfOnline),
    getLocalBlobUrl(ASSET_KEYS.phonemizeWasm, 'application/wasm', allowFetchIfOnline),
    getLocalBlobUrl(ASSET_KEYS.phonemizeData, 'application/octet-stream', allowFetchIfOnline),
  ]);

  const lines = cleaned
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({ text: line }));
  const payload = JSON.stringify(lines.length > 0 ? lines : [{ text: cleaned }]);

  const phonemeIds: number[] = [];
  const phonemeMap = config.phoneme_id_map;
  const bosId = phonemeMap?.['^']?.[0] ?? 1;
  const eosId = phonemeMap?.['$']?.[0] ?? 2;
  const padId = phonemeMap?.['_']?.[0] ?? 0;

  const mod = await createPiperPhonemize({
    print: (line: string) => {
      try {
        const parsed = JSON.parse(line) as { phoneme_ids?: number[]; phonemes?: string[] };
        let ids: number[] = [];
        if (phonemeMap && Array.isArray(parsed.phonemes) && parsed.phonemes.length > 0) {
          ids.push(bosId);
          for (const sym of parsed.phonemes) {
            const mapped = phonemeMap[sym];
            if (Array.isArray(mapped) && mapped.length > 0) {
              ids.push(...mapped, padId);
            }
          }
          ids.push(eosId);
        } else if (Array.isArray(parsed.phoneme_ids) && parsed.phoneme_ids.length > 0) {
          ids = parsed.phoneme_ids;
        }
        if (ids.length > 0) {
          if (phonemeIds.length > 0) {
            phonemeIds.push(padId, padId);
          }
          phonemeIds.push(...ids);
        }
      } catch {
        // ignore non-json stdout
      }
    },
    printErr: () => {
      // suppress espeak stderr noise
    },
    locateFile: (file: string) => {
      if (file.endsWith('.wasm')) return phWasmUrl;
      if (file.endsWith('.data')) return phDataUrl;
      return file;
    },
  });

  mod.callMain([
    '-l',
    config.espeak?.voice || 'es',
    '--input',
    payload,
    '--espeak_data',
    '/espeak-ng-data',
  ]);

  if (phonemeIds.length === 0) {
    throw new Error('تبدیل آوایی متن برای صدای آفلاین انجام نشد.');
  }

  const bigIds = BigInt64Array.from(phonemeIds.map((id) => BigInt(id)));
  const feeds: Record<string, OrtTensor> = {
    input: new ort.Tensor('int64', bigIds, [1, bigIds.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(bigIds.length)])),
    scales: new ort.Tensor(
      'float32',
      new Float32Array([
        config.inference?.noise_scale ?? 0.667,
        config.inference?.length_scale ?? 1.0,
        config.inference?.noise_w ?? 0.8,
      ])
    ),
  };

  if (config.speaker_id_map && Object.keys(config.speaker_id_map).length > 0) {
    const sidValue =
      gender === 'female' && typeof config.speaker_id_map.F === 'number'
        ? config.speaker_id_map.F
        : gender === 'male' && typeof config.speaker_id_map.M === 'number'
          ? config.speaker_id_map.M
          : (Object.values(config.speaker_id_map)[0] ?? 0);
    feeds.sid = new ort.Tensor('int64', BigInt64Array.from([BigInt(sidValue)]));
  }

  const result = await session.run(feeds);
  const rawSamples = result.output.data as Float32Array;
  const sampleRate = config.audio?.sample_rate || 22050;
  const wavBuffer = encodeWavArrayBuffer(rawSamples, sampleRate);
  const audioBase64 = arrayBufferToBase64(wavBuffer);

  return {
    audioBase64,
    mimeType: 'audio/wav',
  };
}

export async function synthesizeOfflinePersianWav(
  text: string
): Promise<{ audioBase64: string; mimeType: string }> {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    throw new Error('متن فارسی خالی است.');
  }

  let entry = loadedSessions.get('fa-amir');
  if (!entry) {
    for (const k of Array.from(loadedSessions.keys())) {
      const old = loadedSessions.get(k);
      try {
        await (old?.session as unknown as { release?: () => Promise<void> })?.release?.();
      } catch {
        // ignore
      }
      loadedSessions.delete(k);
    }

    const [ort, ortSimdUrl, ortFallbackUrl, configBlob, modelBlob] = await Promise.all([
      loadOnnxRuntimeWeb(true),
      getLocalBlobUrl(ASSET_KEYS.ortSimdWasm, 'application/wasm', true),
      getLocalBlobUrl(ASSET_KEYS.ortFallbackWasm, 'application/wasm', true).catch(
        async () => getLocalBlobUrl(ASSET_KEYS.ortSimdWasm, 'application/wasm', true)
      ),
      ensureAsset(ASSET_KEYS.faConfig, 'application/json', true),
      ensureAsset(ASSET_KEYS.faOnnx, 'application/octet-stream', true),
    ]);

    ort.env.wasm.numThreads = 1;
    ort.env.wasm.proxy = false;
    ort.env.wasm.wasmPaths = {
      'ort-wasm.wasm': ortFallbackUrl,
      'ort-wasm-simd.wasm': ortSimdUrl,
    };

    const config = JSON.parse(await configBlob.text()) as PiperVoiceConfig;
    const modelBuffer = await modelBlob.arrayBuffer();
    const session = await ort.InferenceSession.create(modelBuffer);
    entry = { ort, session, config };
    loadedSessions.set('fa-amir', entry);
  }

  const { ort, session, config } = entry;
  const [phWasmUrl, phDataUrl] = await Promise.all([
    getLocalBlobUrl(ASSET_KEYS.phonemizeWasm, 'application/wasm', true),
    getLocalBlobUrl(ASSET_KEYS.phonemizeData, 'application/octet-stream', true),
  ]);

  const capped = cleaned.slice(0, 1800);
  const rawSentences = capped.match(/[^.!?؟؛\n]+[.!?؟؛\n]*/gu) || [capped];
  const segments: string[] = [];
  let cur = '';
  for (const s of rawSentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    if (cur && cur.length + trimmed.length + 1 > 160) {
      segments.push(cur);
      cur = trimmed;
    } else {
      cur = cur ? `${cur} ${trimmed}` : trimmed;
    }
  }
  if (cur) segments.push(cur);

  const sampleParts: Float32Array[] = [];
  const sampleRate = config.audio?.sample_rate || 22050;
  const phonemeMap = config.phoneme_id_map;
  const bosId = phonemeMap?.['^']?.[0] ?? 1;
  const eosId = phonemeMap?.['$']?.[0] ?? 2;
  const padId = phonemeMap?.['_']?.[0] ?? 0;

  for (const seg of segments) {
    const phonemeIds: number[] = [];
    const mod = await createPiperPhonemize({
      print: (line: string) => {
        try {
          const parsed = JSON.parse(line) as { phoneme_ids?: number[]; phonemes?: string[] };
          let ids: number[] = [];
          if (phonemeMap && Array.isArray(parsed.phonemes) && parsed.phonemes.length > 0) {
            ids.push(bosId);
            for (const sym of parsed.phonemes) {
              const mapped = phonemeMap[sym];
              if (Array.isArray(mapped) && mapped.length > 0) {
                ids.push(...mapped, padId);
              }
            }
            ids.push(eosId);
          } else if (Array.isArray(parsed.phoneme_ids) && parsed.phoneme_ids.length > 0) {
            ids = parsed.phoneme_ids;
          }
          if (ids.length > 0) {
            if (phonemeIds.length > 0) phonemeIds.push(padId, padId);
            phonemeIds.push(...ids);
          }
        } catch {
          // ignore
        }
      },
      printErr: () => {},
      locateFile: (file: string) => {
        if (file.endsWith('.wasm')) return phWasmUrl;
        if (file.endsWith('.data')) return phDataUrl;
        return file;
      },
    });

    mod.callMain([
      '-l',
      config.espeak?.voice || 'fa',
      '--input',
      JSON.stringify([{ text: seg }]),
      '--espeak_data',
      '/espeak-ng-data',
    ]);

    if (phonemeIds.length === 0) continue;

    const bigIds = BigInt64Array.from(phonemeIds.map((id) => BigInt(id)));
    const feeds: Record<string, OrtTensor> = {
      input: new ort.Tensor('int64', bigIds, [1, bigIds.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(bigIds.length)])),
      scales: new ort.Tensor(
        'float32',
        new Float32Array([
          config.inference?.noise_scale ?? 0.667,
          config.inference?.length_scale ?? 1.0,
          config.inference?.noise_w ?? 0.8,
        ])
      ),
    };
    const res = await session.run(feeds);
    const out = res.output.data as Float32Array;
    sampleParts.push(new Float32Array(out));
  }

  if (sampleParts.length === 0) {
    throw new Error('تبدیل آوایی فارسی انجام نشد.');
  }

  const totalLen = sampleParts.reduce((sum, p) => sum + p.length, 0);
  const merged = new Float32Array(totalLen);
  let offset = 0;
  for (const p of sampleParts) {
    merged.set(p, offset);
    offset += p.length;
  }

  const wavBuffer = encodeWavArrayBuffer(merged, sampleRate);
  return {
    audioBase64: arrayBufferToBase64(wavBuffer),
    mimeType: 'audio/wav',
  };
}
