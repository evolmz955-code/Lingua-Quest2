import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface StoredAccountRecord {
  uid: string;
  email: string;
  displayName: string;
  passwordHash: string;
  tokenVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface PublicAccountUser {
  uid: string;
  email: string;
  displayName: string | null;
}

export interface SessionTokenPayload {
  uid: string;
  tv: number;
  iat: number;
  exp: number;
}

export class AccountServiceError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const SESSION_COOKIE_NAME = 'lq_session';
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

export function normalizeAccountEmail(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase();
}

export function isValidAccountEmail(email: string): boolean {
  if (!email || email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function normalizeDisplayName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 60);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex || !/^[0-9a-f]+$/i.test(expectedHex)) return false;
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const actualBuf = crypto.scryptSync(password, salt, expectedBuf.length);
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function signTokenPayload(encodedPayload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(encodedPayload).digest('base64url');
}

export function createSessionToken(
  uid: string,
  tokenVersion: number,
  secret: string,
  ttlSeconds = SESSION_TTL_SECONDS
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SessionTokenPayload = {
    uid,
    tv: tokenVersion,
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  const signature = signTokenPayload(encoded, secret);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string, secret: string): SessionTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;
  const encoded = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encoded || !providedSig || providedSig.includes('.')) return null;

  const expectedSig = signTokenPayload(encoded, secret);
  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as unknown;
    if (!decoded || typeof decoded !== 'object') return null;
    const obj = decoded as Record<string, unknown>;
    if (
      typeof obj.uid !== 'string' ||
      typeof obj.tv !== 'number' ||
      typeof obj.exp !== 'number' ||
      typeof obj.iat !== 'number'
    ) {
      return null;
    }
    const nowSec = Math.floor(Date.now() / 1000);
    if (obj.exp <= nowSec) return null;
    return {
      uid: obj.uid,
      tv: obj.tv,
      iat: obj.iat,
      exp: obj.exp,
    };
  } catch {
    return null;
  }
}

export function extractCookieValue(cookieHeader: string | undefined, name: string): string {
  if (!cookieHeader || typeof cookieHeader !== 'string') return '';
  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key !== name) continue;
    const val = part.slice(eqIdx + 1).trim();
    try {
      return decodeURIComponent(val);
    } catch {
      return val;
    }
  }
  return '';
}

export function extractBearerToken(authHeader: string | undefined): string {
  if (!authHeader || typeof authHeader !== 'string') return '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  return match ? match[1].trim() : '';
}

export function toPublicUser(record: StoredAccountRecord): PublicAccountUser {
  return {
    uid: record.uid,
    email: record.email,
    displayName: record.displayName || null,
  };
}

export function resolveSafeStoreFile(baseDir: string, fileName = 'accounts.json'): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedFile = path.resolve(resolvedBase, path.basename(fileName));
  if (!resolvedFile.startsWith(resolvedBase + path.sep)) {
    throw new Error('Invalid account store path.');
  }
  return resolvedFile;
}

export function resolveSafeUserDataFile(baseDir: string, uid: string): string {
  const cleanUid = typeof uid === 'string' ? uid.trim() : '';
  if (!/^[a-zA-Z0-9_-]{3,80}$/.test(cleanUid)) {
    throw new AccountServiceError(400, 'auth/invalid-uid', 'شناسه کاربر معتبر نیست.');
  }
  const userDataDir = path.resolve(baseDir, 'user-data');
  const resolvedFile = path.resolve(userDataDir, `${cleanUid}.json`);
  if (!resolvedFile.startsWith(userDataDir + path.sep)) {
    throw new AccountServiceError(400, 'auth/invalid-uid', 'مسیر ذخیره‌سازی کاربر معتبر نیست.');
  }
  return resolvedFile;
}

