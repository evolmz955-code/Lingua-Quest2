import { spawn } from 'node:child_process';

const port = 32000 + Math.floor(Math.random() * 10000);
const origin = 'https://localhost';
const baseUrl = `http://127.0.0.1:${port}`;
let output = '';

const child = spawn(process.execPath, ['--import', 'tsx', 'server.ts'], {
  env: {
    ...process.env,
    NODE_ENV: 'production',
    PORT: String(port),
    DATABASE_URL: '',
    GEMINI_API_KEY: '',
    CORS_ORIGINS: 'https://localhost,http://localhost:5173',
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});
child.stdout.on('data', (chunk) => { output += chunk.toString(); });
child.stderr.on('data', (chunk) => { output += chunk.toString(); });

async function waitForServer() {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`API server exited early.\\n${output}`);
    try {
      const response = await fetch(`${baseUrl}/api/healthz`, { signal: AbortSignal.timeout(1000) });
      if (response.ok) return response;
    } catch { /* The server is still starting. */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`API server did not become ready in 20 seconds.\\n${output}`);
}

try {
  const health = await waitForServer();
  const healthData = await health.json();
  if (healthData.status !== 'ok' || healthData.service !== 'lingua-quest-api') {
    throw new Error('Health endpoint returned an unexpected response.');
  }

  const preflight = await fetch(`${baseUrl}/api/user-state`, {
    method: 'OPTIONS',
    headers: {
      Origin: origin,
      'Access-Control-Request-Method': 'PUT',
      'Access-Control-Request-Headers': 'content-type',
    },
  });
  const allowedMethods = preflight.headers.get('access-control-allow-methods') || '';
  if (preflight.status !== 204 || !allowedMethods.split(',').map((value) => value.trim()).includes('PUT')) {
    throw new Error(`CORS preflight did not allow PUT (status ${preflight.status}; methods: ${allowedMethods}).`);
  }
  if (preflight.headers.get('access-control-allow-origin') !== origin || preflight.headers.get('access-control-allow-credentials') !== 'true') {
    throw new Error('CORS preflight did not preserve the allowed origin and credentials.');
  }

  const rejected = await fetch(`${baseUrl}/api/user-state`, {
    method: 'OPTIONS',
    headers: { Origin: 'https://untrusted.example', 'Access-Control-Request-Method': 'PUT' },
  });
  if (rejected.status !== 403) throw new Error(`Untrusted origin was not rejected (status ${rejected.status}).`);

  console.log('API smoke tests passed: health, credentialed PUT preflight, and rejection of untrusted origins.');
} finally {
  child.kill('SIGTERM');
}
