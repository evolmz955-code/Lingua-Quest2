# Lingua Quest

A multilingual Spanish-learning app with Persian-first lessons, practice games,
Castilian Spanish conversations, and an audio studio.

## Features
- Persian, English and Spanish UI.
- Vocabulary, grammar, verb conjugation, stories, games and a personal library.
- AI tutor with CEFR level and role-play scenarios.
- Online TTS and live voice require a deployed server with a server-side Gemini key.
- Android offline speech uses PocketTTS Lola (female, es-ES), downloaded once to the device.

## Android build
The Capacitor Android shell is generated in CI. The integration branch builds a debug APK
and uploads it as a GitHub Actions artifact. The APK does not contain API secrets or
the 121 MB speech model. On first use, download the model from Audio Studio settings.

## Run locally

1. Copy `.env.example` to `.env` and set `GEMINI_API_KEY`; add `DATABASE_URL` to enable accounts and cloud history.
2. Install dependencies with `npm install`.
3. Build the client with `npm run build`.
4. Start the server with `npm start`.

In production, set environment variables in the hosting provider rather than storing secrets in Git. The same Node server serves the built web app and its `/api` and `/ws` endpoints. A Docker image can be built from the repository root with `docker build -t lingua-quest2 .`.

## Server setup
Set `GEMINI_API_KEY` and `CORS_ORIGINS` on the server. Add the deployed web origin to `CORS_ORIGINS` when hosting the browser app on a separate origin. Android WebView origin is
`https://localhost`. Set `DATABASE_URL` to enable registration, sign-in and cloud chat
history. On server startup, Lingua Quest creates its account and chat tables in PostgreSQL. Set `PORT` if your host does not provide it automatically.
Passwords are bcrypt-hashed. Browser sessions use random HttpOnly cookies and hashed
session identifiers in the database.
When deploying behind a trusted reverse proxy, set `TRUST_PROXY=true` (or `1`) so API rate limits use the forwarded client IP; keep it `false` for direct/local deployments.

The Android live voice feature needs microphone access and an internet connection to the deployed Gemini Live server. Capacitor handles the runtime permission prompt; the Android build adds the required audio permissions.

## Deploying the API on Render

The repository includes a `render.yaml` Blueprint for a separate Docker Web Service. The existing
`Lingua-Quest2` Static Site can remain unchanged.

1. In Render, create a Blueprint from this repository and select
   `feature/integrated-android-offline-tts`.
2. Set `GEMINI_API_KEY` as a secret in the Render dashboard. Do not commit it.
3. Set `DATABASE_URL` to a persistent PostgreSQL connection string. Do not use Render's
   Free Postgres for long-term learning history: Render documents that Free Postgres expires
   after 30 days. A Free Web Service also spins down after 15 minutes without traffic, so it
   is suitable for testing rather than always-on production.
4. Add the exact public frontend origin to `CORS_ORIGINS` when it is on a different host.
   The blueprint includes the current `https://lingua-quest2.onrender.com` Static Site origin.
5. Copy the deployed Web Service URL into Lingua Quest's **AI server connection** setting
   (available in the mobile settings menu and Audio Studio), then use **Test connection**.

The Blueprint deliberately does not create a database or set an API key automatically.
These resources and secrets must be supplied by the owner. See [Render free-instance
limitations](https://render.com/docs/free) before choosing a plan.

## Environment
Copy `.env.example` and configure server-side variables only. Never put Gemini API
keys in client code or the APK.
## Speech model attribution

The optional on-device Spanish voice uses the LiteRT Community PocketTTS Spanish bundle (`pocket_tts_es_int8.litertlm`, voice `lola`, locale `es-ES`). Model and voice distribution is under CC-BY-4.0; see the [official model card](https://huggingface.co/litert-community/pocket-tts) and [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The model is downloaded by the user to app-private storage and is not included in the APK.
