import { isPocketTtsAvailable, isPocketTtsEnabled, pausePocketTts, resumePocketTts, speakPocketTts, stopPocketTts } from './pocketTts';
import { apiFetch } from './apiBase';
import { loadStorage, saveStorage, STORAGE_KEYS } from './storage';
import {
  getPersistedAudioClip,
  isExplicitOfflineVoice,
  isNeuralOfflineModelReady,
  persistAudioClip,
  pickGenderedSpeechVoice,
  resolveVoiceGender,
  synthesizeOfflineNeuralWav,
  synthesizeOfflinePersianWav,
  type VoiceGender,
} from './offlineVoices';
import { getSpeakerPlaybackProfile } from './examAudioLogic';

export type AudioStatus = 'idle' | 'playing' | 'paused';

export interface AudioPlaybackState {
  status: AudioStatus;
  activeText?: string;
  activeKey?: string;
}

interface CachedClientAudio {
  audioBase64: string;
  mimeType: string;
}

const ttsCache = new Map<string, CachedClientAudio>();
const MAX_CACHED_TTS_ENTRIES = 12;
const MAX_CACHED_TTS_BASE64_CHARS = 8 * 1024 * 1024;

function setCachedTts(key: string, entry: CachedClientAudio): void {
  if (ttsCache.has(key)) ttsCache.delete(key);
  ttsCache.set(key, entry);

  let totalChars = 0;
  for (const cached of ttsCache.values()) totalChars += cached.audioBase64.length;

  while (
    ttsCache.size > MAX_CACHED_TTS_ENTRIES ||
    totalChars > MAX_CACHED_TTS_BASE64_CHARS
  ) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey === undefined) break;
    const oldest = ttsCache.get(oldestKey);
    ttsCache.delete(oldestKey);
    if (oldest) totalChars -= oldest.audioBase64.length;
  }
}
let activeAudio: HTMLAudioElement | null = null;
let activeRateMultiplier = 1;
let activeObjectUrl: string | null = null;
let activeStopCallback: (() => void) | null = null;
let nativePocketSpeechActive = false;
let nativePocketToken = 0;
let sequenceCancelled = false;
let currentState: AudioPlaybackState = { status: 'idle' };
const stateListeners = new Set<(state: AudioPlaybackState) => void>();
const rateListeners = new Set<(rate: number) => void>();

let globalPlaybackRate: number =
  typeof window !== 'undefined'
    ? loadStorage<number>(STORAGE_KEYS.playbackRate, 0.95)
    : 0.95;

function notifyState(next: AudioPlaybackState): void {
  currentState = next;
  stateListeners.forEach((fn) => {
    try {
      fn(currentState);
    } catch {
      // ignore listener errors
    }
  });
}

export function getAudioPlaybackState(): AudioPlaybackState {
  return currentState;
}

export function subscribeAudioState(
  listener: (state: AudioPlaybackState) => void
): () => void {
  stateListeners.add(listener);
  listener(currentState);
  return () => {
    stateListeners.delete(listener);
  };
}

function countSpanishWords(text: string): number {
  return [...text.matchAll(/\S+/g)]
    .filter((match) => /[a-záéíóúüñ]/i.test(match[0] || '')).length;
}

export function sanitizeBase64(raw: string): string {
  return raw
    .trim()
    .replace(/^data:[^;]+;base64,/, '')
    .replace(/\s+/g, '')
    .replace(/-/g, '+')
    .replace(/_/g, '/');
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const clean = sanitizeBase64(base64);
  const padded = clean.length % 4 === 0 ? clean : clean + '='.repeat(4 - (clean.length % 4));
  const byteChars = atob(padded);
  const bytes = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    bytes[i] = byteChars.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || 'audio/mpeg' });
}

export function normalizeClientErrorMessage(err: unknown, fallback: string): string {
  const msg = err instanceof Error ? err.message : String(err || '');
  if (
    msg.toLowerCase().includes('expected pattern') ||
    msg.toLowerCase().includes('did not match')
  ) {
    return fallback;
  }
  return msg.trim() || fallback;
}

export async function safeFetchJson<T = Record<string, unknown>>(
  url: string,
  init: RequestInit,
  fallbackError: string
): Promise<T> {
  let res: Response;
  try {
    res = await apiFetch(url, init);
  } catch {
    throw new Error('ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید.');
  }
  const rawText = await res.text();
  let data: Record<string, unknown> | null = null;
  if (rawText) {
    try {
      data = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      data = null;
    }
  }
  if (!res.ok) {
    const serverMsg =
      data && typeof data.error === 'string' && data.error.trim()
        ? data.error.trim()
        : fallbackError;
    throw new Error(serverMsg);
  }
  if (!data) {
    throw new Error(fallbackError);
  }
  return data as T;
}

export function pickSupportedRecorderMime(): string | undefined {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') return undefined;
  const candidates = [
    'audio/mp4',
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      // ignore
    }
  }
  return undefined;
}

export function getPlaybackRate(): number {
  return globalPlaybackRate;
}

export function subscribePlaybackRate(listener: (rate: number) => void): () => void {
  rateListeners.add(listener);
  listener(globalPlaybackRate);
  return () => {
    rateListeners.delete(listener);
  };
}

export function setPlaybackRate(rate: number): number {
  const clamped = Math.min(1.5, Math.max(0.5, Math.round(rate * 100) / 100));
  globalPlaybackRate = clamped;
  if (typeof window !== 'undefined') {
    saveStorage(STORAGE_KEYS.playbackRate, clamped);
  }
  if (activeAudio) {
    const target = Math.min(1.5, Math.max(0.5, clamped * activeRateMultiplier));
    activeAudio.defaultPlaybackRate = target;
    activeAudio.playbackRate = target;
  }
  rateListeners.forEach((fn) => {
    try {
      fn(clamped);
    } catch {
      // ignore listener errors
    }
  });
  return clamped;
}

function revokeActiveUrl(): void {
  if (activeObjectUrl) {
    const toRevoke = activeObjectUrl;
    activeObjectUrl = null;
    setTimeout(() => {
      try {
        URL.revokeObjectURL(toRevoke);
      } catch {
        // ignore
      }
    }, 300);
  }
}

