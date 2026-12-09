import React,{useEffect,useState} from 'react';
import {CheckCircle2,Download,Loader2,Smartphone,Volume2,VolumeX} from 'lucide-react';
import type {UiLanguage} from '../types';
import {cancelPocketTtsDownload,getPocketTtsStatus,isPocketTtsAvailable,isPocketTtsEnabled,preparePocketTts,releasePocketTts,setPocketTtsEnabled,type PocketTtsProgress,type PocketTtsStatus} from '../utils/pocketTts';
interface Props{uiLang:UiLanguage;}
const copy={
 fa:{title:'صدای آفلاین اسپانیایی',description:'مدل PocketTTS با صدای Lola و لهجهٔ اسپانیایی اسپانیا. فقط یک بار دانلود می‌شود؛ بعد از آن پخش بدون اینترنت انجام می‌شود.',download:'دانلود مدل و فعال‌سازی',enable:'فعال‌کردن صدای آفلاین',disable:'خاموش‌کردن صدای آفلاین',ready:'مدل دانلود و آماده است',size:'حدود ۱۲۱ مگابایت',android:'برای استفاده از این قابلیت، نسخهٔ اندروید Lingua Quest را نصب کن.',progress:'در حال دانلود مدل…',note:'این مدل فقط صدای زنانهٔ Lola را به‌صورت آفلاین ارائه می‌کند؛ هنگام فعال‌بودن آن، صدای زنانهٔ انتخاب‌شده در استودیو با Lola جایگزین می‌شود. صداهای مردانه همچنان آنلاین یا با صدای دستگاه پخش می‌شوند.'},
 en:{title:'Offline Spanish voice',description:'PocketTTS Lola voice in Spain Spanish. Download once, then synthesize on-device without a network or per-play API charge.',download:'Download model & enable',enable:'Enable offline voice',disable:'Disable offline voice',ready:'Model downloaded and ready',size:'About 121 MB',android:'Install the Android version of Lingua Quest to use this feature.',progress:'Downloading model…',note:'The offline bundle currently has one female voice, Lola. While enabled, it replaces selected female studio voices with Lola; male voices remain online or use a device voice.'},
 es:{title:'Voz española sin conexión',description:'Voz Lola de PocketTTS en español de España. Descarga única; después genera voz en el dispositivo.',download:'Descargar y activar',enable:'Activar voz sin conexión',disable:'Desactivar voz sin conexión',ready:'Modelo descargado y listo',size:'Aproximadamente 121 MB',android:'Instala la versión Android de Lingua Quest para usar esta función.',progress:'Descargando el modelo…',note:'El paquete actual incluye una sola voz femenina, Lola. Al activarla, sustituye las voces femeninas seleccionadas en el estudio; las voces masculinas siguen usando el servicio en línea o la voz del dispositivo.'}
};
export const PocketTtsCard:React.FC<Props>=({uiLang})=>{
 const t=copy[uiLang];
 const [status,setStatus]=useState<PocketTtsStatus>({downloaded:false,ready:false,sizeBytes:0,voiceId:'lola',locale:'es-ES'});
 const [enabled,setEnabled]=useState(isPocketTtsEnabled());
 const [busy,setBusy]=useState(false);
 const [progress,setProgress]=useState<PocketTtsProgress|null>(null);
 const [error,setError]=useState('');
 const available=isPocketTtsAvailable();
 const refresh=async()=>{if(!available)return;try{let s=await getPocketTtsStatus();if(s.downloaded&&!s.ready&&isPocketTtsEnabled())s=await preparePocketTts();setStatus(s);setEnabled(isPocketTtsEnabled()&&s.ready);}catch(e){setEnabled(false);setPocketTtsEnabled(false);setError(e instanceof Error?e.message:t.progress);}};
 useEffect(()=>{void refresh();},[]);
 const prepare=async()=>{setBusy(true);setError('');setProgress(null);try{const s=await preparePocketTts(setProgress);setStatus(s);setEnabled(true);}catch(e){setError(e instanceof Error?e.message:t.progress);await refresh();}finally{setBusy(false);}};
 const toggle=()=>{if(!enabled){void prepare();return;}setBusy(true);setError('');setPocketTtsEnabled(false);setEnabled(false);void releasePocketTts().then(getPocketTtsStatus).then(setStatus).catch(e=>setError(e instanceof Error?e.message:t.progress)).finally(()=>setBusy(false));};
 return <section className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-5 space-y-3">
  <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><span className="h-9 w-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-amber-300 inline-flex items-center justify-center"><Volume2 className="h-4 w-4"/></span><div><h2 className="text-sm font-bold text-purple-950 dark:text-white">{t.title}</h2><p className="text-[11px] text-slate-500 dark:text-purple-300/80">{t.size}</p></div></div>{status.ready&&enabled?<span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="h-4 w-4"/>{t.ready}</span>:null}</div>
  <p className="text-xs leading-6 text-slate-600 dark:text-purple-200/80">{t.description}</p>
  {!available?<div className="rounded-xl bg-purple-50 dark:bg-[#221942] px-3 py-2 text-xs text-purple-800 dark:text-purple-200 flex items-start gap-2"><Smartphone className="h-4 w-4 shrink-0 mt-0.5"/>{t.android}</div>:<>
   <div className="flex flex-wrap gap-2">{!status.ready?<button type="button" disabled={busy} onClick={()=>void prepare()} className="min-h-[40px] px-3.5 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50">{busy?<Loader2 className="h-4 w-4 animate-spin"/>:<Download className="h-4 w-4"/>}{busy?t.progress:status.downloaded?t.enable:t.download}</button>:<button type="button" disabled={busy} onClick={toggle} className="min-h-[40px] px-3.5 rounded-xl border border-purple-200 dark:border-purple-800 text-xs font-semibold inline-flex items-center gap-2">{enabled?<VolumeX className="h-4 w-4"/>:<Volume2 className="h-4 w-4"/>}{enabled?t.disable:t.enable}</button>}{busy?<button type="button" onClick={()=>void cancelPocketTtsDownload()} className="min-h-[40px] px-3 rounded-xl border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">لغو دانلود</button>:null}</div>
   {progress?<div className="space-y-1"><div className="flex justify-between text-[11px] text-slate-500 dark:text-purple-300/80"><span>{t.progress}</span><span>{progress.percent>=0?progress.percent+'%':Math.round(progress.downloadedBytes/1048576)+' MB'}</span></div><div className="h-2 rounded-full bg-purple-100 dark:bg-[#2B2145] overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-purple-700 to-fuchsia-500" style={{width:(progress.percent>=0?progress.percent:4)+'%'}}/></div></div>:null}
   {error?<p className="text-xs text-red-600 dark:text-red-300">{error}</p>:null}
  </>}
  <p className="text-[11px] leading-5 text-slate-500 dark:text-purple-300/70">{t.note}</p>
  <p className="text-[10px] leading-5 text-slate-400 dark:text-purple-300/60">{t.attribution} <a href="https://huggingface.co/litert-community/pocket-tts" target="_blank" rel="noreferrer" className="underline underline-offset-2">PocketTTS model card</a></p>
 </section>;
};
