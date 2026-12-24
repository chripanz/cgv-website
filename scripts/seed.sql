-- ============================================================================
-- Seed dati default per il database D1 del CGV
-- Eseguire con: npx wrangler d1 execute cgv-database --file=./scripts/seed.sql --remote
-- ============================================================================

-- Timestamp di riferimento per tutte le righe inserite
-- (sostituire con la data/ora desiderata se necessario)
-- 2026-12-22T00:00:00.000Z

-- --------------------------------------------------------
-- 1. AMMINISTRATORE PREDEFINITO
-- username: admin | password: cgv_admin_2026 (cambiare al primo accesso)
-- --------------------------------------------------------
INSERT OR IGNORE INTO admins (id, username, password_hash, role, is_active, created_at, updated_at)
VALUES (
  '4b9d87ad-d19e-41c7-9a63-0123355a9ec6',
  'admin',
  '$2b$10$itn7k4fb15c1JudaMyKjPuyfC79ppjS3cU.yqdMzKfhPb3IRJ/MR2',
  'admin',
  1,
  '2026-12-22T00:00:00.000Z',
  '2026-12-22T00:00:00.000Z'
);

-- --------------------------------------------------------
-- 2. IMPOSTAZIONI CHIAVE/VALORE (modificabili da admin)
-- --------------------------------------------------------
INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES
  ('cgv_site_name', 'CGV - Comitato Genitori I.T.S. Viganò Merate', '2026-12-22T00:00:00.000Z'),
  ('cgv_email', 'cgviganomerate@gmail.com', '2026-12-22T00:00:00.000Z'),
  ('cgv_address', 'I.T.S. Francesco Viganò - Merate', '2026-12-22T00:00:00.000Z'),
  ('social_facebook', '', '2026-12-22T00:00:00.000Z'),
  ('social_instagram', '', '2026-12-22T00:00:00.000Z'),
  ('scuola_calendario_url', '', '2026-12-22T00:00:00.000Z'),
  ('scuola_orario_url', '', '2026-12-22T00:00:00.000Z'),
  ('mercatino_link_calendario', '', '2026-12-22T00:00:00.000Z'),
  ('libri_link_listini', '', '2026-12-22T00:00:00.000Z');

-- --------------------------------------------------------
-- 3. CONTENUTI (pagine e sezioni, stato: published)
-- --------------------------------------------------------
INSERT OR IGNORE INTO contents (id, type, slug, title, body, status, version, created_at, updated_at) VALUES
  ('348e769c-58d3-426b-93b2-b036537acf8a', 'page', 'chi-siamo', 'Chi Siamo', NULL, 'published', 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('b550b5dd-dbbb-4b7a-93a2-edd4431affde', 'section', 'verbali', 'Verbali delle Assemblee', NULL, 'published', 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('7a6b8b7a-4161-4078-b1f2-8b92ac4d2e03', 'section', 'cdi', 'Consiglio di Istituto (CDI)', NULL, 'published', 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('a23ec67f-7d23-4786-a506-e66d09bfd3e6', 'page', 'contatti', 'Contatti', NULL, 'published', 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('1557f57f-a138-4f03-8c29-d340f10f405c', 'section', 'mercatino', 'Mercatino Libri Usati', NULL, 'published', 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('42d34723-5eba-4d05-b623-b6ee9fb52dfb', 'section', 'dsa-bes', 'DSA e BES', NULL, 'published', 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('73e93142-bc1c-4e32-bdba-9f5e4d0d9081', 'section', 'registro-elettronico', 'Registro Elettronico', NULL, 'published', 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('26ddfcd4-3b77-49b8-84fe-f627ed6158dc', 'section', 'rappresentante-di-classe', 'Rappresentante di Classe', NULL, 'published', 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('5faf748f-6b9d-4b31-91ac-c4aa856865d4', 'section', 'libri-di-testo', 'Libri di Testo', NULL, 'published', 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z');

-- --------------------------------------------------------
-- 4. PERSONE / REFERENTI
-- --------------------------------------------------------
INSERT OR IGNORE INTO people (id, role, name, order_index, is_active, created_at, updated_at) VALUES
  ('ef928ea7-aa2d-4027-871b-4f87147ccef3', 'presidente', '[Nome e Cognome]', 0, 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('332bf098-f137-48cc-9e3b-59a5732bd597', 'vicepresidente', '[Nome e Cognome]', 1, 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('7dba8205-7dbe-4e3f-827a-1ec511f231f6', 'segretario', '[Nome e Cognome]', 2, 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('33f02743-70f1-48f9-a15c-71a3a311bffe', 'referente_mercatino', '[Nomi e Cognomi]', 3, 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('17be6dfe-cc42-4b28-aba8-e3b38decf813', 'referente_dsa_bes', '[Nome e Cognome]', 4, 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z'),
  ('4c52d346-d577-4836-9816-1726f07f85f5', 'rappresentante_cdi', '[Nomi e Cognomi dei 4 rappresentanti]', 5, 1, '2026-12-22T00:00:00.000Z', '2026-12-22T00:00:00.000Z');

-- --------------------------------------------------------
-- Fine seed
-- --------------------------------------------------------
-- Dopo l'esecuzione, ricostruire la cache pubblica dal pannello
-- amministratore (pulsante "Ricostruisci cache") oppure tramite:
--   npx wrangler dev  (poi accedere a /admin e cliccare Ricostruisci cache)
-- ============================================================================
