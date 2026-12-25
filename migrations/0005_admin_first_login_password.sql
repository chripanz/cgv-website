ALTER TABLE admins ADD COLUMN must_change_password INTEGER NOT NULL DEFAULT 1;
UPDATE admins SET role = 'admin' WHERE role = 'editor';
