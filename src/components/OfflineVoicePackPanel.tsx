import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Loader2, Trash2, Volume2, WifiOff } from 'lucide-react';
import type { UiLanguage } from '../types';
import { playNaturalTts } from '../utils/audioPlayer';
import {
  downloadOfflineVoicePack,
  getOfflineVoiceStatus,
  OFFLINE_FEMALE_VOICE_ID,
  OFFLINE_MALE_VOICE_ID,
  removeOfflineVoicePack,
  subscribeOfflineVoiceStatus,
  type OfflineVoicePackStatus,
} from '../utils/offlineVoices';
import { playSfx } from '../utils/soundEffects';

interface OfflineVoicePackPanelProps {
  uiLang: UiLanguage;
  compact?: boolean;
  onAudioError?: (msg: string) => void;
}

export const OfflineVoicePackPanel: React.FC<OfflineVoicePackPanelProps> = ({
  uiLang,
  compact = false,
  onAudioError,
}) => {
  const [status, setStatus] = useState<OfflineVoicePackStatus>(() => getOfflineVoiceStatus());
  const [testingVoice, setTestingVoice] = useState<'male' | 'female' | null>(null);

  useEffect(() => {
    return subscribeOfflineVoiceStatus(setStatus);
  }, []);

  const handleTest = async (gender: 'male' | 'female') => {
    if (testingVoice) return;
    playSfx('pop');
    setTestingVoice(gender);
    const sampleText =
      gender === 'female'
        ? 'Hola, soy Elena. Ahora puedes escuchar español de España sin conexión.'
        : 'Hola, soy Mateo. Este es mi sonido natural de España para estudiar sin internet.';
    const res = await playNaturalTts({
      text: sampleText,
      voiceName: gender === 'female' ? OFFLINE_FEMALE_VOICE_ID : OFFLINE_MALE_VOICE_ID,
      activeKey: `offline-preview-${gender}`,
      bypassPocketTts: true,
    });
    setTestingVoice(null);
    if (!res.ok && res.error && onAudioError) {
      onAudioError(res.error);
    }
  };

  return (
    <div
      className={`rounded-2xl border border-purple-200/80 dark:border-purple-800/70 bg-purple-50/55 dark:bg-[#1E1638] ${
        compact ? 'p-3 space-y-2.5' : 'p-4 space-y-3'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            className={`shrink-0 h-9 w-9 rounded-xl inline-flex items-center justify-center ${
              status.ready
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-amber-300'
            }`}
          >
            {status.ready ? <CheckCircle2 className="h-4.5 w-4.5" /> : <WifiOff className="h-4.5 w-4.5" />}
          </span>
          <div className="space-y-0.5 min-w-0">
            <h3 className="text-xs sm:text-sm font-bold text-purple-950 dark:text-white leading-snug">
              {uiLang === 'fa'
                ? 'صداهای طبیعی آفلاین اسپانیا (مرد و زن)'
                : uiLang === 'es'
                  ? 'Voces naturales sin conexión (Hombre y Mujer)'
                  : 'Natural Offline Spain Voices (Male & Female)'}
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-purple-200/80 leading-relaxed">
              {status.ready
                ? uiLang === 'fa'
                  ? 'هر دو صدای طبیعی Mateo (مرد) و Elena (زن) ذخیره شده‌اند و هنگام قطعی اینترنت خودکار پخش می‌شوند.'
                  : uiLang === 'es'
                    ? 'Mateo y Elena están guardados y funcionan automáticamente sin internet.'
                    : 'Mateo (male) and Elena (female) are saved locally and activate automatically offline.'
                : uiLang === 'fa'
                  ? 'با یک‌بار دانلود، دو صدای طبیعی مرد و زن کاستیلی همیشه بدون اینترنت در دسترس هستند.'
                  : uiLang === 'es'
                    ? 'Descarga una vez las voces de hombre y mujer para escucharlas sin conexión.'
                    : 'Download once to unlock natural Castilian male & female voices completely offline.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!status.ready ? (
            <button
              type="button"
              disabled={status.downloading}
              onClick={() => {
                playSfx('pop');
                void downloadOfflineVoicePack();
              }}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors"
            >
              {status.downloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>
                {status.downloading
                  ? uiLang === 'fa'
                    ? `در حال دانلود (${status.progress}%)`
                    : `${status.progress}%`
                  : uiLang === 'fa'
                    ? 'دانلود صداهای آفلاین'
                    : uiLang === 'es'
                      ? 'Descargar voces offline'
                      : 'Download Offline Voices'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                playSfx('pop');
                void removeOfflineVoicePack();
              }}
              aria-label={uiLang === 'fa' ? 'حذف بسته صداهای آفلاین' : 'Remove offline voices'}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#17112E] hover:border-red-300 hover:text-red-600 text-slate-600 dark:text-purple-200 px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{uiLang === 'fa' ? 'حذف حافظه آفلاین' : 'Clear'}</span>
            </button>
          )}
        </div>
      </div>

      {status.downloading && (
        <div className="space-y-1.5">
          <div className="w-full h-2 rounded-full bg-purple-200/70 dark:bg-purple-950/70 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-700 to-amber-500 transition-all duration-200"
              style={{ width: `${Math.max(4, status.progress)}%` }}
            />
          </div>
          {status.stageLabel && (
            <p className="text-[11px] font-medium text-purple-800 dark:text-amber-300 tabular-nums">
              {status.stageLabel} ({status.progress}%)
            </p>
          )}
        </div>
      )}

      {status.error && (
        <p className="text-[11px] font-medium text-red-700 dark:text-red-300">{status.error}</p>
      )}

      {status.ready && (
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-purple-200/60 dark:border-purple-800/50">
          <button
            type="button"
            disabled={testingVoice !== null}
            onClick={() => void handleTest('female')}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#17112E] hover:bg-purple-50 dark:hover:bg-purple-950/60 px-3 py-1.5 text-xs font-semibold text-purple-900 dark:text-purple-100 whitespace-nowrap"
          >
            {testingVoice === 'female' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-purple-700 dark:text-amber-300" />
            )}
            <span>{uiLang === 'fa' ? 'تست صدای زن (Elena)' : 'Test Female (Elena)'}</span>
          </button>

          <button
            type="button"
            disabled={testingVoice !== null}
            onClick={() => void handleTest('male')}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#17112E] hover:bg-purple-50 dark:hover:bg-purple-950/60 px-3 py-1.5 text-xs font-semibold text-purple-900 dark:text-purple-100 whitespace-nowrap"
          >
            {testingVoice === 'male' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
            )}
            <span>{uiLang === 'fa' ? 'تست صدای مرد (Mateo)' : 'Test Male (Mateo)'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
