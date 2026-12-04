# 🌸 Period Tracker

A private, **offline-first** period tracker made for Indian women. Built with React Native + Expo, styled with NativeWind (Tailwind CSS) in a soft pastel theme. All data lives in a local SQLite database on the phone — no account, no server, no internet.

## Features

| | |
|---|---|
| **Onboarding** | Language → average cycle & period length → last period date (quick picks + calendar) |
| **Home** | Circular cycle ring (period & fertile arcs, "you are here" dot), days left, phase, fertile window, one-tap **Log Today** |
| **Calendar** | Colour-coded months: period, predicted period, fertile window, ovulation, plus dots for logged days and 🪔 vrat days |
| **Daily log** | Emoji tiles for flow, mood and cramps; water glasses; vrat/fasting toggle; notes |
| **Vrat / fasting log** | Log fasting days, with hydration tips shown when you turn it on |
| **Insights** | Cycle stats & regularity, gentle "see a doctor" nudges, phase-wise tips, and **gharelu nuskhe** (ginger/ajwain tea, jeera water, gud + til, haldi doodh …) |
| **Languages** | English, हिन्दी, বাংলা, मराठी, தமிழ், తెలుగు (i18next) |
| **Privacy** | 4-digit PIN (salted hash in the OS keystore), optional fingerprint/Face unlock, auto-lock when the app goes to the background, hidden from screenshots / app switcher while locked, brute-force lock-out |
| **Doctor report** | One-tap PDF summary of the last 3 or 6 cycles to share with your gynaecologist (always in English) |

## Tech stack

- **Expo SDK 57** (React Native 0.86, React 19) with **expo-router** (file-based navigation)
- **NativeWind v5** + Tailwind CSS v4 for styling
- **expo-sqlite** for local storage (versioned migrations via `PRAGMA user_version`)
- **expo-secure-store**, **expo-crypto**, **expo-local-authentication**, **expo-screen-capture** for the lock
- **expo-print** + **expo-sharing** for the PDF report
- **i18next / react-i18next** + **expo-localization**
- **react-native-svg** for the cycle ring
- TypeScript, Node's built-in test runner

> ⚠️ **NativeWind v5 is a release candidate** at the time of writing (`5.0.0-rc.0`). Versions are pinned exactly, as its docs require. If you prefer the stable v4 line, only `metro.config.js`, `babel.config.js`, `global.css` and the Tailwind packages need to change — the components only use standard utility classes.

## Getting started

```bash
npm install
npx expo install --check      # lets Expo correct any package that drifted from SDK 57
npx expo start --clear
```

This app uses native modules (SQLite, secure storage, biometrics, screen-capture) and NativeWind v5, so run it in a **development build** rather than Expo Go:

```bash
npx expo run:android          # local build, needs Android Studio / SDK
# or, in the cloud:
npx eas-cli build --profile development --platform android
npx eas-cli build --profile preview --platform android     # installable APK to share
```

Before publishing, change `ios.bundleIdentifier` and `android.package` in `app.json` (currently `com.periodtracker.app`).

### Scripts

| Command | What it does |
|---|---|
| `npm test` | Unit tests for the date maths, cycle prediction and PDF report |
| `npm run check:i18n` | Verifies all 6 languages have the same keys, array lengths and `{{placeholders}}`, and that every `t('key')` in the code exists |
| `npm run typecheck` | `tsc --noEmit` |

## 🌐 Web app (GitHub Pages)

The same code also runs in the browser: **https://mdamirhamza01234.github.io/Period-tracker-woman-heath-management-/**

- Deployed automatically by `.github/workflows/deploy-web.yml` on every push to `main`.
- **One-time setup:** repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
- Locally: `npx expo install react-dom react-native-web @expo/metro-runtime`, then `npm run web`.
- **Installable PWA:** open the link in Chrome → menu → **Install app** / **Add to Home screen**. It then opens full-screen like a normal app, with its own icon, and works offline.
- **Updates need no reinstall:** every push to `main` redeploys. The app checks for a new version each time it is opened or brought back to the front, and switches to it automatically (sometimes after closing and opening it once more). `scripts/pwa-postbuild.js` generates the service worker with a new cache name for every build.
- Differences from the phone app: data is kept in the browser's `localStorage` (not SQLite) and is tied to that browser; there is no fingerprint/face unlock, and the PIN is stored in `localStorage` (weaker than the phone keystore); the doctor report opens the print dialog — choose **Save as PDF**.

## Project structure

```
app/                      expo-router routes (thin re-exports of the screens)
  _layout.tsx             providers, loading/error gate, lock overlay
  (tabs)/                 Home · Calendar · Insights · Settings
  onboarding.tsx          first-run flow
  log.tsx                 daily log (modal)
src/
  screens/                one file per screen
  components/             Button, Card, Chip, EmojiOption, ProgressRing, CalendarGrid, PinPad …
  context/                SettingsContext · CycleContext · SecurityContext
  db/                     database.ts (open + migrations) · repository.ts (queries)
  localization/           i18n setup, date formatting, locales/{en,hi,bn,mr,ta,te}.ts
  utils/                  dates, cycle (prediction), security (PIN/biometrics), report (PDF)
  constants/ types/
tests/                    cycle.test.ts · report.test.ts
scripts/check-i18n.ts
```

