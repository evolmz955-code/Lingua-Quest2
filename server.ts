import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI } from '@google/genai';
import {
  EndSensitivity,
  LiveServerMessage,
  Modality,
  StartSensitivity,
  ThinkingLevel,
} from '@google/genai';
import {
  autoCorrectMistakeEntry,
  autoFillManualEntry,
  conjugateSpanishVerb,
  deepExplainGrammarLesson,
  evaluateWritingResponse,
  generateCertificationListeningAudio,
  generateDialogueTts,
  generateDynamicDetectiveCases,
  generatePictureWordIllustration,
  generateDynamicExamQuestions,
  generateCertificationExamSection,
  generateCertificationSpeakingPhoto,
  generateDeleSieleListeningChallenge,
  evaluateCertificationExamSection,
  generateDynamicQuestStory,
  generatePersianTts,
  generateSingleVoiceTts,
  generateStoryCover,
  generateWritingPrompt,
  getLiveAiClient,
  importPdfToModule,
  lookupSpanishWord,
  reviewConversationMistakes,
  runTutorChatTurn,
  importWebResourceToLibrary,
  searchWebLibraryResources,
  transcribeAudioAndMaybeTranslate,
  translateDialogueBatch,
  translateText,
} from './server/gemini.ts';
import { getCertificationSpeakingExaminerProtocol } from './src/utils/certificationExamValidation.ts';
import { extractCoreImageSearchTerms } from './src/utils/pictureWordLogic.ts';
import { generateThemedPictureWords } from './server/pictureWords.ts';
import {
  AccountServiceError,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  createAccountService,
  extractBearerToken,
  extractCookieValue,
  normalizeAccountEmail,
} from './server/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function formatServerError(
  err: unknown,
  fallbackMessage: string
): { status: number; code: string; error: string } {
  const raw = err instanceof Error ? err.message : String(err || '');
  const upper = raw.toUpperCase();

  if (/\b429\b(?!\s*bytes)/.test(raw) || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('QUOTA')) {
    return {
      status: 429,
      code: 'QUOTA_EXCEEDED',
      error: 'سهمیه رایگان سرویس هوش مصنوعی موقتاً تکمیل شده است؛ چند لحظه بعد دوباره امتحان کنید.',
    };
  }
  if (raw.includes('503') || upper.includes('UNAVAILABLE') || upper.includes('HIGH DEMAND')) {
    return {
      status: 503,
      code: 'SERVICE_BUSY',
      error: 'سرویس هوش مصنوعی موقتاً شلوغ است؛ لطفاً چند ثانیه دیگر دوباره تلاش کنید.',
    };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      code: 'API_KEY_ERROR',
      error: 'کلید GEMINI_API_KEY معتبر نیست یا دسترسی ندارد. تنظیمات کلید را بررسی کنید.',
    };
  }
  if (raw.startsWith('{') || raw.includes('"error":')) {
    return { status: 500, code: 'UPSTREAM_ERROR', error: fallbackMessage };
  }
  return {
    status: 500,
    code: 'SERVER_ERROR',
    error: raw.trim() || fallbackMessage,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  const accountService = createAccountService();
  const configuredOrigins = new Set(
    (process.env.CORS_ORIGINS || '').split(',').map((item) => item.trim()).filter(Boolean)
  );
  const nativeOrigins = new Set([
    'capacitor://localhost',
    'ionic://localhost',
    'http://localhost',
    'https://localhost',
  ]);

  const isAllowedRequestOrigin = (
    origin: string | undefined,
    hostHeader: string | string[] | undefined,
    forwardedHostHeader: string | string[] | undefined
  ): boolean => {
    if (!origin) return true;
    if (nativeOrigins.has(origin) || configuredOrigins.has(origin)) return true;
    let parsedOrigin: URL;
    try {
      parsedOrigin = new URL(origin);
    } catch {
      return false;
    }
    const originHost = parsedOrigin.host;
    const originHostname = parsedOrigin.hostname.toLowerCase();
    if (originHostname === 'localhost' || originHostname === '127.0.0.1') {
      return true;
    }
    if (
      configuredOrigins.size === 0 &&
      (originHostname.endsWith('.run.app') || originHostname.endsWith('.a.run.app'))
    ) {
      return true;
    }
    const candidateHosts = new Set<string>();
    const addHostHeader = (val: string | string[] | undefined) => {
      if (!val) return;
      const list = Array.isArray(val) ? val : [val];
      for (const item of list) {
        for (const part of item.split(',')) {
          const trimmed = part.trim();
          if (trimmed) candidateHosts.add(trimmed);
        }
      }
    };
    addHostHeader(hostHeader);
    addHostHeader(forwardedHostHeader);
    if (process.env.APP_URL) {
      try {
        candidateHosts.add(new URL(process.env.APP_URL).host);
      } catch {
        // ignore invalid APP_URL
      }
    }
    return candidateHosts.has(originHost);
  };

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    const allowed = isAllowedRequestOrigin(
      origin,
      req.headers.host,
      req.headers['x-forwarded-host']
    );
    if (!allowed) {
      res.status(403).json({ error: 'Origin is not allowed by CORS policy.' });
      return;
    }
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: '30mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  const isHttpsRequest = (req: express.Request): boolean => {
    if (req.secure) return true;
    const forwarded = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
    return forwarded.split(',').some((part) => part.trim() === 'https');
  };

  const buildSessionCookie = (req: express.Request, token: string, maxAgeSeconds: number) => {
    const base = `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly`;
    if (isHttpsRequest(req)) {
      return `${base}; Secure; SameSite=None; Partitioned`;
    }
    return `${base}; SameSite=Lax`;
  };

  const setSessionCookie = (req: express.Request, res: express.Response, token: string) => {
    res.setHeader('Set-Cookie', buildSessionCookie(req, token, SESSION_TTL_SECONDS));
  };

  const clearSessionCookie = (req: express.Request, res: express.Response) => {
    const expiry = `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly`;
    res.setHeader(
      'Set-Cookie',
      isHttpsRequest(req) ? `${expiry}; Secure; SameSite=None; Partitioned` : `${expiry}; SameSite=Lax`
    );
  };

  const authenticateRequest = (req: express.Request) => {
    const bearer = extractBearerToken(req.headers.authorization);
    if (bearer) {
      return {
        user: accountService.authenticateToken(bearer),
        viaCookie: false,
      };
    }
    const cookieToken = extractCookieValue(req.headers.cookie, SESSION_COOKIE_NAME);
    if (cookieToken) {
      return {
        user: accountService.authenticateToken(cookieToken),
        viaCookie: true,
      };
    }
    return { user: null, viaCookie: false };
  };

  const verifyCookieCsrf = (req: express.Request): boolean => {
    const requestedWith = String(req.headers['x-requested-with'] || '');
    if (requestedWith === 'LinguaQuest') return true;
    const origin = req.headers.origin;
    if (!origin) return false;
    return isAllowedRequestOrigin(
      origin,
      req.headers.host,
      req.headers['x-forwarded-host']
    );
  };

  const authAttempts = new Map<string, { count: number; resetAt: number }>();
  const checkAuthRateLimit = (req: express.Request, email: string): boolean => {
    const now = Date.now();
    if (authAttempts.size > 2000) {
      for (const [entryKey, entryVal] of authAttempts.entries()) {
        if (entryVal.resetAt <= now) authAttempts.delete(entryKey);
      }
    }
    const key = `${req.ip || req.socket.remoteAddress || 'unknown'}:${email || 'anon'}`;
    const current = authAttempts.get(key);
    if (!current || current.resetAt <= now) {
      authAttempts.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
      return true;
    }
    if (current.count >= 15) return false;
    current.count += 1;
    return true;
  };

  app.get('/api/auth/me', (req, res) => {
    const { user } = authenticateRequest(req);
    res.json({ user });
  });

  app.post('/api/auth/register', (req, res) => {
    try {
      const { email, password, displayName } = req.body ?? {};
      if (!checkAuthRateLimit(req, normalizeAccountEmail(email))) {
        res.status(429).json({
          code: 'auth/too-many-requests',
          error: 'تلاش‌های زیادی انجام شده؛ چند دقیقه بعد دوباره امتحان کن.',
        });
        return;
      }
      const { user, token } = accountService.register({ email, password, displayName });
      setSessionCookie(req, res, token);
      res.status(201).json({ user, token });
    } catch (err) {
      if (err instanceof AccountServiceError) {
        res.status(err.status).json({ code: err.code, error: err.message });
        return;
      }
      res.status(500).json({ code: 'SERVER_ERROR', error: 'خطا در ساخت حساب کاربری.' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const { email, password } = req.body ?? {};
      if (!checkAuthRateLimit(req, normalizeAccountEmail(email))) {
        res.status(429).json({
          code: 'auth/too-many-requests',
          error: 'تلاش‌های زیادی انجام شده؛ چند دقیقه بعد دوباره امتحان کن.',
        });
        return;
      }
      const { user, token } = accountService.login({ email, password });
      setSessionCookie(req, res, token);
      res.json({ user, token });
    } catch (err) {
      if (err instanceof AccountServiceError) {
        res.status(err.status).json({ code: err.code, error: err.message });
        return;
      }
      res.status(500).json({ code: 'SERVER_ERROR', error: 'خطا در ورود به حساب کاربری.' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    const { viaCookie } = authenticateRequest(req);
    if (viaCookie && !verifyCookieCsrf(req)) {
      res.status(403).json({ code: 'auth/csrf', error: 'درخواست معتبر نیست.' });
      return;
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.post('/api/auth/profile', (req, res) => {
    try {
      const { user, viaCookie } = authenticateRequest(req);
      if (!user) {
        res.status(401).json({ code: 'auth/unauthorized', error: 'ابتدا وارد حساب شو.' });
        return;
      }
      if (viaCookie && !verifyCookieCsrf(req)) {
        res.status(403).json({ code: 'auth/csrf', error: 'درخواست معتبر نیست.' });
        return;
      }
      const { displayName } = req.body ?? {};
      const updated = accountService.updateProfile({ uid: user.uid, displayName });
      res.json(updated);
    } catch (err) {
      if (err instanceof AccountServiceError) {
        res.status(err.status).json({ code: err.code, error: err.message });
        return;
      }
      res.status(500).json({ code: 'SERVER_ERROR', error: 'خطا در به‌روزرسانی پروفایل.' });
    }
  });

  app.post('/api/auth/change-password', (req, res) => {
    try {
      const { user, viaCookie } = authenticateRequest(req);
      if (!user) {
        res.status(401).json({ code: 'auth/unauthorized', error: 'ابتدا وارد حساب شو.' });
        return;
      }
      if (viaCookie && !verifyCookieCsrf(req)) {
        res.status(403).json({ code: 'auth/csrf', error: 'درخواست معتبر نیست.' });
        return;
      }
      const { currentPassword, newPassword } = req.body ?? {};
      const result = accountService.changePassword({
        uid: user.uid,
        currentPassword,
        newPassword,
      });
      setSessionCookie(req, res, result.token);
      res.json(result);
    } catch (err) {
      if (err instanceof AccountServiceError) {
        res.status(err.status).json({ code: err.code, error: err.message });
        return;
      }
      res.status(500).json({ code: 'SERVER_ERROR', error: 'خطا در تغییر رمز عبور.' });
    }
  });

  app.get('/api/account/data', (req, res) => {
    try {
      const { user } = authenticateRequest(req);
      if (!user) {
        res.status(401).json({ code: 'auth/unauthorized', error: 'ابتدا وارد حساب شو.' });
        return;
      }
      const data = accountService.getUserData(user.uid);
      res.json({ data });
    } catch (err) {
      if (err instanceof AccountServiceError) {
        res.status(err.status).json({ code: err.code, error: err.message });
        return;
      }
      res.status(500).json({ code: 'SERVER_ERROR', error: 'خطا در بازیابی اطلاعات حساب.' });
    }
  });

  app.put('/api/account/data', (req, res) => {
    try {
      const { user, viaCookie } = authenticateRequest(req);
      if (!user) {
        res.status(401).json({ code: 'auth/unauthorized', error: 'ابتدا وارد حساب شو.' });
        return;
      }
      if (viaCookie && !verifyCookieCsrf(req)) {
        res.status(403).json({ code: 'auth/csrf', error: 'درخواست معتبر نیست.' });
        return;
      }
      const saved = accountService.saveUserData(user.uid, req.body?.data);
      res.json({ ok: true, updatedAt: saved.updatedAt });
    } catch (err) {
      if (err instanceof AccountServiceError) {
        res.status(err.status).json({ code: err.code, error: err.message });
        return;
      }
      res.status(500).json({ code: 'SERVER_ERROR', error: 'خطا در ذخیره‌سازی اطلاعات حساب.' });
    }
  });

  const isPrivateOrUnsafeHost = (hostname: string): boolean => {
    const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (!h || h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal')) return true;
    if (h === '::1' || h.startsWith('fe80:') || h.startsWith('fc') || h.startsWith('fd')) return true;
    const ipv4 = h.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
    if (ipv4) {
      const a = Number(ipv4[1]);
      const b = Number(ipv4[2]);
      if (a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) {
        return true;
      }
    }
    return false;
  };

  const isAllowedImageEntryHost = (hostname: string): boolean => {
    const host = hostname.toLowerCase();
    return (
      host === 'upload.wikimedia.org' ||
      host === 'thumb.wikimedia.org' ||
      host === 'commons.wikimedia.org' ||
      host === 'en.wikipedia.org' ||
      host === 'es.wikipedia.org' ||
      host === 'api.openverse.org' ||
      host.endsWith('.openverse.org') ||
      host === 'images.unsplash.com' ||
      host === 'images.pexels.com' ||
      host === 'cdn.pixabay.com' ||
      host === 'static.inaturalist.org' ||
      host === 'inaturalist-open-data.s3.amazonaws.com' ||
      host === 'images.rawpixel.com' ||
      host === 'cdn.stocksnap.io' ||
      host === 'live.staticflickr.com' ||
      /^farm[0-9]+[.]staticflickr[.]com$/.test(host)
    );
  };

  // Serve licensed vocabulary images through the app server. This avoids browser/WebView
  // hotlink and cross-origin failures while restricting requests to known public image CDNs.
  app.get('/api/image-proxy', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    let target: URL;
    try {
      target = new URL(rawUrl);
    } catch {
      res.status(400).end();
      return;
    }
    if (
      target.protocol !== 'https:' ||
      !isAllowedImageEntryHost(target.hostname) ||
      isPrivateOrUnsafeHost(target.hostname) ||
      target.username ||
      target.password ||
      (target.port && target.port !== '443')
    ) {
      res.status(403).end();
      return;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    try {
      let currentUrl = target;
      let upstream: Response | null = null;
      for (let hop = 0; hop <= 3; hop++) {
        const resp = await fetch(currentUrl.toString(), {
          method: 'GET',
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            Accept: 'image/avif,image/webp,image/*,*/*;q=0.8',
            'User-Agent': 'LinguaQuest/1.0 (https://linguaquest.app)',
          },
        });
        if (resp.status >= 300 && resp.status < 400) {
          const loc = resp.headers.get('location');
          if (!loc || hop === 3) {
            res.status(502).end();
            return;
          }
          let nextUrl: URL;
          try {
            nextUrl = new URL(loc, currentUrl);
          } catch {
            res.status(502).end();
            return;
          }
          if (
            nextUrl.protocol !== 'https:' ||
            isPrivateOrUnsafeHost(nextUrl.hostname) ||
            nextUrl.username ||
            nextUrl.password ||
            (nextUrl.port && nextUrl.port !== '443')
          ) {
            res.status(403).end();
            return;
          }
          currentUrl = nextUrl;
          continue;
        }
        upstream = resp;
        break;
      }
      if (!upstream) {
        res.status(502).end();
        return;
      }
      const contentType = (upstream.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      const length = Number(upstream.headers.get('content-length') || 0);
      if (!upstream.ok || !contentType.startsWith('image/') || (length && length > 8 * 1024 * 1024)) {
        res.status(502).end();
        return;
      }
      const bytes = Buffer.from(await upstream.arrayBuffer());
      if (!bytes.length || bytes.length > 8 * 1024 * 1024) {
        res.status(502).end();
        return;
      }
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Length', String(bytes.length));
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.status(200).send(bytes);
    } catch {
      res.status(502).end();
    } finally {
      clearTimeout(timeout);
    }
  });

  // Search openly licensed image metadata server-side across Wikipedia PageImages, Commons, and Openverse.
  app.get('/api/image-search', async (req, res) => {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 180) : '';
    const rawWordEs = typeof req.query.word === 'string' ? req.query.word.trim().slice(0, 100) : '';
    const page = Math.max(1, Math.min(10, Math.floor(Number(req.query.page) || 1)));
    if (!rawQuery && !rawWordEs) {
      res.json({ source: 'none', results: [], pages: {}, pageCount: 1 });
      return;
    }

    const terms = extractCoreImageSearchTerms(rawQuery, rawWordEs);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9500);
    const headers = {
      Accept: 'application/json',
      'User-Agent': 'LinguaQuest/1.0 (https://linguaquest.app)',
    };

    const fetchJsonWithTimeout = async <T,>(url: string, subMs = 4500): Promise<T | null> => {
      const subController = new AbortController();
      const onParentAbort = () => subController.abort();
      controller.signal.addEventListener('abort', onParentAbort, { once: true });
      const subTimer = setTimeout(() => subController.abort(), subMs);
      try {
        const resp = await fetch(url, { method: 'GET', headers, signal: subController.signal }).catch(() => null);
        if (!resp?.ok) return null;
        return (await resp.json().catch(() => null)) as T | null;
      } finally {
        clearTimeout(subTimer);
        controller.signal.removeEventListener('abort', onParentAbort);
      }
    };

    type WikiQueryResponse = {
      query?: {
        pages?: Array<{
          pageid?: number;
          title?: string;
          missing?: boolean;
          pageimage?: string;
          fullurl?: string;
          pageprops?: { disambiguation?: string };
          thumbnail?: { source?: string; width?: number; height?: number };
          original?: { source?: string; width?: number; height?: number };
        }>;
      };
    };

    const fetchWikiPages = async (lang: 'en' | 'es', titles: string[]) => {
      if (!titles.length) return [];
      const params = new URLSearchParams({
        action: 'query',
        titles: titles.join('|'),
        redirects: '1',
        prop: 'pageimages|pageprops|info',
        inprop: 'url',
        piprop: 'thumbnail|original|name',
        pithumbsize: '960',
        format: 'json',
        formatversion: '2',
      });
      const data = await fetchJsonWithTimeout<WikiQueryResponse>(
        `https://${lang}.wikipedia.org/w/api.php?${params.toString()}`,
        4500
      );
      const rawPages = Array.isArray(data?.query?.pages) ? data.query.pages : [];
      return rawPages.filter((p) => {
        if (!p || p.missing || p.pageprops?.disambiguation !== undefined) return false;
        const thumb = p.thumbnail?.source;
        const orig = p.original?.source || '';
        if (typeof thumb !== 'string' || !thumb) return false;
        if (/\.(svg)(\?|$)/i.test(orig) || /\.(svg)(\?|$)/i.test(thumb)) return false;
        return true;
      });
    };

    const fetchCommonsPages = async (qStr: string): Promise<Record<string, unknown>> => {
      if (!qStr) return {};
      const commonsParams = new URLSearchParams({
        action: 'query',
        generator: 'search',
        gsrsearch: 'filetype:bitmap ' + qStr.slice(0, 140),
        gsrnamespace: '6',
        gsrlimit: '30',
        prop: 'imageinfo',
        iiprop: 'url|size|extmetadata',
        iiurlwidth: '640',
        format: 'json',
        formatversion: '2',
      });
      const commonsData = await fetchJsonWithTimeout<{
        error?: { code?: string };
        query?: { pages?: Record<string, unknown> };
      }>(`https://commons.wikimedia.org/w/api.php?${commonsParams.toString()}`, 4500);
      if (!commonsData?.error && commonsData?.query?.pages) {
        return commonsData.query.pages;
      }
      return {};
    };

    const fetchOpenverse = async (qStr: string): Promise<{ results: unknown[]; pageCount: number }> => {
      if (!qStr) return { results: [], pageCount: 1 };
      const ovParams = new URLSearchParams({
        q: qStr.slice(0, 180),
        page: String(page),
        page_size: '20',
        license_type: 'commercial',
        license: 'cc0,pdm,by,by-sa',
        category: 'photograph',
        filter_dead: 'true',
        mature: 'false',
      });
      const ovData = await fetchJsonWithTimeout<{
        results?: unknown[];
        page_count?: number;
      }>(`https://api.openverse.org/v1/images/?${ovParams.toString()}`, 4500);
      if (Array.isArray(ovData?.results) && ovData.results.length > 0) {
        return {
          results: ovData.results,
          pageCount: Math.max(1, Number(ovData.page_count) || 1),
        };
      }
      return { results: [], pageCount: 1 };
    };

    try {
      const preferOpenverse = req.query.source === 'openverse';
      const commonsQuery = terms.commonsQueries[0] || terms.primaryEnglish || rawQuery;
      const ovQuery = terms.primaryEnglish || rawQuery;

      if (page === 1 && !preferOpenverse) {
        const [wikiEnPages, wikiEsPages] = await Promise.all([
          fetchWikiPages('en', terms.wikiEnTitles),
          fetchWikiPages('es', terms.wikiEsTitles),
        ]);
        if (wikiEnPages.length > 0 || wikiEsPages.length > 0) {
          res.json({
            source: 'multi',
            wikiEnPages,
            wikiEsPages,
            commonsPages: {},
            openverseResults: [],
            pageCount: 1,
          });
          return;
        }
        const commonsPages = await fetchCommonsPages(commonsQuery);
        const hasCommons = Array.isArray(commonsPages)
          ? commonsPages.length > 0
          : Object.keys(commonsPages).length > 0;
        if (hasCommons) {
          res.json({
            source: 'multi',
            wikiEnPages: [],
            wikiEsPages: [],
            commonsPages,
            openverseResults: [],
            pageCount: 1,
          });
          return;
        }
      }

      const [ov, wikiEnPages, wikiEsPages, commonsPages] = await Promise.all([
        fetchOpenverse(ovQuery),
        page === 1 && preferOpenverse ? fetchWikiPages('en', terms.wikiEnTitles) : Promise.resolve([]),
        page === 1 && preferOpenverse ? fetchWikiPages('es', terms.wikiEsTitles) : Promise.resolve([]),
        page === 1 && preferOpenverse ? fetchCommonsPages(commonsQuery) : Promise.resolve({}),
      ]);

      const hasCommons = Array.isArray(commonsPages)
        ? commonsPages.length > 0
        : Object.keys(commonsPages).length > 0;
      if (ov.results.length > 0 || wikiEnPages.length > 0 || wikiEsPages.length > 0 || hasCommons) {
        res.json({
          source: 'multi',
          wikiEnPages,
          wikiEsPages,
          commonsPages,
          openverseResults: ov.results,
          pageCount: ov.pageCount,
        });
        return;
      }

      res.json({ source: 'none', results: [], pages: {}, pageCount: 1 });
    } catch {
      res.json({ source: 'none', results: [], pages: {}, pageCount: 1 });
    } finally {
      clearTimeout(timeout);
    }
  });

  app.post('/api/tts', async (req, res) => {
    try {
      const { text, voiceName, style, preferStudio } = req.body ?? {};
      if (!text || typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'متن برای تبدیل به صدا الزامی است.' });
        return;
      }
      const result = await generateSingleVoiceTts({
        text,
        voiceName,
        style,
        preferStudio: Boolean(preferStudio),
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در تولید صدا');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/tts-dialogue', async (req, res) => {
    try {
      const { lines, maleVoice, femaleVoice, preferStudio, language } = req.body ?? {};
      if (!Array.isArray(lines) || lines.length === 0) {
        res.status(400).json({ error: 'حداقل یک خط مکالمه وارد کنید.' });
        return;
      }
      const result = await generateDialogueTts({
        lines,
        maleVoice,
        femaleVoice,
        preferStudio: Boolean(preferStudio),
        language: typeof language === 'string' ? language : undefined,
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در تولید گفت‌وگوی دوصدا');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/certification-exam/audio', async (req, res) => {
    try {
      const { script, family, taskNumber } = req.body ?? {};
      if (typeof script !== 'string' || !script.trim()) {
        res.status(400).json({ error: 'متن فایل شنیداری خالی است.' });
        return;
      }
      const safeFamily: 'DELE' | 'SIELE' = family === 'SIELE' ? 'SIELE' : 'DELE';
      const safeTaskNum = Number.isFinite(Number(taskNumber)) ? Number(taskNumber) : 0;
      const result = await generateCertificationListeningAudio({
        script: script.trim().slice(0, 12000),
        family: safeFamily,
        taskNumber: safeTaskNum,
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'تولید صدای طبیعی آزمون ناموفق بود.');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/tts-fa', async (req, res) => {
    try {
      const { text } = req.body ?? {};
      if (!text || typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'متن فارسی برای پخش الزامی است.' });
        return;
      }
      const result = await generatePersianTts(text);
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در تولید صدای فارسی');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/transcribe', async (req, res) => {
    try {
      const { audioBase64, mimeType, fileName, translateToPersian } = req.body ?? {};
      if (!audioBase64 || typeof audioBase64 !== 'string') {
        res.status(400).json({ error: 'داده صوتی ارسال نشده است.' });
        return;
      }
      const cleanAudioB64 = audioBase64
        .trim()
        .replace(/^data:[^;]*;base64,/i, '')
        .replace(/\s+/g, '');
      const decodedAudioBytes = Math.floor((cleanAudioB64.length * 3) / 4);
      if (cleanAudioB64.length < 16 || decodedAudioBytes > 20 * 1024 * 1024) {
        res.status(400).json({ error: 'فایل یا صدای ضبط‌شده معتبر نیست یا حجم آن بیش از ۲۰ مگابایت است.' });
        return;
      }
      const cleanMime =
        typeof mimeType === 'string' && mimeType
          ? mimeType.split(';')[0].trim()
          : 'audio/wav';
      const result = await transcribeAudioAndMaybeTranslate({
        audioBase64: cleanAudioB64,
        mimeType: cleanMime,
        fileName: typeof fileName === 'string' ? fileName : undefined,
        translateToPersian: Boolean(translateToPersian),
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در تبدیل صدا به متن');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/translate', async (req, res) => {
    try {
      const { text, targetLang, streamPreview } = req.body ?? {};
      if (!text || typeof text !== 'string') {
        res.status(400).json({ error: 'متن برای ترجمه خالی است.' });
        return;
      }
      const result = await translateText({
        text,
        targetLang: targetLang === 'es' ? 'es' : 'fa',
        streamPreview: Boolean(streamPreview),
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در ترجمه');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/translate-batch', async (req, res) => {
    try {
      const { lines } = req.body ?? {};
      if (!Array.isArray(lines) || lines.length === 0) {
        res.status(400).json({ error: 'حداقل یک خط برای ترجمه ارسال کنید.' });
        return;
      }
      const translations = await translateDialogueBatch({
        lines: lines.filter((l): l is string => typeof l === 'string'),
      });
      res.json({ translations });
    } catch (err) {
      const info = formatServerError(err, 'خطا در ترجمه گروهی مکالمه');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/lookup-word', async (req, res) => {
    try {
      const { word, contextSentence } = req.body ?? {};
      if (!word || typeof word !== 'string') {
        res.status(400).json({ error: 'کلمه‌ای برای جستجو مشخص نشده است.' });
        return;
      }
      const result = await lookupSpanishWord({ word, contextSentence });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در جستجوی معنی کلمه');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });


  app.post('/api/picture-words/generate', async (req, res) => {
    try {
      const validLevels = ['A1', 'A2', 'B1', 'B2'];
      const level = validLevels.includes(req.body?.level) ? req.body.level : 'MIXED';
      const count = Math.max(8, Math.min(20, Math.floor(Number(req.body?.count) || 20)));
      const cleanList = (value: unknown, limit: number): string[] =>
        Array.isArray(value)
          ? value.filter((item): item is string => typeof item === 'string' && !!item.trim())
              .map((item) => item.trim().slice(0, 100)).slice(-limit)
          : [];
      const savedWords = cleanList(req.body?.savedWords, 400);
      const excludeWords = cleanList(req.body?.excludeWords, 600);
      if (!process.env.GEMINI_API_KEY?.trim()) {
        res.status(503).json({ error: 'کلید هوش مصنوعی روی سرور تنظیم نشده است.' });
        return;
      }

      let timeoutId: ReturnType<typeof setTimeout> | undefined;
      try {
        const safeWords = await Promise.race([
          generateThemedPictureWords({
            level,
            count,
            savedWords,
            excludeWords,
            deadlineMs: 25000,
          }),
          new Promise<never>((_, reject) => {
            timeoutId = setTimeout(() => reject(new Error('PICTURE_WORD_GENERATION_TIMEOUT')), 27000);
          }),
        ]);
        if (safeWords.length < 4) {
          res.status(503).json({ error: 'این بار واژه‌های تازهٔ کافی تولید نشد. دوباره تلاش کن.' });
          return;
        }
        res.json({ words: safeWords.slice(0, count) });
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'PICTURE_WORD_GENERATION_TIMEOUT') {
        res.status(504).json({ error: 'ساخت واژه‌ها بیش از حد طول کشید. دوباره تلاش کن.' });
        return;
      }
      const info = formatServerError(err, 'ساخت واژه‌های تازه برای بازی ناموفق بود.');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  const pictureImageDailyQuota = new Map<string, { day: string; count: number }>();
  app.post('/api/games/picture-image', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY?.trim()) {
        res.status(503).json({ error: 'کلید هوش مصنوعی روی سرور تنظیم نشده است.' });
        return;
      }
      const wordEs = typeof req.body?.wordEs === 'string' ? req.body.wordEs.trim().slice(0, 80) : '';
      const wordFa = typeof req.body?.wordFa === 'string' ? req.body.wordFa.trim().slice(0, 100) : '';
      const sceneCategory = typeof req.body?.sceneCategory === 'string' ? req.body.sceneCategory.trim().slice(0, 32) : 'object';
      if (!wordEs) {
        res.status(400).json({ error: 'کلمه اسپانیایی برای ساخت تصویر ارسال نشده است.' });
        return;
      }

      const day = new Date().toISOString().slice(0, 10);
      const clientKey = String(req.ip || req.socket?.remoteAddress || 'anon').slice(0, 80);
      if (pictureImageDailyQuota.size > 2000) {
        for (const [k, v] of pictureImageDailyQuota.entries()) {
          if (v.day !== day) pictureImageDailyQuota.delete(k);
        }
      }
      const usage = pictureImageDailyQuota.get(clientKey);
      const currentCount = usage && usage.day === day ? usage.count : 0;
      if (currentCount >= 25) {
        res.status(429).json({
          error: 'سهمیه روزانه تولید تصویر هوش مصنوعی تکمیل شده است.',
          code: 'QUOTA_EXCEEDED',
        });
        return;
      }
      pictureImageDailyQuota.set(clientKey, { day, count: currentCount + 1 });

      const result = await generatePictureWordIllustration({
        wordEs,
        wordFa: wordFa || undefined,
        sceneCategory,
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'ساخت تصویر واژه ناموفق بود.');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/conjugate', async (req, res) => {
    const { verb, tense } = req.body ?? {};
    if (!verb || typeof verb !== 'string') {
      res.status(400).json({ error: 'مصدر فعل اسپانیایی را وارد کنید.' });
      return;
    }
    const cleanVerb = verb.trim().toLowerCase();
    const validTense =
      typeof tense === 'string' && tense ? tense : 'Presente';
    try {
      const result = await conjugateSpanishVerb({
        verb: cleanVerb,
        tense: validTense,
      });
      res.json(result);
    } catch {
      const { buildOfflineVerbEntry, buildVerbTenseExample } = await import(
        './src/utils/spanishConjugator.ts'
      );
      const autoMeta = await autoFillManualEntry({
        kind: 'verb',
        textEs: cleanVerb,
        tense: validTense,
      }).catch(() => null);
      const fallback = buildOfflineVerbEntry(
        cleanVerb,
        autoMeta?.fa || `فعل اسپانیایی (${cleanVerb})`
      );
      const tenseKey = validTense as keyof typeof fallback.tenses;
      const forms = fallback.tenses[tenseKey] || fallback.tenses.Presente;
      const example = buildVerbTenseExample(fallback, tenseKey);
      res.json({
        infinitive: fallback.infinitive,
        translationFa: fallback.translationFa,
        tenseLabelFa: validTense,
        forms,
        exampleEs: autoMeta?.exampleEs || example.es,
        exampleFa: autoMeta?.exampleFa || example.fa,
      });
    }
  });

  app.post('/api/auto-fill-entry', async (req, res) => {
    try {
      const { kind, textEs, tense, existingCategories } = req.body ?? {};
      if (!textEs || typeof textEs !== 'string' || !textEs.trim()) {
        res.status(400).json({ error: 'عبارت اسپانیایی خالی است.' });
        return;
      }
      const cleanKind = kind === 'slang' || kind === 'verb' ? kind : 'word';
      const result = await autoFillManualEntry({
        kind: cleanKind,
        textEs: textEs.trim(),
        tense: typeof tense === 'string' ? tense : undefined,
        existingCategories: Array.isArray(existingCategories)
          ? existingCategories.filter((c): c is string => typeof c === 'string')
          : undefined,
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در تولید خودکار معنی و مثال');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });


  app.post('/api/certification-exam/generate', async (req, res) => {
    try {
      const { family, level, section, attemptIndex, excludeTopics } = req.body ?? {};
      const safeFamily = family === 'SIELE' ? 'SIELE' : family === 'DELE' ? 'DELE' : null;
      const safeSection = ['reading', 'listening', 'writing', 'speaking'].includes(section) ? section : null;
      const safeLevel = ['A1', 'A2', 'B1', 'B2', 'C1', 'ALL'].includes(level) ? level : 'A2';
      const safeExcludeTopics = Array.isArray(excludeTopics)
        ? excludeTopics
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
            .map((item) => item.trim().slice(0, 140))
            .slice(-24)
        : [];
      if (!safeFamily || !safeSection || (safeFamily === 'DELE' && (safeLevel === 'ALL' || safeLevel === 'C1'))) {
        res.status(400).json({ error: 'نوع آزمون، سطح یا مهارت معتبر نیست.' });
        return;
      }
      let tasks: Awaited<ReturnType<typeof generateCertificationExamSection>> | null = null;
      let lastGenerationError: unknown = null;
      const startedAt = Date.now();
      for (let retry = 0; retry < 2; retry++) {
        if (retry > 0 && Date.now() - startedAt > 36000) break;
        try {
          tasks = await generateCertificationExamSection({
            family: safeFamily,
            level: safeLevel as 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'ALL',
            section: safeSection,
            attemptIndex: (typeof attemptIndex === 'number' ? attemptIndex : 0) + retry,
            excludeTopics: safeExcludeTopics,
          });
          break;
        } catch (generationError) {
          lastGenerationError = generationError;
          const message = generationError instanceof Error ? generationError.message : String(generationError);
          if (!/سؤالات تولیدشده|تعداد تکلیف‌های موردنیاز|تکلیف تشریحی تولیدشده|ساخت آزمون شبیه‌سازی‌شده/i.test(message)) throw generationError;
        }
      }
      if (!tasks) throw lastGenerationError instanceof Error ? lastGenerationError : new Error('ساخت آزمون پس از سه تلاش ناموفق بود.');
      res.json({ tasks });
    } catch (err) {
      const info = formatServerError(err, 'ساخت تکلیف‌های آزمون DELE/SIELE ناموفق بود.');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/listening-game/generate', async (req, res) => {
    try {
      const { formatFilter, levelFilter, excludeIds, excludeTopics, excludeTitles, seed } = req.body ?? {};
      const safeFormat =
        formatFilter === 'DELE' || formatFilter === 'SIELE' ? formatFilter : 'MIXED';
      const safeLevel = ['A1', 'A2', 'B1', 'B2'].includes(levelFilter) ? levelFilter : 'ALL';
      const challenge = await generateDeleSieleListeningChallenge({
        formatFilter: safeFormat,
        levelFilter: safeLevel,
        excludeIds: Array.isArray(excludeIds)
          ? excludeIds.filter((s): s is string => typeof s === 'string').slice(-60)
          : [],
        excludeTopics: Array.isArray(excludeTopics)
          ? excludeTopics.filter((s): s is string => typeof s === 'string').slice(-60)
          : [],
        excludeTitles: Array.isArray(excludeTitles)
          ? excludeTitles.filter((s): s is string => typeof s === 'string').slice(-60)
          : [],
        seed: Number.isFinite(Number(seed)) ? Number(seed) : Date.now(),
      });
      res.json({ challenge });
    } catch (err) {
      const info = formatServerError(err, 'تولید چالش شنیداری جدید DELE/SIELE ناموفق بود.');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/certification-exam/photo', async (req, res) => {
    try {
      const { scenePrompt, titleEs, stimulusEs, family, level, section } = req.body ?? {};
      const safeFamily = family === 'SIELE' ? 'SIELE' : 'DELE';
      const safeSection = section === 'writing' ? 'writing' : 'speaking';
      const safeScene = typeof scenePrompt === 'string' ? scenePrompt.trim() : '';
      const safeTitle = typeof titleEs === 'string' ? titleEs.trim() : '';
      const safeStimulus = typeof stimulusEs === 'string' ? stimulusEs.trim().slice(0, 1200) : '';
      if (!safeScene && !safeTitle) {
        res.status(400).json({ error: 'توضیح صحنه برای ساخت تصویر آزمون ارسال نشده است.' });
        return;
      }
      const result = await generateCertificationSpeakingPhoto({
        scenePrompt: safeScene || safeTitle,
        titleEs: safeTitle,
        stimulusEs: safeStimulus,
        family: safeFamily,
        level: typeof level === 'string' ? level : undefined,
        section: safeSection,
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'ساخت تصویر آزمون ناموفق بود.');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/certification-exam/evaluate', async (req, res) => {
    try {
      const { family, level, section, tasks } = req.body ?? {};
      const safeFamily = family === 'SIELE' ? 'SIELE' : family === 'DELE' ? 'DELE' : null;
      const safeSection = section === 'writing' || section === 'speaking' ? section : null;
      const safeLevel = ['A1', 'A2', 'B1', 'B2', 'C1', 'ALL'].includes(level) ? level : 'A2';
      if (!safeFamily || !safeSection || !Array.isArray(tasks) || tasks.length < 1 || tasks.length > 6) {
        res.status(400).json({ error: 'اطلاعات پاسخ‌های آزمون معتبر نیست.' });
        return;
      }
      const result = await evaluateCertificationExamSection({
        family: safeFamily,
        level: safeLevel as 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'ALL',
        section: safeSection,
        tasks: tasks.map((task: any) => ({
          titleFa: typeof task?.titleFa === 'string' ? task.titleFa.slice(0, 300) : '',
          instructionsFa: typeof task?.instructionsFa === 'string' ? task.instructionsFa.slice(0, 1200) : '',
          stimulusEs: typeof task?.stimulusEs === 'string' ? task.stimulusEs.slice(0, 1600) : '',
          imagePromptEs: typeof task?.imagePromptEs === 'string' ? task.imagePromptEs.slice(0, 1200) : '',
          followUpsEs: Array.isArray(task?.followUpsEs)
            ? task.followUpsEs
                .filter((value: unknown): value is string => typeof value === 'string')
                .map((value: string) => value.slice(0, 300))
                .slice(0, 8)
            : [],
          response: typeof task?.response === 'string' ? task.response.slice(0, 5000) : '',
          minWords: Number.isFinite(task?.minWords) ? Number(task.minWords) : 0,
          maxWords: Number.isFinite(task?.maxWords) ? Number(task.maxWords) : 0,
        })),
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'ارزیابی نوشتار یا گفتار آزمون ناموفق بود.');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/exam/generate', async (req, res) => {
    try {
      const {
        scopeType,
        level,
        grammarLessonId,
        grammarTitleFa,
        grammarTitleEs,
        grammarSummary,
        grammarExplanationFa,
        questionCount,
        excludePrompts,
        attemptIndex,
      } = req.body ?? {};
      const resolvedGrammarSummary =
        typeof grammarSummary === 'string' && grammarSummary.trim()
          ? grammarSummary
          : typeof grammarExplanationFa === 'string' && grammarExplanationFa.trim()
            ? grammarExplanationFa
            : undefined;
      const questions = await generateDynamicExamQuestions({
        scopeType: scopeType === 'grammar' ? 'grammar' : 'level',
        level: typeof level === 'string' ? level : 'ALL',
        grammarLessonId: typeof grammarLessonId === 'string' ? grammarLessonId : undefined,
        grammarTitleFa: typeof grammarTitleFa === 'string' ? grammarTitleFa : undefined,
        grammarTitleEs: typeof grammarTitleEs === 'string' ? grammarTitleEs : undefined,
        grammarSummary: resolvedGrammarSummary,
        questionCount: typeof questionCount === 'number' ? questionCount : 8,
        excludePrompts: Array.isArray(excludePrompts)
          ? excludePrompts.filter((p): p is string => typeof p === 'string')
          : undefined,
        attemptIndex: typeof attemptIndex === 'number' ? attemptIndex : 0,
      });
      res.json({ questions });
    } catch (err) {
      const info = formatServerError(err, 'خطا در تولید سؤالات جدید امتحان');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/chat-tutor', async (req, res) => {
    try {
      const { history, userMessage, scenario, level, includeVoice, grammarFocus } = req.body ?? {};
      if (!userMessage || typeof userMessage !== 'string') {
        res.status(400).json({ error: 'پیام کاربر خالی است.' });
        return;
      }
      const result = await runTutorChatTurn({
        history: Array.isArray(history) ? history : [],
        userMessage,
        scenario: typeof scenario === 'string' ? scenario : 'کافه در مادرید',
        level: typeof level === 'string' ? level : 'A2',
        includeVoice: Boolean(includeVoice),
        grammarFocus: typeof grammarFocus === 'string' ? grammarFocus.slice(0, 600) : undefined,
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در مکالمه با مربی هوشمند');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/chat-review', async (req, res) => {
    try {
      const { history, scenario, level, grammarFocus } = req.body ?? {};
      const cleanHistory = Array.isArray(history)
        ? history.filter(
            (m): m is { role: 'user' | 'model'; text: string } =>
              Boolean(m && typeof m.text === 'string' && m.text.trim().length > 0)
          )
        : [];
      if (cleanHistory.length === 0) {
        res.status(400).json({ error: 'مکالمه‌ای برای تحلیل وجود ندارد.' });
        return;
      }
      const result = await reviewConversationMistakes({
        history: cleanHistory,
        scenario: typeof scenario === 'string' ? scenario : 'گفت‌وگوی آزاد',
        level: typeof level === 'string' ? level : 'A2',
        grammarFocus: typeof grammarFocus === 'string' ? grammarFocus.slice(0, 600) : undefined,
      });
      res.json(result);
    } catch (err) {
      console.error('/api/chat-review error:', err);
      const info = formatServerError(err, 'خطا در تحلیل ایرادهای مکالمه');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/mistakes/correct', async (req, res) => {
    try {
      const { wrongText, correctedHint, context, level, category } = req.body ?? {};
      if (!wrongText || typeof wrongText !== 'string' || !wrongText.trim()) {
        res.status(400).json({ error: 'لطفا متن یا شکل اشتباه را وارد کنید.' });
        return;
      }
      const result = await autoCorrectMistakeEntry({
        wrongText: wrongText.trim().slice(0, 600),
        correctedHint: typeof correctedHint === 'string' ? correctedHint.trim().slice(0, 600) : undefined,
        context: typeof context === 'string' ? context.trim().slice(0, 300) : undefined,
        level: typeof level === 'string' ? level.trim().slice(0, 10) : undefined,
        category: typeof category === 'string' ? category.trim().slice(0, 40) : undefined,
      });
      res.json(result);
    } catch (err) {
      console.error('/api/mistakes/correct error:', err);
      const info = formatServerError(err, 'خطا در اصلاح خودکار اشکال');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/grammar/deep-explain', async (req, res) => {
    try {
      const { titleFa, titleEs, level, summaryFa, explanationFa } = req.body ?? {};
      if (!titleFa || typeof titleFa !== 'string' || !titleFa.trim()) {
        res.status(400).json({ error: 'اطلاعات درس گرامر ناقص است.' });
        return;
      }
      const result = await deepExplainGrammarLesson({
        titleFa: titleFa.trim().slice(0, 180),
        titleEs: typeof titleEs === 'string' ? titleEs.trim().slice(0, 180) : '',
        level: typeof level === 'string' ? level.trim().slice(0, 10) : 'A2',
        summaryFa: typeof summaryFa === 'string' ? summaryFa.trim().slice(0, 500) : '',
        explanationFa: typeof explanationFa === 'string' ? explanationFa.trim().slice(0, 2000) : '',
      });
      res.json(result);
    } catch (err) {
      console.error('/api/grammar/deep-explain error:', err);
      const info = formatServerError(err, 'خطا در تولید توضیح تکمیلی گرامر');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/games/quest', async (req, res) => {
    try {
      const { level, excludeTitles } = req.body ?? {};
      const story = await generateDynamicQuestStory({
        level: typeof level === 'string' ? level.trim().slice(0, 10) : undefined,
        excludeTitles: Array.isArray(excludeTitles)
          ? excludeTitles.filter((t): t is string => typeof t === 'string').slice(0, 16)
          : undefined,
      });
      res.json(story);
    } catch (err) {
      console.error('/api/games/quest error:', err);
      const info = formatServerError(err, 'خطا در تولید داستان ماجراجویی جدید');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/games/detective', async (req, res) => {
    try {
      const { level, excludeSentences, count } = req.body ?? {};
      const cases = await generateDynamicDetectiveCases({
        level: typeof level === 'string' ? level.trim().slice(0, 10) : undefined,
        excludeSentences: Array.isArray(excludeSentences)
          ? excludeSentences.filter((s): s is string => typeof s === 'string').slice(0, 40)
          : undefined,
        count: typeof count === 'number' ? count : 8,
      });
      res.json({ cases });
    } catch (err) {
      console.error('/api/games/detective error:', err);
      const info = formatServerError(err, 'خطا در تولید پرونده‌های جدید کارآگاه خطا');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/import-pdf', async (req, res) => {
    try {
      const { targetModule, fileBase64, mimeType, fileName, existingCategories, libraryMode, academicGenreHint } = req.body ?? {};
      const maxUploadBytes = 15 * 1024 * 1024;
      const cleanFileB64 =
        typeof fileBase64 === 'string'
          ? fileBase64
              .trim()
              .replace(/^data:[^;]*;base64,/i, '')
              .replace(/\s+/g, '')
          : '';
      const isBase64 =
        cleanFileB64.length >= 4 &&
        cleanFileB64.length % 4 === 0 &&
        /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(cleanFileB64);
      const paddingBytes = cleanFileB64.endsWith('==')
        ? 2
        : cleanFileB64.endsWith('=')
          ? 1
          : 0;
      const decodedBytes = isBase64
        ? Math.floor((cleanFileB64.length * 3) / 4) - paddingBytes
        : Number.MAX_SAFE_INTEGER;
      if (!isBase64 || decodedBytes <= 0 || decodedBytes > maxUploadBytes) {
        res.status(400).json({ error: 'فایل باید Base64 معتبر و حداکثر ۱۵ مگابایت باشد.' });
        return;
      }
      if (!['vocab', 'slang', 'grammar', 'library'].includes(targetModule)) {
        res.status(400).json({ error: 'بخش مقصد برای وارد کردن فایل معتبر نیست.' });
        return;
      }
      const moduleKey = targetModule as 'vocab' | 'slang' | 'grammar' | 'library';
      const safeLibraryMode = libraryMode === 'academic' ? 'academic' : 'story';
      const safeGenreHint =
        academicGenreHint === 'scientific' || academicGenreHint === 'literary'
          ? academicGenreHint
          : undefined;
      const result = await importPdfToModule({
        targetModule: moduleKey,
        fileBase64: cleanFileB64,
        mimeType: typeof mimeType === 'string' ? mimeType : 'application/pdf',
        fileName: typeof fileName === 'string' ? fileName : 'document.pdf',
        existingCategories: Array.isArray(existingCategories)
          ? existingCategories.filter((category): category is string => typeof category === 'string').slice(0, 40)
          : undefined,
        libraryMode: safeLibraryMode,
        academicGenreHint: safeGenreHint,
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در پردازش فایل PDF');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/writing/prompt', async (req, res) => {
    try {
      const { level, learnedWords, learnedGrammar, seed } = req.body ?? {};
      const cleanWords = Array.isArray(learnedWords)
        ? learnedWords
            .filter(
              (w): w is { es: string; fa: string } =>
                Boolean(w && typeof w.es === 'string' && typeof w.fa === 'string')
            )
            .slice(0, 20)
        : [];
      const cleanGrammar = Array.isArray(learnedGrammar)
        ? learnedGrammar
            .filter(
              (g): g is { titleFa: string; titleEs: string; summaryFa?: string } =>
                Boolean(g && typeof g.titleFa === 'string' && typeof g.titleEs === 'string')
            )
            .slice(0, 12)
        : [];
      const result = await generateWritingPrompt({
        level: typeof level === 'string' ? level : 'A2',
        learnedWords: cleanWords,
        learnedGrammar: cleanGrammar,
        seed: typeof seed === 'number' ? seed : 0,
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در ساخت موضوع رایتینگ');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/writing/evaluate', async (req, res) => {
    try {
      const {
        userText,
        level,
        topicTitleFa,
        minSentences,
        maxSentences,
        targetWords,
        targetGrammarTitle,
      } = req.body ?? {};
      if (!userText || typeof userText !== 'string' || userText.trim().length < 6) {
        res.status(400).json({ error: 'لطفاً چند جمله اسپانیایی بنویسید تا مربی بررسی کند.' });
        return;
      }
      const result = await evaluateWritingResponse({
        userText,
        level: typeof level === 'string' ? level : 'A2',
        topicTitleFa: typeof topicTitleFa === 'string' ? topicTitleFa : 'تمرین آزاد اسپانیایی',
        minSentences: typeof minSentences === 'number' ? minSentences : 3,
        maxSentences: typeof maxSentences === 'number' ? maxSentences : 6,
        targetWords: Array.isArray(targetWords)
          ? targetWords.filter((w): w is string => typeof w === 'string').slice(0, 12)
          : [],
        targetGrammarTitle: typeof targetGrammarTitle === 'string' ? targetGrammarTitle : 'کاربرد افعال و ساختار درست جمله',
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در بررسی متن رایتینگ');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  const storyCoverUsage = new Map<string, { day: string; count: number }>();

  app.post('/api/story-cover', async (req, res) => {
    try {
      const { titleEs, titleFa, summaryFa, excerpt, variation } = req.body ?? {};
      if (
        typeof titleEs !== 'string' || !titleEs.trim() || titleEs.length > 160 ||
        typeof titleFa !== 'string' || titleFa.length > 160 ||
        typeof summaryFa !== 'string' || summaryFa.length > 700 ||
        typeof excerpt !== 'string' || excerpt.length > 2400 ||
        (!summaryFa.trim() && !excerpt.trim())
      ) {
        res.status(400).json({ error: 'عنوان و خلاصه یا بخشی از متن داستان را وارد کنید.' });
        return;
      }

      // Image generation can incur API charges. Keep a conservative per-IP daily cap.
      const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
      const day = new Date().toISOString().slice(0, 10);
      if (storyCoverUsage.size > 200) {
        for (const [key, entry] of storyCoverUsage.entries()) {
          if (entry.day !== day) storyCoverUsage.delete(key);
        }
      }
      const usage = storyCoverUsage.get(clientKey);
      if (usage?.day === day && usage.count >= 8) {
        res.status(429).json({ error: 'سقف روزانهٔ ساخت کاور برای این اتصال پر شده است. فردا دوباره امتحان کنید.' });
        return;
      }
      const result = await generateStoryCover({
        titleEs: titleEs.trim(),
        titleFa: titleFa.trim(),
        summaryFa: summaryFa.trim(),
        excerpt: excerpt.trim(),
        variation: typeof variation === 'number' && Number.isFinite(variation) ? Math.trunc(variation) : 0,
      });
      // Failed generations do not consume the daily cover allowance.
      storyCoverUsage.set(clientKey, {
        day,
        count: usage?.day === day ? usage.count + 1 : 1,
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'ساخت کاور داستان ناموفق بود.');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/library/web-search', async (req, res) => {
    try {
      const { query, level, kind } = req.body ?? {};
      const cleanQuery = typeof query === 'string' ? query.trim().slice(0, 180) : '';
      if (cleanQuery.length < 2) {
        res.status(400).json({ error: 'لطفاً موضوع یا عبارت جستجو را وارد کنید (حداقل ۲ حرف).' });
        return;
      }
      const safeLevel: 'A1' | 'A2' | 'B1' | 'B2' =
        level === 'A1' || level === 'A2' || level === 'B1' || level === 'B2' ? level : 'A2';
      const safeKind: 'story' | 'scientific' | 'literary' =
        kind === 'scientific' || kind === 'literary' ? kind : 'story';

      const result = await searchWebLibraryResources({
        query: cleanQuery,
        level: safeLevel,
        kind: safeKind,
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'جستجوی اینترنتی در منابع اسپانیایی ناموفق بود.');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/library/web-import', async (req, res) => {
    try {
      const {
        titleEs,
        titleFa,
        summaryFa,
        excerptEs,
        sourceUrl,
        sourceName,
        level,
        kind,
        summaryMode,
        disciplineFa,
        disciplineEs,
      } = req.body ?? {};
      if (typeof titleEs !== 'string' || !titleEs.trim()) {
        res.status(400).json({ error: 'اطلاعات منبع انتخاب‌شده ناقص است.' });
        return;
      }
      const safeLevel: 'A1' | 'A2' | 'B1' | 'B2' =
        level === 'A1' || level === 'A2' || level === 'B1' || level === 'B2' ? level : 'A2';
      const safeKind: 'story' | 'scientific' | 'literary' =
        kind === 'scientific' || kind === 'literary' ? kind : 'story';
      const numSummaryMode = typeof summaryMode === 'number' ? summaryMode : Number(summaryMode);
      const safeSummaryMode: 'full' | 'light' | 'medium' | 'short' | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100 =
        summaryMode === 'light' || summaryMode === 'medium' || summaryMode === 'short' || summaryMode === 'full'
          ? summaryMode
          : Number.isFinite(numSummaryMode) && numSummaryMode >= 20 && numSummaryMode <= 100
            ? (Math.max(20, Math.min(100, Math.round(numSummaryMode / 10) * 10)) as 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100)
            : 'full';

      const extracted = await importWebResourceToLibrary({
        titleEs: titleEs.trim().slice(0, 180),
        titleFa: typeof titleFa === 'string' ? titleFa.trim().slice(0, 180) : titleEs.trim().slice(0, 180),
        summaryFa: typeof summaryFa === 'string' ? summaryFa.trim().slice(0, 450) : '',
        excerptEs: typeof excerptEs === 'string' ? excerptEs.trim().slice(0, 500) : undefined,
        sourceUrl: typeof sourceUrl === 'string' ? sourceUrl.trim().slice(0, 1200) : undefined,
        sourceName: typeof sourceName === 'string' ? sourceName.trim().slice(0, 100) : undefined,
        level: safeLevel,
        kind: safeKind,
        summaryMode: safeSummaryMode,
        disciplineFa: typeof disciplineFa === 'string' ? disciplineFa.trim().slice(0, 80) : undefined,
        disciplineEs: typeof disciplineEs === 'string' ? disciplineEs.trim().slice(0, 80) : undefined,
      });
      res.json(extracted);
    } catch (err) {
      const info = formatServerError(err, 'دریافت و ذخیره‌سازی این منبع ناموفق بود.');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  const server = http.createServer(app);
  const hmrDisabled = process.env.DISABLE_HMR === 'true';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: hmrDisabled ? false : true,
        ws: { server },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const wss = new WebSocketServer({ noServer: true, perMessageDeflate: false });

  server.on('upgrade', (request, socket, head) => {
    try {
      const origin = request.headers.origin;
      if (
        !isAllowedRequestOrigin(
          origin,
          request.headers.host,
          request.headers['x-forwarded-host']
        )
      ) {
        socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
        socket.destroy();
        return;
      }
      const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
      if (url.pathname === '/ws/live-tutor') {
        wss.handleUpgrade(request, socket, head, (ws) => {
          wss.emit('connection', ws, request);
        });
        return;
      }
      if (isProduction) {
        socket.destroy();
      }
    } catch {
      socket.destroy();
    }
  });

  wss.on('connection', async (clientWs: WebSocket, req) => {
    type LiveSession = Awaited<ReturnType<ReturnType<typeof getLiveAiClient>['live']['connect']>>;
    let session: LiveSession | null = null;
    let activeSessionId = 0;
    let clientClosed = false;
    let latestResumptionHandle: string | undefined;
    let resumptionAttempts = 0;
    let reconnectingUpstream = false;
    let missedPongs = 0;

    const sendJsonToClient = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        try {
          clientWs.send(JSON.stringify(payload));
        } catch {
          // ignore send errors on closing sockets
        }
      }
    };

    const url = new URL(req.url || '/ws/live-tutor', `http://${req.headers.host || 'localhost'}`);
    const level = url.searchParams.get('level') || 'A2';
    const scenario = url.searchParams.get('scenario') || 'کافه در مادرید';
    const modeParam = (url.searchParams.get('mode') || '').trim().toLowerCase();
    const isExamExaminer = modeParam === 'examiner';
    const examFamily = url.searchParams.get('examFamily') === 'SIELE' ? 'SIELE' : 'DELE';
    const taskTitle = (url.searchParams.get('taskTitle') || '').trim().slice(0, 200);
    const parsedTaskNumber = Number.parseInt(url.searchParams.get('taskNumber') || '', 10);
    const taskNumber = Number.isInteger(parsedTaskNumber) && parsedTaskNumber > 0
      ? parsedTaskNumber
      : Number.parseInt(taskTitle.match(/\((\d+)\)$/)?.[1] || '', 10);
    const taskProtocol = isExamExaminer
      ? getCertificationSpeakingExaminerProtocol(examFamily, level, taskNumber)
      : '';
    const taskPrompt = (url.searchParams.get('taskPrompt') || '').trim().slice(0, 900);
    const followUpsRaw = (url.searchParams.get('followUps') || '').trim().slice(0, 900);
    const grammarFocus = (url.searchParams.get('grammarFocus') || '').trim().slice(0, 600);
    const resumeContext = (url.searchParams.get('resumeContext') || '').trim().slice(0, 600);
    const pauseModeParam = (url.searchParams.get('pauseMode') || 'normal').trim().toLowerCase();
    const silenceDurationMs =
      pauseModeParam === 'extra' ? 3800 : pauseModeParam === 'patient' ? 2800 : isExamExaminer ? 2600 : 1850;
    const requestedVoice = (url.searchParams.get('voice') || 'es-es-commercial-7')
      .trim()
      .toLowerCase();
    const femaleSpanishTutorVoices = new Map<string, string>([
      ['es-es-commercial-7', 'es-es-commercial-7'],
      ['es-es-csagent-5', 'es-es-csagent-5'],
      ['es-es-training-12', 'es-es-training-12'],
      ['es-es-concierge-3', 'es-es-concierge-3'],
      ['es-es-commercial-3', 'es-es-commercial-3'],
      ['es-es-techagent-5', 'es-es-techagent-5'],
      ['aoede', 'Aoede'],
      ['leda', 'Leda'],
      ['zephyr', 'Zephyr'],
      ['kore', 'Kore'],
    ]);
    const voiceName = femaleSpanishTutorVoices.get(requestedVoice) || 'es-es-commercial-7';
    const liveAi = getLiveAiClient();

    // Keep WebSocket alive across Cloud Run / mobile WebView / Capacitor idle proxy timeouts
    clientWs.on('pong', () => {
      missedPongs = 0;
    });
    const pingInterval = setInterval(() => {
      if (clientWs.readyState !== WebSocket.OPEN) return;
      missedPongs += 1;
      if (missedPongs >= 5) {
        clientWs.terminate();
        return;
      }
      try {
        clientWs.ping();
      } catch {
        // ignore
      }
      sendJsonToClient({ type: 'heartbeat' });
    }, 20000);

    const grammarAppendix = grammarFocus
      ? `\n\nGrammar practice focus for this entire call: "${grammarFocus}". Naturally steer the conversation so the learner practices this exact grammar structure in almost every turn, model correct Spanish examples clearly, and give short friendly encouragement when they use it.`
      : '';

    const contextAppendix = resumeContext
      ? `\n\nRecent conversation context to continue seamlessly without repeating introductions:\n${resumeContext}`
      : '';

    const examinerAccentRule =
      examFamily === 'DELE'
        ? 'Speak strictly with an authentic Peninsular Castilian Spanish accent from Spain (es-ES, clear distinción for z/ce/ci).'
        : 'Speak clearly in standard, neutral international Spanish (natural exam pace).';

    const systemInstruction = isExamExaminer
      ? `You are a warm, calm, professional practice examiner simulating the official ${examFamily} Spanish oral task for CEFR level ${level}. ${examinerAccentRule} ` +
        `This is an educational practice simulation, not an official exam or certificate. Never claim affiliation with the exam provider. Speak ONLY in Spanish during the task. ` +
        (taskTitle ? `Task title: "${taskTitle}". ` : '') +
        (taskPrompt ? `Task prompt: "${taskPrompt}". ` : '') +
        (taskProtocol ? 'Task-specific exam protocol: ' + taskProtocol + '. ' : '') +
        (followUpsRaw ? (examFamily === 'SIELE' ? `Task prompts and required content cues (follow the task-specific protocol; not every cue is a question): ${followUpsRaw}. ` : `Suggested follow-up questions: ${followUpsRaw}. `) : '') +
        `Rules: (1) Greet briefly and use the opening cue required by the task; ask a question only when that task format calls for one. ` +
        `(2) Listen patiently when the candidate pauses to think — do not rush or interrupt them. ` +
        `(3) Keep each of your turns brief (1-2 short natural sentences ending with ONE clear question) so the candidate speaks most of the time. ` +
        `(4) In interactive tasks, ask only task-relevant questions. In monologue tasks, do not ask follow-ups or interrupt the candidate. The task-specific exam protocol overrides any general behavior and must be followed exactly. ` +
        `(5) End only when the exact task requirements are complete. Do NOT switch to Persian or give grammar lectures mid-task.${contextAppendix}`
      : `You are Sofía, a warm, cheerful, smiling, super friendly young woman from Madrid, Spain. Always speak with an unmistakably feminine, gentle, welcoming female voice and upbeat natural energy — like a kind close friend helping the learner feel confident. Speak strictly with an authentic Peninsular Castilian Spanish accent from Spain (es-ES, clear distinción for z/ce/ci and crisp Castilian intonation — never Latin American). Help a Persian-speaking learner practice Spanish in the scenario "${scenario}" at CEFR level ${level}. Keep responses crisp, snappy, and conversational (1-2 short sentences) so the call feels fast and natural, and always ask a light follow-up question. Wait patiently when the learner pauses briefly to think before finishing their sentence.${grammarAppendix}${contextAppendix}`;

    let useSpanishAsrHint = true;
    let useMinimalThinkingConfig = true;

    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const connectUpstreamSession = async (resumeHandle?: string, isResume = false) => {
      const thisSessionId = ++activeSessionId;
      const nextSession = await liveAi.live.connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: useSpanishAsrHint ? { languageCodes: ['es-ES'] } : {},
          outputAudioTranscription: {},
          ...(useMinimalThinkingConfig
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } }
            : {}),
          sessionResumption: resumeHandle ? { handle: resumeHandle } : {},
          contextWindowCompression: { slidingWindow: {} },
          realtimeInputConfig: {
            automaticActivityDetection: {
              startOfSpeechSensitivity: StartSensitivity.START_SENSITIVITY_LOW,
              endOfSpeechSensitivity: EndSensitivity.END_SENSITIVITY_LOW,
              silenceDurationMs,
              prefixPaddingMs: 420,
            },
          },
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          systemInstruction,
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (clientClosed || clientWs.readyState !== WebSocket.OPEN) return;
            if (thisSessionId !== activeSessionId) return;

            if (message.sessionResumptionUpdate?.resumable && message.sessionResumptionUpdate.newHandle) {
              latestResumptionHandle = message.sessionResumptionUpdate.newHandle;
            }
            if (message.goAway && !reconnectingUpstream && !clientClosed) {
              reconnectingUpstream = true;
              const oldSess = session;
              void (async () => {
                try {
                  sendJsonToClient({ type: 'reconnecting' });
                  let fresh: LiveSession;
                  try {
                    fresh = await connectUpstreamSession(latestResumptionHandle, true);
                  } catch {
                    latestResumptionHandle = undefined;
                    fresh = await connectUpstreamSession(undefined, true);
                  }
                  if (clientClosed || clientWs.readyState !== WebSocket.OPEN) {
                    try {
                      fresh.close();
                    } catch {
                      // ignore
                    }
                    return;
                  }
                  session = fresh;
                  resumptionAttempts = 0;
                  sendJsonToClient({ type: 'resumed' });
                  try {
                    oldSess?.close();
                  } catch {
                    // ignore
                  }
                } catch {
                  // let onclose handle final error if needed
                } finally {
                  reconnectingUpstream = false;
                }
              })();
            }

            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              sendJsonToClient({ type: 'inputTranscript', text: content.inputTranscription.text });
            }
            if (content?.outputTranscription?.text) {
              sendJsonToClient({ type: 'outputTranscript', text: content.outputTranscription.text });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data && clientWs.readyState === WebSocket.OPEN) {
                // Skip bloated backlog if a mobile socket stalls temporarily
                if (clientWs.bufferedAmount < 512 * 1024) {
                  try {
                    const pcmBuf = Buffer.from(part.inlineData.data, 'base64');
                    clientWs.send(pcmBuf, { binary: true });
                  } catch {
                    // ignore send errors on closing sockets
                  }
                }
              }
            }
            if (content?.interrupted) {
              sendJsonToClient({ type: 'interrupted' });
            }
            if (content?.turnComplete) {
              sendJsonToClient({ type: 'turnComplete' });
            }
          },
          onerror: (err: unknown) => {
            if (clientClosed || reconnectingUpstream || thisSessionId !== activeSessionId) return;
            const info = formatServerError(err, 'خطا در اتصال مکالمه زنده');
            if (info.status === 403 || resumptionAttempts >= 5) {
              sendJsonToClient({ type: 'error', message: info.error });
            }
          },
          onclose: (closeEv: unknown) => {
            if (
              clientClosed ||
              clientWs.readyState !== WebSocket.OPEN ||
              reconnectingUpstream ||
              thisSessionId !== activeSessionId
            ) {
              return;
            }
            const closeCode = (closeEv as { code?: number } | undefined)?.code;
            const closeReason = String((closeEv as { reason?: string } | undefined)?.reason || '');
            if (closeCode === 1007 || /invalid|language|thinking/i.test(closeReason)) {
              useSpanishAsrHint = false;
              useMinimalThinkingConfig = false;
            }
            if ((session || closeCode === 1007) && resumptionAttempts < 5) {
              reconnectingUpstream = true;
              resumptionAttempts += 1;
              sendJsonToClient({ type: 'reconnecting' });
              if (reconnectTimer) clearTimeout(reconnectTimer);
              reconnectTimer = setTimeout(() => {
                reconnectTimer = null;
                if (clientClosed || clientWs.readyState !== WebSocket.OPEN) {
                  reconnectingUpstream = false;
                  return;
                }
                const tryResumeOrFresh = async () => {
                  try {
                    return await connectUpstreamSession(latestResumptionHandle, true);
                  } catch {
                    latestResumptionHandle = undefined;
                    return await connectUpstreamSession(undefined, true);
                  }
                };
                void tryResumeOrFresh()
                  .then((fresh) => {
                    if (clientClosed || clientWs.readyState !== WebSocket.OPEN) {
                      try {
                        fresh.close();
                      } catch {
                        // ignore
                      }
                      return;
                    }
                    session = fresh;
                    resumptionAttempts = 0;
                    sendJsonToClient({ type: 'resumed' });
                  })
                  .catch((err) => {
                    const info = formatServerError(err, 'اتصال مکالمه زنده قطع شد.');
                    sendJsonToClient({ type: 'error', message: info.error });
                    clientWs.close();
                  })
                  .finally(() => {
                    reconnectingUpstream = false;
                  });
              }, 300);
            } else {
              sendJsonToClient({
                type: 'error',
                message: 'جلسه مکالمه زنده به پایان رسید؛ برای ادامه دوباره متصل شوید.',
              });
              clientWs.close();
            }
          },
        },
      });
      if (!isResume) {
        sendJsonToClient({ type: 'ready', silenceDurationMs });
      }
      return nextSession;
    };

    clientWs.on('message', (raw, isBinary) => {
      try {
        missedPongs = 0;
        if (!session) return;
        if (isBinary) {
          const pcmBuf = Buffer.isBuffer(raw)
            ? raw
            : Array.isArray(raw)
              ? Buffer.concat(raw)
              : Buffer.from(raw);
          if (pcmBuf.byteLength > 0 && pcmBuf.byteLength % 2 === 0) {
            session.sendRealtimeInput({
              audio: { data: pcmBuf.toString('base64'), mimeType: 'audio/pcm;rate=16000' },
            });
          }
          return;
        }
        const msg = JSON.parse(raw.toString()) as { type?: unknown; data?: unknown; text?: unknown };
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'ping') {
          sendJsonToClient({ type: 'pong' });
          return;
        }
        if (msg.type === 'audio' && typeof msg.data === 'string' && msg.data.length > 0) {
          session.sendRealtimeInput({
            audio: { data: msg.data, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (msg.type === 'text' && typeof msg.text === 'string' && msg.text.length > 0) {
          session.sendRealtimeInput({
            text: msg.text,
          });
        } else if (msg.type === 'start_examiner') {
          session.sendClientContent({
            turns: [
              {
                role: 'user',
                parts: [
                  {
                    text: 'Comienza la prueba oral ahora saludando brevemente al candidato y haciendo la primera pregunta de esta tarea en español.',
                  },
                ],
              },
            ],
            turnComplete: true,
          });
        }
      } catch {
        // Ignore malformed client message
      }
    });

    clientWs.on('close', () => {
      clientClosed = true;
      clearInterval(pingInterval);
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      try {
        session?.close();
      } catch {
        // ignore
      }
      session = null;
    });

    try {
      const initialSession = await connectUpstreamSession(undefined, false);
      if (clientClosed || clientWs.readyState !== WebSocket.OPEN) {
        try {
          initialSession.close();
        } catch {
          // ignore
        }
        return;
      }
      session = initialSession;
    } catch (err) {
      // Transient or optional-config startup retry once before surfacing error
      const firstInfo = formatServerError(err, '');
      const rawErrMsg = String(err instanceof Error ? err.message : err || '');
      const isInvalidArg = /invalid|1007|language|thinking/i.test(rawErrMsg);
      if (isInvalidArg) {
        useSpanishAsrHint = false;
        useMinimalThinkingConfig = false;
      }
      if (firstInfo.status !== 403 && !clientClosed) {
        try {
          await new Promise((r) => setTimeout(r, isInvalidArg ? 120 : 450));
          if (clientClosed || clientWs.readyState !== WebSocket.OPEN) {
            return;
          }
          const retrySession = await connectUpstreamSession(undefined, false);
          if (clientClosed || clientWs.readyState !== WebSocket.OPEN) {
            try {
              retrySession.close();
            } catch {
              // ignore
            }
            return;
          }
          session = retrySession;
          return;
        } catch (retryErr) {
          err = retryErr;
        }
      }
      if (!clientClosed && clientWs.readyState === WebSocket.OPEN) {
        const info = formatServerError(err, 'امکان اتصال به مکالمه زنده وجود ندارد.');
        sendJsonToClient({
          type: 'error',
          message: info.error,
        });
        clientWs.close();
      }
    }
  });

  // Align keep-alive timeouts with reverse proxies (Cloud Run / Safari WebKit) to prevent dropped requests
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Lingua Quest server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