export function stopActiveAudio(): void {
  sequenceCancelled = true;
  if (nativePocketSpeechActive) {
    nativePocketSpeechActive = false;
    nativePocketToken += 1;
    void stopPocketTts().catch(() => undefined);
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.removeAttribute('src');
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  revokeActiveUrl();

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  if (activeStopCallback) {
    const cb = activeStopCallback;
    activeStopCallback = null;
    cb();
  }
  notifyState({ status: 'idle' });
}

export function pauseActiveAudio(): void {
  if (nativePocketSpeechActive) {
    void pausePocketTts().catch(() => undefined);
    notifyState({ status: 'paused', activeText: currentState.activeText, activeKey: currentState.activeKey });
    return;
  }
  if (activeAudio && !activeAudio.paused) {
    try {
      activeAudio.pause();
      notifyState({
        status: 'paused',
        activeText: currentState.activeText,
        activeKey: currentState.activeKey,
      });
      return;
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        notifyState({
          status: 'paused',
          activeText: currentState.activeText,
          activeKey: currentState.activeKey,
        });
      }
    } catch {
      // ignore
    }
  }
}

export function resumeActiveAudio(): void {
  if (nativePocketSpeechActive) {
    void resumePocketTts().catch(() => undefined);
    notifyState({ status: 'playing', activeText: currentState.activeText, activeKey: currentState.activeKey });
    return;
  }
  if (activeAudio && activeAudio.paused) {
    activeAudio
      .play()
      .then(() => {
        notifyState({
          status: 'playing',
          activeText: currentState.activeText,
          activeKey: currentState.activeKey,
        });
      })
      .catch(() => {
        stopActiveAudio();
      });
    return;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        notifyState({
          status: 'playing',
          activeText: currentState.activeText,
          activeKey: currentState.activeKey,
        });
      }
    } catch {
      // ignore
    }
  }
}

export function togglePauseResumeAudio(): void {
  if (currentState.status === 'playing') {
    pauseActiveAudio();
  } else if (currentState.status === 'paused') {
    resumeActiveAudio();
  }
}

async function getAvailableVoicesAsync(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return existing;

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
      resolve(window.speechSynthesis.getVoices());
    };
    const onVoicesChanged = () => finish();
    window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
    setTimeout(finish, 350);
  });
}

async function speakGenderedSpainBrowserAsync(params: {
  text: string;
  gender: VoiceGender;
  sameGenderRank?: number;
  speechPitch?: number;
  speechRate?: number;
  activeKey?: string;
  notifyOnEnd?: boolean;
  stopPrevious?: boolean;
  onEnded?: () => void;
  onWordBoundary?: (wordIndex: number) => void;
  wordOffset?: number;
}): Promise<boolean> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const voices = await getAvailableVoicesAsync();
  const spainVoice = pickGenderedSpeechVoice(voices, params.gender, params.sameGenderRank ?? 0);
  if (!spainVoice) return false;

  return new Promise((resolve) => {
    try {
      if (params.stopPrevious !== false) {
        stopActiveAudio();
        sequenceCancelled = false;
      }
      const utter = new SpeechSynthesisUtterance(params.text);
      utter.voice = spainVoice;
      utter.lang = 'es-ES';
      utter.rate = Math.min(1.5, Math.max(0.5, globalPlaybackRate * (params.speechRate ?? 1)));
      utter.pitch = params.speechPitch ?? (params.gender === 'male' ? 0.86 : 1.08);
      if (params.notifyOnEnd !== false) {
        activeStopCallback = params.onEnded || null;
      }
      notifyState({
        status: 'playing',
        activeText: params.text,
        activeKey: params.activeKey || params.text.trim(),
      });

      let finished = false;
      const finish = (ok: boolean) => {
        if (finished) return;
        finished = true;
        if (params.notifyOnEnd !== false) {
          if (activeStopCallback === (params.onEnded || null)) {
            activeStopCallback = null;
          }
          notifyState({ status: 'idle' });
        }
        params.onEnded?.();
        resolve(ok);
      };

      utter.onboundary = (event) => {
        if (event.name !== 'word') return;
        const prefix = params.text.slice(0, event.charIndex);
        // Keep indices identical to ClickableSpanishText: punctuation-only tokens
        // are not words and must never shift the highlighted word.
        const wordIndex = countSpanishWords(prefix);
        params.onWordBoundary?.(wordIndex + (params.wordOffset || 0));
      };
      utter.onend = () => finish(true);
      utter.onerror = () => finish(false);
      window.speechSynthesis.speak(utter);
    } catch {
      resolve(false);
    }
  });
}

function playSingleAudioInternal(params: {
  base64: string;
  mimeType?: string;
  rateMultiplier?: number;
  preservePitch?: boolean;
  activeText?: string;
  activeKey?: string;
  notifyOnEnd?: boolean;
  onEnded?: () => void;
  onWordBoundary?: (wordIndex: number) => void;
  wordOffset?: number;
}): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const blob = base64ToBlob(params.base64, params.mimeType || 'audio/wav');
      const url = URL.createObjectURL(blob);
      revokeActiveUrl();
      activeObjectUrl = url;

      const audio = new Audio(url);
      const mult = params.rateMultiplier ?? 1;
      activeRateMultiplier = mult;
      const resolveRate = () => Math.min(1.5, Math.max(0.5, globalPlaybackRate * mult));
      const applyCurrentRate = () => {
        const target = resolveRate();
        audio.defaultPlaybackRate = target;
        audio.playbackRate = target;
      };
      applyCurrentRate();
      if (params.preservePitch === false) {
        const anyAudio = audio as HTMLAudioElement & {
          preservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
          mozPreservesPitch?: boolean;
        };
        if ('preservesPitch' in anyAudio) anyAudio.preservesPitch = false;
        if ('webkitPreservesPitch' in anyAudio) anyAudio.webkitPreservesPitch = false;
        if ('mozPreservesPitch' in anyAudio) anyAudio.mozPreservesPitch = false;
      }

      activeAudio = audio;
      notifyState({
        status: 'playing',
        activeText: params.activeText,
        activeKey: params.activeKey,
      });

      let finished = false;
      const finish = (ok: boolean) => {
        if (finished) return;
        finished = true;
        if (activeAudio === audio) {
          activeAudio = null;
          activeRateMultiplier = 1;
        }
        revokeActiveUrl();
        if (params.notifyOnEnd !== false) {
          activeStopCallback = null;
          notifyState({ status: 'idle' });
        }
        params.onEnded?.();
        resolve(ok);
      };

      const wordMatches = [...(params.activeText || '').matchAll(/\S+/g)]
        .filter((match) => /[a-záéíóúüñ]/i.test(match[0] || ''));
      const wordWeights = wordMatches.map((match) => Math.max(1, (match[0] || '').length) + 0.45);
      const totalWeight = wordWeights.reduce((sum, value) => sum + value, 0);
      let lastWordIndex = -1;
      const updateWordHighlight = () => {
        if (!params.onWordBoundary || wordWeights.length === 0 || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
        const progress = Math.min(0.999, Math.max(0, audio.currentTime / audio.duration));
        const target = progress * totalWeight;
        let accumulated = 0;
        let nextIndex = 0;
        for (let index = 0; index < wordWeights.length; index++) {
          accumulated += wordWeights[index];
          if (target < accumulated) {
            nextIndex = index;
            break;
          }
          nextIndex = index;
        }
        if (nextIndex !== lastWordIndex) {
          lastWordIndex = nextIndex;
          params.onWordBoundary?.(nextIndex + (params.wordOffset || 0));
        }
      };
      // Mobile WebViews reset playbackRate to 1.0 on metadata/canplay/playing unless re-applied.
      audio.addEventListener('loadedmetadata', applyCurrentRate);
      audio.addEventListener('canplay', applyCurrentRate);
      audio.addEventListener('playing', applyCurrentRate);
      audio.addEventListener('timeupdate', updateWordHighlight);
      audio.addEventListener('ended', () => finish(true), { once: true });
      audio.addEventListener('error', () => finish(false), { once: true });
      audio.play().catch(() => {
        finish(false);
      });
    } catch {
      if (params.notifyOnEnd !== false) {
        activeStopCallback = null;
        notifyState({ status: 'idle' });
      }
      params.onEnded?.();
      resolve(false);
    }
  });
}

