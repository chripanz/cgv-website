# Security patch 1.0.1

## Production rollout

1. If any administrator still uses the historical public seed password, reset that account directly through the trusted D1 operator workflow before relying on the admin login. Version 1.0.1 intentionally rejects that password, including when its bcrypt salt differs.
2. Deploy the application and Worker configuration so the new Durable Object class is available: `npm run deploy`.
3. Apply the D1 security migration: `npx wrangler d1 migrations apply cgv-database --remote`.
4. The migration invalidates every current session and sets `must_change_password = 1` for every admin. Each admin with a non-public current password must sign in again and set a new password. The public seed password cannot be used to sign in.
5. Confirm the deployment has the `CGV_CACHE_PUBLISHER` Durable Object binding and that public pages load the current snapshot. Local development uses local bindings; remote bindings require the explicit `CGV_USE_REMOTE_BINDINGS=1` opt-in.

The D1 step is intentionally separate from Worker deployment because it has an operator-visible impact: all admins are signed out and required to rotate credentials. Do not apply it to a different D1 environment by mistake.

## Backup status

The previous six-hour cron had no `scheduled` handler. Its trigger was removed, and the README no longer claims automatic backups. The backup helpers exclude password hashes, sessions, login attempts, and admin logs, but automatic backup and restore are not configured in this release.

## Content rendering change

Public editorial content and the news preview render stored HTML as plain text. This closes the execution sink without introducing an unverified HTML parser into the Workers runtime. Rich HTML formatting is therefore not displayed in this release; the editor remains available, but new content will render as text until a maintained server-side sanitizer or structured-content format is adopted.

## Local secret artifacts

Build lifecycle scripts remove generated `.env*` copies from `.next/standalone` and `.open-next/server-functions` before those outputs are used as deployment artifacts. They do not remove or read the source `.env` file. Delete any previously shared or synced tooling dumps that contain credentials and rotate any credentials that were exposed there.
