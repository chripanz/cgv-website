ALTER TABLE people ADD COLUMN photo_url TEXT;
ALTER TABLE media ADD COLUMN kind TEXT NOT NULL DEFAULT 'verbale';
ALTER TABLE media ADD COLUMN variable_name TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_media_variable_name ON media(variable_name) WHERE variable_name IS NOT NULL;
ALTER TABLE admins ADD COLUMN is_superadmin INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_single_superadmin ON admins(is_superadmin) WHERE is_superadmin = 1;
-- Dopo la migrazione: UPDATE admins SET is_superadmin = 1 WHERE username = 'username_scelto';

CREATE TABLE IF NOT EXISTS people_roles (
  role_key TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO people_roles (role_key, label, order_index, created_at, updated_at) VALUES
  ('presidente', 'Presidente', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('vicepresidente', 'Vicepresidente', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('segretario', 'Segretario', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('referente_mercatino', 'Referente Mercatino Libri', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('referente_dsa_bes', 'Referente DSA e BES', 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('collaboratore', 'Collaboratore del Comitato', 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