## How predictions work

- A **period** is a run of logged period days (days no more than 5 apart are one period).
- **Cycle length** = average of the last 6 real gaps between period starts (gaps outside 15–60 days are ignored as missed logging). Until you have logged two periods, the value from onboarding/Settings is used.
- **Next period** = last start + cycle length. **Ovulation** ≈ 14 days before the next period; the **fertile window** is the 5 days before to 1 day after ovulation.
- If the period is late, the calendar projects forward from today instead of showing a missed date.
- Cycles that vary by more than 7 days are flagged "irregular"; averages under 21 or over 35 days, or a period more than 7 days late, show a gentle suggestion to see a doctor.

These are estimates for awareness, **not medical advice and not contraception** — the app says so wherever predictions are shown.

## Privacy & security notes

- Nothing leaves the phone unless you share the PDF yourself. `allowBackup` is off on Android.
- The PIN is never stored: only a random salt and a SHA-256 hash, in `expo-secure-store` (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`). After 5 wrong tries the app locks out for 30 s, doubling each round up to 15 min.
- A 4-digit PIN is a convenience lock, not strong encryption: the health data itself is stored unencrypted in SQLite and is protected by the phone's own lock screen and app sandbox. If you need at-rest encryption, look at SQLCipher.
- "Forgot PIN" can only be fixed by erasing all data.

## Adding a language

1. Copy `src/localization/locales/en.ts` to `xx.ts` and translate the values (keep the keys, `{{placeholders}}` and array lengths; plural keys end in `_one` / `_other`).
2. Register it in `src/localization/index.ts`, `src/constants/languages.ts` and the `LanguageCode` type.
3. Run `npm run check:i18n`.

> The Hindi, Bengali, Marathi, Tamil and Telugu texts (including the home remedies) were machine-drafted. Please have a native speaker review them before a public release.

## Ideas for next steps

Local reminders ("period expected in 2 days", water), encrypted backup/restore file, dark theme, symptom trends chart, more regional languages (Gujarati, Kannada, Malayalam, Punjabi, Odia).


## Hamburger menu (life-stage modes)

The ☰ button at the top-left of every main screen opens a side drawer with five modes:
**Track your period**, **Track ovulation**, **Track pregnancy**, **Track peri-menopause** and **Track cycle symptoms**.

- Picking a mode saves it (`ModeContext`), re-colours the app (tab bar, buttons, background — see `src/constants/modes.ts`), puts a matching widget on the Home screen (`ModeHomeWidget`) and opens that mode's detail screen.
- Screens live in `src/screens/menu/` and are served by one route, `app/menu/[mode].tsx` (`/menu/period`, `/menu/ovulation`, …).
- Extra data (due date, ovulation test strips, hot flashes, symptoms) is kept on the phone by `ExtrasContext`; pure maths is in `src/utils/lifeStage.ts` (unit-tested).
- The drawer is built with React Native's own `Animated`, so no extra native packages are needed.
- Menu texts are in `src/localization/menuStrings.ts` (namespace `menu`): English and Hindi are complete; Bengali, Marathi, Tamil and Telugu show English there until translated (copy `menuHi`, translate, register in `localization/index.ts`).

### Pregnancy guide (weeks 1–40)

`Track pregnancy` → **Week-by-week guide** opens `src/screens/pregnancy/`:
- `pregnancyData.ts` — all 40 weeks, grouped into 9 months and 3 trimesters. Each week has `trimester`, `month`, `weekNumber`, `babySizeAlternative` (Indian fruit/vegetable/grain), `organDevelopment`, `phenomena` and `motherChanges`; every text is an `{ en, hi }` pair. To add a language, add its key to `Lang` / `LocalizedText` and to each entry.
- `PregnancyGuideScreen.tsx` — trimester tabs → month accordions → week tabs → `WeekCard` (floating size icon + the three sections). It opens on your current week once a due date is set, and has its own English/हिन्दी toggle.
- Months follow the standard clinical table (M1 weeks 1–4, M2 5–8, M3 9–13, M4 14–17, M5 18–22, M6 23–27, M7 28–31, M8 32–35, M9 36–40). The text is general information, not medical advice.
- **Illustrations:** `babySvg.ts` draws an original SVG for every week (period → egg → cells → implantation → embryo → fetus → full-term baby, growing inside the womb). The app renders it with `<SvgXml>`; the same drawings are saved as `assets/pregnancy/week-01.svg … week-40.svg` (regenerate with `npx tsx scripts/generate-baby-svgs.ts`). `babyMetrics.ts` holds the average length and weight shown under each picture.
