# Imposter Game

A social deduction game built with React and Vite, with Capacitor integration for Android. The project includes Moroccan categories, a canvas detective introduction and a sound engine.

[Play the web demo](https://imposter-game-mauve.vercel.app)

## Technology

React · JavaScript · Vite · Tailwind CSS · Capacitor

## Run locally

Install Node.js and npm, then run these commands from the repository root.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build and preview

```bash
npm run build
npm run preview
```

## Android workflow

With Android Studio and the Android SDK configured, synchronize the web build and open the native project.

```bash
npm run cap:sync
npm run android:open
```

The package also provides Windows Gradle scripts for debug and release APK builds.

## Repository structure

| Path | Purpose |
| --- | --- |
| `src/` | Application source |
| `public/` | Static assets |
| `android/` | Native Android project |
| `capacitor.config.json` | Capacitor configuration |
| `vite.config.js` | Web build configuration |

## Author

[Houssame Ouchahboun](https://github.com/OuchahbounHoussame)
