# Account sign-in setup

Lingua Quest includes built-in email and password account authentication handled directly by the app's Express backend (`server.ts` and `server/auth.ts`), without requiring Firebase or external authentication keys. Sign-in is optional: guests can continue using the app without creating an account.

## How it works

- **No extra configuration required on web**: Registration, sign-in, display name updates, password changes, and sign-out work immediately against `/api/auth/*`.
- **Password & session security**: Passwords are salted per user and hashed with Node's `crypto.scryptSync`, verified with `crypto.timingSafeEqual`, and backed by HMAC-SHA256 signed `HttpOnly` session cookies (`SameSite=None; Secure; Partitioned`) with server-side token version revocation on password change.
- **Account storage**: Registered accounts are stored locally on the server in `.data/accounts.json` (excluded from git via `.gitignore`). Set `AUTH_SESSION_SECRET` in production deployments so sessions survive server restarts.

## Session behavior

Sessions last 30 days via an `HttpOnly` cookie on the web app. Changing a user's password increments their server-side token version and invalidates prior sessions. On native Capacitor builds (Android APK), configure your deployed server URL in **Settings → AI Server URL** so account requests reach your backend.

## Existing learning progress

Learning progress continues to be stored locally on the device. Signing in or signing out does not delete or reset local progress.
