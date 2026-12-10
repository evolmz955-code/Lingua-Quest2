import { spawn } from 'node:child_process';

if (!process.env.DATABASE_URL) {
  throw new Error('The API smoke test requires DATABASE_URL pointing to a disposable PostgreSQL database.');
}

const database = await import('../server/database.ts');
const port = 32000 + Math.floor(Math.random() * 10000);
const origin = 'https://localhost';
const baseUrl = `http://127.0.0.1:${port}`;
let output = '';

const child = spawn(process.execPath, ['--import', 'tsx', 'server.ts'], {
  env: {
    ...process.env,
    NODE_ENV: 'production',
    PORT: String(port),
    DATABASE_URL: process.env.DATABASE_URL,
    GEMINI_API_KEY: '',
    TRUST_PROXY: 'false',
    CORS_ORIGINS: 'https://localhost,http://localhost:5173',
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});
child.stdout.on('data', (chunk) => { output += chunk.toString(); });
child.stderr.on('data', (chunk) => { output += chunk.toString(); });

const request = (path, options = {}) => fetch(`${baseUrl}${path}`, {
  ...options,
  headers: { Origin: origin, ...(options.headers || {}) },
});

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function sessionCookie(response) {
  const raw = response.headers.get('set-cookie') || '';
  const cookie = raw.split(';', 1)[0];
  assert(cookie.startsWith('lq_session='), 'The server did not issue the session cookie.');
  return cookie;
}

async function waitForServer() {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`API server exited early.\\n${output}`);
    try {
      const response = await fetch(`${baseUrl}/api/healthz`, { signal: AbortSignal.timeout(1000) });
      if (response.ok) return response;
    } catch { /* The server is still starting or connecting to Postgres. */ }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`API server did not become ready in 30 seconds.\\n${output}`);
}

