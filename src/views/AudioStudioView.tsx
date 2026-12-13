import React, { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  AlertCircle,
  BookmarkPlus,
  Download,
  FileAudio,
  Languages,
  Loader2,
  Mic,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { SavedAudioClip, UiLanguage } from '../types';
import {
  createWavRecorder,
  decodeAudioBlobToWav,
  downloadAudioBase64,
  fileToBase64,
  normalizeClientErrorMessage,
  playAudioBase64,
  playNaturalTts,
  safeFetchJson,
  type WavMicRecorder,
} from '../utils/audioPlayer';
import { getUiStrings } from '../utils/i18n';
import { playSfx } from '../utils/soundEffects';
import {
  ClickableSpanishText,
  type TapWordHandler,
} from '../components/ClickableSpanishText';
import { AudioPauseBar, SpeakButton } from '../components/SpeakButton';
import songbirdImage from '../assets/images/mascot_songbird_audio_1796706766381.jpg';
import { OFFLINE_FEMALE_VOICE_ID, OFFLINE_MALE_VOICE_ID } from '../utils/offlineVoices';
import { getApiBaseUrl } from '../utils/apiBase';

interface AudioStudioViewProps {
  uiLang: UiLanguage;
  savedClips: SavedAudioClip[];
  onSaveClip: (clip: SavedAudioClip) => void;
  onDeleteClip: (id: string) => void;
  onTapWord: TapWordHandler;
  onAudioError: (msg: string) => void;
}

const VOICES: Array<{ id: string; label: Record<UiLanguage, string> }> = [
  {
    id: 'Kore',
    label: {
      fa: 'Sofía (مادرید es-ES) — زن گرم',
      en: 'Sofía (Madrid es-ES) — Warm Female',
      es: 'Sofía (Madrid es-ES) — Mujer cálida',
    },
  },
  {
    id: 'Zephyr',
    label: {
      fa: 'Lucía (والنسیا es-ES) — زن شفاف',
      en: 'Lucía (Valencia es-ES) — Clear Female',
      es: 'Lucía (Valencia es-ES) — Mujer clara',
    },
  },
  {
    id: 'Puck',
    label: {
      fa: 'Mateo (مادرید es-ES) — مرد پرانرژی',
      en: 'Mateo (Madrid es-ES) — Energetic Male',
      es: 'Mateo (Madrid es-ES) — Hombre dinámico',
    },
  },
  {
    id: 'Charon',
    label: {
      fa: 'Carlos (سِویا es-ES) — مرد آرام',
      en: 'Carlos (Sevilla es-ES) — Calm Male',
      es: 'Carlos (Sevilla es-ES) — Hombre sereno',
    },
  },
  {
    id: OFFLINE_FEMALE_VOICE_ID,
    label: {
      fa: 'Elena (آفلاین es-ES) — صدای طبیعی زن',
      en: 'Elena (Offline es-ES) — Natural Female',
      es: 'Elena (Sin conexión es-ES) — Voz femenina natural',
    },
  },
  {
    id: OFFLINE_MALE_VOICE_ID,
    label: {
      fa: 'Mateo (آفلاین es-ES) — صدای طبیعی مرد',
      en: 'Mateo (Offline es-ES) — Natural Male',
      es: 'Mateo (Sin conexión es-ES) — Voz masculina natural',
    },
  },
];

const DELIVERY_STYLES: Array<{ value: string; label: Record<UiLanguage, string> }> = [
  {
    value: 'Natural everyday Madrid Spaniard tone (Castilian es-ES)',
    label: {
      fa: 'طبیعی و روزمره مادرید',
      en: 'Natural Madrid Everyday',
      es: 'Natural de Madrid (es-ES)',
    },
  },
  {
    value: 'Slow, clear Madrid Spanish teacher enunciating Castilian distinción gently',
    label: {
      fa: 'شمرده و آموزشی اسپانیا',
      en: 'Clear Spain Tutor',
      es: 'Didáctico y pausado (España)',
    },
  },
  {
    value: 'Expressive Castilian Spanish audiobook storyteller from Spain',
    label: {
      fa: 'داستانی و احساسی اسپانیا',
      en: 'Expressive Castilian Storyteller',
      es: 'Narrativo castellano expresivo',
    },
  },
];

export const AudioStudioView: React.FC<AudioStudioViewProps> = ({
  uiLang,
  savedClips,
  onSaveClip,
  onDeleteClip,
  onTapWord,
  onAudioError,
}) => {
  const t = getUiStrings(uiLang);
  const [part, setPart] = useState<'tts' | 'stt'>('tts');
  const [birdHop, setBirdHop] = useState(false);

  // Part 1: TTS
  const [ttsText, setTtsText] = useState(
    'Hola, me encanta aprender español de España escuchando voces naturales de Madrid cada mañana.'
  );
  const [ttsTranslation, setTtsTranslation] = useState(
    'سلام، عاشق این هستم که هر صبح با شنیدن صداهای طبیعی مادرید، اسپانیایی اسپانیا یاد بگیرم.'
  );
  const [voiceName, setVoiceName] = useState('Kore');
  const [ttsStyle, setTtsStyle] = useState(
    'Natural everyday Madrid Spaniard tone (Castilian es-ES)'
  );
  const [ttsAudioBase64, setTtsAudioBase64] = useState<string | null>(null);
  const [ttsAudioMime, setTtsAudioMime] = useState<string>('audio/wav');
  const [generatingTts, setGeneratingTts] = useState(false);
  const [translatingTts, setTranslatingTts] = useState(false);
  const [studioError, setStudioError] = useState<string | null>(null);

  // Part 2: STT (cross-platform 16kHz WAV capture + uploaded audio decode fallback)
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [sttTranscript, setSttTranscript] = useState('');
  const [sttTranslation, setSttTranslation] = useState('');
  const wavRecRef = useRef<WavMicRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleGenerateTts = async () => {
    if (!ttsText.trim()) return;
    playSfx('pop');
    setGeneratingTts(true);
    setStudioError(null);
    const result = await playNaturalTts({
      text: ttsText,
      voiceName,
      style: ttsStyle,
      preferStudio: true,
      onError: onAudioError,
    });
    setGeneratingTts(false);
    if (!result.ok) {
      playSfx('wrong');
      setStudioError(result.error || 'خطا در تبدیل متن به صدا');
    } else {
      // Chunked offline speech plays directly and does not create one oversized audio buffer.
      setTtsAudioBase64(result.audioBase64 || null);
      if (result.mimeType) setTtsAudioMime(result.mimeType);
    }
  };

  const handleTranslateText = async (direction: 'fa' | 'es') => {
    const source = direction === 'fa' ? ttsText : ttsTranslation;
    if (!source.trim()) return;
    setTranslatingTts(true);
    setStudioError(null);
    try {
      const data = await safeFetchJson<{ translation?: string }>(
        '/api/translate',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: source, targetLang: direction }),
        },
        'خطا در ترجمه متن'
      );
      playSfx('correct');
      if (data.translation) {
        if (direction === 'fa') setTtsTranslation(data.translation);
        else setTtsText(data.translation);
      }
    } catch (err) {
      playSfx('wrong');
      setStudioError(normalizeClientErrorMessage(err, 'خطا در ترجمه متن'));
    } finally {
      setTranslatingTts(false);
    }
  };

  const runTranscribeBlob = async (blob: Blob, fileName?: string) => {
    if (!blob || blob.size < 64) {
      playSfx('wrong');
      setStudioError('فایل یا صدای ضبط‌شده خالی است. لطفاً دوباره امتحان کنید.');
      return;
    }
    if (Capacitor.isNativePlatform() && !getApiBaseUrl()) {
      playSfx('wrong');
      setStudioError('ابتدا آدرس سرور را در بخش تنظیمات (آیکون چرخ‌دنده بالای صفحه ← اتصال به سرور هوش مصنوعی) وارد و ذخیره کن.');
      return;
    }
    setTranscribing(true);
    setStudioError(null);
    try {
      let targetBlob = blob;
      let cleanMime = (blob.type || '').split(';')[0].trim();
      let resolvedName = fileName;
      const isAlreadyWav = cleanMime === 'audio/wav' || (!cleanMime && (fileName || '').toLowerCase().endsWith('.wav'));

      // Normalize uploaded/recorded browser-decodable audio into standard 16kHz PCM WAV for reliable transcription
      if (!isAlreadyWav) {
        const wavConverted = await decodeAudioBlobToWav(blob);
        if (wavConverted) {
          targetBlob = wavConverted;
          cleanMime = 'audio/wav';
          resolvedName = 'converted-audio.wav';
        }
      }

      const audioBase64 = await fileToBase64(targetBlob);
      const data = await safeFetchJson<{
        transcript?: string;
        persianTranslation?: string;
      }>(
        '/api/transcribe',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64,
            mimeType: cleanMime || 'audio/wav',
            fileName: resolvedName,
            translateToPersian: true,
          }),
        },
        'خطا در تبدیل صدا به متن'
      );
      playSfx('correct');
      setSttTranscript(data.transcript || '');
      setSttTranslation(data.persianTranslation || '');
    } catch (err) {
      playSfx('wrong');
      setStudioError(normalizeClientErrorMessage(err, 'خطا در تبدیل صدا به متن'));
    } finally {
      setTranscribing(false);
    }
  };

  useEffect(() => {
    return () => {
      wavRecRef.current?.cancel();
      wavRecRef.current = null;
    };
  }, []);

  const toggleMicRecord = async () => {
    if (recording) {
      const rec = wavRecRef.current;
      wavRecRef.current = null;
      setRecording(false);
      if (!rec) return;
      try {
        const recordedBlob = await rec.stop();
        const recMime = (recordedBlob.type || '').split(';')[0].toLowerCase();
        const recExt = recMime.includes('mp4')
          ? 'mp4'
          : recMime.includes('ogg')
            ? 'ogg'
            : recMime.includes('webm')
              ? 'webm'
              : 'wav';
        await runTranscribeBlob(recordedBlob, `mic-recording.${recExt}`);
      } catch (err) {
        playSfx('wrong');
        setStudioError(normalizeClientErrorMessage(err, 'ضبط صدا ناموفق بود.'));
      }
      return;
    }

    setStudioError(null);
    try {
      const rec = await createWavRecorder();
      wavRecRef.current = rec;
      setRecording(true);
    } catch (err) {
      setStudioError(
        normalizeClientErrorMessage(err, 'دسترسی به میکروفون در مرورگر امکان‌پذیر نیست.')
      );
    }
  };

  return (
    <div className="space-y-3.5">
      <section className="rounded-3xl border border-purple-300/80 dark:border-purple-700/60 bg-gradient-to-br from-[#FDFBFF] via-[#F7F0FF] to-[#FFF7E8] dark:from-[#16102D] dark:via-[#1E143D] dark:to-[#291746] p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                setBirdHop(true);
                setTimeout(() => setBirdHop(false), 500);
              }}
              aria-label={uiLang === 'fa' ? 'سهره خوش‌آواز' : 'Melody Songbird'}
              className="relative shrink-0 h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-2xl border-2 border-amber-300/90 dark:border-amber-400/60 bg-white/95 dark:bg-[#1E1638] p-1 shadow-sm ring-2 ring-purple-300/50 dark:ring-purple-700/50 cursor-pointer transition-transform hover:scale-105"
            >
              <img
                src={songbirdImage}
                alt={uiLang === 'fa' ? 'سهره خوش‌آواز' : 'Melody Songbird'}
                className={`h-full w-full rounded-xl object-cover ${
                  birdHop ? 'animate-mascot-hop' : 'animate-mascot-float'
                }`}
              />
              <Sparkles className="h-4 w-4 text-amber-500 absolute -top-1.5 -right-1.5 animate-sparkle pointer-events-none" />
            </button>

            <div className="space-y-1 min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-extrabold text-purple-950 dark:text-white leading-snug [text-wrap:balance]">
                {t.sections.audioTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                {t.sections.audioSub}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-purple-100/80 dark:bg-[#221942] w-full">
        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            setPart('tts');
          }}
          className={`min-h-[38px] w-full px-2 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center text-center whitespace-nowrap ${
            part === 'tts'
              ? 'bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 shadow-xs'
              : 'text-slate-700 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
          }`}
        >
          <span className="truncate">{t.tabs.audio.tts}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            playSfx('pop');
            setPart('stt');
          }}
          className={`min-h-[38px] w-full px-2 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center text-center whitespace-nowrap ${
            part === 'stt'
              ? 'bg-white dark:bg-[#17112E] text-purple-800 dark:text-amber-300 shadow-xs'
              : 'text-slate-700 dark:text-purple-200/80 hover:text-purple-900 dark:hover:text-white'
          }`}
        >
          <span className="truncate">{t.tabs.audio.stt}</span>
        </button>
      </div>

      {studioError && (
        <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-4 py-3 flex items-center gap-2 text-xs sm:text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{studioError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-6 space-y-5">
          {part === 'tts' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-purple-300/80 mb-1.5">
                    {uiLang === 'fa'
                      ? 'گوینده اسپانیا (es-ES)'
                      : uiLang === 'es'
                        ? 'Voz de España (es-ES)'
                        : 'Spain Speaker (es-ES)'}
                  </label>
                  <select
                    value={voiceName}
                    onChange={(e) => setVoiceName(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3 text-xs sm:text-sm text-purple-950 dark:text-white"
                  >
                    {VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label[uiLang]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-purple-300/80 mb-1.5">
                    {uiLang === 'fa' ? 'لحن کاستیلی' : uiLang === 'es' ? 'Estilo castellano' : 'Delivery'}
                  </label>
                  <select
                    value={ttsStyle}
                    onChange={(e) => setTtsStyle(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3 text-xs sm:text-sm text-purple-950 dark:text-white"
                  >
                    {DELIVERY_STYLES.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label[uiLang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600 dark:text-purple-300/80">
                    {uiLang === 'fa' ? 'متن اسپانیایی' : 'Spanish Text'}
                  </label>
                  <button
                    type="button"
                    disabled={translatingTts}
                    onClick={() => void handleTranslateText('fa')}
                    className="min-h-[34px] inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-amber-300"
                  >
                    <Languages className="h-3.5 w-3.5" />
                    <span>{uiLang === 'fa' ? 'ترجمه به فارسی' : 'Translate'}</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  dir="ltr"
                  value={ttsText}
                  onChange={(e) => setTtsText(e.target.value)}
                  className="w-full rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] p-3.5 font-es text-sm sm:text-base text-purple-950 dark:text-white"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600 dark:text-purple-300/80">
                    {uiLang === 'fa' ? 'متن / ترجمه فارسی' : 'Persian Translation'}
                  </label>
                  <button
                    type="button"
                    disabled={translatingTts}
                    onClick={() => void handleTranslateText('es')}
                    className="min-h-[34px] inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300"
                  >
                    <Languages className="h-3.5 w-3.5" />
                    <span>{uiLang === 'fa' ? 'تبدیل به اسپانیایی' : 'To Spanish (es-ES)'}</span>
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={ttsTranslation}
                  onChange={(e) => setTtsTranslation(e.target.value)}
                  className="w-full rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] p-3 text-sm text-slate-800 dark:text-purple-100"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={generatingTts || !ttsText.trim()}
                  onClick={handleGenerateTts}
                  className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
                >
                  {generatingTts ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                  <span>
                    {uiLang === 'fa' ? 'تولید و پخش صدای اسپانیا' : 'Generate Spain Voice'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!ttsText.trim()}
                  onClick={() =>
                    onSaveClip({
                      id: `clip-${Date.now()}`,
                      mode: 'tts',
                      title: ttsText.slice(0, 32),
                      textEs: ttsText.trim(),
                      textFa: ttsTranslation.trim(),
                      voiceName,
                      createdAt: new Date().toISOString().slice(0, 10),
                    })
                  }
                  className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-700 to-amber-600 hover:opacity-95 text-white px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
                >
                  <BookmarkPlus className="h-4 w-4" />
                  <span>{t.common.save}</span>
                </button>

                <AudioPauseBar uiLang={uiLang} showWhenIdle />

                {ttsAudioBase64 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        playAudioBase64(ttsAudioBase64, ttsAudioMime, undefined, {
                          activeText: ttsText,
                          activeKey: `${voiceName}::${ttsText.trim()}`,
                        })
                      }
                      className="min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 px-3.5 py-2 text-xs font-semibold"
                    >
                      {t.controls.speak}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadAudioBase64(ttsAudioBase64, 'lingua-quest-esES', ttsAudioMime)
                      }
                      className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 px-3.5 py-2 text-xs font-semibold"
                    >
                      <Download className="h-4 w-4" />
                      <span>{ttsAudioMime.includes('mpeg') ? 'MP3' : 'WAV'}</span>
                    </button>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border border-dashed border-purple-300 dark:border-purple-700 bg-purple-50/40 dark:bg-[#1E1638] p-6 text-center space-y-4">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-200">
                  {uiLang === 'fa'
                    ? 'صدای اسپانیایی خود را ضبط کنید یا یک فایل صوتی انتخاب کنید تا به متن و ترجمه تبدیل شود.'
                    : 'Record your voice or upload an audio file for Spanish transcription & translation.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={toggleMicRecord}
                    disabled={transcribing}
                    className={`min-h-[44px] inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors ${
                      recording ? 'bg-red-600 hover:bg-red-700' : 'bg-purple-700 hover:bg-purple-800'
                    }`}
                  >
                    {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    <span>
                      {recording
                        ? uiLang === 'fa'
                          ? 'توقف'
                          : uiLang === 'es'
                            ? 'Detener'
                            : 'Stop'
                        : uiLang === 'fa'
                          ? 'ضبط صدا'
                          : uiLang === 'es'
                            ? 'Grabar'
                            : 'Record'}
                    </span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={Capacitor.isNativePlatform() ? '*/*' : 'audio/*'}
                    aria-hidden="true"
                    tabIndex={-1}
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void runTranscribeBlob(f, f.name);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    disabled={transcribing || recording}
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-[#17112E] px-4 py-2 text-xs sm:text-sm font-semibold text-purple-950 dark:text-purple-100"
                  >
                    <FileAudio className="h-4 w-4" />
                    <span>
                      {uiLang === 'fa'
                        ? 'آپلود فایل صوتی'
                        : uiLang === 'es'
                          ? 'Subir audio'
                          : 'Upload Audio'}
                    </span>
                  </button>
                </div>

                {transcribing && (
                  <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-purple-700 dark:text-amber-300 font-medium">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>...</span>
                  </div>
                )}
              </div>

              {(sttTranscript || sttTranslation) && (
                <div className="space-y-3 rounded-2xl border border-purple-200 dark:border-purple-800 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p dir="ltr" className="font-es text-sm sm:text-base font-bold text-purple-950 dark:text-white text-start">
                      <ClickableSpanishText
                        text={sttTranscript}
                        onTapWord={onTapWord}
                        sourceLabel={t.sections.audioTitle}
                      />
                    </p>
                    <SpeakButton text={sttTranscript} compact onError={onAudioError} />
                  </div>
                  {sttTranslation && (
                    <p className="text-xs sm:text-sm text-purple-700 dark:text-amber-300 pt-2 border-t border-purple-200 dark:border-purple-800">
                      {sttTranslation}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      onSaveClip({
                        id: `clip-stt-${Date.now()}`,
                        mode: 'stt',
                        title: sttTranscript.slice(0, 32) || 'Audio',
                        textEs: sttTranscript,
                        textFa: sttTranslation,
                        createdAt: new Date().toISOString().slice(0, 10),
                      })
                    }
                    className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-700 to-amber-600 hover:opacity-95 text-white px-4 py-1.5 text-xs font-semibold"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    <span>{t.common.save}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-5 space-y-3.5">
          <h2 className="text-sm sm:text-base font-bold text-purple-950 dark:text-white">
            {uiLang === 'fa' ? `آرشیو صداها (${savedClips.length})` : `Archive (${savedClips.length})`}
          </h2>
          {savedClips.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-purple-300/80">
              {uiLang === 'fa'
                ? 'متن‌ها و صداهای ذخیره‌شده شما اینجا نمایش داده می‌شوند.'
                : 'Saved audio clips appear here.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {savedClips.map((clip) => (
                <div
                  key={clip.id}
                  className="rounded-2xl border border-purple-200/80 dark:border-purple-800/60 bg-purple-50/40 dark:bg-[#1E1638] p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-500 dark:text-purple-300/80">
                        {clip.mode.toUpperCase()} · {clip.createdAt}
                      </span>
                      <p dir="ltr" className="font-es text-xs sm:text-sm font-bold text-purple-950 dark:text-white text-start">
                        <ClickableSpanishText
                          text={clip.textEs}
                          onTapWord={onTapWord}
                          sourceLabel={t.sections.audioTitle}
                        />
                      </p>
                      {clip.textFa && (
                        <p className="text-xs text-slate-600 dark:text-purple-200/80">{clip.textFa}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${clip.title}`}
                      onClick={() => onDeleteClip(clip.id)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <SpeakButton
                    text={clip.textEs}
                    voiceName={clip.voiceName || 'Kore'}
                    label={t.controls.speak}
                    compact
                    onError={onAudioError}
                  />
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
