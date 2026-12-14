# Account sign-in setup

Lingua Quest uses Firebase Authentication for real email/password accounts. The sign-in is optional: guests can continue using the app without creating an account.

## One-time Firebase setup

1. Create or open a Firebase project at https://console.firebase.google.com/.
2. In **Project settings → General**, add a Web App and copy its Web App configuration.
3. In **Authentication → Sign-in method**, enable **Email/Password**.
4. In **Authentication → Settings → Authorized domains**, add the deployed app domain (for example, its `run.app` host) and any custom domain you use.
5. Add these values to the app's build-time environment variables in AI Studio or the deployment pipeline:

   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_APP_ID`

6. Rebuild and redeploy the app.

The Firebase Web API key and other Web App config values are public client configuration. **Do not put a Firebase service-account private key in the frontend or in any `VITE_*` variable.**

## Session behavior

Firebase Auth uses local persistence: it prefers IndexedDB and falls back to browser local storage. Once a user signs in, Firebase restores the session when the app is opened again. The user only needs to sign in again after explicitly signing out, clearing app/browser storage, or when Firebase invalidates the session (for example, after a security-related account change).

## Existing learning progress

The current app continues to store learning progress locally on the device. Adding account sign-in does not delete or reset local progress. Cross-device backup/synchronization is not part of this sign-in change yet.