export interface AccountService {
  register: (input: {
    email: unknown;
    password: unknown;
    displayName?: unknown;
  }) => { user: PublicAccountUser; token: string };
  login: (input: {
    email: unknown;
    password: unknown;
  }) => { user: PublicAccountUser; token: string };
  authenticateToken: (token: string) => PublicAccountUser | null;
  updateProfile: (input: {
    uid: string;
    displayName: unknown;
  }) => { user: PublicAccountUser };
  changePassword: (input: {
    uid: string;
    currentPassword: unknown;
    newPassword: unknown;
  }) => { user: PublicAccountUser; token: string };
  getUserData: (uid: string) => Record<string, unknown> | null;
  saveUserData: (
    uid: string,
    payload: unknown
  ) => { updatedAt: string; data: Record<string, unknown> };
}

export function createAccountService(options?: {
  dataDir?: string;
  sessionSecret?: string;
}): AccountService {
  const dataDir = path.resolve(
    options?.dataDir || process.env.LQ_DATA_DIR?.trim() || path.join(process.cwd(), '.data')
  );
  const storeFile = resolveSafeStoreFile(dataDir, 'accounts.json');
  const sessionSecret =
    options?.sessionSecret?.trim() ||
    process.env.AUTH_SESSION_SECRET?.trim() ||
    crypto.randomBytes(32).toString('hex');

  const readAll = (): StoredAccountRecord[] => {
    try {
      if (!fs.existsSync(storeFile)) return [];
      const raw = fs.readFileSync(storeFile, 'utf8');
      if (!raw.trim()) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item): item is StoredAccountRecord =>
          Boolean(
            item &&
              typeof item === 'object' &&
              typeof (item as StoredAccountRecord).uid === 'string' &&
              typeof (item as StoredAccountRecord).email === 'string' &&
              typeof (item as StoredAccountRecord).passwordHash === 'string' &&
              typeof (item as StoredAccountRecord).tokenVersion === 'number'
          )
      );
    } catch {
      return [];
    }
  };

  const writeAll = (records: StoredAccountRecord[]): void => {
    fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
    const tmpFile = `${storeFile}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(records, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpFile, storeFile);
  };

  return {
    register({ email: rawEmail, password: rawPassword, displayName: rawName }) {
      const email = normalizeAccountEmail(rawEmail);
      if (!isValidAccountEmail(email)) {
        throw new AccountServiceError(400, 'auth/invalid-email', 'آدرس ایمیل معتبر نیست.');
      }
      if (typeof rawPassword !== 'string' || rawPassword.length < 6 || rawPassword.length > 128) {
        throw new AccountServiceError(
          400,
          'auth/weak-password',
          'رمز عبور باید بین ۶ تا ۱۲۸ کاراکتر باشد.'
        );
      }

      const accounts = readAll();
      if (accounts.some((acc) => acc.email === email)) {
        throw new AccountServiceError(
          409,
          'auth/email-already-in-use',
          'این ایمیل قبلاً ثبت شده است. وارد حساب شو.'
        );
      }

      const nowIso = new Date().toISOString();
      const record: StoredAccountRecord = {
        uid: `lq_${crypto.randomUUID()}`,
        email,
        displayName: normalizeDisplayName(rawName),
        passwordHash: hashPassword(rawPassword),
        tokenVersion: 1,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      accounts.push(record);
      writeAll(accounts);

      const token = createSessionToken(record.uid, record.tokenVersion, sessionSecret);
      return { user: toPublicUser(record), token };
    },

    login({ email: rawEmail, password: rawPassword }) {
      const email = normalizeAccountEmail(rawEmail);
      if (!isValidAccountEmail(email) || typeof rawPassword !== 'string' || !rawPassword) {
        throw new AccountServiceError(
          401,
          'auth/invalid-credential',
          'ایمیل یا رمز عبور اشتباه است.'
        );
      }
      const accounts = readAll();
      const record = accounts.find((acc) => acc.email === email);
      if (!record || !verifyPassword(rawPassword, record.passwordHash)) {
        throw new AccountServiceError(
          401,
          'auth/invalid-credential',
          'ایمیل یا رمز عبور اشتباه است.'
        );
      }
      const token = createSessionToken(record.uid, record.tokenVersion, sessionSecret);
      return { user: toPublicUser(record), token };
    },

    authenticateToken(token: string) {
      const payload = verifySessionToken(token, sessionSecret);
      if (!payload) return null;
      const accounts = readAll();
      const record = accounts.find((acc) => acc.uid === payload.uid);
      if (!record || record.tokenVersion !== payload.tv) return null;
      return toPublicUser(record);
    },

    updateProfile({ uid, displayName: rawName }) {
      const cleanName = normalizeDisplayName(rawName);
      if (!cleanName) {
        throw new AccountServiceError(400, 'auth/invalid-name', 'نام نمایشی معتبر وارد کن.');
      }
      const accounts = readAll();
      const idx = accounts.findIndex((acc) => acc.uid === uid);
      if (idx < 0) {
        throw new AccountServiceError(401, 'auth/unauthorized', 'نشست کاربری معتبر نیست.');
      }
      accounts[idx] = {
        ...accounts[idx],
        displayName: cleanName,
        updatedAt: new Date().toISOString(),
      };
      writeAll(accounts);
      return { user: toPublicUser(accounts[idx]) };
    },

    changePassword({ uid, currentPassword, newPassword }) {
      if (typeof currentPassword !== 'string' || !currentPassword) {
        throw new AccountServiceError(
          400,
          'auth/wrong-password',
          'رمز عبور فعلی را وارد کن.'
        );
      }
      if (typeof newPassword !== 'string' || newPassword.length < 6 || newPassword.length > 128) {
        throw new AccountServiceError(
          400,
          'auth/weak-password',
          'رمز عبور جدید باید بین ۶ تا ۱۲۸ کاراکتر باشد.'
        );
      }
      const accounts = readAll();
      const idx = accounts.findIndex((acc) => acc.uid === uid);
      if (idx < 0) {
        throw new AccountServiceError(401, 'auth/unauthorized', 'نشست کاربری معتبر نیست.');
      }
      const existing = accounts[idx];
      if (!verifyPassword(currentPassword, existing.passwordHash)) {
        throw new AccountServiceError(
          401,
          'auth/wrong-password',
          'رمز عبور فعلی درست نیست.'
        );
      }
      const nextVersion = existing.tokenVersion + 1;
      accounts[idx] = {
        ...existing,
        passwordHash: hashPassword(newPassword),
        tokenVersion: nextVersion,
        updatedAt: new Date().toISOString(),
      };
      writeAll(accounts);
      const token = createSessionToken(existing.uid, nextVersion, sessionSecret);
      return { user: toPublicUser(accounts[idx]), token };
    },

    getUserData(uid: string) {
      const accounts = readAll();
      if (!accounts.some((acc) => acc.uid === uid)) {
        throw new AccountServiceError(401, 'auth/unauthorized', 'نشست کاربری معتبر نیست.');
      }
      const userFile = resolveSafeUserDataFile(dataDir, uid);
      try {
        if (!fs.existsSync(userFile)) return null;
        const raw = fs.readFileSync(userFile, 'utf8');
        if (!raw.trim()) return null;
        const parsed = JSON.parse(raw) as unknown;
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
        return parsed as Record<string, unknown>;
      } catch {
        return null;
      }
    },

    saveUserData(uid: string, payload: unknown) {
      const accounts = readAll();
      if (!accounts.some((acc) => acc.uid === uid)) {
        throw new AccountServiceError(401, 'auth/unauthorized', 'نشست کاربری معتبر نیست.');
      }
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        throw new AccountServiceError(400, 'auth/invalid-data', 'ساختار اطلاعات حساب معتبر نیست.');
      }
      const updatedAt = new Date().toISOString();
      const record: Record<string, unknown> = {
        ...(payload as Record<string, unknown>),
        version: 1,
        updatedAt,
      };
      const serialized = JSON.stringify(record);
      if (Buffer.byteLength(serialized, 'utf8') > 12 * 1024 * 1024) {
        throw new AccountServiceError(413, 'auth/data-too-large', 'حجم اطلاعات حساب از حد مجاز بیشتر است.');
      }
      const userFile = resolveSafeUserDataFile(dataDir, uid);
      const userDir = path.dirname(userFile);
      fs.mkdirSync(userDir, { recursive: true, mode: 0o700 });
      const tmpFile = `${userFile}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
      fs.writeFileSync(tmpFile, serialized, { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(tmpFile, userFile);
      return { updatedAt, data: record };
    },
  };
}