export function playAudioBase64(
  base64: string,
  mimeType = 'audio/wav',
  onEnded?: () => void,
  meta?: { activeText?: string; activeKey?: string; onWordBoundary?: (wordIndex: number) => void }
): void {
  stopActiveAudio();
  sequenceCancelled = false;
  activeStopCallback = onEnded || null;
  void playSingleAudioInternal({
    base64,
    mimeType,
    activeText: meta?.activeText,
    activeKey: meta?.activeKey,
    notifyOnEnd: true,
    onEnded,
    onWordBoundary: meta?.onWordBoundary,
  });
}

export function playWavBase64(base64: string, onEnded?: () => void): void {
  playAudioBase64(base64, 'audio/wav', onEnded);
}

export function downloadAudioBase64(
  base64: string,
  filename: string,
  mimeType = 'audio/wav'
): void {
  const blob = base64ToBlob(base64, mimeType);
  const ext = mimeType.includes('mpeg') || mimeType.includes('mp3') ? '.mp3' : '.wav';
  const cleanName = filename.replace(/\.(wav|mp3)$/i, '');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cleanName}${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadWavBase64(base64: string, filename: string): void {
  downloadAudioBase64(base64, filename, 'audio/wav');
}

function splitTextIntoSpeechChunks(input: string, maxChars = 160): string[] {
  const normalized = input.trim().replace(/\s+/g, ' ');
  if (!normalized) return [];
  const sentences = normalized.match(/[^.!?؟؛;]+[.!?؟؛;]*/gu) || [normalized];
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    for (const word of sentence.trim().split(/\s+/).filter(Boolean)) {
      if (current && current.length + word.length + 1 > maxChars) {
        chunks.push(current);
        current = '';
      }
      current = current ? current + ' ' + word : word;
    }
    if (current && /[.!?؟؛;]$/.test(sentence.trim())) {
      chunks.push(current);
      current = '';
    }
  }
  if (current) chunks.push(current);
  return chunks.filter(Boolean);
}

