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

## Server setup
Set `GEMINI_API_KEY` and `CORS_ORIGINS` on the server. Android WebView origin is
`https://localhost`. Set `DATABASE_URL` to enable registration, sign-in and cloud chat
history. On server startup, Lingua Quest creates its account and chat tables in PostgreSQL. Set `PORT` if your host does not provide it automatically.
Passwords are bcrypt-hashed. Browser sessions use random HttpOnly cookies and hashed
session identifiers in the database.

The Android live voice feature needs microphone access and an internet connection to the deployed Gemini Live server. Capacitor handles the runtime permission prompt; the Android build adds the required audio permissions.

## Environment
Copy `.env.example` and configure server-side variables only. Never put Gemini API
keys in client code or the APK.
## Speech model attribution

The optional on-device Spanish voice uses the LiteRT Community PocketTTS Spanish bundle (`pocket_tts_es_int8.litertlm`, voice `lola`, locale `es-ES`). Model and voice distribution is under CC-BY-4.0; see the [official model card](https://huggingface.co/litert-community/pocket-tts) and [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The model is downloaded by the user to app-private storage and is not included in the APK.
