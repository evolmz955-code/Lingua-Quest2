export interface LocalAccount {
  email: string;
  displayName: string;
  createdAt: string;
}

interface StoredLocalAccount extends LocalAccount {
  salt: string;
  passwordHash: string;
}

interface LocalAccountSession {
  email: string;
  signedInAt: string;
}

const ACCOUNTS_KEY = 'lq_local_accounts_v1';
const SESSION_KEY = 'lq_local_session_v1';
const PBKDF2_ITERATIONS = 210_000;

export type LocalAccountErrorCode =
  | 'INVALID_EMAIL'
  | 'MISSING_NAME'
  | 'WEAK_PASSWORD'
  | 'PASSWORD_MISMATCH'
  | 'ACCOUNT_EXISTS'
  | 'ACCOUNT_NOT_FOUND'
  | 'WRONG_PASSWORD'
  | 'CRYPTO_UNAVAILABLE'
  | 'STORAGE_UNAVAILABLE';

export class LocalAccountError extends Error {
  constructor(public readonly code: LocalAccountErrorCode) {
    super(code);
    this.name = 'LocalAccountError';
  }
}

function getLocalStorage(): Storage {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      throw new LocalAccountError('STORAGE_UNAVAILABLE');
    }
    return window.localStorage;
  } catch {
    throw new LocalAccountError('STORAGE_UNAVAILABLE');
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function readAccounts(): StoredLocalAccount[] {
  const storage = getLocalStorage();
  try {
    const raw = storage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is StoredLocalAccount => {
      return (
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.email === 'string' &&
        typeof item.displayName === 'string' &&
        typeof item.createdAt === 'string' &&
        typeof item.salt === 'string' &&
        typeof item.passwordHash === 'string'
      );
    });
  } catch {
    throw new LocalAccountError('STORAGE_UNAVAILABLE');
  }
}

function writeAccounts(accounts: StoredLocalAccount[]): void {
  try {
    getLocalStorage().setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    throw new LocalAccountError('STORAGE_UNAVAILABLE');
  }
}

function encodeBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function decodeBase64(value: string): Uint8Array {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function getCrypto(): Crypto {
  if (
    typeof globalThis.crypto === 'undefined' ||
    !globalThis.crypto.subtle ||
    typeof globalThis.crypto.getRandomValues !== 'function'
  ) {
    throw new LocalAccountError('CRYPTO_UNAVAILABLE');
  }
  return globalThis.crypto;
}

async function derivePasswordHash(password: string, salt: Uint8Array): Promise<Uint8Array> {
  const cryptoApi = getCrypto();
  const key = await cryptoApi.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await cryptoApi.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    key,
    256
  );
  return new Uint8Array(bits);
}

function constantTimeEqual(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index++) {
    difference |= left[index] ^ right[index];
  }
  return difference === 0;
}

function persistSession(email: string): void {
  try {
    const session: LocalAccountSession = {
      email,
      signedInAt: new Date().toISOString(),
    };
    getLocalStorage().setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    throw new LocalAccountError('STORAGE_UNAVAILABLE');
  }
}

function toPublicAccount(account: StoredLocalAccount): LocalAccount {
  return {
    email: account.email,
    displayName: account.displayName,
    createdAt: account.createdAt,
  };
}

/**
 * Restores the remembered on-device account synchronously.
 * The session remains active until the user explicitly signs out.
 */
export function getCurrentLocalAccount(): LocalAccount | null {
  try {
    const storage = getLocalStorage();
    const rawSession = storage.getItem(SESSION_KEY);
    if (!rawSession) return null;
    const session = JSON.parse(rawSession) as Partial<LocalAccountSession>;
    if (typeof session.email !== 'string' || !session.email) return null;
    const account = readAccounts().find((item) => item.email === session.email);
    return account ? toPublicAccount(account) : null;
  } catch {
    return null;
  }
}

export async function registerLocalAccount(input: {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<LocalAccount> {
  const displayName = input.displayName.trim();
  const email = normalizeEmail(input.email);

  if (!displayName) throw new LocalAccountError('MISSING_NAME');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new LocalAccountError('INVALID_EMAIL');
  }
  if (input.password.length < 8) throw new LocalAccountError('WEAK_PASSWORD');
  if (input.password !== input.confirmPassword) {
    throw new LocalAccountError('PASSWORD_MISMATCH');
  }

  const accounts = readAccounts();
  if (accounts.some((account) => account.email === email)) {
    throw new LocalAccountError('ACCOUNT_EXISTS');
  }

  const cryptoApi = getCrypto();
  const salt = cryptoApi.getRandomValues(new Uint8Array(16));
  const passwordHash = await derivePasswordHash(input.password, salt);

  const account: StoredLocalAccount = {
    email,
    displayName,
    createdAt: new Date().toISOString(),
    salt: encodeBase64(salt),
    passwordHash: encodeBase64(passwordHash),
  };

  writeAccounts([...accounts, account]);
  persistSession(email);
  return toPublicAccount(account);
}

export async function loginLocalAccount(
  emailInput: string,
  password: string
): Promise<LocalAccount> {
  const email = normalizeEmail(emailInput);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new LocalAccountError('INVALID_EMAIL');
  }

  const account = readAccounts().find((item) => item.email === email);
  if (!account) throw new LocalAccountError('ACCOUNT_NOT_FOUND');

  const candidateHash = await derivePasswordHash(password, decodeBase64(account.salt));
  const savedHash = decodeBase64(account.passwordHash);
  if (!constantTimeEqual(candidateHash, savedHash)) {
    throw new LocalAccountError('WRONG_PASSWORD');
  }

  persistSession(email);
  return toPublicAccount(account);
}

export function logoutLocalAccount(): void {
  try {
    getLocalStorage().removeItem(SESSION_KEY);
  } catch {
    throw new LocalAccountError('STORAGE_UNAVAILABLE');
  }
}
