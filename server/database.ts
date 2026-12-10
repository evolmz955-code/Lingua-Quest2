import postgres from 'postgres';
import { compare, hash } from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';

const databaseUrl = process.env.DATABASE_URL?.trim();
const db = databaseUrl ? postgres(databaseUrl, { prepare: false, max: 5, idle_timeout: 20, connect_timeout: 10 }) : null;

export interface PublicUser { id: string; email: string; displayName: string; createdAt: string; }
type UserRow = { id: string | number | bigint; email: string; display_name: string; created_at: Date | string; };
const SESSION_COOKIE = 'lq_session';
const SESSION_SECONDS = 7 * 24 * 60 * 60;

export function isDatabaseConfigured(): boolean { return db !== null; }
export async function closeDatabase(): Promise<void> {
  if (db) await db.end({ timeout: 5 });
}
function requireDb() {
  if (!db) {
    const error = new Error('ورود و ذخیرهٔ آنلاین به دیتابیس نیاز دارد؛ سرور هنوز DATABASE_URL ندارد.');
    (error as Error & { code?: string }).code = 'DB_NOT_CONFIGURED';
    throw error;
  }
  return db;
}
export async function initializeDatabase(): Promise<void> {
  const sql = requireDb();
  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS lq_users (
      id BIGSERIAL PRIMARY KEY, email TEXT NOT NULL, display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS lq_users_email_lower_unique ON lq_users (LOWER(email));
    CREATE TABLE IF NOT EXISTS lq_sessions (
      token_hash TEXT PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES lq_users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), expires_at TIMESTAMPTZ NOT NULL
    );
    CREATE INDEX IF NOT EXISTS lq_sessions_user_idx ON lq_sessions(user_id);
    CREATE INDEX IF NOT EXISTS lq_sessions_expires_idx ON lq_sessions(expires_at);
    CREATE TABLE IF NOT EXISTS lq_chat_conversations (
      id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES lq_users(id) ON DELETE CASCADE,
      title TEXT NOT NULL DEFAULT '', scenario TEXT NOT NULL DEFAULT '', cefr_level TEXT NOT NULL DEFAULT 'A2',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS lq_chat_user_updated_idx ON lq_chat_conversations(user_id, updated_at DESC);
    CREATE TABLE IF NOT EXISTS lq_chat_messages (
      id BIGSERIAL PRIMARY KEY, conversation_id BIGINT NOT NULL REFERENCES lq_chat_conversations(id) ON DELETE CASCADE,
      sender TEXT NOT NULL CHECK (sender IN ('user','assistant')), text_es TEXT NOT NULL,
      text_fa TEXT NOT NULL DEFAULT '', quick_tip_fa TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS lq_chat_messages_conversation_idx ON lq_chat_messages(conversation_id, id);
    CREATE TABLE IF NOT EXISTS lq_user_state (
      user_id BIGINT PRIMARY KEY REFERENCES lq_users(id) ON DELETE CASCADE,
      state_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}
function digestToken(token: string): string { return createHash('sha256').update(token).digest('hex'); }
function readCookie(request: Request): string | null {
  for (const part of (request.headers.cookie || '').split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0 || part.slice(0, separator).trim() !== SESSION_COOKIE) continue;
    try {
      const token = decodeURIComponent(part.slice(separator + 1).trim());
      return /^[A-Za-z0-9_-]{32,128}$/.test(token) ? token : null;
    } catch {
      return null;
    }
  }
  return null;
}
export function setSessionCookie(response: Response, token: string): void {
  const secure = process.env.NODE_ENV === 'production';
  response.setHeader('Set-Cookie', [`${SESSION_COOKIE}=${encodeURIComponent(token)}`, 'Path=/', 'HttpOnly', secure ? 'SameSite=None' : 'SameSite=Lax', `Max-Age=${SESSION_SECONDS}`, ...(secure ? ['Secure'] : [])].join('; '));
}
export function clearSessionCookie(response: Response): void {
  const secure = process.env.NODE_ENV === 'production';
  response.setHeader('Set-Cookie', [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', secure ? 'SameSite=None' : 'SameSite=Lax', 'Max-Age=0', ...(secure ? ['Secure'] : [])].join('; '));
}
async function createSession(userId: string): Promise<string> {
  const sql = requireDb();
  const token = randomBytes(32).toString('base64url');
  await sql`INSERT INTO lq_sessions (token_hash,user_id,expires_at) VALUES (${digestToken(token)},${userId},NOW()+INTERVAL '7 days')`;
  return token;
}
function toPublicUser(row: UserRow): PublicUser {
  return { id: String(row.id), email: row.email, displayName: row.display_name, createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at) };
}
export async function registerAccount(emailValue: unknown, passwordValue: unknown, nameValue: unknown): Promise<{user:PublicUser;token:string}> {
  const sql=requireDb();
  const email=typeof emailValue==='string'?emailValue.trim().toLowerCase():'';
  const password=typeof passwordValue==='string'?passwordValue:'';
  const displayName=typeof nameValue==='string'?nameValue.trim().slice(0,80):'';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254) throw new Error('آدرس ایمیل معتبر نیست.');
  if(password.length<10||password.length>200) throw new Error('رمز عبور باید حداقل ۱۰ نویسه داشته باشد.');
  if(displayName.length<2) throw new Error('نام نمایشی باید حداقل دو نویسه داشته باشد.');
  const passwordHash=await hash(password,12);
  let rows;
  try { rows=await sql`INSERT INTO lq_users(email,display_name,password_hash) VALUES(${email},${displayName},${passwordHash}) RETURNING id,email,display_name,created_at`; }
  catch(error) {
    if((error as {code?:string}|null)?.code==='23505') {const duplicate=new Error('این ایمیل قبلاً ثبت شده است.');(duplicate as Error & {code?:string}).code='EMAIL_IN_USE';throw duplicate;}
    throw error;
  }
  const user=toPublicUser(rows[0] as unknown as UserRow);
  return {user,token:await createSession(user.id)};
}
export async function loginAccount(emailValue: unknown,passwordValue: unknown):Promise<{user:PublicUser;token:string}> {
  const sql=requireDb();
  const email=typeof emailValue==='string'?emailValue.trim().toLowerCase():'';
  const password=typeof passwordValue==='string'?passwordValue:'';
  if(!email||!password) throw new Error('ایمیل و رمز عبور را وارد کن.');
  const rows=await sql`SELECT id,email,display_name,created_at,password_hash FROM lq_users WHERE LOWER(email)=${email} LIMIT 1`;
  const row=rows[0] as unknown as (UserRow & {password_hash:string})|undefined;
  if(!row||!(await compare(password,row.password_hash))) throw new Error('ایمیل یا رمز عبور درست نیست.');
  const user=toPublicUser(row);
  return {user,token:await createSession(user.id)};
}
export async function getCurrentUser(request:Request):Promise<PublicUser|null> {
  if(!db) return null;
  const token=readCookie(request);if(!token)return null;
  const sql=requireDb();
  const rows=await sql`SELECT u.id,u.email,u.display_name,u.created_at FROM lq_sessions s JOIN lq_users u ON u.id=s.user_id WHERE s.token_hash=${digestToken(token)} AND s.expires_at>NOW() LIMIT 1`;
  const row=rows[0] as unknown as UserRow|undefined;
  return row?toPublicUser(row):null;
}
export async function deleteCurrentSession(request:Request):Promise<void> {
  if(!db)return;const token=readCookie(request);if(token)await requireDb()`DELETE FROM lq_sessions WHERE token_hash=${digestToken(token)}`;
}
export async function persistChatTurn(params:{
  userId:string;conversationId?:string|null;scenario:string;level:string;userMessage:string;
  assistant:{replyEs:string;replyFa?:string;quickTipFa?:string};
}):Promise<string> {
  const sql=requireDb();let conversationId:string|null=null;
  if(params.conversationId&&/^\d+$/.test(params.conversationId)) {
    const found=await sql`SELECT id FROM lq_chat_conversations WHERE id=${params.conversationId} AND user_id=${params.userId} LIMIT 1`;
    if(found[0])conversationId=String(found[0].id);
  }
  if(!conversationId) {
    const created=await sql`INSERT INTO lq_chat_conversations(user_id,title,scenario,cefr_level) VALUES(${params.userId},${params.userMessage.slice(0,72)},${params.scenario.slice(0,200)},${params.level.slice(0,4)}) RETURNING id`;
    conversationId=String(created[0].id);
  } else {
    await sql`UPDATE lq_chat_conversations SET updated_at=NOW() WHERE id=${conversationId} AND user_id=${params.userId}`;
  }
  await sql`INSERT INTO lq_chat_messages(conversation_id,sender,text_es) VALUES(${conversationId},'user',${params.userMessage.slice(0,10000)})`;
  await sql`INSERT INTO lq_chat_messages(conversation_id,sender,text_es,text_fa,quick_tip_fa) VALUES(${conversationId},'assistant',${params.assistant.replyEs.slice(0,10000)},${(params.assistant.replyFa||'').slice(0,10000)},${(params.assistant.quickTipFa||'').slice(0,3000)})`;
  return conversationId;
}
export async function listUserConversations(userId:string):Promise<Array<{id:string;title:string;scenario:string;level:string;updatedAt:string}>> {
  const sql=requireDb();const rows=await sql`SELECT id,title,scenario,cefr_level,updated_at FROM lq_chat_conversations WHERE user_id=${userId} ORDER BY updated_at DESC LIMIT 50`;
  return rows.map((row)=>({id:String(row.id),title:String(row.title||''),scenario:String(row.scenario||''),level:String(row.cefr_level||'A2'),updatedAt:new Date(row.updated_at).toISOString()}));
}

export async function getUserState(userId:string):Promise<unknown|null> {
  const sql=requireDb();
  const rows=await sql`SELECT state_json FROM lq_user_state WHERE user_id=${userId} LIMIT 1`;
  return rows[0] ? rows[0].state_json : null;
}
export async function saveUserState(userId:string,stateValue:unknown):Promise<void> {
  const sql=requireDb();
  if(!stateValue || typeof stateValue!=='object' || Array.isArray(stateValue)) throw new Error('ساختار اطلاعات یادگیری معتبر نیست.');
  const serialized=JSON.stringify(stateValue);
  if(serialized.length>1_500_000) throw new Error('حجم اطلاعات همگام‌سازی بیش از حد مجاز است.');
  const parsed=JSON.parse(serialized);
  await sql`
    INSERT INTO lq_user_state(user_id,state_json,updated_at)
    VALUES(${userId},${sql.json(parsed)},NOW())
    ON CONFLICT(user_id) DO UPDATE SET state_json=EXCLUDED.state_json,updated_at=NOW()
  `;
}

export async function getUserConversationHistory(userId:string,conversationId:string):Promise<{conversationId:string;messages:Array<{sender:'user'|'assistant';textEs:string;textFa:string;quickTipFa:string}>}|null> {
  const sql=requireDb();const owned=await sql`SELECT id FROM lq_chat_conversations WHERE id=${conversationId} AND user_id=${userId} LIMIT 1`;if(!owned[0])return null;
  const rows=await sql`SELECT sender,text_es,text_fa,quick_tip_fa FROM lq_chat_messages WHERE conversation_id=${conversationId} ORDER BY id ASC LIMIT 300`;
  return {conversationId,messages:rows.map((row)=>({sender:row.sender as 'user'|'assistant',textEs:String(row.text_es||''),textFa:String(row.text_fa||''),quickTipFa:String(row.quick_tip_fa||'')}))};
}
