import { loadStorage, saveStorage, STORAGE_KEYS } from './storage';

export type SfxKind = 'correct' | 'wrong' | 'pop' | 'fanfare' | 'save';

let sfxEnabledState: boolean =
  typeof window !== 'undefined' ? loadStorage<boolean>(STORAGE_KEYS.sfxEnabled, true) : true;

let sharedAudioCtx: AudioContext | null = null;

export function isSfxEnabled(): boolean {
  return sfxEnabledState;
}

export function setSfxEnabled(enabled: boolean): boolean {
  sfxEnabledState = Boolean(enabled);
  if (typeof window !== 'undefined') {
    saveStorage(STORAGE_KEYS.sfxEnabled, sfxEnabledState);
  }
  return sfxEnabledState;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  type: OscillatorType,
  peakGain: number
): void {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playSfx(kind: SfxKind): boolean {
  if (!sfxEnabledState) return false;
  try {
    const ctx = getAudioContext();
    if (!ctx) return false;

    if (kind === 'correct') {
      scheduleTone(ctx, 523.25, 0, 0.14, 'triangle', 0.12); // C5
      scheduleTone(ctx, 659.25, 0.08, 0.18, 'triangle', 0.14); // E5
      scheduleTone(ctx, 783.99, 0.16, 0.24, 'sine', 0.14); // G5
      return true;
    }

    if (kind === 'wrong') {
      scheduleTone(ctx, 293.66, 0, 0.14, 'sawtooth', 0.06); // D4
      scheduleTone(ctx, 220.0, 0.11, 0.22, 'triangle', 0.08); // A3
      return true;
    }

    if (kind === 'save') {
      scheduleTone(ctx, 587.33, 0, 0.12, 'sine', 0.11); // D5
      scheduleTone(ctx, 880.0, 0.08, 0.2, 'sine', 0.11); // A5
      return true;
    }

    if (kind === 'fanfare') {
      scheduleTone(ctx, 523.25, 0, 0.12, 'triangle', 0.12); // C5
      scheduleTone(ctx, 659.25, 0.1, 0.12, 'triangle', 0.12); // E5
      scheduleTone(ctx, 783.99, 0.2, 0.14, 'triangle', 0.13); // G5
      scheduleTone(ctx, 1046.5, 0.32, 0.34, 'sine', 0.15); // C6
      return true;
    }

    // pop
    scheduleTone(ctx, 620, 0, 0.07, 'sine', 0.07);
    return true;
  } catch {
    return false;
  }
}
