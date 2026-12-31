import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, MicOff, PhoneCall, PhoneOff, Volume2 } from 'lucide-react';
import type { UiLanguage } from '../types';
import { getApiWebSocketUrl } from '../utils/apiBase';
import {
  computeAdaptiveScheduleStart,
  float32ToInt16PcmBuffer,
  int16PcmBufferToFloat32,
  resampleTo16kFiltered,
} from '../utils/liveTranscriptLogic';

export interface LiveExamMessage {
  id: string;
  role: 'examiner' | 'candidate';
  text: string;
}

interface ExamLiveSpeakingPanelProps {
  uiLang: UiLanguage;
  family: 'DELE' | 'SIELE';
  level: string;
  taskNumber: number;
  taskTitle: string;
  taskPrompt: string;
  followUpsEs?: string[];
  disabled?: boolean;
  onCandidateTranscript: (text: string) => void;
}

export const ExamLiveSpeakingPanel: React.FC<ExamLiveSpeakingPanelProps> = ({
  uiLang,
  family,
  level,
  taskNumber,
  taskTitle,
  taskPrompt,
  followUpsEs,
  disabled,
  onCandidateTranscript,
}) => {
  const isPersian = uiLang === 'fa';
  const [status, setStatus] = useState<'idle' | 'connecting' | 'live' | 'error'>('idle');
  const [muted, setMuted] = useState(false);
  const [examinerSpeaking, setExaminerSpeaking] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [messages, setMessages] = useState<LiveExamMessage[]>([]);
  const [elapsedSec, setElapsedSec] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const micSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextPlayTimeRef = useRef(0);
  const underrunCountRef = useRef(0);
  const speakingIdleTimerRef = useRef<number | null>(null);
  const pingIntervalRef = useRef<number | null>(null);
  const mutedRef = useRef(false);
  const examinerSpeakingRef = useRef(false);
  const turnIdsRef = useRef<{ candidate: string | null; examiner: string | null }>({
    candidate: null,
    examiner: null,
  });
  const candidateBufferRef = useRef<Map<string, string>>(new Map());
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const onCandidateTranscriptRef = useRef(onCandidateTranscript);

  useEffect(() => {
    onCandidateTranscriptRef.current = onCandidateTranscript;
  }, [onCandidateTranscript]);

  useEffect(() => {
    if (status !== 'live') return;
    const id = window.setInterval(() => setElapsedSec((prev) => prev + 1), 1000);
    return () => window.clearInterval(id);
  }, [status]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  const stopAudioPlayback = () => {
    for (const src of activeSourcesRef.current) {
      try { src.stop(); } catch { /* ignore */ }
    }
    activeSourcesRef.current.clear();
    nextPlayTimeRef.current = 0;
    examinerSpeakingRef.current = false;
    setExaminerSpeaking(false);
    if (speakingIdleTimerRef.current !== null) {
      window.clearTimeout(speakingIdleTimerRef.current);
      speakingIdleTimerRef.current = null;
    }
  };

  const endCall = () => {
    if (pingIntervalRef.current !== null) {
      window.clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = null;
    }
    if (wsRef.current) {
      try { wsRef.current.close(); } catch { /* ignore */ }
      wsRef.current = null;
    }
    stopAudioPlayback();
    if (processorRef.current) {
      try { processorRef.current.disconnect(); } catch { /* ignore */ }
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (micSourceRef.current) {
      try { micSourceRef.current.disconnect(); } catch { /* ignore */ }
      micSourceRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        try { track.stop(); } catch { /* ignore */ }
      }
      streamRef.current = null;
    }
    if (inputCtxRef.current) {
      try { void inputCtxRef.current.close(); } catch { /* ignore */ }
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      try { void outputCtxRef.current.close(); } catch { /* ignore */ }
      outputCtxRef.current = null;
    }
    turnIdsRef.current = { candidate: null, examiner: null };
    setMuted(false);
    mutedRef.current = false;
    setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
  };

  useEffect(() => () => endCall(), []);

  const syncCandidateTranscript = () => {
    const joined = Array.from(candidateBufferRef.current.values())
      .map((s) => s.trim())
      .filter(Boolean)
      .join(' ');
    if (joined) onCandidateTranscriptRef.current(joined);
  };

  const appendTurnText = (role: 'candidate' | 'examiner', chunk: string) => {
    const text = chunk.trim();
    if (!text) return;
    const activeId = turnIdsRef.current[role] || `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    turnIdsRef.current[role] = activeId;

    if (role === 'candidate') {
      const prev = candidateBufferRef.current.get(activeId) || '';
      const merged = prev ? `${prev} ${text}`.replace(/\s+/g, ' ').trim() : text;
      candidateBufferRef.current.set(activeId, merged);
      syncCandidateTranscript();
    }

    setMessages((prev) => {
      const idx = prev.findIndex((m) => m.id === activeId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], text: `${next[idx].text} ${text}`.replace(/\s+/g, ' ').trim() };
        return next;
      }
      return [...prev, { id: activeId, role, text }];
    });
  };

  const startCall = async () => {
    if (status === 'connecting' || status === 'live' || disabled) return;
    endCall();
    setErrorMsg('');
    setElapsedSec(0);
    setMessages([]);
    candidateBufferRef.current.clear();
    setStatus('connecting');

    try {
      const socketUrl = new URL(getApiWebSocketUrl('/ws/live-tutor'));
      socketUrl.searchParams.set('mode', 'examiner');
      socketUrl.searchParams.set('examFamily', family);
      socketUrl.searchParams.set('level', level === 'ALL' ? 'B1' : level);
      socketUrl.searchParams.set('taskTitle', `${taskTitle} (${taskNumber})`);
      socketUrl.searchParams.set('taskNumber', String(taskNumber));
      socketUrl.searchParams.set('taskPrompt', taskPrompt);
      if (followUpsEs && followUpsEs.length > 0) {
        socketUrl.searchParams.set('followUps', followUpsEs.join(' | '));
      }
      socketUrl.searchParams.set('pauseMode', 'patient');
      socketUrl.searchParams.set('voice', family === 'DELE' ? 'es-es-commercial-7' : 'aoede');

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
          sampleRate: { ideal: 16000 },
        },
      });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const inputCtx = new AudioCtx({ sampleRate: 16000 });
      const outputCtx = new AudioCtx({ sampleRate: 24000, latencyHint: 'playback' });
      if (inputCtx.state === 'suspended') await inputCtx.resume().catch(() => {});
      if (outputCtx.state === 'suspended') await outputCtx.resume().catch(() => {});
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;

      const ws = new WebSocket(socketUrl.toString());
      ws.binaryType = 'arraybuffer';
      wsRef.current = ws;

      const attachMic = () => {
        if (processorRef.current || !inputCtxRef.current || !streamRef.current) return;
        const ctx = inputCtxRef.current;
        const source = ctx.createMediaStreamSource(streamRef.current);
        const bufferSize = ctx.sampleRate > 24000 ? 4096 : 2048;
        const processor = ctx.createScriptProcessor(bufferSize, 1, 1);
        const muteGain = ctx.createGain();
        muteGain.gain.value = 0;
        source.connect(processor);
        processor.connect(muteGain);
        muteGain.connect(ctx.destination);
        micSourceRef.current = source;
        processorRef.current = processor;
        processor.onaudioprocess = (e) => {
          const sock = wsRef.current;
          if (!sock || sock.readyState !== WebSocket.OPEN || mutedRef.current || sock.bufferedAmount >= 64 * 1024) {
            return;
          }
          const rawPcm = e.inputBuffer.getChannelData(0);
          const resampled = resampleTo16kFiltered(rawPcm, ctx.sampleRate);
          sock.send(float32ToInt16PcmBuffer(resampled));
        };
      };

      const scheduleExaminerPcm = (arrayBuf: ArrayBuffer) => {
        const ctx = outputCtxRef.current;
        if (!ctx || ctx.state === 'closed') return;
        const sched = computeAdaptiveScheduleStart(
          ctx.currentTime,
          nextPlayTimeRef.current,
          examinerSpeakingRef.current || activeSourcesRef.current.size > 0,
          underrunCountRef.current
        );
        if (sched.didUnderrun) underrunCountRef.current = Math.min(4, underrunCountRef.current + 1);
        const samples = int16PcmBufferToFloat32(arrayBuf, sched.needsFadeIn);
        if (samples.length === 0) return;
        const buf = ctx.createBuffer(1, samples.length, 24000);
        buf.getChannelData(0).set(samples);

        if (speakingIdleTimerRef.current !== null) {
          window.clearTimeout(speakingIdleTimerRef.current);
          speakingIdleTimerRef.current = null;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        activeSourcesRef.current.add(src);
        if (!examinerSpeakingRef.current) {
          examinerSpeakingRef.current = true;
          setExaminerSpeaking(true);
        }
        src.onended = () => {
          activeSourcesRef.current.delete(src);
          if (activeSourcesRef.current.size === 0) {
            speakingIdleTimerRef.current = window.setTimeout(() => {
              speakingIdleTimerRef.current = null;
              if (activeSourcesRef.current.size === 0) {
                examinerSpeakingRef.current = false;
                setExaminerSpeaking(false);
              }
            }, 240);
          }
        };
        src.start(sched.startAt);
        nextPlayTimeRef.current = sched.startAt + buf.duration;
      };

      ws.onopen = () => {
        if (pingIntervalRef.current !== null) window.clearInterval(pingIntervalRef.current);
        pingIntervalRef.current = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            try { ws.send(JSON.stringify({ type: 'ping' })); } catch { /* ignore */ }
          }
        }, 15000);
      };

      ws.onmessage = (event) => {
        if (event.data instanceof ArrayBuffer) {
          scheduleExaminerPcm(event.data);
          return;
        }
        try {
          const msg = JSON.parse(String(event.data));
          if (msg.type === 'ready') {
            setStatus('live');
            attachMic();
            ws.send(JSON.stringify({ type: 'start_examiner' }));
          } else if (msg.type === 'inputTranscript' && typeof msg.text === 'string') {
            appendTurnText('candidate', msg.text);
          } else if (msg.type === 'outputTranscript' && typeof msg.text === 'string') {
            appendTurnText('examiner', msg.text);
          } else if (msg.type === 'interrupted') {
            stopAudioPlayback();
            turnIdsRef.current.examiner = null;
          } else if (msg.type === 'turnComplete') {
            turnIdsRef.current = { candidate: null, examiner: null };
          } else if (msg.type === 'error') {
            setErrorMsg(String(msg.message || (isPersian ? 'خطا در اتصال به ممتحن زنده.' : 'Live examiner error.')));
            setStatus('error');
            endCall();
          }
        } catch {
          // ignore malformed control message
        }
      };

      ws.onerror = () => {
        setErrorMsg(isPersian ? 'ارتباط با ممتحن زنده برقرار نشد؛ می‌توانی از میکروفون معمولی یا تایپ استفاده کنی.' : 'Could not connect to the live examiner. Use mic/text input instead.');
        setStatus('error');
        endCall();
      };

      ws.onclose = () => {
        setStatus((curr) => (curr === 'live' || curr === 'connecting' ? 'idle' : curr));
      };
    } catch (err) {
      const msg = err instanceof Error && /permission|denied|notallowed/i.test(err.message)
        ? (isPersian ? 'دسترسی به میکروفون رد شد. مجوز میکروفون را فعال کن یا متن را دستی بنویس.' : 'Microphone permission denied. Allow access or type your response.')
        : (isPersian ? 'شروع گفت‌وگوی زنده ممکن نشد؛ می‌توانی دستی پاسخ را تایپ کنی.' : 'Could not start live conversation. You can type your response.');
      setErrorMsg(msg);
      setStatus('error');
      endCall();
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    mutedRef.current = next;
  };

  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const ss = String(elapsedSec % 60).padStart(2, '0');

  return (
    <div className="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/25 p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-950 dark:text-indigo-100">
          <PhoneCall className="h-4 w-4 text-indigo-600 dark:text-indigo-300" />
          <span>{isPersian ? `گفت‌وگوی زنده با ممتحن ${family}` : `Live ${family} examiner`}</span>
          {status === 'live' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-200 tabular-nums">
              {examinerSpeaking ? <Volume2 className="h-3 w-3 animate-pulse" /> : <Mic className="h-3 w-3" />}
              {examinerSpeaking
                ? (isPersian ? 'ممتحن صحبت می‌کند' : 'Examiner speaking')
                : (isPersian ? 'در حال شنیدن' : 'Listening')} · {mm}:{ss}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {status === 'live' && (
            <button
              type="button"
              onClick={toggleMute}
              className="min-h-[36px] rounded-lg border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-[#1A1330] px-2.5 text-xs font-bold text-indigo-900 dark:text-indigo-100 inline-flex items-center gap-1.5"
            >
              {muted ? <MicOff className="h-3.5 w-3.5 text-red-500" /> : <Mic className="h-3.5 w-3.5 text-emerald-600" />}
              {muted ? (isPersian ? 'وصل میکروفون' : 'Unmute') : (isPersian ? 'بی‌صدا' : 'Mute')}
            </button>
          )}
          {status === 'live' || status === 'connecting' ? (
            <button
              type="button"
              onClick={endCall}
              className="min-h-[36px] rounded-lg bg-red-600 hover:bg-red-700 text-white px-3 text-xs font-bold inline-flex items-center gap-1.5"
            >
              {status === 'connecting' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PhoneOff className="h-3.5 w-3.5" />}
              {status === 'connecting' ? (isPersian ? 'در حال اتصال...' : 'Connecting...') : (isPersian ? 'پایان گفت‌وگو' : 'End call')}
            </button>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={() => void startCall()}
              className="min-h-[36px] rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white px-3 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              {isPersian ? 'شروع گفت‌وگوی زنده' : 'Start live interview'}
            </button>
          )}
        </div>
      </div>

      {errorMsg && <p className="text-[11px] font-medium text-red-600 dark:text-red-300">{errorMsg}</p>}

      {messages.length > 0 && (
        <div className="max-h-44 overflow-y-auto space-y-1.5 rounded-lg bg-white/85 dark:bg-[#120D24] p-2.5 border border-indigo-100 dark:border-indigo-900/60" dir="ltr">
          {messages.map((m) => (
            <div key={m.id} className={m.role === 'candidate' ? 'text-right' : 'text-left'}>
              <span className="text-[10px] font-bold text-slate-500 dark:text-purple-300 block">
                {m.role === 'examiner' ? (isPersian ? 'ممتحن' : 'Examiner') : (isPersian ? 'شما' : 'You')}
              </span>
              <p
                className={
                  'inline-block rounded-lg px-2.5 py-1.5 text-xs font-es leading-relaxed ' +
                  (m.role === 'examiner'
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-950 dark:text-indigo-100'
                    : 'bg-purple-700 text-white')
                }
              >
                {m.text}
              </p>
            </div>
          ))}
          <div ref={transcriptEndRef} />
        </div>
      )}
      {status === 'idle' && messages.length === 0 && (
        <p className="text-[11px] text-slate-600 dark:text-purple-200 leading-relaxed">
          {isPersian
            ? 'با زدن «شروع گفت‌وگوی زنده»، ممتحن به زبان اسپانیایی سؤال می‌پرسد و گفت‌وگوی واقعی انجام می‌دهید؛ متن پاسخ‌های تو خودکار در کادر زیر ثبت می‌شود.'
            : 'Tap Start live interview to speak directly with a Spanish examiner; your replies are added automatically to the transcript below.'}
        </p>
      )}
    </div>
  );
};
