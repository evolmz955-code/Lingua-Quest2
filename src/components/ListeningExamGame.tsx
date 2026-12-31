import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Download,
  Headphones,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { CefrLevel, NewMistakeInput, UiLanguage } from '../types';
import { LISTENING_GAME_BANK } from '../data/listeningGameBank';
import { apiFetch } from '../utils/apiBase';
import {
  deleteListeningAudioBlob,
  getListeningAudioBlob,
  saveListeningAudioBlob,
} from '../utils/listeningAudioStorage';
import {
  REQUIRED_LISTENING_PLAYS,
  buildListeningDownloadFilename,
  buildListeningMistakesFromRound,
  canRevealListeningQuestions,
  concatPcmWavBuffers,
  getListeningFormatLabelFa,
  getListeningVarietyLabelFa,
  isListeningTrackSaved,
  loadListeningHistory,
  loadSavedListeningTracks,
  normalizeAndValidateListeningChallenge,
  pickUnseenOfflineListeningChallenge,
  recordListeningHistory,
  saveListeningHistory,
  saveSavedListeningTracks,
  toggleSavedListeningTrack,
  updateSavedListeningMeta,
  type ListeningFormatFilter,
  type ListeningGameChallenge,
  type ListeningGameStage,
  type ListeningHistoryState,
  type ListeningLevelFilter,
  type SavedListeningEntry,
} from '../utils/listeningGameLogic';
import {
  getSpeakerPlaybackProfile,
  parseExamListeningScript,
} from '../utils/examAudioLogic';
import {
  pauseActiveAudio,
  playDialogueTts,
  playNaturalTts,
  resumeActiveAudio,
  stopActiveAudio,
} from '../utils/audioPlayer';
import { scoreGameRound } from '../utils/linguaLogic';
import { playSfx } from '../utils/soundEffects';
import { ClickableSpanishText, type TapWordHandler } from './ClickableSpanishText';
import { SpeakButton } from './SpeakButton';

interface ListeningExamGameProps {
  uiLang: UiLanguage;
  onEarnXp: (xp: number) => void;
  onLogMistakes?: (items: NewMistakeInput[]) => void;
  onTapWord: TapWordHandler;
  onAudioError?: (msg: string) => void;
}

type AudioSegmentMeta = {
  blobUrl: string;
  speaker: 'male' | 'female';
  speakerIndex: number;
  sameGenderRank: number;
  isMp3Fallback: boolean;
};

type AudioPayload = {
  blobUrl?: string;
  segments?: AudioSegmentMeta[];
  speakerCount?: number;
  combinedBlob?: Blob;
  downloadExt?: 'wav' | 'mp3';
};

const FORMAT_OPTIONS: Array<{ value: ListeningFormatFilter; labelFa: string; descFa: string }> = [
  { value: 'MIXED', labelFa: 'ترکیبی DELE و SIELE', descFa: 'تنوع کامل لهجه و ساختار' },
  { value: 'DELE', labelFa: 'آزمون DELE', descFa: 'اسپانیایی مادرید · مؤسسه سروانتس' },
  { value: 'SIELE', labelFa: 'آزمون SIELE', descFa: 'گویش‌های اسپانیا و آمریکای لاتین' },
];

const LEVEL_OPTIONS: Array<{ value: ListeningLevelFilter; labelFa: string }> = [
  { value: 'ALL', labelFa: 'همه سطوح' },
  { value: 'A1', labelFa: 'A1' },
  { value: 'A2', labelFa: 'A2' },
  { value: 'B1', labelFa: 'B1' },
  { value: 'B2', labelFa: 'B2' },
];

const WAVEFORM_BARS = [16, 28, 42, 22, 48, 34, 20, 44, 30, 18, 38, 26, 46, 24, 34, 18];

