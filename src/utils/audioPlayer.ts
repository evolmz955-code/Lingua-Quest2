import { Capacitor } from '@capacitor/core';
import { isPocketTtsEnabled, pausePocketTts, resumePocketTts, speakPocketTts, stopPocketTts } from './pocketTts';
import { loadStorage, saveStorage, STORAGE_KEYS } from './storage';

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
let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeStopCallback: (() => void) | null = null;
let sequenceCancelled = false;
let nativePocketSpeechActive = false;
let nativePocketToken = 0;
let currentState: AudioPlaybackState = { status: 'idle' };
const stateListeners = new Set<(state: AudioPlaybackState) => void>();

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
    res = await fetch(url, init);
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

export function setPlaybackRate(rate: number): number {
  const clamped = Math.min(1.2, Math.max(0.7, Math.round(rate * 100) / 100));
  globalPlaybackRate = clamped;
  if (typeof window !== 'undefined') {
    saveStorage(STORAGE_KEYS.playbackRate, clamped);
  }
  if (activeAudio) {
    activeAudio.playbackRate = clamped;
  }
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

function findStrictSpainVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const esEsVoices = voices.filter((v) => {
    const norm = v.lang.replace('_', '-').toLowerCase();
    return norm === 'es-es' || norm.startsWith('es-es-');
  });
  return esEsVoices[0] || null;
}

function speakStrictSpainBrowserFallback(
  text: string,
  onEnded?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const spainVoice = findStrictSpainVoice();
  if (!spainVoice) return false;
  try {
    stopActiveAudio();
    const utter = new SpeechSynthesisUtterance(text);
    utter.voice = spainVoice;
    utter.lang = 'es-ES';
    utter.rate = globalPlaybackRate;
    activeStopCallback = onEnded || null;
    notifyState({ status: 'playing', activeText: text, activeKey: text.trim() });
    const finish = () => {
      if (activeStopCallback === (onEnded || null)) {
        activeStopCallback = null;
      }
      notifyState({ status: 'idle' });
      onEnded?.();
    };
    utter.onend = finish;
    utter.onerror = finish;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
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
}): Promise<void> {
  return new Promise((resolve) => {
    try {
      const blob = base64ToBlob(params.base64, params.mimeType || 'audio/wav');
      const url = URL.createObjectURL(blob);
      revokeActiveUrl();
      activeObjectUrl = url;

      const audio = new Audio(url);
      const rate = Math.min(
        1.25,
        Math.max(0.7, globalPlaybackRate * (params.rateMultiplier ?? 1))
      );
      audio.playbackRate = rate;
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

      const finish = () => {
        if (activeAudio === audio) {
          activeAudio = null;
        }
        revokeActiveUrl();
        if (params.notifyOnEnd !== false) {
          activeStopCallback = null;
          notifyState({ status: 'idle' });
        }
        params.onEnded?.();
        resolve();
      };

      audio.addEventListener('ended', finish, { once: true });
      audio.addEventListener('error', finish, { once: true });
      audio.play().catch(() => {
        finish();
      });
    } catch {
      if (params.notifyOnEnd !== false) {
        activeStopCallback = null;
        notifyState({ status: 'idle' });
      }
      params.onEnded?.();
      resolve();
    }
  });
}

export function playAudioBase64(
  base64: string,
  mimeType = 'audio/wav',
  onEnded?: () => void,
  meta?: { activeText?: string; activeKey?: string }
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

export async function playNaturalTts(params: {
  text: string;
  voiceName?: string;
  style?: string;
  preferStudio?: boolean;
  activeKey?: string;
  onEnded?: () => void;
  onError?: (message: string) => void;
}): Promise<{ ok: boolean; audioBase64?: string; mimeType?: string; error?: string; offline?: boolean }> {
  const trimmed = params.text.trim();
  if (!trimmed) return { ok: false, error: 'متن خالی است.' };

  const activeKey = params.activeKey || trimmed;
  const requestedVoice = params.voiceName || 'Kore';
  const isMaleVoice = ['Puck', 'Charon', 'Fenrir'].includes(requestedVoice);
  if (Capacitor.isNativePlatform() && isPocketTtsEnabled() && !isMaleVoice) {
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
    }).catch((error) => {
      if (token !== nativePocketToken) return;
      nativePocketSpeechActive = false;
      activeStopCallback = null;
      notifyState({ status: 'idle' });
      params.onError?.(normalizeClientErrorMessage(error, 'صدای آفلاین Lola پخش نشد.'));
    });
    return { ok: true, offline: true };
  }
  const cacheKey = `es-ES-v3::${params.voiceName || 'Kore'}::${params.style || ''}::${
    params.preferStudio ? '1' : '0'
  }::${trimmed}`;
  const cached = ttsCache.get(cacheKey);
  if (cached) {
    playAudioBase64(cached.audioBase64, cached.mimeType, params.onEnded, {
      activeText: trimmed,
      activeKey,
    });
    return { ok: true, audioBase64: cached.audioBase64, mimeType: cached.mimeType };
  }

  try {
    const data = await safeFetchJson<{ audioBase64?: string; mimeType?: string; error?: string }>(
      '/api/tts',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          voiceName: params.voiceName || 'Kore',
          style: params.style,
          preferStudio: params.preferStudio,
        }),
      },
      'خطا در دریافت صدای طبیعی'
    );
    if (!data.audioBase64) {
      return { ok: false, error: data.error || 'خطا در دریافت صدای طبیعی' };
    }
    const entry: CachedClientAudio = {
      audioBase64: data.audioBase64,
      mimeType: data.mimeType || 'audio/wav',
    };
    ttsCache.set(cacheKey, entry);
    playAudioBase64(entry.audioBase64, entry.mimeType, params.onEnded, {
      activeText: trimmed,
      activeKey,
    });
    return { ok: true, audioBase64: entry.audioBase64, mimeType: entry.mimeType };
  } catch (err) {
    if (speakStrictSpainBrowserFallback(trimmed, params.onEnded)) {
      return { ok: true };
    }
    return {
      ok: false,
      error: normalizeClientErrorMessage(err, 'ارتباط با سرور صدا برقرار نشد.'),
    };
  }
}

