import React, { useEffect, useState } from 'react';
import { Loader2, Pause, Play, Square, Volume2 } from 'lucide-react';
import {
  AudioPlaybackState,
  pauseActiveAudio,
  playNaturalTts,
  resumeActiveAudio,
  stopActiveAudio,
  subscribeAudioState,
} from '../utils/audioPlayer';
import { playSfx } from '../utils/soundEffects';

interface SpeakButtonProps {
  text: string;
  voiceName?: string;
  style?: string;
  label?: string;
  compact?: boolean;
  onError?: (msg: string) => void;
  onPlayStart?: () => void;
  onEnded?: () => void;
  onWordBoundary?: (wordIndex: number) => void;
  bypassPocketTts?: boolean;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  voiceName = 'Kore',
  style,
  label,
  compact = false,
  onError,
  onPlayStart,
  onEnded,
  onWordBoundary,
  bypassPocketTts = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [audioState, setAudioState] = useState<AudioPlaybackState>({ status: 'idle' });
  const itemKey = `${voiceName}::${text.trim()}`;

  useEffect(() => {
    return subscribeAudioState(setAudioState);
  }, []);

  const isThisActive =
    audioState.status !== 'idle' &&
    (audioState.activeKey === itemKey || audioState.activeKey === text.trim());

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loading) return;

    if (isThisActive && audioState.status === 'playing') {
      playSfx('pop');
      pauseActiveAudio();
      return;
    }

    if (isThisActive && audioState.status === 'paused') {
      playSfx('pop');
      resumeActiveAudio();
      return;
    }

    playSfx('pop');
    onPlayStart?.();
    setLoading(true);
    const result = await playNaturalTts({
      text,
      voiceName,
      style,
      activeKey: itemKey,
      onError,
      onEnded,
      onWordBoundary,
      bypassPocketTts,
    });
    setLoading(false);
    if (!result.ok && onError && result.error) {
      onError(result.error);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={
        isThisActive && audioState.status === 'playing'
          ? `توقف موقت ${text}`
          : isThisActive && audioState.status === 'paused'
            ? `ادامه پخش ${text}`
            : label
              ? `${label}: ${text}`
              : `تلفظ اسپانیایی ${text}`
      }
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 ${
        compact
          ? 'min-h-[42px] min-w-[42px] px-2.5 py-1.5 text-xs'
          : 'min-h-[44px] px-3.5 py-2 text-xs sm:text-sm'
      } ${
        isThisActive && audioState.status === 'playing'
          ? 'bg-purple-700 text-white dark:bg-purple-500 dark:text-slate-950 shadow-sm'
          : isThisActive && audioState.status === 'paused'
            ? 'bg-amber-500 text-white dark:bg-amber-400 dark:text-slate-950 shadow-sm'
            : 'bg-purple-50 text-purple-800 hover:bg-purple-100 dark:bg-purple-950/60 dark:text-purple-200 dark:hover:bg-purple-900/60 border border-purple-200/80 dark:border-purple-800/70'
      }`}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isThisActive && audioState.status === 'playing' ? (
        <Pause className="h-4 w-4" />
      ) : isThisActive && audioState.status === 'paused' ? (
        <Play className="h-4 w-4" />
      ) : (
        <Volume2 className="h-4 w-4" />
      )}
      {label && (
        <span>
          {loading
            ? '...'
            : isThisActive && audioState.status === 'playing'
              ? 'مکث'
              : isThisActive && audioState.status === 'paused'
                ? 'ادامه'
                : label}
        </span>
      )}
    </button>
  );
};

interface AudioPauseBarProps {
  uiLang: 'fa' | 'en' | 'es';
  showWhenIdle?: boolean;
  compact?: boolean;
  hideStop?: boolean;
}

export const AudioPauseBar: React.FC<AudioPauseBarProps> = ({
  uiLang,
  showWhenIdle = false,
  compact = false,
  hideStop = false,
}) => {
  const [audioState, setAudioState] = useState<AudioPlaybackState>({ status: 'idle' });

  useEffect(() => {
    return subscribeAudioState(setAudioState);
  }, []);

  if (!showWhenIdle && audioState.status === 'idle') {
    return null;
  }

  const isPlaying = audioState.status === 'playing';
  const isPaused = audioState.status === 'paused';
  const isActive = isPlaying || isPaused;

  return (
    <div className="inline-flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        disabled={!isActive}
        onClick={() => {
          playSfx('pop');
          if (isPlaying) pauseActiveAudio();
          else if (isPaused) resumeActiveAudio();
        }}
        className={`${
          compact ? 'min-h-[38px] px-3 py-1.5 text-xs' : 'min-h-[42px] px-3.5 py-2 text-xs sm:text-sm'
        } inline-flex items-center gap-1.5 rounded-xl font-semibold border transition-colors whitespace-nowrap disabled:opacity-45 ${
          isPlaying
            ? 'bg-amber-600 hover:bg-amber-700 border-amber-600 text-white'
            : isPaused
              ? 'bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:opacity-95 border-purple-700 text-white'
              : 'bg-white dark:bg-[#1E1638] border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200'
        }`}
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        <span>
          {isPlaying
            ? uiLang === 'fa'
              ? 'پاز (مکث)'
              : uiLang === 'es'
                ? 'Pausar'
                : 'Pause'
            : isPaused
              ? uiLang === 'fa'
                ? 'ادامه پخش'
                : uiLang === 'es'
                  ? 'Reanudar'
                  : 'Resume'
              : uiLang === 'fa'
                ? 'پاز و پخش'
                : uiLang === 'es'
                  ? 'Pausa / Reproducir'
                  : 'Pause / Play'}
        </span>
      </button>

      {isActive && !hideStop && (
        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            stopActiveAudio();
          }}
          aria-label={uiLang === 'fa' ? 'قطع کامل صدا' : 'Stop audio'}
          className={`${
            compact ? 'min-h-[38px] min-w-[38px]' : 'min-h-[42px] min-w-[42px]'
          } inline-flex items-center justify-center rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 hover:bg-red-100`}
        >
          <Square className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};
