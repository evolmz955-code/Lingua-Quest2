import React, { useState } from 'react';
import { CheckCircle2, Plug, Save, Wifi } from 'lucide-react';
import type { UiLanguage } from '../types';
import { apiFetch, getApiBaseUrl, saveApiBaseUrl } from '../utils/apiBase';

interface Props { uiLang: UiLanguage; }
const labels = {
 fa: {title:'اتصال به سرور هوش مصنوعی',description:'برای ترجمه، چت هوشمند، تشخیص صدا و پردازش PDF در نسخهٔ نصب‌شده، آدرس سرور امن لازم است. صداهای آفلاین بعد از دانلود به سرور وابسته نیستند.',placeholder:'https://your-api-server.example.com',save:'ذخیره آدرس',saved:'آدرس سرور ذخیره شد. برای اطمینان دکمه «آزمایش اتصال» را بزن.',cleared:'آدرس سرور پاک شد.',configured:'آدرس سرور ذخیره شده است؛ برای بررسی سلامت اتصال، «آزمایش اتصال» را بزن.',test:'آزمایش اتصال',success:'اتصال برقرار است و کلید Gemini تنظیم شده.',missingKey:'سرور در دسترس است، اما GEMINI_API_KEY روی آن تنظیم نشده.',fail:'اتصال برقرار نشد. آدرس سرور، اینترنت و وضعیت Deploy را بررسی کن.',authBlocked:'این آدرس نیاز به ورود (احراز هویت) دارد. آدرس Publish عمومی بدون قفل ورود را وارد کن.',notFound:'سرور در این آدرس پیدا نشد (404). مطمئن شو برنامه کامل Publish شده است.',missing:'آدرس سرور هنوز تنظیم نشده است.'},
 en: {title:'AI server connection',description:'The installed app needs a secure server URL for translation, AI chat, speech recognition and PDF import. Downloaded offline voices do not depend on the server.',placeholder:'https://your-api-server.example.com',save:'Save URL',saved:'Server URL saved. Click "Test connection" to verify.',cleared:'Server URL cleared.',configured:'Server URL is saved. Click "Test connection" to verify.',test:'Test connection',success:'Connected. The Gemini API key is configured.',missingKey:'The server is reachable, but GEMINI_API_KEY is not configured.',fail:'Connection failed. Check the URL, internet connection and deployment.',authBlocked:'This URL requires authentication. Use a publicly accessible published server URL.',notFound:'Server endpoint not found (404). Make sure the app is published and running.',missing:'No server URL has been configured yet.'},
 es: {title:'Conexión con el servidor de IA',description:'La aplicación instalada necesita una URL segura para traducción, chat, reconocimiento de voz e importación de PDF. Las voces sin conexión no dependen del servidor.',placeholder:'https://your-api-server.example.com',save:'Guardar URL',saved:'URL del servidor guardada. Pulsa "Probar conexión" para verificar.',cleared:'URL del servidor eliminada.',configured:'Hay una URL guardada. Pulsa "Probar conexión" para comprobarla.',test:'Probar conexión',success:'Conectado. La clave de Gemini está configurada.',missingKey:'El servidor responde, pero GEMINI_API_KEY no está configurada.',fail:'No se pudo conectar. Comprueba la URL, internet y el despliegue.',authBlocked:'Esta URL requiere autenticación. Usa una URL publicada de acceso público.',notFound:'No se encontró el servidor (404). Asegúrate de que esté publicado y activo.',missing:'Todavía no se ha configurado una URL de servidor.'}
};
export const ServerConnectionCard: React.FC<Props> = ({uiLang}) => {
 const t=labels[uiLang]; const [url,setUrl]=useState(getApiBaseUrl()); const [message,setMessage]=useState('');
 const [kind,setKind]=useState<'success'|'warning'|'error'>('error'); const [testing,setTesting]=useState(false);
 const [savedUrl,setSavedUrl]=useState(getApiBaseUrl());
 const save=()=>{try{saveApiBaseUrl(url);const nextSaved=getApiBaseUrl();setUrl(nextSaved);setSavedUrl(nextSaved);setMessage(nextSaved?t.saved:t.cleared);setKind(nextSaved?'success':'warning');}catch(e){setMessage(e instanceof Error?e.message:t.fail);setKind('error');}};
 const test=async()=>{if(!url.trim()){setMessage(t.missing);setKind('warning');return;}setTesting(true);setMessage('');
  try{saveApiBaseUrl(url);const saved=getApiBaseUrl();setUrl(saved);setSavedUrl(saved);const response=await apiFetch('/api/health',{cache:'no-store',credentials:'same-origin'});
   if(response.status===401||response.status===403||response.type==='opaqueredirect'){throw new Error(t.authBlocked);}
   if(response.status===404){throw new Error(t.notFound);}
   if(!response.ok){throw new Error(t.fail);}
   const data=await response.json().catch(()=>null) as {ok?:boolean;hasApiKey?:boolean}|null;if(!data?.ok)throw new Error(t.fail);
   if(!data.hasApiKey){setMessage(t.missingKey);setKind('warning');}else{setMessage(t.success);setKind('success');}
  }catch(e){
   const msg=e instanceof Error?e.message:'';
   const isGenericNetwork=!msg||/failed to fetch|load failed|networkerror|network request failed/i.test(msg);
   setMessage(isGenericNetwork?t.fail:msg);
   setKind('error');
  }finally{setTesting(false);}
 };
 return <section className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-5 space-y-3">
  <div className="flex items-center gap-2"><span className="h-9 w-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-amber-300 inline-flex items-center justify-center"><Plug className="h-4 w-4"/></span><h2 className="text-sm font-bold text-purple-950 dark:text-white">{t.title}</h2></div>
  <p className="text-xs leading-6 text-slate-600 dark:text-purple-200/80">{t.description}</p>
  <input dir="ltr" value={url} onChange={e=>setUrl(e.target.value)} placeholder={t.placeholder} inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3 text-sm text-purple-950 dark:text-white"/>
  <div className="flex flex-wrap gap-2"><button type="button" onClick={save} className="min-h-[40px] px-3.5 rounded-xl border border-purple-200 dark:border-purple-800 text-xs font-semibold text-purple-900 dark:text-purple-100 inline-flex items-center gap-2"><Save className="h-4 w-4"/>{t.save}</button>
   <button type="button" disabled={testing} onClick={()=>void test()} className="min-h-[40px] px-3.5 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50"><Wifi className="h-4 w-4"/>{testing?'…':t.test}</button></div>
  {message?<p role="status" className={'text-xs inline-flex items-center gap-1.5 '+(kind==='success'?'text-emerald-700 dark:text-emerald-300':kind==='warning'?'text-amber-700 dark:text-amber-300':'text-red-600 dark:text-red-300')}>{kind==='success'?<CheckCircle2 className="h-4 w-4"/>:null}{message}</p>:<p className="text-[11px] text-slate-500 dark:text-purple-300/70">{savedUrl?t.configured:t.missing}</p>}
 </section>;
};
