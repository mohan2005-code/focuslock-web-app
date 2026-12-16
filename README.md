# FocusLock

FocusLock is a mobile-first focus timer and distraction tracker. Start a focus block (15, 25, 45 or 60 minutes, or a custom length) in Standard or Strict Lock mode, set daily time budgets for the apps and sites that pull you away, and review your last 7 days of focus. When a session is running, or a tracked app reaches 100% of its limit, a full-screen dark lock screen takes over with the remaining countdown, a motivational quote and an optional hold-for-5-seconds Emergency Unlock.

Everything is stored on the device in `localStorage`. There is no account, no server and no database.

## Features

- **Focus timer** with presets plus custom minutes. Standard mode lets you pause or end a session. Strict Lock mode doesn't.
- **Live daily summary**: focused minutes, completed sessions, current streak and a daily goal bar.
- **Distraction limits**: add apps or websites with a daily limit, log usage (+1/+5/+15 min) or simulate live usage (1 min per second), and see progress bars that turn amber and then crimson.
- **Lock overlay** ("FocusLock Active — Stay on Track") for focus sessions and app limits, with Emergency Unlock friction.
- **History**: a 7-day focus-minutes chart, weekly stats and a session log.
- **PWA-ready**: web manifest, icons (including maskable) and an offline-capable service worker.

## Tech

React 19, Vite 7, Tailwind CSS 4 (via `@tailwindcss/vite`). It is a static single-page app deployed on Netlify.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

Netlify builds with `npm run build` and publishes `dist/` (see `netlify.toml`).

## Android app

FocusLock is also packaged as a native Android app with [Capacitor](https://capacitorjs.com). The native project is in `android/`, and the app id is `app.focuslock.android` (see `capacitor.config.json`). The APK bundles the built web assets, so the app runs fully offline and keeps its data in the app's own storage.

Requirements: Android Studio (with an Android SDK) and JDK 21 or newer.

```bash
npm install
npm run android:sync   # build the web app and copy it into android/
npm run android:open   # open the project in Android Studio, then Run ▶ or Build > Generate Signed App Bundle / APK
npm run android:run    # or build and launch straight on a connected device/emulator
```

Run `npm run android:sync` again after every web change. To build a debug APK from the command line instead: `cd android && ./gradlew assembleDebug` (output: `android/app/build/outputs/apk/debug/app-debug.apk`). For the Play Store, create an upload keystore and build a signed release bundle (`./gradlew bundleRelease`) after configuring signing in `android/app/build.gradle`.

In the Android app the hardware back button never dismisses a lock screen. On other tabs it returns to Focus, and from Focus it sends the app to the background, so a running session keeps going. The service worker and the "install to home screen" button are only used on the web.