try {
  const health = await waitForServer();
  const healthData = await health.json();
  assert(healthData.status === 'ok' && healthData.service === 'lingua-quest-api', 'The health endpoint returned an unexpected response.');
  assert(healthData.databaseConfigured === true, 'The API did not detect the PostgreSQL test database.');

  const sameHostPreflight = await fetch(`${baseUrl}/api/user-state`, {
    method: 'OPTIONS',
    headers: {
      Origin: baseUrl,
      'Access-Control-Request-Method': 'PUT',
      'Access-Control-Request-Headers': 'content-type',
    },
  });
  assert(sameHostPreflight.status === 204, 'The same-host browser app origin was not accepted.');

  const preflight = await request('/api/user-state', {
    method: 'OPTIONS',
    headers: {
      'Access-Control-Request-Method': 'PUT',
      'Access-Control-Request-Headers': 'content-type',
    },
  });
  const allowedMethods = preflight.headers.get('access-control-allow-methods') || '';
  assert(preflight.status === 204 && allowedMethods.split(',').map((value) => value.trim()).includes('PUT'), 'CORS preflight did not allow PUT.');
  assert(preflight.headers.get('access-control-allow-origin') === origin && preflight.headers.get('access-control-allow-credentials') === 'true', 'CORS did not preserve the allowed origin and credentials.');

  const rejectedOrigin = await fetch(`${baseUrl}/api/user-state`, {
    method: 'OPTIONS',
    headers: { Origin: 'https://untrusted.example', 'Access-Control-Request-Method': 'PUT' },
  });
  assert(rejectedOrigin.status === 403, 'The API did not reject an untrusted origin.');

  const email = `lq-smoke-${process.pid}-${Date.now()}@example.test`;
  const password = 'Lingua-Quest-Smoke-123!';
  const register = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, displayName: 'Smoke Test' }),
  });
  assert(register.status === 201, `Registration failed with HTTP ${register.status}.`);
  const registered = await register.json();
  const registrationCookie = sessionCookie(register);
  assert(registered.user?.id, 'Registration did not return a user ID.');

  const initialSession = await request('/api/auth/session', {
    headers: { Cookie: registrationCookie },
  });
  assert(initialSession.status === 200, 'The registration session cookie was not accepted.');

  const logout = await request('/api/auth/logout', {
    method: 'POST',
    headers: { Cookie: registrationCookie },
  });
  assert(logout.status === 200, 'Logout did not complete.');

  const expiredSession = await request('/api/auth/session', {
    headers: { Cookie: registrationCookie },
  });
  assert(expiredSession.status === 401, 'Logout did not revoke the server-side session.');

  const login = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  assert(login.status === 200, `Login failed with HTTP ${login.status}.`);
  const loginCookie = sessionCookie(login);

  const state = {
    version: 1,
    vault: [{ id: 'smoke-word', es: 'aprovechar', fa: 'بهره بردن' }],
    stats: { xp: 42, streakDays: 2 },
  };
  const saveState = await request('/api/user-state', {
    method: 'PUT',
    headers: { Cookie: loginCookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ state }),
  });
  assert(saveState.status === 200, `Cloud learning-state save failed with HTTP ${saveState.status}.`);

  const readState = await request('/api/user-state', {
    headers: { Cookie: loginCookie },
  });
  const restored = await readState.json();
  assert(readState.status === 200 && restored.state?.vault?.[0]?.es === 'aprovechar' && restored.state?.stats?.xp === 42, 'Cloud learning state did not round-trip through PostgreSQL.');

  const conversationId = await database.persistChatTurn({
    userId: String(registered.user.id),
    scenario: 'Madrid café',
    level: 'A2',
    userMessage: 'Hola, ¿qué tal?',
    assistant: { replyEs: '¡Muy bien, gracias!', replyFa: 'خیلی خوبم، ممنون!', quickTipFa: 'پاسخ طبیعی و کوتاه' },
  });
  const conversationsResponse = await request('/api/chat/conversations', {
    headers: { Cookie: loginCookie },
  });
  const conversations = await conversationsResponse.json();
  assert(conversationsResponse.status === 200 && conversations.conversations?.some((item) => item.id === conversationId), 'The conversation was not listed for the signed-in user.');

  const historyResponse = await request(`/api/chat/history?conversationId=${encodeURIComponent(conversationId)}`, {
    headers: { Cookie: loginCookie },
  });
  const history = await historyResponse.json();
  assert(historyResponse.status === 200 && history.messages?.length === 2, 'The saved chat history did not round-trip.');
  assert(history.messages[0].textEs === 'Hola, ¿qué tal?' && history.messages[1].textFa === 'خیلی خوبم، ممنون!', 'The persisted chat messages were changed or returned in the wrong order.');

  const oversizedChat = await request('/api/chat-tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userMessage: 'x'.repeat(6001) }),
  });
  assert(oversizedChat.status === 400, 'The chat route did not reject oversized messages before calling Gemini.');

  const oversizedTts = await request('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'x'.repeat(5001) }),
  });
  assert(oversizedTts.status === 400, 'The TTS route did not reject oversized text before calling Gemini.');

  const oversizedDialogue = await request('/api/tts-dialogue', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lines: Array.from({ length: 81 }, () => ({ speaker: 'female', text: 'Hola.' })) }),
  });
  assert(oversizedDialogue.status === 400, 'The dialogue TTS route did not enforce its line-count limit.');

  // Three earlier validation requests already consumed the shared AI limiter.
  for (let index = 0; index < 18; index++) {
    const rateLimited = await request('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '' }),
    });
    if (index < 17) assert(rateLimited.status !== 429, 'The AI rate limit triggered before the configured 20 requests/minute threshold.');
    else assert(rateLimited.status === 429, 'The AI endpoint did not enforce its configured rate limit.');
  }

  console.log('API smoke tests passed: PostgreSQL migrations, registration/login/logout, secure sessions, cloud progress sync, persisted chat history, CORS and AI rate limiting.');
} finally {
  try { await database.closeDatabase(); } catch { /* The server process will close its own pool. */ }
  if (child.exitCode === null) {
    await new Promise((resolve) => {
      const timer = setTimeout(resolve, 3000);
      child.once('exit', () => { clearTimeout(timer); resolve(); });
      child.kill('SIGTERM');
    });
  }
}
