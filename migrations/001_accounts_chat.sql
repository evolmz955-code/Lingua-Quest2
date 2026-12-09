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
