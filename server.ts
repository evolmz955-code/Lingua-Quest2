import 'dotenv/config';
import express from 'express';
import type { Request as ExpressRequest, Response as ExpressResponse, NextFunction } from 'express';
import { initializeDatabase, isDatabaseConfigured, registerAccount, loginAccount, getCurrentUser, setSessionCookie, clearSessionCookie, deleteCurrentSession, persistChatTurn, listUserConversations, getUserConversationHistory, getUserState, saveUserState } from './server/database';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { LiveServerMessage, Modality } from '@google/genai';
import {
  conjugateSpanishVerb,
  generateDialogueTts,
  generateSingleVoiceTts,
  getLiveAiClient,
  importPdfToModule,
  lookupSpanishWord,
  reviewConversationMistakes,
  runTutorChatTurn,
  transcribeAudioAndMaybeTranslate,
  translateDialogueBatch,
  translateText,
} from './server/gemini';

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

  if (raw.includes('429') || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('QUOTA')) {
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
  const trustProxy = (process.env.TRUST_PROXY || '').trim().toLowerCase();
  if (trustProxy && trustProxy !== 'false' && trustProxy !== '0') {
    const numericProxyHops = Number(trustProxy);
    const trustProxySetting = trustProxy === 'true' ? 1 : Number.isFinite(numericProxyHops) && numericProxyHops >= 0 ? numericProxyHops : trustProxy;
    app.set('trust proxy', trustProxySetting);
  }
const defaultAllowedOrigins = isProduction
  ? 'https://localhost,capacitor://localhost'
  : 'https://localhost,capacitor://localhost,http://localhost:5173,http://127.0.0.1:5173';
const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS?.trim() || defaultAllowedOrigins)
    .split(',').map((origin) => origin.trim()).filter(Boolean)
);

function isAllowedRequestOrigin(origin: string, hostHeader: string | undefined): boolean {
  if (allowedOrigins.has(origin)) return true;
  if (!hostHeader) return false;
  try {
    // The production UI and API may share one host; allow that host without requiring
    // developers to duplicate their generated platform URL in the CORS allowlist.
    return new URL(origin).host.toLowerCase() === hostHeader.toLowerCase();
  } catch {
    return false;
  }
}

app.disable('x-powered-by');
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && !isAllowedRequestOrigin(origin, req.get('host'))) { res.status(403).json({ error: 'Origin is not allowed by this API.' }); return; }
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

function createRateLimiter(limit: number, windowMs: number) {
  const buckets = new Map();
  return (req: ExpressRequest, res: ExpressResponse, next: NextFunction) => {
    const now = Date.now(); const key = req.ip || req.socket.remoteAddress || 'unknown';
    let entry = buckets.get(key);
    if (!entry || entry.resetAt <= now) { entry = { count: 0, resetAt: now + windowMs }; buckets.set(key, entry); }
    if (entry.count >= limit) {
      res.setHeader('Retry-After', String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))));
      res.status(429).json({ error: 'تعداد درخواست‌ها زیاد شده است؛ کمی بعد دوباره تلاش کن.' }); return;
    }
    entry.count += 1;
    if (buckets.size > 2000) for (const [k,v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    next();
  };
}
const apiLimiter = createRateLimiter(120, 60000);
const aiLimiter = createRateLimiter(20, 60000);
const authLimiter = createRateLimiter(10, 15 * 60_000);

function boundedText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const clean = value.trim();
  return clean && clean.length <= maxLength ? clean : null;
}