async function tryPlayOfflineSingle(params: {
  text: string;
  gender: VoiceGender;
  cacheKey: string;
  activeKey: string;
  allowFetchNeuralIfOnline?: boolean;
  strictNeural?: boolean;
  onEnded?: () => void;
  onError?: (message: string) => void;
  onWordBoundary?: (wordIndex: number) => void;
}): Promise<{ ok: boolean; audioBase64?: string; mimeType?: string; error?: string; streamed?: boolean; offline?: boolean }> {
  const { text, gender, cacheKey, activeKey, allowFetchNeuralIfOnline, strictNeural, onEnded, onError, onWordBoundary } = params;

  // Reuse full recordings only for short phrases. Long texts are synthesized as bounded chunks.
  if (text.length <= 180) {
    const persisted = await getPersistedAudioClip(cacheKey, text, gender);
    if (persisted?.audioBase64) {
      const entry: CachedClientAudio = {
        audioBase64: persisted.audioBase64,
        mimeType: persisted.mimeType || 'audio/wav',
      };
      setCachedTts(cacheKey, entry);
      playAudioBase64(entry.audioBase64, entry.mimeType, onEnded, {
        activeText: text,
        activeKey,
        onWordBoundary,
      });
      return { ok: true, audioBase64: entry.audioBase64, mimeType: entry.mimeType };
    }
  }

  const neuralReady = allowFetchNeuralIfOnline || (await isNeuralOfflineModelReady(gender));
  if (neuralReady) {
    const chunks = splitTextIntoSpeechChunks(text);
    if (chunks.length > 1) {
      const firstKey = `${cacheKey}::chunk:0`;
      let firstEntry: CachedClientAudio | null = ttsCache.get(firstKey) || null;
      try {
        if (!firstEntry) {
          const persistedFirst = await getPersistedAudioClip(firstKey, chunks[0], gender);
          if (persistedFirst?.audioBase64) {
            firstEntry = {
              audioBase64: persistedFirst.audioBase64,
              mimeType: persistedFirst.mimeType || 'audio/wav',
            };
          }
        }
        if (!firstEntry) {
          firstEntry = await synthesizeOfflineNeuralWav(chunks[0], gender, {
            allowFetchIfOnline: Boolean(allowFetchNeuralIfOnline),
          });
          void persistAudioClip({
            cacheKey: firstKey, text: chunks[0], gender,
            audioBase64: firstEntry.audioBase64, mimeType: firstEntry.mimeType,
          });
        }
        setCachedTts(firstKey, firstEntry);
      } catch (error) {
        if (strictNeural) {
          return {
            ok: false,
            error: normalizeClientErrorMessage(error, 'تولید صدای آفلاین انجام نشد. بستهٔ صدا را دوباره بررسی کن.'),
          };
        }
      }

      if (firstEntry) {
        stopActiveAudio();
        sequenceCancelled = false;
        activeStopCallback = onEnded || null;
        void (async () => {
          try {
            let wordOffset = 0;
            for (let index = 0; index < chunks.length; index++) {
              if (sequenceCancelled) break;
              const part = chunks[index];
              const partWordCount = countSpanishWords(part);
              const partKey = `${cacheKey}::chunk:${index}`;
              let entry: CachedClientAudio | null =
                index === 0 ? firstEntry : ttsCache.get(partKey) || null;

              if (!entry) {
                const persistedPart = await getPersistedAudioClip(partKey, part, gender);
                if (persistedPart?.audioBase64) {
                  entry = {
                    audioBase64: persistedPart.audioBase64,
                    mimeType: persistedPart.mimeType || 'audio/wav',
                  };
                }
              }
              if (!entry) {
                try {
                  entry = await synthesizeOfflineNeuralWav(part, gender, {
                    allowFetchIfOnline: Boolean(allowFetchNeuralIfOnline),
                  });
                  void persistAudioClip({
                    cacheKey: partKey, text: part, gender,
                    audioBase64: entry.audioBase64, mimeType: entry.mimeType,
                  });
                } catch {
                  if (strictNeural) throw new Error('تولید یکی از بخش‌های صدای آفلاین ناموفق بود.');
                  await speakGenderedSpainBrowserAsync({
                    text: part, gender, activeKey,
                    notifyOnEnd: false, stopPrevious: false,
                    onWordBoundary,
                    wordOffset,
                  });
                  wordOffset += partWordCount;
                  continue;
                }
              }
              setCachedTts(partKey, entry);
              if (sequenceCancelled) break;
              await playSingleAudioInternal({
                base64: entry.audioBase64,
                mimeType: entry.mimeType || 'audio/wav',
                activeText: part,
                activeKey,
                notifyOnEnd: false,
                onWordBoundary,
                wordOffset,
              });
              wordOffset += partWordCount;
            }
          } catch (error) {
            if (!sequenceCancelled) {
              notifyState({ status: 'idle' });
              activeStopCallback = null;
              if (strictNeural) {
                onError?.(normalizeClientErrorMessage(error, 'پخش یکی از بخش‌های صدای آفلاین ناموفق بود.'));
              }
              onEnded?.();
            }
            return;
          }
          if (!sequenceCancelled) {
            activeStopCallback = null;
            notifyState({ status: 'idle' });
            onEnded?.();
          }
        })();
        return { ok: true, streamed: true };
      }
    }

    try {
      const synth = await synthesizeOfflineNeuralWav(text, gender, {
        allowFetchIfOnline: Boolean(allowFetchNeuralIfOnline),
      });
      const entry: CachedClientAudio = { audioBase64: synth.audioBase64, mimeType: synth.mimeType };
      setCachedTts(cacheKey, entry);
      void persistAudioClip({
        cacheKey, text, gender, audioBase64: entry.audioBase64, mimeType: entry.mimeType,
      });
      playAudioBase64(entry.audioBase64, entry.mimeType, onEnded, {
        activeText: text, activeKey, onWordBoundary,
      });
      return { ok: true, audioBase64: entry.audioBase64, mimeType: entry.mimeType };
    } catch (error) {
      if (strictNeural) {
        return {
          ok: false,
          error: normalizeClientErrorMessage(error, 'تولید صدای آفلاین انجام نشد. بستهٔ صدا را دوباره بررسی کن.'),
        };
      }
    }
  }

  if (strictNeural) {
    return {
      ok: false,
      error: 'بستهٔ صدای آفلاین انتخاب‌شده آماده نیست. از بخش تنظیمات وضعیت دانلود را بررسی کن.',
    };
  }

  const spoke = await speakGenderedSpainBrowserAsync({
    text, gender, activeKey, notifyOnEnd: true, stopPrevious: true, onEnded, onWordBoundary,
  });
  return { ok: spoke };
}

export async function playNaturalTts(params: {
  text: string;
  voiceName?: string;
  style?: string;
  preferStudio?: boolean;
  activeKey?: string;
  onEnded?: () => void;
  onError?: (message: string) => void;
  onWordBoundary?: (wordIndex: number) => void;
  bypassPocketTts?: boolean;
}): Promise<{ ok: boolean; audioBase64?: string; mimeType?: string; error?: string; streamed?: boolean; offline?: boolean }> {
  const trimmed = params.text.trim();
  if (!trimmed) return { ok: false, error: 'متن خالی است.' };

  const activeKey = params.activeKey || trimmed;
  const requestedVoice = params.voiceName || 'Kore';
  const gender = resolveVoiceGender(requestedVoice);
  const explicitOffline = isExplicitOfflineVoice(requestedVoice);

  // On Android, the native streaming engine is much lighter than running ONNX
  // inside WebView. PocketTTS currently provides one Castilian female voice (Lola).
  if (!params.bypassPocketTts && isPocketTtsAvailable() && isPocketTtsEnabled() && gender === 'female') {
    stopActiveAudio();
    const token = ++nativePocketToken;
    nativePocketSpeechActive = true;
    activeStopCallback = params.onEnded || null;
    notifyState({ status: 'playing', activeText: trimmed, activeKey });
    void speakPocketTts(trimmed, globalPlaybackRate).then(() => {
      if (token !== nativePocketToken) return;
      nativePocketSpeechActive = false;
      activeStopCallback = null;
      notifyState({ status: 'idle' });
      params.onEnded?.();
    }).catch(async (error) => {
      if (token !== nativePocketToken) return;
      nativePocketSpeechActive = false;
      activeStopCallback = null;
      notifyState({ status: 'idle' });

      // PocketTTS is optional. If its native model/plugin is unavailable, try the
      // regular neural/browser/cloud path instead of leaving all speech playback broken.
      const fallback = await playNaturalTts({
        ...params,
        bypassPocketTts: true,
        onError: undefined,
      });
      if (!fallback.ok) {
        params.onError?.(
          fallback.error || normalizeClientErrorMessage(error, 'صدای آفلاین Lola پخش نشد.')
        );
      }
    });
    return { ok: true, offline: true };
  }

  const cacheKey = explicitOffline
    ? `es-ES-offline::${gender}::${trimmed}`
    : `es-ES-v3::${requestedVoice}::${params.style || ''}::${
        params.preferStudio ? '1' : '0'
      }::${trimmed}`;

  // Keep the in-memory and IndexedDB whole-clip cache for short phrases only.
  // Long offline texts are cached per short chunk by tryPlayOfflineSingle().
  if (trimmed.length <= 180) {
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      playAudioBase64(cached.audioBase64, cached.mimeType, params.onEnded, {
        activeText: trimmed,
        activeKey,
        onWordBoundary: params.onWordBoundary,
      });
      return { ok: true, audioBase64: cached.audioBase64, mimeType: cached.mimeType };
    }

    const persistedExact = await getPersistedAudioClip(cacheKey);
    if (persistedExact?.audioBase64) {
      const entry: CachedClientAudio = {
        audioBase64: persistedExact.audioBase64,
        mimeType: persistedExact.mimeType || 'audio/wav',
      };
      setCachedTts(cacheKey, entry);
      playAudioBase64(entry.audioBase64, entry.mimeType, params.onEnded, {
        activeText: trimmed,
        activeKey,
        onWordBoundary: params.onWordBoundary,
      });
      return { ok: true, audioBase64: entry.audioBase64, mimeType: entry.mimeType };
    }
  }

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  if (explicitOffline || isOffline) {
    const offlineResult = await tryPlayOfflineSingle({
      text: trimmed,
      gender,
      cacheKey,
      activeKey,
      allowFetchNeuralIfOnline: explicitOffline && !isOffline,
      strictNeural: explicitOffline,
      onEnded: params.onEnded,
      onError: params.onError,
      onWordBoundary: params.onWordBoundary,
    });
    if (offlineResult.ok) return offlineResult;
    return {
      ok: false,
      error: offlineResult.error || 'برای پخش آفلاین با صدای طبیعی مرد و زن، بسته صداهای آفلاین را از بخش تنظیمات دانلود کنید.',
    };
  }

  try {
    const data = await safeFetchJson<{ audioBase64?: string; mimeType?: string; error?: string }>(
      '/api/tts',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          voiceName: requestedVoice,
          style: params.style,
          preferStudio: params.preferStudio,
        }),
      },
      'خطا در دریافت صدای طبیعی'
    );
    if (!data.audioBase64) {
      throw new Error(data.error || 'خطا در دریافت صدای طبیعی');
    }
    const entry: CachedClientAudio = {
      audioBase64: data.audioBase64,
      mimeType: data.mimeType || 'audio/wav',
    };
    setCachedTts(cacheKey, entry);
    void persistAudioClip({
      cacheKey,
      text: trimmed,
      gender,
      audioBase64: entry.audioBase64,
      mimeType: entry.mimeType,
    });
    playAudioBase64(entry.audioBase64, entry.mimeType, params.onEnded, {
      activeText: trimmed,
      activeKey,
      onWordBoundary: params.onWordBoundary,
    });
    return { ok: true, audioBase64: entry.audioBase64, mimeType: entry.mimeType };
  } catch (err) {
    const offlineResult = await tryPlayOfflineSingle({
      text: trimmed,
      gender,
      cacheKey,
      activeKey,
      allowFetchNeuralIfOnline: false,
      onEnded: params.onEnded,
      onError: params.onError,
      onWordBoundary: params.onWordBoundary,
    });
    if (offlineResult.ok) return offlineResult;

    return {
      ok: false,
      error: normalizeClientErrorMessage(err, 'ارتباط با سرور صدا برقرار نشد.'),
    };
  }
}

