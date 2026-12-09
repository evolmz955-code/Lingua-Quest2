import React,{useState} from 'react';
import {CheckCircle2,Plug,Save,Wifi} from 'lucide-react';
import type {UiLanguage} from '../types';
import {getApiBaseUrl,saveApiBaseUrl} from '../utils/apiBase';
interface Props{uiLang:UiLanguage;}
const labels={
 fa:{title:'اتصال به سرور هوش مصنوعی',description:'برای چت AI، ترجمه، تبدیل گفتار به متن و صداهای آنلاین، آدرس سرور امن لازم است. صدای PocketTTS آفلاین به این اتصال وابسته نیست.',placeholder:'https://api.example.com',save:'ذخیره آدرس',test:'آزمایش اتصال',success:'سرور در دسترس است.',fail:'اتصال برقرار نشد. آدرس سرور و وضعیت Deploy را بررسی کن.',empty:'برای استفاده از API آنلاین، سرور باید Deploy شده باشد.'},
 en:{title:'AI server connection',description:'AI chat, translation, speech recognition and online voices need a secure server URL. Offline PocketTTS does not depend on it.',placeholder:'https://api.example.com',save:'Save URL',test:'Test connection',success:'Server is reachable.',fail:'Connection failed. Check the URL and deployment.',empty:'The online API server must be deployed before these features can work.'},
 es:{title:'Conexión con el servidor de IA',description:'El chat, la traducción, el reconocimiento de voz y las voces en línea necesitan un servidor seguro. PocketTTS sin conexión no lo necesita.',placeholder:'https://api.example.com',save:'Guardar URL',test:'Probar conexión',success:'El servidor está disponible.',fail:'No se pudo conectar. Comprueba la URL y el despliegue.',empty:'El servidor API debe estar desplegado para usar estas funciones.'}
};
export const ServerConnectionCard:React.FC<Props>=({uiLang})=>{
 const t=labels[uiLang];const [url,setUrl]=useState(getApiBaseUrl());const [message,setMessage]=useState('');const [testing,setTesting]=useState(false);
 const save=()=>{try{saveApiBaseUrl(url);setUrl(getApiBaseUrl());setMessage('');}catch(e){setMessage(e instanceof Error?e.message:t.fail);}};
 const test=async()=>{setTesting(true);setMessage('');try{saveApiBaseUrl(url);const r=await fetch('/api/healthz',{credentials:'include',cache:'no-store'});if(!r.ok)throw new Error(t.fail);const data=await r.json() as {status?:string};if(data.status!=='ok')throw new Error(t.fail);setMessage(t.success);}catch(e){setMessage(e instanceof Error?e.message:t.fail);}finally{setTesting(false);}};
 return <section className="rounded-3xl border border-purple-200/80 dark:border-purple-800/60 bg-white dark:bg-[#17112E] p-4 sm:p-5 space-y-3">
  <div className="flex items-center gap-2"><span className="h-9 w-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-amber-300 inline-flex items-center justify-center"><Plug className="h-4 w-4"/></span><h2 className="text-sm font-bold text-purple-950 dark:text-white">{t.title}</h2></div>
  <p className="text-xs leading-6 text-slate-600 dark:text-purple-200/80">{t.description}</p>
  <input value={url} onChange={e=>setUrl(e.target.value)} placeholder={t.placeholder} inputMode="url" autoCapitalize="none" autoCorrect="off" className="w-full min-h-[42px] rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3 text-sm text-purple-950 dark:text-white"/>
  <div className="flex flex-wrap gap-2"><button type="button" onClick={save} className="min-h-[40px] px-3.5 rounded-xl border border-purple-200 dark:border-purple-800 text-xs font-semibold inline-flex items-center gap-2"><Save className="h-4 w-4"/>{t.save}</button><button type="button" disabled={testing} onClick={()=>void test()} className="min-h-[40px] px-3.5 rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50"><Wifi className="h-4 w-4"/>{testing?'…':t.test}</button></div>
  {message?<p className={'text-xs inline-flex items-center gap-1.5 '+(message===t.success?'text-emerald-700 dark:text-emerald-300':'text-red-600 dark:text-red-300')}>{message===t.success?<CheckCircle2 className="h-4 w-4"/>:null}{message}</p>:<p className="text-[11px] text-slate-500 dark:text-purple-300/70">{t.empty}</p>}
 </section>;
};