function safeCefrLevel(value: unknown): string {
  const level = typeof value === 'string' ? value.toUpperCase() : '';
  return ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(level) ? level : 'A2';
}

  app.use(express.json({ limit: '24mb' }));
  app.use('/api', apiLimiter);

  app.post('/api/auth/register', authLimiter, async (req, res) => {
    try {
      const result = await registerAccount(req.body?.email, req.body?.password, req.body?.displayName);
      setSessionCookie(res, result.token);
      res.status(201).json({ user: result.user });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'ساخت حساب ناموفق بود.';
      const status = (error as { code?: string } | null)?.code === 'EMAIL_IN_USE' ? 409 : (error as { code?: string } | null)?.code === 'DB_NOT_CONFIGURED' ? 503 : 400;
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/auth/login', authLimiter, async (req, res) => {
    try {
      const result = await loginAccount(req.body?.email, req.body?.password);
      setSessionCookie(res, result.token);
      res.json({ user: result.user });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'ورود ناموفق بود.';
      const code = (error as { code?: string } | null)?.code;
      res.status(code === 'DB_NOT_CONFIGURED' ? 503 : 401).json({ error: message });
    }
  });

  app.get('/api/auth/session', async (req, res) => {
    if (!isDatabaseConfigured()) { res.status(503).json({ configured: false, error: 'Database is not configured.' }); return; }
    try {
      const user = await getCurrentUser(req);
      if (!user) { res.status(401).json({ user: null }); return; }
      res.setHeader('Cache-Control', 'no-store');
      res.json({ user });
    } catch { res.status(500).json({ error: 'Could not validate the current session.' }); }
  });

  app.post('/api/auth/logout', async (req, res) => {
    try { await deleteCurrentSession(req); } catch { /* clear the browser cookie regardless */ }
    clearSessionCookie(res);
    res.json({ success: true });
  });

  app.get('/api/user-state', async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      if (!user) { res.status(401).json({ error: 'برای همگام‌سازی وارد حساب شو.' }); return; }
      const state = await getUserState(user.id);
      res.setHeader('Cache-Control', 'no-store');
      res.json({ state });
    } catch { res.status(503).json({ error: 'همگام‌سازی اطلاعات در دسترس نیست.' }); }
  });

  app.put('/api/user-state', async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      if (!user) { res.status(401).json({ error: 'برای همگام‌سازی وارد حساب شو.' }); return; }
      await saveUserState(user.id, req.body?.state);
      res.json({ success: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'ذخیرهٔ اطلاعات ناموفق بود.';
      res.status(400).json({ error: message });
    }
  });

  app.get('/api/chat/conversations', async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      if (!user) { res.status(401).json({ error: 'برای دیدن تاریخچه وارد حساب شو.' }); return; }
      const conversations = await listUserConversations(user.id);
      res.setHeader('Cache-Control', 'no-store');
      res.json({ conversations });
    } catch { res.status(503).json({ error: 'تاریخچهٔ مکالمه در دسترس نیست.' }); }
  });

  app.get('/api/chat/history', async (req, res) => {
    try {
      const user = await getCurrentUser(req);
      if (!user) { res.status(401).json({ error: 'برای دیدن تاریخچه وارد حساب شو.' }); return; }
      const conversationId = typeof req.query.conversationId === 'string' ? req.query.conversationId : '';
      if (!conversationId) { res.status(400).json({ error: 'شناسهٔ مکالمه مشخص نشده است.' }); return; }
      const history = await getUserConversationHistory(user.id, conversationId);
      if (!history) { res.status(404).json({ error: 'مکالمه پیدا نشد.' }); return; }
      res.setHeader('Cache-Control', 'no-store');
      res.json(history);
    } catch { res.status(503).json({ error: 'تاریخچهٔ مکالمه در دسترس نیست.' }); }
  });

  app.get('/api/healthz', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ status: 'ok', service: 'lingua-quest-api', hasApiKey: Boolean(process.env.GEMINI_API_KEY?.trim()), databaseConfigured: Boolean(process.env.DATABASE_URL?.trim()) });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/tts', aiLimiter, async (req, res) => {
    try {
      const { text, voiceName, style, preferStudio } = req.body ?? {};
      const cleanText = boundedText(text, 5_000);
      if (!cleanText) {
        res.status(400).json({ error: 'متن صدا باید بین ۱ تا ۵۰۰۰ نویسه باشد.' });
        return;
      }
      const cleanStyle = typeof style === 'string' ? style.trim().slice(0, 500) : undefined;
      const result = await generateSingleVoiceTts({
        text: cleanText,
        voiceName,
        style: cleanStyle,
        preferStudio: Boolean(preferStudio),
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در تولید صدا');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/tts-dialogue', aiLimiter, async (req, res) => {
    try {
      const { lines, maleVoice, femaleVoice } = req.body ?? {};
      if (!Array.isArray(lines) || lines.length === 0 || lines.length > 80) {
        res.status(400).json({ error: 'گفت‌وگو باید بین ۱ تا ۸۰ خط داشته باشد.' });
        return;
      }
      const cleanLines: Array<{ speaker: 'male' | 'female'; text: string }> = [];
      let totalCharacters = 0;
      for (const line of lines) {
        if (!line || (line.speaker !== 'male' && line.speaker !== 'female')) {
          res.status(400).json({ error: 'گویندهٔ هر خط باید مرد یا زن باشد.' });
          return;
        }
        const cleanLine = boundedText(line.text, 1_500);
        if (!cleanLine) {
          res.status(400).json({ error: 'هر خط گفت‌وگو باید بین ۱ تا ۱۵۰۰ نویسه باشد.' });
          return;
        }
        totalCharacters += cleanLine.length;
        cleanLines.push({ speaker: line.speaker, text: cleanLine });
      }
      if (totalCharacters > 10_000) {
        res.status(400).json({ error: 'حجم کل گفت‌وگو نباید از ۱۰ هزار نویسه بیشتر شود.' });
        return;
      }
      const result = await generateDialogueTts({ lines: cleanLines, maleVoice, femaleVoice });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در تولید گفت‌وگوی دوصدا');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/transcribe', aiLimiter, async (req, res) => {
    try {
      const { audioBase64, mimeType, fileName, translateToPersian } = req.body ?? {};
      if (typeof audioBase64 !== 'string' || audioBase64.length < 32 || audioBase64.length > 15 * 1024 * 1024) {
        res.status(400).json({ error: 'فایل صوتی نامعتبر است یا از اندازهٔ مجاز ۱۵ مگابایت بیشتر است.' });
        return;
      }
      const cleanMime =
        typeof mimeType === 'string' && mimeType
          ? mimeType.split(';')[0].trim()
          : 'audio/wav';
      const result = await transcribeAudioAndMaybeTranslate({
        audioBase64,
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

  app.post('/api/translate', aiLimiter, async (req, res) => {
    try {
      const { text, targetLang } = req.body ?? {};
      const cleanText = boundedText(text, 6_000);
      if (!cleanText) {
        res.status(400).json({ error: 'متن ترجمه باید بین ۱ تا ۶۰۰۰ نویسه باشد.' });
        return;
      }
      const result = await translateText({
        text: cleanText,
        targetLang: targetLang === 'es' ? 'es' : 'fa',
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در ترجمه');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/translate-batch', aiLimiter, async (req, res) => {
    try {
      const { lines } = req.body ?? {};
      if (!Array.isArray(lines) || lines.length === 0 || lines.length > 80) {
        res.status(400).json({ error: 'فهرست ترجمه باید بین ۱ تا ۸۰ خط داشته باشد.' });
        return;
      }
      const cleanLines = lines.map((line) => boundedText(line, 1_200));
      if (cleanLines.some((line) => !line)) {
        res.status(400).json({ error: 'هر خط ترجمه باید بین ۱ تا ۱۲۰۰ نویسه باشد.' });
        return;
      }
      const translations = await translateDialogueBatch({
        lines: cleanLines as string[],
      });
      res.json({ translations });
    } catch (err) {
      const info = formatServerError(err, 'خطا در ترجمه گروهی مکالمه');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/lookup-word', aiLimiter, async (req, res) => {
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

  app.post('/api/conjugate', aiLimiter, async (req, res) => {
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
        './src/utils/spanishConjugator'
      );
      const fallback = buildOfflineVerbEntry(cleanVerb, `فعل اسپانیایی (${cleanVerb})`);
      const tenseKey = validTense as keyof typeof fallback.tenses;
      const forms = fallback.tenses[tenseKey] || fallback.tenses.Presente;
      const example = buildVerbTenseExample(fallback, tenseKey);
      res.json({
        infinitive: fallback.infinitive,
        translationFa: fallback.translationFa,
        tenseLabelFa: validTense,
        forms,
        exampleEs: example.es,
        exampleFa: example.fa,
      });
    }
  });

  app.post('/api/chat-tutor', aiLimiter, async (req, res) => {
    try {
      const { history, userMessage, scenario, level, includeVoice } = req.body ?? {};
      const cleanMessage = boundedText(userMessage, 6_000);
      if (!cleanMessage) {
        res.status(400).json({ error: 'پیام مکالمه باید بین ۱ تا ۶۰۰۰ نویسه باشد.' });
        return;
      }
      const cleanHistory = Array.isArray(history)
        ? history.slice(-16).flatMap((item) => {
            if (!item || (item.role !== 'user' && item.role !== 'model')) return [];
            const text = boundedText(item.text, 3_000);
            return text ? [{ role: item.role as 'user' | 'model', text }] : [];
          })
        : [];
      const cleanScenario = boundedText(scenario, 160) || 'کافه در مادرید';
      const cleanLevel = safeCefrLevel(level);
      const user = await getCurrentUser(req);
      const result = await runTutorChatTurn({
        history: cleanHistory,
        userMessage: cleanMessage,
        scenario: cleanScenario,
        level: cleanLevel,
        includeVoice: Boolean(includeVoice),
      });
      const conversationId = user
        ? await persistChatTurn({
            userId: user.id,
            conversationId: typeof req.body?.conversationId === 'string' ? req.body.conversationId : null,
            scenario: cleanScenario,
            level: cleanLevel,
            userMessage: cleanMessage,
            assistant: result,
          })
        : null;
      res.json({ ...result, conversationId });
    } catch (err) {
      const info = formatServerError(err, 'خطا در مکالمه با مربی هوشمند');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/chat-review', aiLimiter, async (req, res) => {
    try {
      const { history, scenario, level } = req.body ?? {};
      const cleanHistory = Array.isArray(history)
        ? history.slice(-30).flatMap((message) => {
            if (!message || (message.role !== 'user' && message.role !== 'model')) return [];
            const text = boundedText(message.text, 3_000);
            return text ? [{ role: message.role as 'user' | 'model', text }] : [];
          })
        : [];
      if (cleanHistory.length === 0) {
        res.status(400).json({ error: 'مکالمه‌ای برای تحلیل وجود ندارد.' });
        return;
      }
      const result = await reviewConversationMistakes({
        history: cleanHistory,
        scenario: boundedText(scenario, 160) || 'گفت‌وگوی آزاد',
        level: safeCefrLevel(level),
      });
      res.json(result);
    } catch (err) {
      console.error('/api/chat-review error:', err);
      const info = formatServerError(err, 'خطا در تحلیل ایرادهای مکالمه');
      res.status(info.status).json({ error: info.error, code: info.code });
    }
  });

  app.post('/api/import-pdf', aiLimiter, async (req, res) => {
    try {
      const { targetModule, fileBase64, mimeType, fileName } = req.body ?? {};
      const maxUploadBytes = 15 * 1024 * 1024;
      const isBase64 = typeof fileBase64 === 'string'
        && fileBase64.length >= 32
        && fileBase64.length % 4 === 0
        && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(fileBase64);
      const paddingBytes = typeof fileBase64 === 'string'
        ? (fileBase64.endsWith('==') ? 2 : fileBase64.endsWith('=') ? 1 : 0)
        : 0;
      const decodedFileBytes = isBase64
        ? Math.floor(fileBase64.length * 3 / 4) - paddingBytes
        : Number.MAX_SAFE_INTEGER;
      if (!isBase64 || decodedFileBytes > maxUploadBytes) {
        res.status(400).json({ error: 'فایل باید PDF یا TXT معتبر و حداکثر ۱۵ مگابایت باشد.' });
        return;
      }
      const moduleKey =
        targetModule === 'grammar' || targetModule === 'library' || targetModule === 'slang'
          ? targetModule
          : 'vocab';
      const result = await importPdfToModule({
        targetModule: moduleKey,
        fileBase64,
        mimeType: typeof mimeType === 'string' ? mimeType : 'application/pdf',
        fileName: typeof fileName === 'string' ? fileName : 'document.pdf',
      });
      res.json(result);
    } catch (err) {
      const info = formatServerError(err, 'خطا در پردازش فایل PDF');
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

  const wss = new WebSocketServer({ noServer: true, maxPayload: 256 * 1024, perMessageDeflate: false });
const liveConnectionBudgets = new Map<string, { startedAt: number; attempts: number; active: number }>();
let activeLiveConnections = 0;

function acquireLiveConnection(clientWs: WebSocket, req: import('node:http').IncomingMessage): (() => void) | null {
  const forwarded = process.env.TRUST_PROXY === 'true'
    ? req.headers['x-forwarded-for']
    : undefined;
  const forwardedIp = typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : '';
  const clientIp = forwardedIp || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  let budget = liveConnectionBudgets.get(clientIp);
  if (!budget || now - budget.startedAt >= 10 * 60_000) {
    budget = { startedAt: now, attempts: 0, active: 0 };
    liveConnectionBudgets.set(clientIp, budget);
  }
  if (budget.attempts >= 12 || budget.active >= 4 || activeLiveConnections >= 40) {
    clientWs.close(1013, 'Live tutor capacity reached; try again shortly.');
    return null;
  }
  budget.attempts += 1;
  budget.active += 1;
  activeLiveConnections += 1;
  if (liveConnectionBudgets.size > 2000) {
    for (const [ip, item] of liveConnectionBudgets) {
      if (item.active === 0 && now - item.startedAt >= 10 * 60_000) liveConnectionBudgets.delete(ip);
    }
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    budget!.active = Math.max(0, budget!.active - 1);
    activeLiveConnections = Math.max(0, activeLiveConnections - 1);
  };
}

  server.on('upgrade', (request, socket, head) => {
    try {
      const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
      const origin = request.headers.origin;
      if ((isProduction && !origin) || (origin && !isAllowedRequestOrigin(origin, request.headers.host))) {
        socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
        socket.destroy(); return;
      }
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
    const releaseLiveConnection = acquireLiveConnection(clientWs, req);
    if (!releaseLiveConnection) return;
    let session: Awaited<ReturnType<ReturnType<typeof getLiveAiClient>['live']['connect']>> | null =
      null;
    let clientClosed = false;
    const closeLiveSession = () => {
      clientClosed = true;
      try { session?.close(); } catch { /* ignore */ }
    };
    clientWs.once('close', closeLiveSession);
    clientWs.once('error', closeLiveSession);
    clientWs.once('close', releaseLiveConnection);
    clientWs.once('error', releaseLiveConnection);
    try {
      const url = new URL(req.url || '/ws/live-tutor', `http://${req.headers.host || 'localhost'}`);
      const requestedLevel = (url.searchParams.get('level') || 'A2').toUpperCase();
      const level = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(requestedLevel)
        ? requestedLevel
        : 'A2';
      const scenario = (url.searchParams.get('scenario') || 'کافه در مادرید')
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .slice(0, 160);
      const requestedVoice = url.searchParams.get('voice') || 'Kore';
      const voiceName = ['Kore', 'Zephyr', 'Puck', 'Charon'].includes(requestedVoice)
        ? requestedVoice
        : 'Kore';

      const liveAi = getLiveAiClient();
      session = await liveAi.live.connect({
        model: process.env.GEMINI_LIVE_MODEL?.trim() || 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
            // Avoid the API's default en-US conditioning; this tutor always speaks Spain Spanish.
            languageCode: 'es-ES',
          },
          systemInstruction: `You are Sofía from Madrid, Spain. Speak strictly with an authentic Peninsular Castilian Spanish accent from Spain (es-ES, clear distinción for z/ce/ci and crisp Castilian intonation — never Latin American). Help a Persian-speaking learner practice Spanish in the scenario "${scenario}" at CEFR level ${level}. Keep responses concise (1-3 sentences) and ask engaging follow-up questions.`,
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== WebSocket.OPEN) return;
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ type: 'inputTranscript', text: content.inputTranscription.text })
              );
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ type: 'outputTranscript', text: content.outputTranscription.text })
              );
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ type: 'audio', data: part.inlineData.data }));
              }
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ type: 'interrupted' }));
            }
            if (content?.turnComplete) {
              clientWs.send(JSON.stringify({ type: 'turnComplete' }));
            }
          },
          onerror: (err) => {
            if (clientWs.readyState === WebSocket.OPEN) {
              const info = formatServerError(err, 'خطا در اتصال مکالمه زنده');
              clientWs.send(
                JSON.stringify({
                  type: 'error',
                  message: info.error,
                })
              );
            }
          },
        },
      });

      if (clientClosed || clientWs.readyState !== WebSocket.OPEN) {
        try { session.close(); } catch { /* ignore */ }
        return;
      }
      clientWs.send(JSON.stringify({ type: 'ready' }));

      let messageWindowStartedAt = Date.now();
      let messagesInWindow = 0;
      clientWs.on('message', (raw) => {
        if (!session || clientWs.readyState !== WebSocket.OPEN) return;
        const now = Date.now();
        if (now - messageWindowStartedAt >= 10_000) {
          messageWindowStartedAt = now;
          messagesInWindow = 0;
        }
        messagesInWindow += 1;
        if (messagesInWindow > 240) {
          clientWs.close(1008, 'Message rate limit exceeded');
          return;
        }
        const rawText = raw.toString();
        if (Buffer.byteLength(rawText, 'utf8') > 128 * 1024) {
          clientWs.close(1009, 'Message too large');
          return;
        }
        try {
          const msg = JSON.parse(rawText);
          if (
            msg.type === 'audio' &&
            typeof msg.data === 'string' &&
            msg.data.length <= 100_000 &&
            /^[A-Za-z0-9+/_=-]+$/.test(msg.data)
          ) {
            session.sendRealtimeInput({
              audio: { data: msg.data, mimeType: 'audio/pcm;rate=16000' },
            });
          } else if (
            msg.type === 'text' &&
            typeof msg.text === 'string' &&
            msg.text.trim().length > 0 &&
            msg.text.length <= 2_000
          ) {
            session.sendRealtimeInput({ text: msg.text });
          }
        } catch {
          // Ignore malformed client message
        }
      });


    } catch (err) {
      closeLiveSession();
      if (clientWs.readyState === WebSocket.OPEN) {
        const info = formatServerError(err, 'امکان اتصال به مکالمه زنده وجود ندارد.');
        clientWs.send(
          JSON.stringify({
            type: 'error',
            message: info.error,
          })
        );
        clientWs.close();
      }
    }
  });

  if (isDatabaseConfigured()) await initializeDatabase();

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Lingua Quest server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