export async function playPersianTts(params: {
  text: string;
  activeKey?: string;
  onEnded?: () => void;
  onError?: (message: string) => void;
}): Promise<{ ok: boolean; error?: string }> {
  const trimmed = params.text.replace(/\s+/g, ' ').trim();
  if (!trimmed) return { ok: false, error: 'متنی برای پخش وجود ندارد.' };
  const activeKey = params.activeKey || `fa::${trimmed.slice(0, 48)}`;
  const cacheKey = `fa-IR-v2::${trimmed}`;

  const cached = ttsCache.get(cacheKey) || (await getPersistedAudioClip(cacheKey));
  if (cached) {
    setCachedTts(cacheKey, cached);
    playAudioBase64(cached.audioBase64, cached.mimeType, params.onEnded, {
      activeText: trimmed,
      activeKey,
    });
    return { ok: true };
  }

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  if (!isOffline) {
    try {
      const data = await safeFetchJson<{ audioBase64?: string; mimeType?: string; error?: string }>(
        '/api/tts-fa',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: trimmed }),
        },
        'خطا در تولید صدای فارسی'
      );
      if (data.audioBase64) {
        const entry: CachedClientAudio = {
          audioBase64: data.audioBase64,
          mimeType: data.mimeType || 'audio/wav',
        };
        setCachedTts(cacheKey, entry);
        void persistAudioClip({
          cacheKey,
          text: trimmed,
          gender: 'female',
          audioBase64: entry.audioBase64,
          mimeType: entry.mimeType,
        });
        playAudioBase64(entry.audioBase64, entry.mimeType, params.onEnded, {
          activeText: trimmed,
          activeKey,
        });
        return { ok: true };
      }
    } catch {
      // Fall through to local or neural Persian voice
    }
  }

  const voices = await getAvailableVoicesAsync();
  const persianVoice = voices.find((v) => v.lang.toLowerCase().startsWith('fa'));
  if (typeof window !== 'undefined' && 'speechSynthesis' in window && persianVoice) {
    const spokeLocal = await new Promise<boolean>((resolve) => {
      try {
        stopActiveAudio();
        sequenceCancelled = false;
        const utter = new SpeechSynthesisUtterance(trimmed);
        utter.voice = persianVoice;
        utter.lang = persianVoice.lang || 'fa-IR';
        utter.rate = globalPlaybackRate;
        activeStopCallback = params.onEnded || null;
        notifyState({ status: 'playing', activeText: trimmed, activeKey });

        let settled = false;
        const done = (ok: boolean) => {
          if (settled) return;
          settled = true;
          if (activeStopCallback === (params.onEnded || null)) activeStopCallback = null;
          notifyState({ status: 'idle' });
          if (ok) params.onEnded?.();
          resolve(ok);
        };
        utter.onend = () => done(true);
        utter.onerror = () => done(false);
        window.speechSynthesis.speak(utter);
      } catch {
        resolve(false);
      }
    });
    if (spokeLocal) return { ok: true };
  }

  try {
    const neuralFa = await synthesizeOfflinePersianWav(trimmed);
    const entry: CachedClientAudio = {
      audioBase64: neuralFa.audioBase64,
      mimeType: neuralFa.mimeType,
    };
    setCachedTts(cacheKey, entry);
    void persistAudioClip({
      cacheKey,
      text: trimmed,
      gender: 'male',
      audioBase64: entry.audioBase64,
      mimeType: entry.mimeType,
    });
    playAudioBase64(entry.audioBase64, entry.mimeType, params.onEnded, {
      activeText: trimmed,
      activeKey,
    });
    return { ok: true };
  } catch (err) {
    const msg = normalizeClientErrorMessage(
      err,
      isOffline
        ? 'در حالت آفلاین موتور صدای فارسی هنوز دانلود نشده است؛ برای بار اول اتصال اینترنت لازم است.'
        : 'پخش صدای فارسی با خطا مواجه شد.'
    );
    params.onError?.(msg);
    return { ok: false, error: msg };
  }
}

