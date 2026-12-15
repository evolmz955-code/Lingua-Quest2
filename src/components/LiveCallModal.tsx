import React from 'react';
import {
  ArrowRight,
  Languages,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  Radio,
  RefreshCw,
  Send,
  Volume2,
} from 'lucide-react';
import type { CefrLevel, ChatTurn, UiLanguage } from '../types';
import { FEMALE_SPAIN_LIVE_VOICES } from '../utils/liveTranscriptLogic';
import { ClickableSpanishText, type TapWordHandler } from './ClickableSpanishText';
import { SpeakButton } from './SpeakButton';

interface LiveCallModalProps {
  uiLang: UiLanguage;
  dir: 'rtl' | 'ltr';
  level: CefrLevel;
  scenarioLabel: string;
  liveActive: boolean;
  liveReconnecting: boolean;
  liveModelSpeaking: boolean;
  liveMuted: boolean;
  liveElapsedSec: number;
  liveStatus: string;
  livePlaybackRate: number;
  liveVoice: string;
  simultaneousTranslate: boolean;
  liveDraftText: string;
  chatError: string | null;
  turns: ChatTurn[];
  sendLabel: string;
  transcriptScrollRef: React.RefObject<HTMLDivElement | null>;
  transcriptEndRef: React.RefObject<HTMLDivElement | null>;
  onChangePlaybackRate: (rate: number) => void;
  onChangeVoice: (voiceId: string) => void;
  onToggleSimultaneousTranslate: () => void;
  onToggleMute: () => void;
  onChangeDraftText: (text: string) => void;
  onSendLiveText: (e: React.FormEvent) => void;
  onRetryConnect: () => void;
  onEndCall: () => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

export const LiveCallModal: React.FC<LiveCallModalProps> = ({
  uiLang,
  dir,
  level,
  scenarioLabel,
  liveActive,
  liveReconnecting,
  liveModelSpeaking,
  liveMuted,
  liveElapsedSec,
  liveStatus,
  livePlaybackRate,
  liveVoice,
  simultaneousTranslate,
  liveDraftText,
  chatError,
  turns,
  sendLabel,
  transcriptScrollRef,
  transcriptEndRef,
  onChangePlaybackRate,
  onChangeVoice,
  onToggleSimultaneousTranslate,
  onToggleMute,
  onChangeDraftText,
  onSendLiveText,
  onRetryConnect,
  onEndCall,
  onTapWord,
  onAudioError,
}) => {
  const displayTurns = turns.filter((item) => item.id.startsWith('live-'));
  const formattedTime = `${String(Math.floor(liveElapsedSec / 60)).padStart(2, '0')}:${String(
    liveElapsedSec % 60
  ).padStart(2, '0')}`;

  const displayScenarioLabel =
    uiLang === 'fa'
      ? scenarioLabel.replace(/\s*\([A-Za-z0-9 ,.'"-]+\)\s*/g, '').trim() || scenarioLabel
      : scenarioLabel;

  const stateHeadline = liveReconnecting
    ? uiLang === 'fa'
      ? 'در حال بازیابی خودکار ارتباط...'
      : 'Reconnecting call...'
    : !liveActive
      ? liveStatus || (uiLang === 'fa' ? 'در حال برقراری تماس...' : 'Connecting...')
      : liveModelSpeaking
        ? uiLang === 'fa'
          ? 'سوفیا در حال صحبت است...'
          : 'Sofía is speaking...'
        : liveMuted
          ? uiLang === 'fa'
            ? 'میکروفون بی‌صداست'
            : 'Microphone muted'
          : uiLang === 'fa'
            ? 'گوش‌به‌زنگ شما — به اسپانیایی صحبت کنید'
            : 'Listening — speak in Spanish';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={uiLang === 'fa' ? 'تماس صوتی زنده با سوفیا' : 'Live Voice Call with Sofía'}
      className="fixed inset-0 z-[75] flex flex-col bg-gradient-to-b from-[#FBF8FF] via-[#F3EAFF] to-[#EADCFD] text-purple-950"
    >
      {/* Ambient Soft Lavender & Sunlit Warmth */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,_rgba(168,85,247,0.16),_rgba(251,191,36,0.1)_55%,_transparent_80%)]"
      />

      {/* Compact Top Call Header */}
      <header className="relative z-10 shrink-0 border-b border-purple-200/80 bg-white/85 backdrop-blur-md px-3.5 sm:px-6 pt-[calc(0.6rem+env(safe-area-inset-top))] pb-2.5 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onEndCall}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 px-3 text-xs font-semibold text-purple-900 shrink-0 transition-colors"
          >
            <ArrowRight className={`h-4 w-4 ${dir === 'rtl' ? '' : 'rotate-180'}`} />
            <span className="hidden sm:inline">
              {uiLang === 'fa' ? 'پایان و خروج' : 'Back & End'}
            </span>
          </button>

          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-purple-950 truncate">
              {uiLang === 'fa' ? 'استودیوی تماس زنده · مادرید' : 'Live Call · Madrid'}
            </h2>
            <p className="text-[11px] text-purple-700/85 truncate">
              {level} · {displayScenarioLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            dir="ltr"
            className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-bold text-purple-900 tabular-nums px-2.5 py-1.5 rounded-xl bg-purple-100/90 border border-purple-300/80 shadow-2xs"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                liveReconnecting
                  ? 'bg-amber-500 animate-ping'
                  : liveActive
                    ? 'bg-emerald-500'
                    : 'bg-purple-400'
              }`}
            />
            {formattedTime}
          </span>
        </div>
      </header>

      {/* Speaker Presence & Compact Acoustic Controls */}
      <section className="relative z-10 shrink-0 border-b border-purple-200/75 bg-white/70 backdrop-blur-sm px-3.5 sm:px-6 py-2.5">
        <div className="max-w-4xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-2">
          {/* Speaker Identity & Reactive Acoustic Halo */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div
                className={`h-11 w-11 sm:h-12 sm:w-12 rounded-2xl flex items-center justify-center border-2 transition-all ${
                  liveModelSpeaking
                    ? 'border-purple-600 bg-gradient-to-br from-purple-600 to-fuchsia-500 text-white shadow-[0_0_20px_rgba(147,51,234,0.35)]'
                    : liveActive && !liveMuted
                      ? 'border-purple-400 bg-gradient-to-br from-purple-100 to-amber-50 text-purple-900'
                      : 'border-purple-200 bg-purple-50 text-purple-700'
                }`}
              >
                <span className="font-es text-sm font-extrabold tracking-tight">
                  ES
                </span>
              </div>
              {liveModelSpeaking && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-purple-600 border-2 border-white animate-pulse"
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-purple-900">
                {liveReconnecting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-600 shrink-0" />
                ) : (
                  <Radio
                    className={`h-3.5 w-3.5 shrink-0 ${
                      liveModelSpeaking
                        ? 'text-purple-600 animate-pulse'
                        : liveActive
                          ? 'text-emerald-600'
                          : 'text-amber-600'
                    }`}
                  />
                )}
                <span className="truncate">{stateHeadline}</span>
              </div>
              <p className="text-[11px] text-purple-700/80 truncate">
                {uiLang === 'fa'
                  ? 'ترجمه هم‌زمان گفتار مربی بدون قطع صحبت شما'
                  : 'Simultaneous Persian captions stream calmly alongside Sofía.'}
              </p>
            </div>
          </div>

          {/* Female Castilian Voice & Speed Row */}
          <div className="grid grid-cols-[minmax(0,1fr)_auto] sm:flex sm:items-center gap-2">
            <label className="sr-only" htmlFor="live-voice-select">
              {uiLang === 'fa' ? 'انتخاب صدای خانم مربی' : 'Select female tutor voice'}
            </label>
            <select
              id="live-voice-select"
              value={liveVoice}
              onChange={(e) => onChangeVoice(e.target.value)}
              className="min-h-[40px] min-w-0 rounded-xl border border-purple-200 bg-white px-2.5 text-xs font-semibold text-purple-950 shadow-2xs focus:outline-2 focus:outline-purple-500"
            >
              {FEMALE_SPAIN_LIVE_VOICES.map((voice) => (
                <option key={voice.id} value={voice.id} className="bg-white text-purple-950">
                  {uiLang === 'fa' ? voice.labelFa : voice.labelEn}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-2.5 min-h-[40px] shrink-0 shadow-2xs">
              <Volume2 className="h-3.5 w-3.5 text-purple-600 shrink-0" />
              <input
                type="range"
                min={0.5}
                max={1.5}
                step={0.05}
                value={livePlaybackRate}
                aria-label={uiLang === 'fa' ? 'سرعت صدای تماس زنده' : 'Live call speed'}
                onChange={(e) => onChangePlaybackRate(Number(e.target.value))}
                className="w-16 sm:w-24 accent-purple-600 cursor-pointer"
              />
              <span
                dir="ltr"
                className="text-xs font-bold text-purple-800 tabular-nums w-9 text-right"
              >
                {livePlaybackRate.toFixed(2)}×
              </span>
            </div>
          </div>
        </div>

        {chatError && (
          <div
            role="alert"
            className="max-w-4xl mx-auto mt-2.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs leading-6 text-rose-900"
          >
            <span>{chatError}</span>
            {!liveActive && !liveReconnecting && (
              <button
                type="button"
                onClick={onRetryConnect}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 px-3 font-bold text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{uiLang === 'fa' ? 'اتصال دوباره' : 'Reconnect'}</span>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Bilingual Live Transcript Stage */}
      <div
        ref={transcriptScrollRef}
        className="relative z-10 flex-1 min-h-0 overflow-y-auto px-3.5 sm:px-6 py-4"
      >
        <div className="max-w-4xl mx-auto space-y-3">
          {displayTurns.length === 0 ? (
            <div className="rounded-2xl border border-purple-200 bg-white/90 p-5 sm:p-6 text-center space-y-2 shadow-xs">
              <p className="text-sm font-semibold text-purple-950">
                {liveActive && !liveReconnecting
                  ? uiLang === 'fa'
                    ? 'تماس برقرار است — به اسپانیایی صحبت کنید'
                    : 'Call connected — speak in Spanish'
                  : uiLang === 'fa'
                    ? 'پس از برقراری تماس، مکالمه و ترجمه هم‌زمان این‌جا ظاهر می‌شوند.'
                    : 'Once connected, your live dialogue and Persian subtitles appear here.'}
              </p>
              <p className="text-xs text-purple-700/80">
                {uiLang === 'fa'
                  ? 'سوفیا با لهجه اسپانیا (مادرید) و صدای خانم با شما صحبت می‌کند و وسط جمله‌تان نمی‌پرد.'
                  : 'Sofía speaks Castilian Spanish with a female voice and waits patiently while you speak.'}
              </p>
            </div>
          ) : (
            displayTurns.map((turn) => (
              <div
                key={turn.id}
                className={`flex flex-col ${turn.role === 'user' ? 'items-start' : 'items-end'}`}
              >
                <div
                  className={`max-w-[94%] sm:max-w-[82%] rounded-2xl p-3.5 space-y-2 shadow-xs ${
                    turn.role === 'user'
                      ? 'bg-gradient-to-br from-[#F3E8FF] to-[#FAF5FF] border border-purple-300/80 text-purple-950'
                      : 'bg-white/95 border border-purple-200 text-purple-950'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`text-[11px] font-bold ${
                        turn.role === 'user' ? 'text-purple-700' : 'text-fuchsia-700'
                      }`}
                    >
                      {turn.role === 'user' ? (uiLang === 'fa' ? 'شما' : 'You') : 'Sofía'}
                    </span>
                    <SpeakButton
                      text={turn.textEs}
                      voiceName={turn.role === 'model' ? 'Kore' : 'Puck'}
                      compact
                      onError={onAudioError}
                    />
                  </div>

                  <p dir="ltr" className="font-es text-sm sm:text-base font-medium leading-relaxed text-purple-950">
                    <ClickableSpanishText
                      text={turn.textEs}
                      onTapWord={onTapWord}
                      sourceLabel={uiLang === 'fa' ? 'تماس زنده' : 'Live Call'}
                    />
                  </p>

                  {turn.textFa && (
                    <p
                      className={`text-xs sm:text-sm pt-2 border-t leading-relaxed ${
                        turn.role === 'user'
                          ? 'text-purple-900 border-purple-200/90'
                          : 'text-slate-700 border-purple-100'
                      }`}
                    >
                      {turn.textFa}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={transcriptEndRef} />
        </div>
      </div>

      {/* Ergonomic Thumb-Zone Footer Dock */}
      <footer className="relative z-10 shrink-0 border-t border-purple-200/85 bg-white/90 backdrop-blur-md px-3.5 sm:px-6 pt-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="max-w-4xl mx-auto space-y-2.5">
          <form onSubmit={onSendLiveText} className="flex items-center gap-2">
            <input
              type="text"
              dir={liveDraftText.trim() ? 'ltr' : dir}
              value={liveDraftText}
              onChange={(e) => onChangeDraftText(e.target.value)}
              disabled={!liveActive}
              placeholder={
                uiLang === 'fa' ? 'یا پیام اسپانیایی بنویسید…' : 'Or type a Spanish message...'
              }
              className="flex-1 min-h-[44px] rounded-xl border border-purple-200 bg-[#FAF6FF] px-3.5 text-sm font-es text-purple-950 placeholder:font-sans placeholder:text-purple-500/75 focus:outline-2 focus:outline-purple-500"
            />
            <button
              type="submit"
              disabled={!liveActive || !liveDraftText.trim()}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:opacity-95 disabled:opacity-40 text-white font-bold px-4 text-xs sm:text-sm shrink-0 shadow-xs"
            >
              <Send className="h-4 w-4" />
              <span>{sendLabel}</span>
            </button>
          </form>

          <div className="grid grid-cols-3 sm:flex sm:items-center sm:justify-center gap-2 sm:gap-3.5">
            <button
              type="button"
              onClick={onToggleMute}
              className={`min-h-[46px] inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-2xl px-2 sm:px-5 py-2 text-xs sm:text-sm font-bold border transition-colors ${
                liveMuted
                  ? 'bg-amber-100 border-amber-400 text-amber-900'
                  : 'bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-950'
              }`}
            >
              {liveMuted ? <MicOff className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" /> : <Mic className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 shrink-0" />}
              <span className="truncate">
                {liveMuted
                  ? uiLang === 'fa'
                    ? 'بی‌صدا'
                    : 'Muted'
                  : uiLang === 'fa'
                    ? 'میکروفون'
                    : 'Mic On'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleSimultaneousTranslate}
              className={`min-h-[46px] inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-2xl px-2 sm:px-4 py-2 text-xs sm:text-sm font-bold border transition-colors ${
                simultaneousTranslate
                  ? 'bg-purple-100 border-purple-300 text-purple-900'
                  : 'bg-slate-100 border-slate-200 text-slate-600'
              }`}
            >
              <Languages className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {uiLang === 'fa'
                  ? simultaneousTranslate
                    ? 'ترجمه روشن'
                    : 'ترجمه خاموش'
                  : simultaneousTranslate
                    ? 'Subtitles On'
                    : 'Subtitles Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={onEndCall}
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white px-2 sm:px-6 py-2 text-xs sm:text-sm font-bold shadow-xs"
            >
              <PhoneOff className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
              <span className="truncate">{uiLang === 'fa' ? 'پایان تماس' : 'End Call'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