function formatClockSec(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function decodeBase64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function makeBlobFromBase64(base64: string, mimeType: string): { blob: Blob; blobUrl: string; bytes: Uint8Array } {
  const bytes = decodeBase64ToBytes(base64);
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const blob = new Blob([buffer], { type: mimeType || 'audio/wav' });
  return { blob, blobUrl: URL.createObjectURL(blob), bytes };
}

export const ListeningExamGame: React.FC<ListeningExamGameProps> = ({
  uiLang,
  onEarnXp,
  onLogMistakes,
  onTapWord,
  onAudioError,
}) => {
  const isFa = uiLang === 'fa';
  const [formatFilter, setFormatFilter] = useState<ListeningFormatFilter>('MIXED');
  const [levelFilter, setLevelFilter] = useState<ListeningLevelFilter>('ALL');
  const [stage, setStage] = useState<ListeningGameStage>('setup');
  const [history, setHistory] = useState<ListeningHistoryState>(() => loadListeningHistory());
  const [savedTracks, setSavedTracks] = useState<SavedListeningEntry[]>(() => loadSavedListeningTracks());
  const [showSavedList, setShowSavedList] = useState(false);
  const [isSavedPlayback, setIsSavedPlayback] = useState(false);
  const [savingTrackId, setSavingTrackId] = useState<string | null>(null);
  const [downloadingTrackId, setDownloadingTrackId] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<ListeningGameChallenge | null>(null);
  const [hasCompletedListening, setHasCompletedListening] = useState(false);
  const [playsUsed, setPlaysUsed] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showTranscriptFa, setShowTranscriptFa] = useState(true);

  // Audio playback tracking
  const [audioLoading, setAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [durationSec, setDurationSec] = useState(25);
  const [audioModeNote, setAudioModeNote] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cachedAudioRef = useRef<Record<string, AudioPayload>>({});
  const preloadPromisesRef = useRef<Record<string, Promise<AudioPayload | null>>>({});
  const preloadControllersRef = useRef<Record<string, AbortController>>({});
  const activeRunTokenRef = useRef(0);
  const playsUsedRef = useRef(0);
  const timerIdRef = useRef<number | null>(null);
  const rewardSubmittedRef = useRef<string | null>(null);

  const clearTimer = useCallback(() => {
    if (timerIdRef.current !== null) {
      window.clearInterval(timerIdRef.current);
      timerIdRef.current = null;
    }
  }, []);

  const stopAllPlayback = useCallback(() => {
    activeRunTokenRef.current += 1;
    clearTimer();
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    stopActiveAudio();
    setAudioLoading(false);
    setIsPlaying(false);
    setIsPaused(false);
  }, [clearTimer]);

  const revokeCachedAudio = useCallback(() => {
    Object.values(preloadControllersRef.current).forEach((ctrl) => {
      try {
        ctrl.abort();
      } catch {
        // ignore abort cleanup
      }
    });
    preloadControllersRef.current = {};
    preloadPromisesRef.current = {};
    Object.values(cachedAudioRef.current).forEach((entry) => {
      if (entry.blobUrl?.startsWith('blob:')) URL.revokeObjectURL(entry.blobUrl);
      entry.segments?.forEach((seg) => {
        if (seg.blobUrl?.startsWith('blob:')) URL.revokeObjectURL(seg.blobUrl);
      });
    });
    cachedAudioRef.current = {};
  }, []);

  useEffect(() => {
    return () => {
      stopAllPlayback();
      revokeCachedAudio();
    };
  }, [stopAllPlayback, revokeCachedAudio]);

  const fetchExamAudioPayload = useCallback(
    async (item: ListeningGameChallenge): Promise<AudioPayload | null> => {
      const existing = cachedAudioRef.current[item.id];
      if (existing) return existing;

      const inflight = preloadPromisesRef.current[item.id];
      if (inflight) return inflight;

      const controller = new AbortController();
      preloadControllersRef.current[item.id] = controller;
      const timeoutId = window.setTimeout(() => controller.abort(), 50000);

      const promise = (async (): Promise<AudioPayload | null> => {
        try {
          // 0) Check IndexedDB first so saved listening tracks replay offline instantly
          try {
            const offlineBlob = await getListeningAudioBlob(item.id);
            if (offlineBlob && offlineBlob.size > 0) {
              const ext: 'wav' | 'mp3' = offlineBlob.type.includes('mpeg') ? 'mp3' : 'wav';
              const payload: AudioPayload = {
                blobUrl: URL.createObjectURL(offlineBlob),
                combinedBlob: offlineBlob,
                downloadExt: ext,
              };
              cachedAudioRef.current[item.id] = payload;
              return payload;
            }
          } catch {
            // IndexedDB unavailable; fall through to network fetch
          }

          const res = await apiFetch('/api/certification-exam/audio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              script: item.scriptEs,
              family: item.examFormat,
              taskNumber: item.taskNumber,
            }),
          });
          const json = await res.json().catch(() => ({}));
          if (!res.ok) return null;

          if (typeof json?.audioBase64 === 'string' && json.audioBase64) {
            const mime = json.mimeType === 'audio/mpeg' ? 'audio/mpeg' : 'audio/wav';
            const { blob, blobUrl } = makeBlobFromBase64(json.audioBase64, mime);
            const payload: AudioPayload = {
              blobUrl,
              combinedBlob: blob,
              downloadExt: mime === 'audio/mpeg' ? 'mp3' : 'wav',
              speakerCount: typeof json.speakerCount === 'number' ? json.speakerCount : undefined,
            };
            cachedAudioRef.current[item.id] = payload;
            return payload;
          }

          if (Array.isArray(json?.segments) && json.segments.length > 0) {
            const seenKeys = new Map<string, number>();
            let maleCount = 0;
            let femaleCount = 0;
            const mappedSegments: AudioSegmentMeta[] = [];
            const wavBuffers: ArrayBuffer[] = [];
            const mp3Blobs: Blob[] = [];
            let allWav = true;
            let allMp3 = true;

            for (let idx = 0; idx < json.segments.length; idx++) {
              const seg = json.segments[idx] as {
                audioBase64?: string;
                mimeType?: string;
                speaker?: string;
                speakerLabel?: string;
                speakerIndex?: number;
                voice?: string;
              };
              if (!seg?.audioBase64) continue;
              const gender: 'male' | 'female' = seg.speaker === 'male' ? 'male' : 'female';
              const key = (seg.speakerLabel || seg.voice || `${gender}_${seg.speakerIndex ?? 0}`).toLowerCase();
              if (!seenKeys.has(key)) {
                seenKeys.set(key, gender === 'male' ? maleCount++ : femaleCount++);
              }
              const mime = seg.mimeType === 'audio/mpeg' ? 'audio/mpeg' : 'audio/wav';
              const { blob, blobUrl, bytes } = makeBlobFromBase64(seg.audioBase64, mime);
              if (mime === 'audio/mpeg') {
                allWav = false;
                mp3Blobs.push(blob);
              } else {
                allMp3 = false;
                wavBuffers.push(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
              }
              mappedSegments.push({
                blobUrl,
                speaker: gender,
                speakerIndex: typeof seg.speakerIndex === 'number' ? seg.speakerIndex : idx,
                sameGenderRank: seenKeys.get(key) ?? 0,
                isMp3Fallback: mime === 'audio/mpeg',
              });
            }

            if (mappedSegments.length > 0) {
              let combinedBlob: Blob | undefined;
              let downloadExt: 'wav' | 'mp3' | undefined;
              if (allWav && wavBuffers.length > 0) {
                const merged = concatPcmWavBuffers(wavBuffers);
                if (merged) {
                  const ab = merged.buffer.slice(merged.byteOffset, merged.byteOffset + merged.byteLength) as ArrayBuffer;
                  combinedBlob = new Blob([ab], { type: 'audio/wav' });
                  downloadExt = 'wav';
                }
              } else if (allMp3 && mp3Blobs.length > 0) {
                combinedBlob = new Blob(mp3Blobs, { type: 'audio/mpeg' });
                downloadExt = 'mp3';
              }

              const payload: AudioPayload = {
                segments: mappedSegments,
                combinedBlob,
                downloadExt,
                speakerCount: typeof json.speakerCount === 'number' ? json.speakerCount : undefined,
              };
              cachedAudioRef.current[item.id] = payload;
              return payload;
            }
          }
          return null;
        } catch {
          return null;
        } finally {
          window.clearTimeout(timeoutId);
          if (preloadControllersRef.current[item.id] === controller) {
            delete preloadControllersRef.current[item.id];
          }
          delete preloadPromisesRef.current[item.id];
        }
      })();

      preloadPromisesRef.current[item.id] = promise;
      return promise;
    },
    []
  );

  const handleAudioFinished = useCallback(
    (token: number) => {
      if (token !== activeRunTokenRef.current) return;
      clearTimer();
      setAudioLoading(false);
      setIsPlaying(false);
      setIsPaused(false);
      setProgressPct(100);
      const nextPlays = Math.min(REQUIRED_LISTENING_PLAYS, playsUsedRef.current + 1);
      playsUsedRef.current = nextPlays;
      setPlaysUsed(nextPlays);
      if (nextPlays >= REQUIRED_LISTENING_PLAYS) {
        setHasCompletedListening(true);
        setStage((prev) => {
          if (prev === 'listening') {
            playSfx('pop');
            return 'answering';
          }
          return prev;
        });
      } else {
        playSfx('pop');
      }
    },
    [clearTimer]
  );

  const startTimedPlaybackSimulation = useCallback(
    (targetSec: number, token: number, note?: string) => {
      clearTimer();
      const safeDuration = Math.max(4, targetSec);
      const startedAt = Date.now();
      setDurationSec(safeDuration);
      setElapsedSec(0);
      setProgressPct(4);
      setIsPlaying(true);
      setIsPaused(false);
      if (note) setAudioModeNote(note);

      timerIdRef.current = window.setInterval(() => {
        if (token !== activeRunTokenRef.current) {
          clearTimer();
          return;
        }
        const elapsed = (Date.now() - startedAt) / 1000;
        const pct = Math.min(100, Math.round((elapsed / safeDuration) * 100));
        setElapsedSec(Math.min(safeDuration, Math.round(elapsed)));
        setProgressPct(pct);
        if (elapsed >= safeDuration) {
          handleAudioFinished(token);
        }
      }, 250);
    },
    [clearTimer, handleAudioFinished]
  );

  const startSpeechProgressTicker = useCallback(
    (estSec: number, token: number) => {
      clearTimer();
      const startedAt = Date.now();
      const safeEst = Math.max(6, estSec);
      const watchdogMaxSec = Math.max(30, Math.round(safeEst * 2.2) + 25);
      setDurationSec(safeEst);
      setElapsedSec(0);
      setProgressPct(3);

      timerIdRef.current = window.setInterval(() => {
        if (token !== activeRunTokenRef.current) {
          clearTimer();
          return;
        }
        const elapsed = (Date.now() - startedAt) / 1000;
        if (elapsed >= watchdogMaxSec) {
          stopActiveAudio();
          handleAudioFinished(token);
          return;
        }
        setElapsedSec(Math.min(safeEst, Math.round(elapsed)));
        setProgressPct(Math.min(96, Math.round((elapsed / safeEst) * 96)));
      }, 350);
    },
    [clearTimer, handleAudioFinished]
  );

  const playUrlListSequentially = useCallback(
    async (items: Array<{ blobUrl: string; rateMultiplier?: number; preservePitch?: boolean }>, token: number) => {
      for (let i = 0; i < items.length; i++) {
        if (token !== activeRunTokenRef.current) return;
        const item = items[i];
        await new Promise<void>((resolve, reject) => {
          const audio = new Audio(item.blobUrl);
          const rate = item.rateMultiplier ?? 1;
          const preservePitch = item.preservePitch ?? true;
          const applyPlaybackProfile = () => {
            audio.defaultPlaybackRate = rate;
            audio.playbackRate = rate;
            const anyAudio = audio as HTMLAudioElement & {
              preservesPitch?: boolean;
              webkitPreservesPitch?: boolean;
              mozPreservesPitch?: boolean;
            };
            if ('preservesPitch' in anyAudio) anyAudio.preservesPitch = preservePitch;
            if ('webkitPreservesPitch' in anyAudio) anyAudio.webkitPreservesPitch = preservePitch;
            if ('mozPreservesPitch' in anyAudio) anyAudio.mozPreservesPitch = preservePitch;
          };
          applyPlaybackProfile();
          audio.addEventListener('loadedmetadata', applyPlaybackProfile);
          audio.addEventListener('canplay', applyPlaybackProfile);
          audioRef.current = audio;
          audio.ontimeupdate = () => {
            if (token !== activeRunTokenRef.current) return;
            const segDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
            if (segDur > 0) {
              const segProgress = audio.currentTime / segDur;
              const overall = ((i + segProgress) / items.length) * 100;
              setProgressPct(Math.min(99, Math.round(overall)));
              setElapsedSec(Math.round(audio.currentTime));
              setDurationSec(Math.round(segDur * items.length));
            }
          };
          audio.onended = () => resolve();
          audio.onerror = () => reject(new Error('Audio element playback failed'));
          void audio.play().catch(reject);
        });
      }
    },
    []
  );

  const handleTogglePlay = async () => {
    if (!challenge || audioLoading) return;
    if (!isSavedPlayback && playsUsed >= REQUIRED_LISTENING_PLAYS && !isPlaying && !isPaused) return;

    if (isPlaying && !isPaused) {
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      } else {
        pauseActiveAudio();
      }
      clearTimer();
      setIsPaused(true);
      return;
    }

    if (isPlaying && isPaused) {
      if (audioRef.current && audioRef.current.src) {
        setIsPaused(false);
        void audioRef.current.play().catch(() => {
          stopAllPlayback();
        });
      } else {
        resumeActiveAudio();
        setIsPaused(false);
        const remaining = Math.max(4, Math.round(((100 - progressPct) / 100) * durationSec));
        const token = activeRunTokenRef.current;
        startSpeechProgressTicker(remaining, token);
      }
      return;
    }

    // Start fresh playback
    stopAllPlayback();
    const token = activeRunTokenRef.current;
    setAudioLoading(true);
    setAudioModeNote(null);
    setProgressPct(0);
    setElapsedSec(0);
    setDurationSec(challenge.estimatedDurationSec);

    // 1) Await warm/preloaded multi-speaker Gemini studio exam audio (shared with round preload)
    const payload = await fetchExamAudioPayload(challenge);
    if (token !== activeRunTokenRef.current) return;

    if (payload && (payload.blobUrl || (payload.segments && payload.segments.length > 0))) {
      try {
        setAudioLoading(false);
        setIsPlaying(true);
        setIsPaused(false);
        const clipItems = payload.blobUrl
          ? [{ blobUrl: payload.blobUrl }]
          : (payload.segments || []).map((s) => {
              const profile = getSpeakerPlaybackProfile({
                engine: s.isMp3Fallback ? 'mp3' : 'studio',
                gender: s.speaker,
                sameGenderRank: s.sameGenderRank,
                speakerIndex: s.speakerIndex,
              });
              return {
                blobUrl: s.blobUrl,
                rateMultiplier: profile.rateMultiplier,
                preservePitch: profile.preservePitch,
              };
            });
        await playUrlListSequentially(clipItems, token);
        handleAudioFinished(token);
        return;
      } catch {
        if (token !== activeRunTokenRef.current) return;
      }
    }

    // 2) Fallback: distinct multi-speaker dialogue synthesis OR studio single voice
    const parsed = parseExamListeningScript(
      challenge.scriptEs,
      challenge.examFormat,
      challenge.taskNumber
    );
    const validTurns = parsed.turns.filter((t) => t.text.trim().length > 0);
    const estTotal = Math.max(8, challenge.estimatedDurationSec);

    if (parsed.speakerCount >= 2 && validTurns.length >= 2) {
      setAudioLoading(false);
      setIsPlaying(true);
      setIsPaused(false);
      startSpeechProgressTicker(estTotal, token);

      const firstMale = validTurns.find((t) => t.gender === 'male')?.voice;
      const firstFemale = validTurns.find((t) => t.gender === 'female')?.voice;
      const dlgRes = await playDialogueTts({
        lines: validTurns.map((turn) => ({
          speaker: turn.gender,
          speakerName: turn.speakerLabel,
          speakerNumber: turn.speakerNumber,
          voice: turn.voice,
          style: turn.style,
          text: turn.text.trim(),
        })),
        maleVoice: firstMale,
        femaleVoice: firstFemale,
        activeKey: `listening-dialogue-${challenge.id}-${token}`,
        onEnded: () => handleAudioFinished(token),
      });

      if (token !== activeRunTokenRef.current) return;
      if (dlgRes.ok) {
        return;
      }
      clearTimer();
      setIsPlaying(false);
    } else if (validTurns.length >= 1) {
      const combinedText = validTurns.map((t) => t.text.trim()).join(' ');
      const primaryVoice = validTurns[0]?.voice || 'Kore';
      const primaryStyle = validTurns[0]?.style;

      setAudioLoading(false);
      setIsPlaying(true);
      setIsPaused(false);
      startSpeechProgressTicker(estTotal, token);

      const singleOk = await new Promise<boolean>((resolve) => {
        let settled = false;
        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          resolve(ok);
        };
        const safetyMs = Math.max(25000, Math.round(estTotal * 2200) + 15000);
        const safetyTimer = window.setTimeout(() => finish(true), safetyMs);

        void playNaturalTts({
          text: combinedText,
          voiceName: primaryVoice,
          style: primaryStyle,
          preferStudio: true,
          activeKey: `listening-single-${challenge.id}-${token}`,
          onEnded: () => {
            window.clearTimeout(safetyTimer);
            finish(true);
          },
          onError: () => {
            window.clearTimeout(safetyTimer);
            finish(false);
          },
        }).then((res) => {
          if (!res.ok) {
            window.clearTimeout(safetyTimer);
            finish(false);
          }
        });
      });

      if (token !== activeRunTokenRef.current) return;
      if (singleOk) {
        handleAudioFinished(token);
        return;
      }
      clearTimer();
      setIsPlaying(false);
    }

    if (token !== activeRunTokenRef.current) return;

    // 3) Final fail-safe: if device/headless browser blocks audio synthesis, run calibrated timed listening simulation
    onAudioError?.('');
    startTimedPlaybackSimulation(
      4.5,
      token,
      isFa
        ? 'مرورگر امکان پخش خودکار صدا را نداشت؛ زمان‌سنج شبیه‌سازی‌شده شنیداری فعال شد و پس از پایان، سؤالات پس از ۲ نوبت باز می‌شوند.'
        : 'Browser blocked audio playback; calibrated listening timer active until 2 plays complete.'
    );
  };

  const startNewRound = async (customFormat?: ListeningFormatFilter, customLevel?: ListeningLevelFilter) => {
    const activeFormat = customFormat ?? formatFilter;
    const activeLevel = customLevel ?? levelFilter;

    stopAllPlayback();
    revokeCachedAudio();
    playSfx('pop');
    setNoticeText(null);
    setErrorMessage(null);
    setAudioModeNote(null);
    setSaveFeedback(null);
    setIsSavedPlayback(false);
    setHasCompletedListening(false);
    playsUsedRef.current = 0;
    setPlaysUsed(0);
    setSelectedAnswers({});
    setProgressPct(0);
    setElapsedSec(0);
    rewardSubmittedRef.current = null;
    setStage('loading');

    const baseSeed = Date.now() + Math.floor(Math.random() * 10000);
    let nextChallenge: ListeningGameChallenge | null = null;
    let usedFallbackNotice: string | null = null;
    let lastOnlineError: string | null = null;

    // Always try online generation first so every exam is fresh and non-repeating
    for (let attempt = 0; attempt < 2 && !nextChallenge; attempt++) {
      const attemptSeed = baseSeed + attempt * 997;
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 28000);
      try {
        const res = await apiFetch('/api/listening-game/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            formatFilter: activeFormat,
            levelFilter: activeLevel,
            excludeIds: history.seenIds,
            excludeTopics: history.seenTopics,
            excludeTitles: history.seenTitles || [],
            seed: attemptSeed,
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          lastOnlineError =
            typeof json?.error === 'string' && json.error.trim()
              ? json.error.trim()
              : isFa
                ? 'پاسخ نامعتبر از سرویس تولید آنلاین آزمون شنیداری.'
                : 'Invalid response from online listening generator.';
          continue;
        }
        if (json?.challenge) {
          const candidate = normalizeAndValidateListeningChallenge(json.challenge, {
            sourceEngine: 'ai',
            seed: attemptSeed,
          });
          const seenTitleLower = new Set((history.seenTitles || []).map((t) => t.toLowerCase()));
          const isDuplicateTitle = Boolean(candidate.titleEs && seenTitleLower.has(candidate.titleEs.toLowerCase()));
          if (!history.seenIds.includes(candidate.id) && (!isDuplicateTitle || attempt === 1)) {
            nextChallenge = candidate;
          }
        }
      } catch {
        lastOnlineError = isFa
          ? 'اتصال به سرویس آنلاین ساخت آزمون شنیداری برقرار نشد.'
          : 'Could not reach online listening exam generator.';
      } finally {
        window.clearTimeout(timeoutId);
      }
    }

    // If online generation is temporarily unavailable, only fall back to a genuinely unseen offline track
    if (!nextChallenge) {
      const unseenOffline = pickUnseenOfflineListeningChallenge({
        bank: LISTENING_GAME_BANK,
        formatFilter: activeFormat,
        levelFilter: activeLevel,
        history,
        seed: baseSeed,
      });
      if (unseenOffline) {
        nextChallenge = unseenOffline;
        usedFallbackNotice = isFa
          ? 'ساخت آنلاین موقتاً در دسترس نبود؛ یک فایل دیده‌نشده و غیرتکراری بارگذاری شد.'
          : 'Online generation was temporarily unavailable; loaded an unseen track instead.';
      }
    }

    if (!nextChallenge) {
      setErrorMessage(
        lastOnlineError ||
          (isFa
            ? 'برای جلوگیری از تکرار آزمون، ساخت فایل شنیداری جدید نیازمند اتصال آنلاین است. دوباره تلاش کنید.'
            : 'Online generation is required to create a fresh non-repeating listening exam. Please try again.')
      );
      setStage('error');
      return;
    }

    const updatedHistory = recordListeningHistory(history, nextChallenge);
    saveListeningHistory(updatedHistory);
    setHistory(updatedHistory);
    setChallenge(nextChallenge);
    setDurationSec(nextChallenge.estimatedDurationSec);
    setNoticeText(usedFallbackNotice);
    setStage('listening');
    void fetchExamAudioPayload(nextChallenge);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (!challenge || selectedAnswers[questionId] !== undefined) return;
    const targetQ = challenge.questions.find((q) => q.id === questionId);
    if (!targetQ) return;
    const isCorrect = optionIdx === targetQ.correctIndex;
    playSfx(isCorrect ? 'correct' : 'wrong');
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const answeredCount = challenge
    ? challenge.questions.filter((q) => typeof selectedAnswers[q.id] === 'number').length
    : 0;
  const allQuestionsAnswered = Boolean(challenge && answeredCount === challenge.questions.length);

  const correctCount = challenge
    ? challenge.questions.filter((q) => selectedAnswers[q.id] === q.correctIndex).length
    : 0;

  const flashSaveFeedback = useCallback((msg: string) => {
    setSaveFeedback(msg);
    window.setTimeout(() => {
      setSaveFeedback((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const handleToggleSaveTrack = async (target: ListeningGameChallenge) => {
    if (savingTrackId) return;
    const currentlySaved = isListeningTrackSaved(savedTracks, target.id);
    if (currentlySaved) {
      const { entries } = toggleSavedListeningTrack(savedTracks, target);
      saveSavedListeningTracks(entries);
      setSavedTracks(entries);
      try {
        await deleteListeningAudioBlob(target.id);
      } catch {
        // ignore IndexedDB delete errors
      }
      playSfx('pop');
      flashSaveFeedback(isFa ? 'از فایل‌های ذخیره‌شده حذف شد.' : 'Removed from saved tracks.');
      return;
    }

    setSavingTrackId(target.id);
    playSfx('save');
    const cached = cachedAudioRef.current[target.id];
    let hasOfflineAudio = false;
    if (cached?.combinedBlob) {
      try {
        await saveListeningAudioBlob(target.id, cached.combinedBlob);
        hasOfflineAudio = true;
      } catch {
        hasOfflineAudio = false;
      }
    }

    const { entries } = toggleSavedListeningTrack(savedTracks, target, {
      hasOfflineAudio,
    });
    saveSavedListeningTracks(entries);
    setSavedTracks(entries);
    setSavingTrackId(null);
    flashSaveFeedback(
      hasOfflineAudio
        ? (isFa ? 'فایل شنیداری و سؤالات برای پخش آفلاین ذخیره شدند.' : 'Saved with offline audio.')
        : (isFa ? 'در فهرست فایل‌های ذخیره‌شده ثبت شد.' : 'Saved to your listening library.')
    );

    // If audio wasn't ready yet, cache it silently to IndexedDB in background
    if (!hasOfflineAudio) {
      void fetchExamAudioPayload(target).then(async (payload) => {
        if (!payload?.combinedBlob) return;
        try {
          await saveListeningAudioBlob(target.id, payload.combinedBlob);
          setSavedTracks((prev) => {
            if (!isListeningTrackSaved(prev, target.id)) return prev;
            const next = updateSavedListeningMeta(prev, target.id, { hasOfflineAudio: true });
            saveSavedListeningTracks(next);
            return next;
          });
        } catch {
          // ignore background IndexedDB save failure
        }
      });
    }
  };

  const handleDownloadTrackAudio = async (target: ListeningGameChallenge) => {
    if (downloadingTrackId) return;
    setDownloadingTrackId(target.id);
    try {
      const payload = cachedAudioRef.current[target.id] || (await fetchExamAudioPayload(target));
      if (!payload?.combinedBlob) {
        flashSaveFeedback(
          isFa
            ? 'در حال حاضر فایل صوتی برای دانلود در دسترس نیست. اتصال سرور را بررسی کن.'
            : 'Audio file is not available for download right now.'
        );
        return;
      }
      const ext: 'wav' | 'mp3' =
        payload.downloadExt || (payload.combinedBlob.type.includes('mpeg') ? 'mp3' : 'wav');
      const filename = buildListeningDownloadFilename(target, ext);
      const url = URL.createObjectURL(payload.combinedBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      playSfx('save');
      flashSaveFeedback(isFa ? `فایل صوتی دانلود شد (${ext.toUpperCase()}).` : `Audio downloaded (${ext.toUpperCase()}).`);
    } finally {
      setDownloadingTrackId(null);
    }
  };

  const handleOpenSavedTrack = (entry: SavedListeningEntry) => {
    stopAllPlayback();
    revokeCachedAudio();
    playSfx('pop');
    setSaveFeedback(null);
    setNoticeText(null);
    setAudioModeNote(null);
    setIsSavedPlayback(true);
    setHasCompletedListening(true);
    playsUsedRef.current = REQUIRED_LISTENING_PLAYS;
    setPlaysUsed(REQUIRED_LISTENING_PLAYS);
    setSelectedAnswers({});
    setProgressPct(0);
    setElapsedSec(0);
    rewardSubmittedRef.current = entry.challenge.id;
    setChallenge(entry.challenge);
    setDurationSec(entry.challenge.estimatedDurationSec);
    setStage('answering');
    void fetchExamAudioPayload(entry.challenge);
  };

  const handleFinishRound = () => {
    if (!challenge || !allQuestionsAnswered) return;
    stopAllPlayback();
    playSfx('fanfare');
    if (isListeningTrackSaved(savedTracks, challenge.id)) {
      const nextSaved = updateSavedListeningMeta(savedTracks, challenge.id, {
        lastScore: { correct: correctCount, total: challenge.questions.length },
      });
      saveSavedListeningTracks(nextSaved);
      setSavedTracks(nextSaved);
    }
    if (rewardSubmittedRef.current !== challenge.id) {
      rewardSubmittedRef.current = challenge.id;
      const summary = scoreGameRound(correctCount, challenge.questions.length, correctCount);
      onEarnXp(summary.xpEarned + 25);
      const mistakes = buildListeningMistakesFromRound({
        challenge,
        selectedAnswers,
      });
      if (mistakes.length > 0 && onLogMistakes) {
        onLogMistakes(mistakes);
      }
    }
    setStage('summary');
  };

  const handleResetHistory = () => {
    const empty: ListeningHistoryState = { seenIds: [], seenTopics: [], seenTitles: [] };
    saveListeningHistory(empty);
    setHistory(empty);
    playSfx('pop');
  };

  const questionsRevealed = canRevealListeningQuestions({
    stage,
    hasCompletedListening,
    playsUsed,
  });

  if (stage === 'setup') {
    return (
      <div
        data-testid="listening-exam-setup"
        className="rounded-3xl border border-purple-200/90 dark:border-purple-800/70 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-4 shadow-sm"
      >
        <div className="flex items-center gap-3 border-b border-purple-100 dark:border-purple-800/60 pb-3.5">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-purple-600 to-fuchsia-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Headphones className="h-5 w-5" />
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug">
            {isFa ? 'چالش درک شنیداری استاندارد DELE و SIELE' : 'DELE & SIELE Listening Comprehension'}
          </h2>
        </div>

        {/* Compact Single-Row Level Filter (placed above Exam Format) */}
        <div className="space-y-2" data-testid="listening-level-section">
          <p className="text-xs font-bold text-purple-900 dark:text-purple-200">
            {isFa ? '۱. انتخاب سطح CEFR:' : '1. CEFR Level:'}
          </p>
          <div className="grid grid-cols-[1.45fr_1fr_1fr_1fr_1fr] gap-1 p-0.5 rounded-xl bg-purple-100/80 dark:bg-[#221942] w-full">
            {LEVEL_OPTIONS.map((opt) => {
              const active = levelFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  data-testid={`listening-level-${opt.value}`}
                  onClick={() => {
                    playSfx('pop');
                    setLevelFilter(opt.value);
                  }}
                  aria-pressed={active}
                  className={`min-h-[30px] w-full px-1.5 sm:px-3 py-1 rounded-lg text-[11px] font-bold transition-colors flex items-center justify-center text-center whitespace-nowrap ${
                    active
                      ? 'bg-amber-500 text-purple-950 shadow-xs'
                      : 'text-slate-600 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
                  }`}
                >
                  {opt.labelFa}
                </button>
              );
            })}
          </div>
        </div>

        {/* Exam Format Filter */}
        <div className="space-y-2" data-testid="listening-format-section">
          <p className="text-xs font-bold text-purple-900 dark:text-purple-200">
            {isFa ? '۲. انتخاب ساختار آزمون:' : '2. Exam Format:'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {FORMAT_OPTIONS.map((opt) => {
              const active = formatFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  data-testid={`listening-format-${opt.value}`}
                  onClick={() => {
                    playSfx('pop');
                    setFormatFilter(opt.value);
                  }}
                  aria-pressed={active}
                  className={`rounded-2xl border p-3 text-right transition-all ${
                    active
                      ? 'border-purple-600 bg-purple-600 text-white shadow-sm'
                      : 'border-purple-200 dark:border-purple-800/70 bg-purple-50/40 dark:bg-[#1E1638] text-purple-950 dark:text-purple-100 hover:border-purple-400'
                  }`}
                >
                  <div className="text-sm font-extrabold">{opt.labelFa}</div>
                  <div className={`text-[11px] mt-0.5 ${active ? 'text-purple-100' : 'text-slate-500 dark:text-purple-300/80'}`}>
                    {opt.descFa}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            data-testid="start-listening-game"
            onClick={() => void startNewRound()}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:from-purple-800 hover:to-fuchsia-700 text-white px-7 py-2 text-sm font-extrabold shadow-sm whitespace-nowrap transition-transform active:scale-[0.99]"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>{isFa ? 'شروع' : 'Start'}</span>
          </button>

          <button
            type="button"
            data-testid="toggle-saved-listening-list"
            aria-expanded={showSavedList}
            onClick={() => {
              playSfx('pop');
              setShowSavedList((v) => !v);
            }}
            className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
              showSavedList
                ? 'border-purple-600 bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-amber-300'
                : 'border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1E1638] text-purple-900 dark:text-purple-100 hover:border-purple-400'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5 shrink-0" />
            <span className="tabular-nums">
              {isFa ? `ذخیره‌شده‌ها (${savedTracks.length})` : `Saved (${savedTracks.length})`}
            </span>
          </button>

          {history.seenIds.length > 0 && (
            <button
              type="button"
              onClick={handleResetHistory}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-purple-300 hover:border-purple-400 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isFa ? `پاک کردن سابقه (${history.seenIds.length})` : `Reset (${history.seenIds.length})`}</span>
            </button>
          )}
        </div>

        {showSavedList && (
          <div
            data-testid="saved-listening-panel"
            className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/50 dark:bg-[#1E1638]/70 p-3 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-purple-950 dark:text-white">
                {isFa ? 'فایل‌های شنیداری ذخیره‌شده' : 'Saved Listening Tracks'}
              </p>
              {saveFeedback && (
                <span className="text-[11px] font-semibold text-purple-700 dark:text-amber-300">
                  {saveFeedback}
                </span>
              )}
            </div>

            {savedTracks.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-purple-300/80 py-3 text-center">
                {isFa
                  ? 'هنوز فایل شنیداری ذخیره نشده است. هنگام پخش یا در پایان هر دور روی «ذخیره» بزنید.'
                  : 'No saved listening files yet. Tap Save on any track to keep it here.'}
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                {savedTracks.map((entry) => {
                  const item = entry.challenge;
                  return (
                    <div
                      key={item.id}
                      data-testid={`saved-listening-item-${item.id}`}
                      className="rounded-xl border border-purple-200/80 dark:border-purple-800/70 bg-white dark:bg-[#17112E] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-extrabold text-purple-950 dark:text-white truncate">
                          {item.titleFa}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-purple-300/80 tabular-nums">
                          {item.examFormat} · {item.level} · {getListeningFormatLabelFa(item.audioFormat)}
                          {entry.lastScore
                            ? ` · ${entry.lastScore.correct}/${entry.lastScore.total}`
                            : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenSavedTrack(entry)}
                          className="min-h-[32px] inline-flex items-center gap-1 rounded-lg bg-purple-700 hover:bg-purple-800 text-white px-2.5 py-1 text-[11px] font-bold whitespace-nowrap"
                        >
                          <Play className="h-3 w-3" />
                          <span>{isFa ? 'پخش و مرور' : 'Open'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={downloadingTrackId === item.id}
                          onClick={() => void handleDownloadTrackAudio(item)}
                          aria-label={isFa ? 'دانلود فایل صوتی' : 'Download audio'}
                          className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-lg border border-purple-200 dark:border-purple-700 bg-purple-50/70 dark:bg-[#221942] text-purple-800 dark:text-amber-300 hover:border-purple-400 disabled:opacity-50"
                        >
                          {downloadingTrackId === item.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Download className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleSaveTrack(item)}
                          aria-label={isFa ? 'حذف از ذخیره‌شده‌ها' : 'Remove saved track'}
                          className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-lg border border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 hover:border-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (stage === 'loading') {
    return (
      <div className="rounded-3xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#17112E] p-10 flex flex-col items-center justify-center text-center gap-3">
        <Loader2 className="h-9 w-9 text-purple-600 dark:text-amber-300 animate-spin" />
        <p className="text-sm font-bold text-purple-950 dark:text-white">
          {isFa ? 'در حال ساخت آزمون شنیداری جدید و غیرتکراری به‌صورت آنلاین...' : 'Generating a fresh online listening exam...'}
        </p>
        <p className="text-xs text-slate-500 dark:text-purple-300/80">
          {isFa
            ? 'سؤالات اسپانیایی پس از دو بار شنیدن فایل صوتی نمایان می‌شوند.'
            : 'Spanish questions remain hidden until two full listens complete.'}
        </p>
      </div>
    );
  }

  if (stage === 'error' || !challenge) {
    return (
      <div
        data-testid="listening-exam-error"
        className="rounded-3xl border border-red-200 dark:border-red-800/60 bg-white dark:bg-[#17112E] p-6 text-center space-y-3"
      >
        <AlertCircle className="h-8 w-8 text-red-500 mx-auto" />
        <p className="text-sm font-bold text-purple-950 dark:text-white leading-relaxed">
          {errorMessage || (isFa ? 'فایل شنیداری بارگذاری نشد.' : 'Could not load listening challenge.')}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => void startNewRound()}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white px-4 py-2 text-xs font-extrabold shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{isFa ? 'تلاش مجدد آنلاین' : 'Retry Online'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setErrorMessage(null);
              setStage('setup');
            }}
            className="min-h-[38px] rounded-xl border border-purple-200 dark:border-purple-800 px-4 py-2 text-xs font-bold text-purple-900 dark:text-purple-100"
          >
            {isFa ? 'بازگشت' : 'Back'}
          </button>
        </div>
      </div>
    );
  }

  const parsedScript = parseExamListeningScript(
    challenge.scriptEs,
    challenge.examFormat,
    challenge.taskNumber
  );

  return (
    <div data-testid="listening-exam-active" className="space-y-4">
      {/* Header Metadata Strip (Clean separators, no badge clutter) */}
      <div className="rounded-3xl border border-purple-200/90 dark:border-purple-800/70 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-100 dark:border-purple-800/60 pb-3">
          <div className="text-xs font-bold text-purple-700 dark:text-amber-300">
            {challenge.examFormat} · سطح {challenge.level as CefrLevel} ·{' '}
            {getListeningFormatLabelFa(challenge.audioFormat)} ·{' '}
            {getListeningVarietyLabelFa(challenge.variety)}
            {parsedScript.speakerCount >= 2 && (
              <span>
                {' '}
                · {parsedScript.speakerCount} گوینده مجزا ({parsedScript.speakers.map((s) => s.speakerLabel).join('، ')})
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div
              data-testid="listening-play-counter"
              className="text-[11px] font-semibold text-slate-500 dark:text-purple-300/80 tabular-nums"
            >
              {isSavedPlayback
                ? (isFa ? 'پخش ذخیره‌شده' : 'Saved track')
                : (isFa ? `پخش ${playsUsed} از ${REQUIRED_LISTENING_PLAYS}` : `Play ${playsUsed} of ${REQUIRED_LISTENING_PLAYS}`)}
            </div>
            <button
              type="button"
              data-testid="save-listening-track-btn"
              disabled={savingTrackId === challenge.id}
              onClick={() => void handleToggleSaveTrack(challenge)}
              className={`min-h-[30px] inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap transition-colors ${
                isListeningTrackSaved(savedTracks, challenge.id)
                  ? 'border-purple-600 bg-purple-600 text-white'
                  : 'border-purple-200 dark:border-purple-700 bg-purple-50/70 dark:bg-[#1E1638] text-purple-900 dark:text-amber-300 hover:border-purple-400'
              }`}
            >
              {isListeningTrackSaved(savedTracks, challenge.id) ? (
                <BookmarkCheck className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Bookmark className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                {isListeningTrackSaved(savedTracks, challenge.id)
                  ? (isFa ? 'ذخیره‌شده' : 'Saved')
                  : (isFa ? 'ذخیره' : 'Save')}
              </span>
            </button>
            <button
              type="button"
              data-testid="download-listening-audio-btn"
              disabled={downloadingTrackId === challenge.id}
              onClick={() => void handleDownloadTrackAudio(challenge)}
              aria-label={isFa ? 'دانلود فایل صوتی' : 'Download audio'}
              className="min-h-[30px] inline-flex items-center gap-1 rounded-lg border border-purple-200 dark:border-purple-700 bg-purple-50/70 dark:bg-[#1E1638] px-2.5 py-1 text-[11px] font-bold text-purple-900 dark:text-purple-100 hover:border-purple-400 whitespace-nowrap disabled:opacity-50"
            >
              {downloadingTrackId === challenge.id ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
              ) : (
                <Download className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{isFa ? 'دانلود' : 'Audio'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <h2 className="text-base sm:text-xl font-extrabold text-purple-950 dark:text-white">
            {challenge.titleFa}
          </h2>
          <div>
            <span dir="ltr" className="inline-block font-es text-xs sm:text-sm font-semibold text-purple-700 dark:text-purple-300">
              {challenge.titleEs}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed pt-1">
            {challenge.contextFa}
          </p>
        </div>

        {saveFeedback && (
          <div className="rounded-xl border border-purple-200 dark:border-purple-700/60 bg-purple-50/80 dark:bg-purple-950/40 px-3.5 py-2 text-xs font-semibold text-purple-900 dark:text-amber-300">
            {saveFeedback}
          </div>
        )}

        {noticeText && (
          <div className="rounded-xl border border-amber-200 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200">
            {noticeText}
          </div>
        )}

        {/* Audio Player Stage (Visible in listening and as completed status bar in answering) */}
        {stage !== 'summary' && (
          <div
            data-testid="listening-audio-player-box"
            className="rounded-2xl border border-purple-200/90 dark:border-purple-600/50 bg-gradient-to-br from-purple-100 via-violet-50 to-fuchsia-100/80 dark:from-purple-900/70 dark:via-purple-800/55 dark:to-fuchsia-900/50 text-purple-950 dark:text-white p-4 sm:p-5 space-y-4 shadow-xs transition-colors"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  data-testid="listening-play-btn"
                  disabled={audioLoading || (!isSavedPlayback && playsUsed >= REQUIRED_LISTENING_PLAYS && !isPlaying && !isPaused)}
                  onClick={() => void handleTogglePlay()}
                  className="min-h-[48px] shrink-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:from-purple-800 hover:to-fuchsia-700 dark:from-amber-400 dark:to-amber-300 dark:hover:from-amber-300 dark:hover:to-amber-200 disabled:opacity-50 text-white dark:text-purple-950 px-4 py-2.5 text-xs sm:text-sm font-extrabold shadow-sm whitespace-nowrap transition-colors"
                >
                  {audioLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                      <span>{isFa ? 'آماده‌سازی صدا...' : 'Loading audio...'}</span>
                    </>
                  ) : isPlaying && !isPaused ? (
                    <>
                      <Pause className="h-4 w-4 shrink-0" />
                      <span>{isFa ? 'توقف موقت' : 'Pause'}</span>
                    </>
                  ) : isPlaying && isPaused ? (
                    <>
                      <Play className="h-4 w-4 shrink-0" />
                      <span>{isFa ? 'ادامه پخش' : 'Resume'}</span>
                    </>
                  ) : isSavedPlayback ? (
                    <>
                      <Play className="h-4 w-4 shrink-0" />
                      <span>{isFa ? 'پخش مجدد فایل' : 'Replay Audio'}</span>
                    </>
                  ) : playsUsed >= REQUIRED_LISTENING_PLAYS ? (
                    <>
                      <Volume2 className="h-4 w-4 shrink-0" />
                      <span>{isFa ? 'پایان ۲ نوبت پخش' : '2 plays completed'}</span>
                    </>
                  ) : playsUsed === 1 ? (
                    <>
                      <Play className="h-4 w-4 shrink-0" />
                      <span>{isFa ? 'پخش نوبت دوم (۲ از ۲)' : 'Play 2nd Time (2 of 2)'}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 shrink-0" />
                      <span>{isFa ? 'پخش فایل شنیداری (۱ از ۲)' : 'Play Audio (1 of 2)'}</span>
                    </>
                  )}
                </button>

                <div className="text-xs text-purple-900/90 dark:text-purple-100 space-y-0.5">
                  <div className="font-bold">
                    {stage === 'listening'
                      ? isPlaying
                        ? isFa
                          ? `در حال پخش نوبت ${playsUsed + 1} از ${REQUIRED_LISTENING_PLAYS}... با دقت گوش دهید`
                          : `Playing listen ${playsUsed + 1} of ${REQUIRED_LISTENING_PLAYS}... Listen carefully`
                        : playsUsed === 1
                          ? isFa
                            ? 'نوبت اول به پایان رسید — یک بار دیگر گوش دهید تا سؤالات باز شوند'
                            : '1st listen complete — listen a 2nd time to unlock the questions'
                          : isFa
                            ? 'برای نمایان شدن سؤالات اسپانیایی، فایل صوتی را ۲ بار کامل گوش دهید'
                            : 'Listen twice completely to unlock the Spanish exam questions'
                      : isFa
                        ? 'هر ۲ نوبت شنیداری کامل شد — اکنون به سؤالات پاسخ دهید'
                        : 'Both listens completed — answer the Spanish questions below'}
                  </div>
                  <div dir="ltr" className="inline-block text-[11px] font-semibold text-purple-700 dark:text-amber-200/90 tabular-nums">
                    {formatClockSec(elapsedSec)} / {formatClockSec(durationSec)}
                  </div>
                </div>
              </div>

              {/* Waveform visual */}
              <div dir="ltr" className="hidden sm:flex items-center gap-1 h-11 px-2">
                {WAVEFORM_BARS.map((height, idx) => (
                  <span
                    key={idx}
                    style={{
                      height: `${isPlaying && !isPaused ? height : Math.max(8, Math.round(height * 0.4))}px`,
                    }}
                    className={`w-1.5 rounded-full transition-all duration-300 ${
                      isPlaying && !isPaused
                        ? 'bg-gradient-to-t from-purple-600 to-fuchsia-500 dark:from-fuchsia-300 dark:to-amber-300 animate-pulse'
                        : 'bg-purple-300/80 dark:bg-white/30'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Progress bar */}
            <div className="h-2 w-full rounded-full bg-purple-200/85 dark:bg-white/15 overflow-hidden">
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-500 dark:from-amber-300 dark:to-fuchsia-300 transition-all duration-200"
              />
            </div>

            {audioModeNote && (
              <p className="text-[11px] font-medium text-amber-800 dark:text-amber-200/95 leading-relaxed">{audioModeNote}</p>
            )}
          </div>
        )}

        {/* Strict 2-listen gate message when stage === 'listening' */}
        {!questionsRevealed && (
          <div
            data-testid="listening-questions-locked"
            className="rounded-2xl border border-dashed border-purple-300 dark:border-purple-700 bg-purple-50/60 dark:bg-[#1E1638]/70 px-4 py-5 text-center space-y-1.5"
          >
            <p className="text-sm font-bold text-purple-950 dark:text-white">
              {playsUsed === 1
                ? isFa
                  ? 'نوبت اول تکمیل شد — یک بار دیگر گوش دهید تا سؤالات اسپانیایی نمایان شوند'
                  : '1st listen complete — listen one more time to reveal the Spanish questions'
                : isFa
                  ? 'سؤالات و گزینه‌های اسپانیایی پس از ۲ بار شنیدن کامل فایل صوتی نمایان می‌شوند'
                  : 'Spanish questions and options unlock automatically after 2 full listens'}
            </p>
            <p className="text-xs text-slate-600 dark:text-purple-300/80 tabular-nums">
              {isFa
                ? `وضعیت پخش: ${playsUsed} از ${REQUIRED_LISTENING_PLAYS} بار تکمیل شده · ${challenge.questions.length} پرسش استاندارد ${challenge.examFormat} سطح ${challenge.level}`
                : `Completed listens: ${playsUsed} of ${REQUIRED_LISTENING_PLAYS} · ${challenge.questions.length} ${challenge.examFormat} ${challenge.level} questions`}
            </p>
          </div>
        )}
      </div>

      {/* Questions Section — strictly rendered ONLY after listening has completed */}
      {questionsRevealed && stage === 'answering' && (
        <div data-testid="listening-questions-panel" className="space-y-3.5">
          {challenge.questions.map((q, qIdx) => {
            const chosenIdx = selectedAnswers[q.id];
            const isAnswered = typeof chosenIdx === 'number';
            const isCorrect = chosenIdx === q.correctIndex;
            return (
              <div
                key={q.id}
                data-testid={`listening-question-${qIdx}`}
                className="rounded-2xl border border-purple-200/90 dark:border-purple-800/70 bg-white dark:bg-[#17112E] p-4 sm:p-5 space-y-3 shadow-xs"
              >
                <div dir="ltr" className="text-left space-y-1.5">
                  <div className="text-xs font-bold text-purple-700 dark:text-amber-300 tabular-nums font-es">
                    Pregunta {qIdx + 1} de {challenge.questions.length}
                  </div>
                  <h3
                    data-testid={`listening-question-text-${qIdx}`}
                    className="font-es text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug"
                  >
                    {q.questionEs}
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = chosenIdx === optIdx;
                    const isRightOpt = optIdx === q.correctIndex;
                    let btnClass =
                      'border-purple-200 dark:border-purple-800/80 bg-purple-50/40 dark:bg-[#1E1638] text-purple-950 dark:text-purple-100 hover:border-purple-500';
                    if (isAnswered) {
                      if (isRightOpt) {
                        btnClass =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200';
                      } else if (isPicked) {
                        btnClass =
                          'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-200';
                      } else {
                        btnClass =
                          'border-purple-100 dark:border-purple-900/50 bg-white/50 dark:bg-[#16102B] text-slate-500 dark:text-purple-300/60 opacity-80';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        data-testid={`listening-q${qIdx}-opt${optIdx}`}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors ${btnClass}`}
                        dir="ltr"
                      >
                        <span className="font-es text-xs sm:text-sm font-semibold">{opt}</span>
                        {isAnswered && isRightOpt && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                        {isAnswered && isPicked && !isRightOpt && (
                          <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div
                    className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed space-y-1.5 ${
                      isCorrect
                        ? 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200'
                        : 'border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 text-rose-950 dark:text-rose-200'
                    }`}
                  >
                    <p className="font-semibold">{q.explanationFa}</p>
                    {q.evidenceQuoteEs && (
                      <div dir="ltr" className="flex items-center justify-between gap-2 pt-1 border-t border-black/10 dark:border-white/10">
                        <span className="font-es text-xs italic">«{q.evidenceQuoteEs}»</span>
                        <SpeakButton text={q.evidenceQuoteEs} compact onError={onAudioError} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              data-testid="finish-listening-round"
              disabled={!allQuestionsAnswered}
              onClick={handleFinishRound}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:from-purple-800 hover:to-fuchsia-700 disabled:opacity-45 text-white px-6 py-3 text-sm font-extrabold shadow-sm whitespace-nowrap"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {allQuestionsAnswered
                  ? isFa
                    ? 'مشاهده کارنامه و متن کامل مکالمه'
                    : 'View Results & Full Transcript'
                  : isFa
                    ? `پاسخ داده‌شده: ${answeredCount} از ${challenge.questions.length}`
                    : `Answered: ${answeredCount} of ${challenge.questions.length}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void startNewRound()}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 px-3.5 py-2 text-xs font-bold text-purple-900 dark:text-purple-100 hover:border-purple-500 whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isFa ? 'فایل شنیداری جدید' : 'New Track'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Summary & Full Interactive Bilingual Transcript */}
      {questionsRevealed && stage === 'summary' && (
        <div data-testid="listening-summary-panel" className="space-y-4">
          <div className="rounded-3xl border border-purple-200/90 dark:border-purple-800/70 bg-gradient-to-br from-purple-50 via-white to-amber-50/70 dark:from-[#1B1236] dark:via-[#17112E] dark:to-[#24163D] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-purple-700 dark:text-amber-300">
                  {isFa ? 'نتیجه چالش درک شنیداری' : 'Listening Challenge Result'}
                </p>
                <h3 className="text-xl sm:text-2xl font-black text-purple-950 dark:text-white tabular-nums mt-0.5">
                  {isFa
                    ? `${correctCount} از ${challenge.questions.length} پاسخ صحیح`
                    : `${correctCount} / ${challenge.questions.length} Correct`}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={savingTrackId === challenge.id}
                  onClick={() => void handleToggleSaveTrack(challenge)}
                  className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-2xl border px-4 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                    isListeningTrackSaved(savedTracks, challenge.id)
                      ? 'border-purple-600 bg-purple-600 text-white'
                      : 'border-purple-200 dark:border-purple-700 bg-white dark:bg-[#1E1638] text-purple-900 dark:text-amber-300'
                  }`}
                >
                  {isListeningTrackSaved(savedTracks, challenge.id) ? (
                    <BookmarkCheck className="h-4 w-4" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                  <span>
                    {isListeningTrackSaved(savedTracks, challenge.id)
                      ? (isFa ? 'ذخیره‌شده' : 'Saved')
                      : (isFa ? 'ذخیره فایل' : 'Save')}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={downloadingTrackId === challenge.id}
                  onClick={() => void handleDownloadTrackAudio(challenge)}
                  className="min-h-[42px] inline-flex items-center gap-1.5 rounded-2xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#1E1638] px-4 py-2 text-xs font-bold text-purple-900 dark:text-purple-100 whitespace-nowrap disabled:opacity-50"
                >
                  {downloadingTrackId === challenge.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span>{isFa ? 'دانلود صوت' : 'Download'}</span>
                </button>
                <button
                  type="button"
                  data-testid="new-listening-round"
                  onClick={() => void startNewRound()}
                  className="min-h-[42px] inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white px-5 py-2 text-sm font-extrabold shadow-sm whitespace-nowrap"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{isFa ? 'شروع' : 'Next'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAllPlayback();
                    setStage('setup');
                  }}
                  className="min-h-[42px] inline-flex items-center gap-1.5 rounded-2xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1E1638] px-4 py-2 text-xs font-bold text-purple-900 dark:text-purple-100 whitespace-nowrap"
                >
                  <span>{isFa ? 'تغییر سطح / آزمون' : 'Change Level / Format'}</span>
                </button>
              </div>
            </div>
            {saveFeedback && (
              <p className="text-xs font-semibold text-purple-700 dark:text-amber-300">
                {saveFeedback}
              </p>
            )}
          </div>

          {/* Bilingual Transcript */}
          <div className="rounded-3xl border border-purple-200/90 dark:border-purple-800/70 bg-white dark:bg-[#17112E] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-100 dark:border-purple-800/60 pb-2.5">
              <h4 className="text-sm font-extrabold text-purple-950 dark:text-white">
                {isFa ? 'متن کامل فایل شنیداری (اسپانیایی + فارسی)' : 'Full Audio Transcript'}
              </h4>
              <button
                type="button"
                onClick={() => setShowTranscriptFa((v) => !v)}
                className="text-xs font-bold text-purple-700 dark:text-amber-300 underline-offset-4 hover:underline"
              >
                {showTranscriptFa
                  ? isFa
                    ? 'مخفی کردن ترجمه فارسی'
                    : 'Hide Persian translation'
                  : isFa
                    ? 'نمایش ترجمه فارسی'
                    : 'Show Persian translation'}
              </button>
            </div>

            <div className="space-y-2.5">
              {parsedScript.turns.map((turn, idx) => (
                <div
                  key={idx}
                  dir="ltr"
                  className="rounded-xl border border-purple-100 dark:border-purple-800/60 bg-purple-50/40 dark:bg-[#1E1638]/70 px-3.5 py-2.5 flex items-start justify-between gap-2.5"
                >
                  <div className="space-y-1 text-sm leading-relaxed text-purple-950 dark:text-purple-100 font-es">
                    {parsedScript.turns.length > 1 && (
                      <span className="font-extrabold text-purple-700 dark:text-amber-300 mr-1.5">
                        {turn.speakerLabel}:
                      </span>
                    )}
                    <ClickableSpanishText text={turn.text} onTapWord={onTapWord} />
                  </div>
                  <SpeakButton text={turn.text} compact onError={onAudioError} />
                </div>
              ))}
            </div>

            {showTranscriptFa && challenge.transcriptFa && (
              <div className="rounded-xl border border-amber-200/80 dark:border-amber-700/50 bg-amber-50/60 dark:bg-amber-950/20 px-4 py-3 text-xs sm:text-sm text-purple-950 dark:text-purple-100 leading-relaxed">
                {challenge.transcriptFa}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