export interface DialogueLineInput {
  speaker: 'male' | 'female';
  text: string;
  speakerName?: string;
  speakerNumber?: number;
  voice?: string;
  style?: string;
}

function buildSpeakerRankLookup(
  items: Array<{
    gender: 'male' | 'female';
    speakerKey?: string;
    speakerName?: string;
    speakerNumber?: number;
    voice?: string;
  }>
): Map<string, { speakerIndex: number; sameGenderRank: number }> {
  const map = new Map<string, { speakerIndex: number; sameGenderRank: number }>();
  let totalSpeakers = 0;
  let maleCount = 0;
  let femaleCount = 0;

  for (const item of items) {
    const key =
      item.speakerKey?.trim() ||
      item.speakerName?.trim().toLowerCase() ||
      (typeof item.speakerNumber === 'number' ? `spk_${item.speakerNumber}` : '') ||
      item.voice?.trim().toLowerCase() ||
      `${item.gender}_0`;
    if (!map.has(key)) {
      const sameGenderRank = item.gender === 'male' ? maleCount++ : femaleCount++;
      map.set(key, { speakerIndex: totalSpeakers++, sameGenderRank });
    }
  }
  return map;
}

function resolveLineSpeakerKey(line: {
  speaker: 'male' | 'female';
  speakerName?: string;
  speakerNumber?: number;
  voice?: string;
}): string {
  return (
    line.speakerName?.trim().toLowerCase() ||
    (typeof line.speakerNumber === 'number' ? `spk_${line.speakerNumber}` : '') ||
    line.voice?.trim().toLowerCase() ||
    `${line.speaker}_0`
  );
}

async function playDialogueOfflineSequentially(params: {
  lines: DialogueLineInput[];
  activeKey?: string;
  allowFetchNeuralIfOnline?: boolean;
  onEnded?: () => void;
}): Promise<{ ok: boolean }> {
  const validLines = params.lines.filter((l) => l.text.trim().length > 0);
  if (validLines.length === 0) return { ok: false };

  const activeTextAll = validLines.map((l) => l.text).join(' ');
  const activeKey = params.activeKey || 'dialogue';

  // Verify at least one offline method exists before starting sequence
  const [maleNeural, femaleNeural, voices] = await Promise.all([
    isNeuralOfflineModelReady('male'),
    isNeuralOfflineModelReady('female'),
    getAvailableVoicesAsync(),
  ]);
  const hasBrowserEs = Boolean(pickGenderedSpeechVoice(voices, 'female'));

  if (
    !maleNeural &&
    !femaleNeural &&
    !hasBrowserEs &&
    !params.allowFetchNeuralIfOnline
  ) {
    // Check if every line exists in persisted IndexedDB cache
    const cachedAll = await Promise.all(
      validLines.map((l) =>
        getPersistedAudioClip(
          `es-ES-offline::${l.speaker}::${l.text.trim()}`,
          l.text.trim(),
          l.speaker
        )
      )
    );
    if (!cachedAll.every((c) => Boolean(c?.audioBase64))) {
      return { ok: false };
    }
  }

  const speakerRanks = buildSpeakerRankLookup(
    validLines.map((l) => ({
      gender: l.speaker === 'male' ? 'male' : 'female',
      speakerName: l.speakerName,
      speakerNumber: l.speakerNumber,
      voice: l.voice,
    }))
  );

  stopActiveAudio();
  sequenceCancelled = false;
  activeStopCallback = params.onEnded || null;

  void (async () => {
    for (const line of validLines) {
      if (sequenceCancelled) break;
      const cleanLine = line.text.trim();
      const gender: VoiceGender = line.speaker === 'male' ? 'male' : 'female';
      const rankInfo = speakerRanks.get(resolveLineSpeakerKey(line)) || {
        speakerIndex: 0,
        sameGenderRank: 0,
      };
      const profile = getSpeakerPlaybackProfile({
        engine: 'onnx',
        gender,
        sameGenderRank: rankInfo.sameGenderRank,
        speakerIndex: rankInfo.speakerIndex,
      });
      const lineCacheKey = `es-ES-offline::${gender}::${cleanLine}`;

      let audioEntry: CachedAudioEntryLike | null = ttsCache.get(lineCacheKey) || null;
      if (!audioEntry) {
        const persisted = await getPersistedAudioClip(lineCacheKey, cleanLine, gender);
        if (persisted?.audioBase64) {
          audioEntry = {
            audioBase64: persisted.audioBase64,
            mimeType: persisted.mimeType || 'audio/wav',
          };
          setCachedTts(lineCacheKey, audioEntry);
        }
      }

      if (!audioEntry && ((gender === 'male' ? maleNeural : femaleNeural) || params.allowFetchNeuralIfOnline)) {
        try {
          const synth = await synthesizeOfflineNeuralWav(cleanLine, gender, {
            allowFetchIfOnline: Boolean(params.allowFetchNeuralIfOnline),
          });
          audioEntry = synth;
          setCachedTts(lineCacheKey, audioEntry);
          void persistAudioClip({
            cacheKey: lineCacheKey,
            text: cleanLine,
            gender,
            audioBase64: synth.audioBase64,
            mimeType: synth.mimeType,
          });
        } catch {
          audioEntry = null;
        }
      }

      if (sequenceCancelled) break;

      if (audioEntry) {
        const played = await playSingleAudioInternal({
          base64: audioEntry.audioBase64,
          mimeType: audioEntry.mimeType || 'audio/wav',
          rateMultiplier: profile.rateMultiplier,
          preservePitch: profile.preservePitch,
          activeText: activeTextAll,
          activeKey,
          notifyOnEnd: false,
        });
        if (!played && !sequenceCancelled) {
          await speakGenderedSpainBrowserAsync({
            text: cleanLine,
            gender,
            sameGenderRank: rankInfo.sameGenderRank,
            speechPitch: profile.speechPitch,
            speechRate: profile.speechRate,
            activeKey,
            notifyOnEnd: false,
            stopPrevious: false,
          });
        }
      } else {
        await speakGenderedSpainBrowserAsync({
          text: cleanLine,
          gender,
          sameGenderRank: rankInfo.sameGenderRank,
          speechPitch: profile.speechPitch,
          speechRate: profile.speechRate,
          activeKey,
          notifyOnEnd: false,
          stopPrevious: false,
        });
      }
    }

    if (!sequenceCancelled) {
      activeStopCallback = null;
      notifyState({ status: 'idle' });
      params.onEnded?.();
    }
  })();

  return { ok: true };
}

