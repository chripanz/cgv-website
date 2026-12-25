-- Security release 1.0.1: invalidate sessions that may have been created with
-- the publicly documented bootstrap credential and require credential rotation.
DELETE FROM sessions;
DELETE FROM login_attempts;
CREATE INDEX IF NOT EXISTS idx_login_attempts_updated ON login_attempts(updated_at);
UPDATE admins
SET must_change_password = 1,
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now');
