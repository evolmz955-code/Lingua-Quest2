import { Capacitor, registerPlugin } from '@capacitor/core';

export interface PocketTtsProgress { downloadedBytes:number; totalBytes:number; percent:number; }
export interface PocketTtsStatus { downloaded:boolean; ready:boolean; sizeBytes:number; voiceId:string; locale:string; }
interface NativePocketTts {
  addListener(eventName:'downloadProgress', listener:(progress:PocketTtsProgress)=>void):Promise<{remove():Promise<void>}>;
  getStatus():Promise<PocketTtsStatus>;
  downloadModel():Promise<{downloaded:boolean;sizeBytes:number}>;
  cancelDownload():Promise<void>;
  initialize():Promise<{ready:boolean;voiceId:string;locale:string}>;
  speak(options:{text:string;rate:number;voiceId:string}):Promise<void>;
  stop():Promise<void>; pause():Promise<void>; resume():Promise<void>; release():Promise<void>;
}
const NativePocketTts=registerPlugin<NativePocketTts>('PocketTTS');
const ENABLED_KEY='lq_pocket_tts_enabled';
let speechGeneration = 0;

function splitSpeechIntoChunks(input: string, maxChars = 180): string[] {
  const normalized = input.trim().split(' ').filter(Boolean).join(' ');
  if (!normalized) return [];
  const sentences = normalized.match(/[^.!?؟؛;]+[.!?؟؛;]*/gu) || [normalized];
  const chunks: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    const words = sentence.trim().split(' ').filter(Boolean);
    for (const word of words) {
      if (current && current.length + 1 + word.length > maxChars) {
        chunks.push(current);
        current = word;
      } else {
        current = current ? current + ' ' + word : word;
      }
    }
    if (current && /[.!?؟؛;]$/.test(sentence.trim())) {
      chunks.push(current);
      current = '';
    }
  }
  if (current) chunks.push(current);
  return chunks;
}
export function isPocketTtsEnabled():boolean {
  if(typeof window==='undefined') return false;
  try{return window.localStorage.getItem(ENABLED_KEY)==='true';}catch{return false;}
}
export function setPocketTtsEnabled(enabled:boolean):void {
  try{window.localStorage.setItem(ENABLED_KEY,enabled?'true':'false');}catch{/* ignore */}
}
export function isPocketTtsAvailable():boolean { return Capacitor.isNativePlatform() && Capacitor.getPlatform()==='android'; }
export async function getPocketTtsStatus():Promise<PocketTtsStatus> {
  if(!isPocketTtsAvailable()) return {downloaded:false,ready:false,sizeBytes:0,voiceId:'lola',locale:'es-ES'};
  return NativePocketTts.getStatus();
}
export async function preparePocketTts(onProgress?:(p:PocketTtsProgress)=>void):Promise<PocketTtsStatus> {
  if(!isPocketTtsAvailable()) throw new Error('صدای PocketTTS آفلاین فقط در نسخهٔ اندروید در دسترس است.');
  const listener=onProgress?await NativePocketTts.addListener('downloadProgress',onProgress):null;
  try {
    let status=await NativePocketTts.getStatus();
    if(!status.downloaded) await NativePocketTts.downloadModel();
    status=await NativePocketTts.getStatus();
    if(!status.ready) await NativePocketTts.initialize();
    status=await NativePocketTts.getStatus();
    if(!status.downloaded||!status.ready) throw new Error('موتور صدای آفلاین هنوز آماده نشده است.');
    setPocketTtsEnabled(true); return status;
  } finally { await listener?.remove(); }
}
export async function speakPocketTts(text:string,rate=0.95):Promise<void> {
  if(!isPocketTtsAvailable()) throw new Error('PocketTTS فقط در اندروید پشتیبانی می‌شود.');
  const generation = speechGeneration;
  let status=await NativePocketTts.getStatus();
  if(!status.downloaded) throw new Error('ابتدا مدل Lola را در تنظیمات صوتی دانلود کن.');
  // The native MediaPipe engine is initialized lazily once per app process.
  if(!status.ready) {
    await NativePocketTts.initialize();
    status=await NativePocketTts.getStatus();
  }
  if(!status.ready) throw new Error('موتور صدای آفلاین آماده نشد؛ از تنظیمات صوتی دوباره تلاش کن.');
  const chunks = splitSpeechIntoChunks(text);
  if (!chunks.length) throw new Error('متنی برای خواندن وارد نشده است.');
  for (const chunk of chunks) {
    if (generation !== speechGeneration) return;
    await NativePocketTts.speak({text:chunk,rate,voiceId:'lola'});
  }
}
export async function stopPocketTts():Promise<void>{speechGeneration++;if(isPocketTtsAvailable())await NativePocketTts.stop();}
export async function pausePocketTts():Promise<void>{if(isPocketTtsAvailable())await NativePocketTts.pause();}
export async function resumePocketTts():Promise<void>{if(isPocketTtsAvailable())await NativePocketTts.resume();}
export async function cancelPocketTtsDownload():Promise<void>{if(isPocketTtsAvailable())await NativePocketTts.cancelDownload();}
export async function releasePocketTts():Promise<void>{if(isPocketTtsAvailable())await NativePocketTts.release();}