export async function playDialogueTts(params: {
  lines: Array<{ speaker: 'male' | 'female'; text: string }>;
  maleVoice?: string;
  femaleVoice?: string;
  activeKey?: string;
  onEnded?: () => void;
}): Promise<{ ok: boolean; audioBase64?: string; mimeType?: string; error?: string }> {
  try {
    const data = await safeFetchJson<{
      audioBase64?: string;
      mimeType?: string;
      segments?: Array<{ speaker: 'male' | 'female'; audioBase64: string; mimeType?: string }>;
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
      playAudioBase64(data.audioBase64, data.mimeType || 'audio/wav', params.onEnded, {
        activeText: params.lines.map((l) => l.text).join(' '),
        activeKey: params.activeKey || 'dialogue',
      });
      return { ok: true, audioBase64: data.audioBase64, mimeType: data.mimeType || 'audio/wav' };
    }

    if (Array.isArray(data.segments) && data.segments.length > 0) {
      stopActiveAudio();
      sequenceCancelled = false;
      activeStopCallback = params.onEnded || null;

      void (async () => {
        for (const seg of data.segments!) {
          if (sequenceCancelled) break;
          await playSingleAudioInternal({
            base64: seg.audioBase64,
            mimeType: seg.mimeType || 'audio/mpeg',
            rateMultiplier: seg.speaker === 'male' ? 0.93 : 1.0,
            preservePitch: seg.speaker === 'male' ? false : true,
            activeText: params.lines.map((l) => l.text).join(' '),
            activeKey: params.activeKey || 'dialogue',
            notifyOnEnd: false,
          });
        }
        if (!sequenceCancelled) {
          activeStopCallback = null;
          notifyState({ status: 'idle' });
          params.onEnded?.();
        }
      })();

      return { ok: true };
    }

    return { ok: false, error: data.error || 'خطا در تولید گفت‌وگوی دوصدا' };
  } catch (err) {
    const joined = params.lines.map((l) => l.text).join(' ... ');
    if (speakStrictSpainBrowserFallback(joined, params.onEnded)) {
      return { ok: true };
    }
    return {
      ok: false,
      error: normalizeClientErrorMessage(err, 'ارتباط با سرور صدا برقرار نشد.'),
    };
  }
}

export function fileToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('خواندن فایل با خطا مواجه شد.'));
    reader.readAsDataURL(file);
  });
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

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) {
    stream.getTracks().forEach((t) => t.stop());
    throw new Error('مرورگر از پردازش صوتی وب پشتیبانی نمی‌کند.');
  }

  const ctx = new AudioCtx();
  if (ctx.state === 'suspended') {
    await ctx.resume().catch(() => {});
  }

  const source = ctx.createMediaStreamSource(stream);
  const processor = ctx.createScriptProcessor(4096, 1, 1);
  const muteGain = ctx.createGain();
  muteGain.gain.value = 0;

  const chunks: Float32Array[] = [];
  let totalSamples = 0;
  let stopped = false;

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

  const cleanup = () => {
    stopped = true;
    try {
      processor.disconnect();
      source.disconnect();
      muteGain.disconnect();
    } catch {
      // ignore disconnect errors
    }
    stream.getTracks().forEach((t) => t.stop());
    void ctx.close().catch(() => {});
  };

  return {
    stop: async () => {
      const sampleRate = ctx.sampleRate || 44100;
      cleanup();
      if (totalSamples < sampleRate * 0.25) {
        throw new Error('زمان ضبط خیلی کوتاه بود. لطفاً چند ثانیه واضح صحبت کنید.');
      }
      const merged = new Float32Array(totalSamples);
      let cursor = 0;
      for (const ch of chunks) {
        merged.set(ch, cursor);
        cursor += ch.length;
      }
      const resampled = resampleFloat32To16k(merged, sampleRate);
      return encodePcm16ToWavBlob(resampled, 16000);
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
