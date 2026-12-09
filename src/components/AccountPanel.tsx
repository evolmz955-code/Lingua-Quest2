import React,{useEffect,useState} from 'react';
import {LogIn,LogOut,UserRound,X} from 'lucide-react';
import type {UiLanguage} from '../types';
interface AccountUser{id:string;email:string;displayName:string;}
interface Props{uiLang:UiLanguage;}
const labels={
 fa:{account:'حساب کاربری',login:'ورود',register:'ساخت حساب',logout:'خروج',email:'ایمیل',password:'رمز عبور (حداقل ۱۰ نویسه)',name:'نام نمایشی',logged:'وارد شده‌ای',close:'بستن',unavailable:'برای فعال‌شدن حساب و ذخیرهٔ آنلاین، سرور باید به دیتابیس متصل باشد.'},
 en:{account:'Account',login:'Sign in',register:'Create account',logout:'Sign out',email:'Email',password:'Password (10+ characters)',name:'Display name',logged:'Signed in',close:'Close',unavailable:'Online accounts and sync require a database-enabled server.'},
 es:{account:'Cuenta',login:'Entrar',register:'Crear cuenta',logout:'Salir',email:'Correo',password:'Contraseña (10+ caracteres)',name:'Nombre visible',logged:'Sesión iniciada',close:'Cerrar',unavailable:'Las cuentas y la sincronización necesitan un servidor con base de datos.'}
};
export const AccountPanel:React.FC<Props>=({uiLang})=>{
 const t=labels[uiLang];const [open,setOpen]=useState(false);const [mode,setMode]=useState<'login'|'register'>('login');
 const [user,setUser]=useState<AccountUser|null>(null);const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [displayName,setDisplayName]=useState('');
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [configured,setConfigured]=useState(true);
 useEffect(()=>{
  let cancelled=false;
  const refreshSession=async()=>{
   try{
    const response=await fetch('/api/auth/session',{credentials:'include',cache:'no-store'});
    const data=await response.json().catch(()=>null);
    if(cancelled)return;
    setConfigured(Boolean(data)&&response.status!==503);
    setUser(response.ok&&data?.user?data.user:null);
   }catch{
    if(!cancelled){setConfigured(false);setUser(null);}
   }
  };
  const onApiBaseChanged=()=>{void refreshSession();};
  window.addEventListener('lq-api-base-changed',onApiBaseChanged);
  void refreshSession();
  return()=>{cancelled=true;window.removeEventListener('lq-api-base-changed',onApiBaseChanged);};
 },[]);
 const submit=async()=>{setBusy(true);setMessage('');try{const endpoint=mode==='login'?'/api/auth/login':'/api/auth/register';const r=await fetch(endpoint,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,displayName})});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'درخواست ناموفق بود.');setUser(d.user);setPassword('');setOpen(false);window.dispatchEvent(new Event('lq-account-changed'));}catch(e){setMessage(e instanceof Error?e.message:'درخواست ناموفق بود.');}finally{setBusy(false);}};
 const logout=async()=>{setBusy(true);try{await fetch('/api/auth/logout',{method:'POST',credentials:'include'});setUser(null);setMessage('');window.dispatchEvent(new Event('lq-account-changed'));}catch(e){setMessage(e instanceof Error?e.message:'خروج ناموفق بود.');}finally{setBusy(false);}};
 return <div className="relative shrink-0">
  <button type="button" onClick={()=>setOpen(!open)} aria-expanded={open} aria-label={t.account} className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-purple-200 dark:border-purple-800 bg-white/95 dark:bg-[#17112E] text-purple-800 dark:text-amber-300 hover:bg-purple-50 dark:hover:bg-purple-950/60">{user?<span className="text-[11px] font-bold">{user.displayName.slice(0,1).toUpperCase()}</span>:<UserRound className="h-4 w-4"/>}</button>
  {open?<div className="absolute top-12 right-0 z-[70] w-[min(88vw,320px)] rounded-2xl border border-purple-200 dark:border-purple-700 bg-white dark:bg-[#17112E] shadow-xl p-4 space-y-3" dir={uiLang==='fa'?'rtl':'ltr'}>
   <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold text-purple-950 dark:text-white">{t.account}</h3><button type="button" aria-label={t.close} onClick={()=>setOpen(false)} className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-purple-200 dark:border-purple-800"><X className="h-4 w-4"/></button></div>
   {user?<><p className="text-xs text-slate-600 dark:text-purple-200">{t.logged}: <strong>{user.displayName}</strong><br/>{user.email}</p><button type="button" disabled={busy} onClick={()=>void logout()} className="min-h-[40px] px-3 rounded-xl bg-purple-50 dark:bg-[#221942] text-purple-800 dark:text-amber-300 text-xs font-semibold inline-flex items-center gap-2"><LogOut className="h-4 w-4"/>{t.logout}</button></>:configured?<><div className="flex gap-2"><button type="button" onClick={()=>{setMode('login');setMessage('');}} className={'flex-1 rounded-lg min-h-9 text-xs font-semibold '+(mode==='login'?'bg-purple-700 text-white':'bg-purple-50 dark:bg-[#221942] text-purple-800 dark:text-purple-200')}>{t.login}</button><button type="button" onClick={()=>{setMode('register');setMessage('');}} className={'flex-1 rounded-lg min-h-9 text-xs font-semibold '+(mode==='register'?'bg-purple-700 text-white':'bg-purple-50 dark:bg-[#221942] text-purple-800 dark:text-purple-200')}>{t.register}</button></div>{mode==='register'?<input value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder={t.name} className="w-full min-h-10 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3 text-sm text-purple-950 dark:text-white"/>:null}<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder={t.email} autoCapitalize="none" autoCorrect="off" className="w-full min-h-10 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3 text-sm text-purple-950 dark:text-white"/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder={t.password} className="w-full min-h-10 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/40 dark:bg-[#1E1638] px-3 text-sm text-purple-950 dark:text-white"/><button type="button" disabled={busy} onClick={()=>void submit()} className="min-h-10 w-full rounded-xl bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"><LogIn className="h-4 w-4"/>{busy?'…':mode==='login'?t.login:t.register}</button>{message?<p className="text-xs text-red-600 dark:text-red-300">{message}</p>:null}</>:<p className="text-xs text-slate-600 dark:text-purple-200">{t.unavailable}</p>}
  </div>:null}
 </div>;
};
