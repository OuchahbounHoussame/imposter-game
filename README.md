<div align="center">

<img src="public/logo-mascot.png" alt="الغريب — Al-Gharib Logo" width="110" style="border-radius: 24px;" />

# الغريب — Al-Gharib (Imposter Game)

**A Moroccan social-deduction pass-and-play party game for 3–8 players, built for Web & Android.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://imposter-game-mauve.vercel.app)
[![React](https://img.shields.io/badge/React-19.2.8-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.3.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Capacitor](https://img.shields.io/badge/Capacitor-8.5.0-119EFF?style=for-the-badge&logo=capacitor&logoColor=white)](https://capacitorjs.com/)
[![Android](https://img.shields.io/badge/Android-APK%20Ready-3DDC84?style=for-the-badge&logo=android&logoColor=white)](#android-build-workflow)

</div>

---

## Overview

**الغريب (Al-Gharib)** is a fast-paced Arabic/Moroccan social deduction game designed to be played on a single phone passed around a group of friends (**3 to 8 players**). Everyone receives the same secret word — except one player, **«الغريب» (The Imposter)**, who must blend in during discussion without getting caught.

---

## Key Features

- **Suspect Lineup Intro («طابور المشتبه فيهم»)**
  - Noir interrogation-table intro featuring player suspect cards, a decelerating flashlight sweep with tick SFX, a neutral dead-center stop (never spoiling the imposter), a glowing red-eyed mascot reveal, and a red dossier stamp slam with screen shake & haptic feedback (tap anywhere to skip).
- **Playing-Card Shuffle, Deal & Zoom Choreography**
  - Smooth GPU-accelerated deck shuffle, staggered one-by-one card dealing into a responsive phone grid (`3–8` players), smooth zoom onto the active player's dossier card, and a 3D card flip to reveal the secret word or **«أنت الغريب»**.
- **Moroccan Cultural Identity**
  - 9 curated Arabic/Moroccan word categories (*Moroccan Food, Moroccan Movies & Series, School & Neighborhood Memories, Social Media, Sports, Professions, Fruits, Countries, Animals*) + one-tap Moroccan funny nickname generator (*الحاج، مول الطاكسي، مول الحانوت...*), colored player avatars, and automatic `localStorage` name persistence.
- **Flexible Discussion Phase**
  - Choose between **Open Discussion (no timer)** or a circular SVG countdown timer (`1`, `2`, or `3` minutes) with pause/resume, `+30s` extension, and final-5-seconds warning audio cues.
- **Private Voting, Last-Chance Imposter Guess & Leaderboard**
  - Pass-and-play voting with self-vote prevention, dramatic imposter reveal, an 8-word last-chance guess for the imposter to steal a point, and persistent multi-round score tracking.
- **Zero-Asset Web Audio & Haptic Engine**
  - 100% offline procedural Web Audio API sound synthesis (clicks, selection pops, card deal ticks, card flips, stamp slams, timer chimes) paired with subtle mobile haptic feedback (`navigator.vibrate`) and a quick mute toggle.
- **Mobile-First RTL UI & Dark/Light Themes**
  - Crafted in RTL Arabic using **Aref Ruqaa** (display calligraphy) and **Cairo** (UI typography), crisp **Lucide** SVG icons, an interactive **«كيفاش نلعبو؟»** (How to Play) rules modal, Dark/Light mode toggle, and Android safe-area support.

---

## Tech Stack & Versions

| Layer | Technology | Version |
| :--- | :--- | :--- |
| **UI Framework** | React & React DOM | `19.2.8` |
| **Build Tool & Dev Server** | Vite | `8.2.0` |
| **Styling** | Tailwind CSS (`@tailwindcss/vite`) | `4.3.3` |
| **Icons** | Lucide React (SVG) | `1.88.0` |
| **Native Mobile Bridge** | Capacitor (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`) | `8.5.0` |
| **Linter** | Oxlint | `1.75.0` |
| **Audio & Haptics** | Web Audio API + Vibration API | Native Browser / WebView |
| **Fonts** | Google Fonts (`Aref Ruqaa`, `Cairo`) | Web Fonts |
| **Android Build** | Gradle Wrapper + Android SDK | JDK `21` |

---

## Game Flow

```text
Suspect Lineup Intro  ──▶  Setup (Players & Category/Timer)  ──▶  Shuffle, Deal & 3D Card Reveal
                                                                             │
Final Leaderboard     ◀──  Imposter Last-Chance Word Guess   ◀──  Voting  ◀──┴──  Discussion
```

---

## Getting Started

### Prerequisites

- **Node.js** `18+` (recommended `20+` / `24+`) and **npm**
- *(For Android builds)* **JDK 21** and **Android SDK / Android Studio**

### 1. Clone & Install

```bash
git clone https://github.com/OuchahbounHoussame/imposter-game.git
cd imposter-game
npm install
```

### 2. Run Locally (Web)

```bash
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

### 3. Production Build & Preview

```bash
npm run build
npm run preview
```

### 4. Lint

```bash
npm run lint
```

---

## Android Build Workflow

This project uses **Capacitor 8** to package the web build into a native Android app (`com.impostergame.app`).

### Sync Web Assets to Android

```bash
npm run cap:sync
```

### Open in Android Studio

```bash
npm run android:open
```

### Build APK via CLI (Windows / PowerShell)

Make sure `JAVA_HOME` points to **JDK 21**, then run:

```powershell
# Debug APK
npm run android:apk:debug

# Release APK
npm run android:apk:release
```

The generated debug APK is located at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Project Structure

```text
imposter-game/
├── android/                         # Native Capacitor Android project & Gradle config
├── public/                          # Static assets (mascot logo & SVG brand assets)
├── src/
│   ├── App.jsx                      # Main game state machine, top bar & phase routing
│   ├── index.css                    # Theme tokens (dark/light), animations & base styles
│   ├── main.jsx                     # React entry point
│   └── components/
│       ├── GameIntro.jsx            # "طابور المشتبه فيهم" Suspect Lineup intro
│       ├── SetupPhase.jsx           # 2-step setup (players, avatars, categories, timer)
│       ├── PassingPhase.jsx         # Shuffle -> responsive grid -> zoom -> 3D card flip
│       ├── DiscussPhase.jsx         # Open discussion or circular SVG countdown timer
│       ├── VotingPhase.jsx          # Pass-and-play secret voting
│       ├── VotingDonePhase.jsx      # Dramatic imposter reveal & vote breakdown
│       ├── ImpostorGuessPhase.jsx   # 8-option last-chance word guess for the imposter
│       ├── FinalPhase.jsx           # Round summary & final scoreboard
│       ├── HowToPlayModal.jsx       # Interactive "كيفاش نلعبو؟" rules modal
│       ├── LeaderboardModal.jsx     # Live in-game rankings modal
│       ├── GoldButton.jsx           # Reusable gold CTA button
│       ├── DossierBG.jsx            # Subtle ruled dossier card background
│       ├── constants.js             # Colors, fonts, avatar palette & Moroccan categories
│       ├── helpers.js               # Random & shuffle utilities
│       └── sound.js                 # Offline Web Audio SFX & haptic feedback engine
├── capacitor.config.json            # Capacitor app ID, app name ("الغريب") & webDir
├── index.html                       # Viewport, RTL root & Arabic Google Fonts
├── package.json                     # Dependencies & npm scripts
└── vite.config.js                   # Vite + React + Tailwind v4 configuration
```

---

## Author

Built by **[Houssame Ouchahboun](https://github.com/OuchahbounHoussame)**.
