const API_BASE_KEY = 'lq_api_base_url';

export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') return '';
  try { return window.localStorage.getItem(API_BASE_KEY)?.trim().replace(/\/+$/, '') ?? ''; }
  catch { return ''; }
}

export function saveApiBaseUrl(value: string): void {
  if (typeof window === 'undefined') return;
  const trimmed = value.trim().replace(/\/+$/, '');
  if (!trimmed) {
    window.localStorage.removeItem(API_BASE_KEY);
    window.dispatchEvent(new Event('lq-api-base-changed'));
    return;
  }
  let parsed: URL;
  try { parsed = new URL(trimmed); } catch { throw new Error('آدرس سرور معتبر نیست.'); }
  const localHost = ['localhost', '127.0.0.1'].includes(parsed.hostname);
  if (parsed.protocol !== 'https:' && !localHost) throw new Error('برای سرور واقعی باید از آدرس HTTPS استفاده کنی.');
  if (parsed.username || parsed.password || parsed.search || parsed.hash ||
      (parsed.pathname !== '/' && parsed.pathname !== '')) {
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
    throw new Error('برای مکالمه زنده، ابتدا آدرس سرور را در استودیو صدا ذخیره کن.');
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

export function installApiFetchRouting(): void {
  if (typeof window === 'undefined' || window.__lqFetchPatched) return;
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const rawUrl = input instanceof Request ? input.url : String(input);
    let parsed: URL;
    try { parsed = new URL(rawUrl, window.location.href); } catch { return originalFetch(input, init); }
    if (!parsed.pathname.startsWith('/api/')) return originalFetch(input, init);
    const base = getApiBaseUrl();
    if (!base || parsed.origin !== window.location.origin) {
      return originalFetch(input, { ...init, credentials: init?.credentials ?? 'include' });
    }
    const target = new URL(parsed.pathname + parsed.search, base).toString();
    const routed = input instanceof Request ? new Request(target, input) : target;
    return originalFetch(routed, { ...init, credentials: 'include' });
  };
  window.__lqFetchPatched = true;
}

declare global { interface Window { __lqFetchPatched?: boolean; } }
