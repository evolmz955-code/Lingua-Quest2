# Google AI Studio and GitHub workflow

Lingua Quest source of truth: this GitHub repository.

## Keep AI Studio and GitHub aligned

1. In Google AI Studio, open the app's GitHub-connected project (or import this repository if the project is not connected yet).
2. Select the `main` branch as the shared stable branch. Feature branches such as `fix/writing-evaluation-completeness` are work-in-progress and may not appear in an AI Studio project that is pinned to `main`.
3. Merge a tested pull request into `main` before expecting its changes to appear in an AI Studio project tracking `main`.
4. After a merge, refresh/reopen the project in AI Studio and use its GitHub sync/pull action if shown. Do not export an older AI Studio snapshot over newer GitHub commits.
5. When changing layout in AI Studio, export/push those changes to GitHub, then verify the commit and branch. Keep using the same repository and branch; avoid creating a second disconnected project.

## Android APK

The Android launcher icon is installed by `scripts/patch-android.mjs` from `android-native/res/` (matching `public/app-icon.png` and `public/favicon.ico`) during the Android build. Do not edit the generated `android/` directory in this repository; the workflow creates it from Capacitor each time. Edit the source script and `android-native/res/` instead.

## Important limitation

Google AI Studio's GitHub integration does not guarantee live bidirectional synchronization. A project may need an explicit pull/sync or re-import, and it may be pinned to a branch. If the project does not show a GitHub sync control, check its connected repository/branch or re-import the repository after the tested changes are merged to `main`.
