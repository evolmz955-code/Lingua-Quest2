import assert from 'node:assert/strict';
import test from 'node:test';
import { buildApiWebSocketUrl } from './apiBase';

test('routes the live tutor socket to a configured HTTPS API host', () => {
  assert.equal(
    buildApiWebSocketUrl('/ws/live-tutor?level=A2', 'https://api.example.com', 'https://localhost'),
    'wss://api.example.com/ws/live-tutor?level=A2'
  );
});

test('uses the app origin when no API host is configured', () => {
  assert.equal(
    buildApiWebSocketUrl('/ws/live-tutor', '', 'https://localhost'),
    'wss://localhost/ws/live-tutor'
  );
});

test('uses an unencrypted socket only for local HTTP development', () => {
  assert.equal(
    buildApiWebSocketUrl('/ws/live-tutor', 'http://127.0.0.1:3000', 'http://localhost:5173'),
    'ws://127.0.0.1:3000/ws/live-tutor'
  );
});

test('rejects non-WebSocket paths', () => {
  assert.throws(() => buildApiWebSocketUrl('/api/chat-tutor', 'https://api.example.com', 'https://localhost'));
});
