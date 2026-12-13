-- Red Hood Hit List — D1 schema. Safe to run more than once.

CREATE TABLE IF NOT EXISTS users (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  username       TEXT    NOT NULL,                 -- as typed (display)
  username_lower TEXT    NOT NULL UNIQUE,          -- lowercase copy: enforces "no reusing usernames"
  password_hash  TEXT    NOT NULL,                 -- pbkdf2$iterations$salt$hash
  created_at     INTEGER NOT NULL,
  last_login     INTEGER
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,                     -- SHA-256 of the cookie token (raw token is never stored)
  user_id    INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_exp  ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS saves (
  user_id    INTEGER PRIMARY KEY,                  -- exactly one save per account
  data       TEXT    NOT NULL,                     -- the game's save JSON
  rev        INTEGER NOT NULL DEFAULT 1,           -- bumps on every write (detects two-device conflicts)
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_limits (
  key      TEXT PRIMARY KEY,
  count    INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS feedback (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, username TEXT, note TEXT NOT NULL, created_at INTEGER NOT NULL, name TEXT, kind TEXT, rating INTEGER);