type CachedAudioEntryLike = CachedClientAudio;

export async function playDialogueTts(params: {
  lines: DialogueLineInput[];
  maleVoice?: string;
  femaleVoice?: string;
  activeKey?: string;
  onEnded?: () => void;
}): Promise<{ ok: boolean; audioBase64?: string; mimeType?: string; error?: string }> {
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const forceOffline =
    isExplicitOfflineVoice(params.maleVoice) ||
    isExplicitOfflineVoice(params.femaleVoice) ||
    isOffline;

  if (forceOffline) {
    const res = await playDialogueOfflineSequentially({
      lines: params.lines,
      activeKey: params.activeKey,
      allowFetchNeuralIfOnline: !isOffline,
      onEnded: params.onEnded,
    });
    if (res.ok) return { ok: true };
    return {
      ok: false,
      error:
        'برای پخش آفلاین گفت‌وگوی دوصدا، بسته صداهای آفلاین را از بخش تنظیمات دانلود کنید.',
    };
  }

  try {
    const data = await safeFetchJson<{
      audioBase64?: string;
      mimeType?: string;
      segments?: Array<{
        speaker: 'male' | 'female';
        speakerKey?: string;
        speakerLabel?: string;
        speakerIndex?: number;
        voice?: string;
        fallbackEngine?: 'mp3';
        audioBase64: string;
        mimeType?: string;
      }>;
      error?: string;
    }>(
      '/api/tts-dialogue',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lines: params.lines,
          maleVoice: params.maleVoice || 'Puck',
          femaleVoice: params.femaleVoice || 'Kore',
        }),
      },
      'خطا در تولید گفت‌وگوی دوصدا'
    );

    if (data.audioBase64) {
      stopActiveAudio();
      sequenceCancelled = false;
      activeStopCallback = params.onEnded || null;

      void (async () => {
        const played = await playSingleAudioInternal({
          base64: data.audioBase64!,
          mimeType: data.mimeType || 'audio/wav',
          activeText: params.lines.map((l) => l.text).join(' '),
          activeKey: params.activeKey || 'dialogue',
          notifyOnEnd: true,
          onEnded: params.onEnded,
        });
        if (!played && !sequenceCancelled) {
          await playDialogueOfflineSequentially({
            lines: params.lines,
            activeKey: params.activeKey,
            allowFetchNeuralIfOnline: true,
            onEnded: params.onEnded,
          });
        }
      })();
      return { ok: true, audioBase64: data.audioBase64, mimeType: data.mimeType || 'audio/wav' };
    }

    if (Array.isArray(data.segments) && data.segments.length > 0) {
      const segRanks = buildSpeakerRankLookup(
        data.segments.map((seg, idx) => {
          const line = params.lines[idx];
          return {
            gender: seg.speaker === 'male' ? 'male' : 'female',
            speakerKey: seg.speakerKey || seg.speakerLabel,
            speakerName: line?.speakerName,
            speakerNumber: line?.speakerNumber,
            voice: seg.voice || line?.voice,
          };
        })
      );

      stopActiveAudio();
      sequenceCancelled = false;
      activeStopCallback = params.onEnded || null;

      void (async () => {
        for (let idx = 0; idx < data.segments!.length; idx++) {
          if (sequenceCancelled) break;
          const seg = data.segments![idx];
          const sourceLineObj = params.lines[idx];
          const sourceLine = sourceLineObj?.text?.trim();
          const gender: VoiceGender = seg.speaker === 'male' ? 'male' : 'female';
          const segKey =
            seg.speakerKey?.trim() ||
            seg.speakerLabel?.trim() ||
            (sourceLineObj ? resolveLineSpeakerKey(sourceLineObj) : `${gender}_0`);
          const rankInfo = segRanks.get(segKey) || {
            speakerIndex: seg.speakerIndex ?? idx,
            sameGenderRank: 0,
          };
          const mime = seg.mimeType || 'audio/mpeg';
          const isStudioWav = mime === 'audio/wav' && seg.fallbackEngine !== 'mp3';
          const profile = getSpeakerPlaybackProfile({
            engine: isStudioWav ? 'studio' : 'mp3',
            gender,
            sameGenderRank: rankInfo.sameGenderRank,
            speakerIndex: seg.speakerIndex ?? rankInfo.speakerIndex,
          });

          if (sourceLine && (isStudioWav || gender === 'female')) {
            void persistAudioClip({
              cacheKey: `es-ES-offline::${gender}::${sourceLine}`,
              text: sourceLine,
              gender,
              audioBase64: seg.audioBase64,
              mimeType: mime,
            });
          }

          const played = await playSingleAudioInternal({
            base64: seg.audioBase64,
            mimeType: mime,
            rateMultiplier: profile.rateMultiplier,
            preservePitch: profile.preservePitch,
            activeText: params.lines.map((l) => l.text).join(' '),
            activeKey: params.activeKey || 'dialogue',
            notifyOnEnd: false,
          });
          if (!played && sourceLine && !sequenceCancelled) {
            const browserProfile = getSpeakerPlaybackProfile({
              engine: 'onnx',
              gender,
              sameGenderRank: rankInfo.sameGenderRank,
              speakerIndex: seg.speakerIndex ?? rankInfo.speakerIndex,
            });
            await speakGenderedSpainBrowserAsync({
              text: sourceLine,
              gender,
              sameGenderRank: rankInfo.sameGenderRank,
              speechPitch: browserProfile.speechPitch,
              speechRate: browserProfile.speechRate,
              activeKey: params.activeKey || 'dialogue',
              notifyOnEnd: false,
              stopPrevious: false,
            });
          }
        }
        if (!sequenceCancelled) {
          activeStopCallback = null;
          notifyState({ status: 'idle' });
          params.onEnded?.();
        }
      })();

      return { ok: true };
    }

    throw new Error(data.error || 'خطا در تولید گفت‌وگوی دوصدا');
  } catch (err) {
    const res = await playDialogueOfflineSequentially({
      lines: params.lines,
      activeKey: params.activeKey,
      allowFetchNeuralIfOnline: false,
      onEnded: params.onEnded,
    });
    if (res.ok) return { ok: true };
    return {
      ok: false,
      error: normalizeClientErrorMessage(err, 'ارتباط با سرور صدا برقرار نشد.'),
    };
  }
}

function bytesToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export async function fileToBase64(file: Blob): Promise<string> {
  try {
    const viaReader = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const commaIdx = result.indexOf(',');
        const b64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
        if (b64) resolve(b64);
        else reject(new Error('empty'));
      };
      reader.onerror = () => reject(new Error('خواندن فایل با خطا مواجه شد.'));
      reader.readAsDataURL(file);
    });
    if (viaReader) return viaReader;
  } catch {
    // Fallback to direct ArrayBuffer conversion (more reliable for some Android content:// URIs)
  }
  try {
    const buf = await file.arrayBuffer();
    if (!buf || buf.byteLength === 0) {
      throw new Error('فایل انتخاب‌شده خالی است.');
    }
    return bytesToBase64(buf);
  } catch {
    throw new Error('خواندن فایل با خطا مواجه شد.');
  }
}

function resampleFloat32To16k(input: Float32Array, sourceRate: number): Float32Array {
  if (sourceRate === 16000 || sourceRate <= 0) return input;
  const ratio = sourceRate / 16000;
  const outLength = Math.max(1, Math.round(input.length / ratio));
  const output = new Float32Array(outLength);
  for (let i = 0; i < outLength; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const a = input[idx] ?? 0;
    const b = input[Math.min(idx + 1, input.length - 1)] ?? a;
    output[i] = a + (b - a) * frac;
  }
  return output;
}

export function encodePcm16ToWavBlob(samples: Float32Array, sampleRate = 16000): Blob {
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
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export interface WavMicRecorder {
  stop: () => Promise<Blob>;
  cancel: () => void;
}

export async function createWavRecorder(): Promise<WavMicRecorder> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    !navigator.mediaDevices.getUserMedia
  ) {
    throw new Error('دسترسی به میکروفون در این مرورگر پشتیبانی نمی‌شود.');
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });

  // Backup MediaRecorder in parallel for WebViews where ScriptProcessorNode receives 0 frames
  let mediaRecorder: MediaRecorder | null = null;
  const mediaChunks: BlobPart[] = [];
  let mediaStopResolver: (() => void) | null = null;
  if (typeof MediaRecorder !== 'undefined') {
    try {
      const recMime = pickSupportedRecorderMime();
      mediaRecorder = recMime
        ? new MediaRecorder(stream, { mimeType: recMime })
        : new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) mediaChunks.push(ev.data);
      };
      mediaRecorder.onstop = () => {
        mediaStopResolver?.();
        mediaStopResolver = null;
      };
      mediaRecorder.start(250);
    } catch {
      mediaRecorder = null;
    }
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx && !mediaRecorder) {
    stream.getTracks().forEach((t) => t.stop());
    throw new Error('مرورگر از پردازش صوتی وب پشتیبانی نمی‌کند.');
  }

  let ctx: AudioContext | null = null;
  let source: MediaStreamAudioSourceNode | null = null;
  let processor: ScriptProcessorNode | null = null;
  let muteGain: GainNode | null = null;
  const chunks: Float32Array[] = [];
  let totalSamples = 0;
  let stopped = false;

  if (AudioCtx) {
    try {
      ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      source = ctx.createMediaStreamSource(stream);
      processor = ctx.createScriptProcessor(4096, 1, 1);
      muteGain = ctx.createGain();
      muteGain.gain.value = 0;

      processor.onaudioprocess = (ev) => {
        if (stopped) return;
        const channelData = ev.inputBuffer.getChannelData(0);
        const copy = new Float32Array(channelData.length);
        copy.set(channelData);
        chunks.push(copy);
        totalSamples += copy.length;
      };

      source.connect(processor);
      processor.connect(muteGain);
      muteGain.connect(ctx.destination);
    } catch {
      // Rely on backup MediaRecorder if AudioContext setup fails
    }
  }

  const stopMediaRecorder = async (): Promise<Blob | null> => {
    if (!mediaRecorder) return null;
    try {
      if (mediaRecorder.state !== 'inactive') {
        await new Promise<void>((resolve) => {
          mediaStopResolver = resolve;
          try {
            mediaRecorder?.stop();
          } catch {
            resolve();
          }
          setTimeout(resolve, 600);
        });
      }
      if (mediaChunks.length > 0) {
        const mime = mediaRecorder.mimeType || 'audio/webm';
        return new Blob(mediaChunks, { type: mime });
      }
    } catch {
      // ignore backup recorder error
    }
    return null;
  };

  const cleanup = () => {
    stopped = true;
    try {
      processor?.disconnect();
      source?.disconnect();
      muteGain?.disconnect();
    } catch {
      // ignore disconnect errors
    }
    try {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
    } catch {
      // ignore
    }
    stream.getTracks().forEach((t) => t.stop());
    void ctx?.close().catch(() => {});
  };

  return {
    stop: async () => {
      const sampleRate = ctx?.sampleRate || 44100;
      stopped = true;
      const backupBlob = await stopMediaRecorder();
      cleanup();
      if (totalSamples >= sampleRate * 0.2) {
        const merged = new Float32Array(totalSamples);
        let cursor = 0;
        for (const ch of chunks) {
          merged.set(ch, cursor);
          cursor += ch.length;
        }
        const resampled = resampleFloat32To16k(merged, sampleRate);
        return encodePcm16ToWavBlob(resampled, 16000);
      }
      if (backupBlob && backupBlob.size >= 512) {
        return backupBlob;
      }
      throw new Error('زمان ضبط خیلی کوتاه بود. لطفاً چند ثانیه واضح صحبت کنید.');
    },
    cancel: cleanup,
  };
}

export async function decodeAudioBlobToWav(blob: Blob): Promise<Blob | null> {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    const arrayBuffer = await blob.arrayBuffer();
    const ctx = new AudioCtx();
    try {
      const decoded = await ctx.decodeAudioData(arrayBuffer);
      const len = decoded.length;
      const mono = new Float32Array(len);
      const channels = decoded.numberOfChannels || 1;
      for (let c = 0; c < channels; c++) {
        const chData = decoded.getChannelData(c);
        for (let i = 0; i < len; i++) {
          mono[i] += chData[i] / channels;
        }
      }
      // Cap uploaded clips safely around 75 seconds at 16kHz (~2.4 MB WAV)
      const resampled = resampleFloat32To16k(mono, decoded.sampleRate || 44100);
      const maxSamples = 16000 * 75;
      const sliced = resampled.length > maxSamples ? resampled.slice(0, maxSamples) : resampled;
      return encodePcm16ToWavBlob(sliced, 16000);
    } finally {
      void ctx.close().catch(() => {});
    }
  } catch {
    return null;
  }
}
