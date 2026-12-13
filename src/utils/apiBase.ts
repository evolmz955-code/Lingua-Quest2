const API_BASE_KEY = 'lq_api_base_url';

export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') return '';
  try { return window.localStorage.getItem(API_BASE_KEY)?.trim().replace(/\/+$/, '') ?? ''; }
  catch { return ''; }
}

export function saveApiBaseUrl(value: string): void {
  if (typeof window === 'undefined') return;
  let trimmed = value.trim().replace(/\/+$/, '');
  if (!trimmed) {
    window.localStorage.removeItem(API_BASE_KEY);
    window.dispatchEvent(new Event('lq-api-base-changed'));
    return;
  }
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
    const isLocal = /^(localhost|127\.0\.0\.1)(:|\/|$)/i.test(trimmed);
    trimmed = `${isLocal ? 'http' : 'https'}://${trimmed}`;
  }
  let parsed: URL;
  try { parsed = new URL(trimmed); } catch { throw new Error('آدرس سرور معتبر نیست.'); }
  const localHost = ['localhost', '127.0.0.1'].includes(parsed.hostname);
  if (parsed.protocol !== 'https:' && !localHost) throw new Error('برای سرور واقعی باید از آدرس HTTPS استفاده کنی.');
  const cleanPath = parsed.pathname.replace(/\/api(?:\/.*)?$/i, '').replace(/\/+$/, '');
  if (parsed.username || parsed.password || parsed.search || parsed.hash ||
      (cleanPath !== '/' && cleanPath !== '')) {
    throw new Error('فقط آدرس اصلی سرور را وارد کن؛ بدون مسیر، نام کاربری یا رمز.');
  }
  window.localStorage.setItem(API_BASE_KEY, parsed.origin);
  window.dispatchEvent(new Event('lq-api-base-changed'));
}

export function getApiWebSocketUrl(path: string): string {
  if (typeof window === 'undefined') throw new Error('اتصال مکالمه فقط در محیط برنامه در دسترس است.');
  if (!path.startsWith('/ws/')) throw new Error('مسیر اتصال مکالمه معتبر نیست.');
  const configuredBase = getApiBaseUrl();
  const nativeApp = /^(capacitor|ionic):/i.test(window.location.protocol);
  if (!configuredBase && nativeApp) {
    throw new Error('برای مکالمه زنده، ابتدا آدرس سرور را در بخش تنظیمات (آیکون چرخ‌دنده بالای صفحه) ذخیره کن.');
  }
  let target: URL;
  try {
    target = new URL(path, configuredBase || window.location.origin);
  } catch {
    throw new Error('آدرس اتصال مکالمه معتبر نیست.');
  }
  if (target.protocol === 'https:') target.protocol = 'wss:';
  else if (target.protocol === 'http:') target.protocol = 'ws:';
  else throw new Error('سرور مکالمه باید از HTTP یا HTTPS پشتیبانی کند.');
  return target.toString();
}

export function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const nativeFetch =
    typeof window !== 'undefined' ? (window.__lqOriginalFetch || window.fetch.bind(window)) : fetch;
  const rawUrl = input instanceof Request ? input.url : String(input);
  let parsed: URL;
  try {
    parsed = new URL(rawUrl, typeof window !== 'undefined' ? window.location.href : 'http://localhost');
  } catch {
    return nativeFetch(input, init);
  }
  if (!parsed.pathname.startsWith('/api/')) return nativeFetch(input, init);
  const base = getApiBaseUrl();
  if (typeof window === 'undefined' || !base || parsed.origin !== window.location.origin) {
    return nativeFetch(input, { ...init, credentials: init?.credentials ?? 'same-origin' });
  }
  const target = new URL(parsed.pathname + parsed.search, base).toString();
  const routed = input instanceof Request ? new Request(target, input) : target;
  return nativeFetch(routed, { ...init, credentials: init?.credentials ?? 'same-origin' });
}

export function installApiFetchRouting(): void {
  if (typeof window === 'undefined' || window.__lqFetchPatched) return;
  try {
    const originalFetch = window.fetch.bind(window);
    window.__lqOriginalFetch = originalFetch;
    const desc = Object.getOwnPropertyDescriptor(window, 'fetch');
    const patchedFetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> =>
      apiFetch(input, init);
    if (!desc || desc.writable) {
      window.fetch = patchedFetch;
    } else if (desc.configurable) {
      Object.defineProperty(window, 'fetch', {
        value: patchedFetch,
        writable: true,
        configurable: true,
        enumerable: desc.enumerable ?? true,
      });
    }
    window.__lqFetchPatched = true;
  } catch {
    // window.fetch can be non-writable in sandboxed/iframe browsers (e.g. Safari / AI Studio preview);
    // apiFetch still handles /api/ routing without mutating window.fetch.
    window.__lqFetchPatched = true;
  }
}

declare global {
  interface Window {
    __lqFetchPatched?: boolean;
    __lqOriginalFetch?: typeof fetch;
  }
}
