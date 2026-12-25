-- ============================================================================
-- Schema D1 per il sito CGV (Comitato Genitori I.T.S. Viganò Merate)
-- Applicare con: wrangler d1 execute cgv-database --file=./schema.sql
-- ============================================================================

-- --------------------------------------------------------
-- AMMINISTRATORI
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
  id            TEXT PRIMARY KEY,
  username      TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'admin',
  is_active     INTEGER NOT NULL DEFAULT 1,
  is_superadmin INTEGER NOT NULL DEFAULT 0,
  must_change_password INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_single_superadmin ON admins(is_superadmin) WHERE is_superadmin = 1;
-- Nomina il superamministratore impostando is_superadmin = 1 su un solo account.

-- --------------------------------------------------------
-- SESSIONI (server-side, ID casuale, invalidabile)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS sessions (
  id           TEXT PRIMARY KEY,
  admin_id     TEXT NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  token_hash   TEXT NOT NULL,
  expires_at   TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  ip           TEXT,
  user_agent   TEXT
);
CREATE INDEX IF NOT EXISTS idx_sessions_admin   ON sessions(admin_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- --------------------------------------------------------
-- IMPOSTAZIONI CHIAVE/VALORE (flessibili: email, social, link, testi)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
  key       TEXT PRIMARY KEY,
  value     TEXT,
  updated_at TEXT NOT NULL
);

-- --------------------------------------------------------
-- CONTENUTI FLESSIBILI (pagine e sezioni personalizzabili)
-- status: published | pending | draft
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS contents (
  id          TEXT PRIMARY KEY,
  type        TEXT NOT NULL,              -- page | section | block
  slug        TEXT NOT NULL,
  title       TEXT NOT NULL,
  body        TEXT,                       -- HTML/markdown
  status      TEXT NOT NULL DEFAULT 'pending',
  version     INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  UNIQUE(type, slug)
);
CREATE INDEX IF NOT EXISTS idx_contents_type_status ON contents(type, status);
CREATE INDEX IF NOT EXISTS idx_contents_slug        ON contents(slug);

-- --------------------------------------------------------
-- PERSONE / REFERENTI (flessibili)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS people (
  id           TEXT PRIMARY KEY,
  role         TEXT NOT NULL,            -- presidente | vicepresidente | ...
  name         TEXT NOT NULL,
  photo_url    TEXT,
  order_index  INTEGER NOT NULL DEFAULT 0,
  is_active    INTEGER NOT NULL DEFAULT 1,
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS people_roles (
  role_key    TEXT PRIMARY KEY,
  label       TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
INSERT OR IGNORE INTO people_roles (role_key, label, order_index, created_at, updated_at) VALUES
  ('presidente', 'Presidente', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('vicepresidente', 'Vicepresidente', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('segretario', 'Segretario', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('referente_mercatino', 'Referente Mercatino Libri', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('referente_dsa_bes', 'Referente DSA e BES', 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('collaboratore', 'Collaboratore del Comitato', 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- --------------------------------------------------------
-- NEWS / ARTICOLI
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS news_articles (
  id           TEXT PRIMARY KEY,
  title        TEXT NOT NULL,
  slug         TEXT NOT NULL UNIQUE,
  category     TEXT NOT NULL,            -- iniziativa | scuola | avviso
  content      TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'pending',
  is_pinned    INTEGER NOT NULL DEFAULT 0,
  published_at TEXT,
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_news_slug      ON news_articles(slug);
CREATE INDEX IF NOT EXISTS idx_news_category  ON news_articles(category);
CREATE INDEX IF NOT EXISTS idx_news_status    ON news_articles(status);

-- --------------------------------------------------------
-- MEDIA (metadati file caricati su R2)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS media (
  id                 TEXT PRIMARY KEY,
  title              TEXT,
  description        TEXT,
  kind               TEXT NOT NULL DEFAULT 'verbale',
  variable_name      TEXT,
  filename           TEXT NOT NULL,
  r2_key             TEXT NOT NULL UNIQUE,
  mime_type          TEXT NOT NULL,
  size               INTEGER NOT NULL,
  uploaded_by_admin_id TEXT REFERENCES admins(id),
  uploaded_at        TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_media_r2_key ON media(r2_key);
CREATE UNIQUE INDEX IF NOT EXISTS idx_media_variable_name ON media(variable_name) WHERE variable_name IS NOT NULL;

-- --------------------------------------------------------
-- LOG OPERAZIONI AMMINISTRATIVE
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_logs (
  id           TEXT PRIMARY KEY,
  admin_id     TEXT REFERENCES admins(id),
  action       TEXT NOT NULL,            -- create | update | delete | publish | login | logout | upload | delete_file | disable_admin
  target_type  TEXT NOT NULL,            -- content | news | media | admin | setting | session
  target_id    TEXT,
  details      TEXT,                     -- JSON
  ip           TEXT,
  created_at   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created ON admin_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_admin_logs_admin   ON admin_logs(admin_id);

-- --------------------------------------------------------
-- RATE LIMITING LOGIN (per IP)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS login_attempts (
  ip           TEXT PRIMARY KEY,
  attempts     INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  updated_at   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_login_attempts_updated ON login_attempts(updated_at);

-- --------------------------------------------------------
-- VERSIONE CACHE PUBBLICA (atomica)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS cache_version (
  id         INTEGER PRIMARY KEY CHECK (id = 1),
  version    INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

-- --------------------------------------------------------
-- LOG BACKUP
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS backups (
  id        TEXT PRIMARY KEY,
  type      TEXT NOT NULL,              -- d1 | r2
  status    TEXT NOT NULL,              -- success | failed
  details   TEXT,
  created_at TEXT NOT NULL
);
