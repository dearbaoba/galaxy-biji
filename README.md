# Biji

Local-first notes for a phone. The on-device name is **笔记**.

Text, expenses, account passwords, personal profiles, and checklists stay on the device that wrote them. There is no account, no cloud sync, and no income ledger. Empty categories stay off the home filter. Categories and tags sit on a single scrolling row.

This repository also ships a signed Android release aimed at the 1440×3120, 3.75× class used by Samsung Galaxy S24 and S25 phones in QHD+.

## Download

**[biji-2.0.0-release.apk](https://github.com/dearbaoba/galaxy-biji/releases/download/v2.0.0/biji-2.0.0-release.apk)**

Release page: [v2.0.0](https://github.com/dearbaoba/galaxy-biji/releases/tag/v2.0.0)

| | |
|---|---|
| Version | 2.0.0 (`versionCode` 3) |
| Package | `app.biji` |
| Minimum Android | 14 (API 34) |
| Target SDK | 35 |
| Signature | Release key, APK Signature Scheme v3 |

The certificate is a project release key, not a Play Store key. Android will ask you to allow install from your browser or file manager. That prompt is expected.

Notes saved in a browser preview are not the notes inside the installed app. Each copy keeps its own local data.

## What you can record

| Type | What it does |
|---|---|
| Text | One continuous document. Text and pictures sit in the same flow. No page numbers. |
| Expense | Spending only. Amount, currency, and date. Totals are grouped by currency. There is no income column. |
| Password | Account secrets sealed with a master password (AES-GCM). The vault locks when the app leaves the foreground. |
| Profile | Labeled fields. Sensitive values stay masked until you reveal them. |
| Checklist | Items you can tick. No amounts. |

Diary, todo, and link types are not part of this app.

Entry types (expense, password, profile, checklist) open as a reading card. Editing expands one entry at a time. A category with no records does not appear in the home filter.

## Phone layout

The release is laid out for a logical viewport of **384 × 832** CSS pixels, which is what these panels report at device pixel ratio **3.75**:

- Galaxy S24 Ultra, S24+
- Galaxy S25 Ultra, S25+, S25 Edge

All of those panels are 1440 × 3120 physical pixels when QHD+ is on. The app draws edge to edge: the camera cutout and the gesture bar are padded out, and text follows the system font scale. The interface is dark.

Other phones on Android 14 or newer can install it. The same layout just scales with that phone’s density.

## Install

2.0.0 is a native Android app. It does not use a WebView. Records are stored in a local SQLite database on the phone. Password records are encrypted with a master password (AES-GCM) and the vault locks when you leave the app.

1. Download `biji-2.0.0-release.apk`.
2. Open the file.
3. If Android blocks it, allow installs from the app you downloaded with (Chrome, Files, or your file manager).
4. Open **笔记**.

Photos can be inserted from the gallery or the camera. The camera handoff uses a content URI inside the app. It does not request broad storage access.

## Data

- Ordinary records live in a SQLite database on that device.
- Password records are encrypted on the device before they are stored. The master password is not saved with the records.
- Nothing is uploaded.
- Uninstalling the app deletes the local copy.

## Web app

The same notes UI also runs as a web app (React 19, TanStack Start, Vite, Tailwind).

```bash
npm install
npm run dev
```

The dev server listens on port 8080. `npm run build` produces the production web build. `npm run typecheck` runs the TypeScript check.

## Build the Android release

You need JDK 17 and Android SDK 35 with build-tools 35.0.0.

```bash
npm run build:apk-web
sh android/build-apk.sh
```

The first build creates `android/release.keystore` if it is missing. Keep that file, and do not commit it. Later updates of the same installed app must be signed with the same key.

The script packs the static web bundle into the APK, zip-aligns it, and signs a release artifact.

## License

The app source in this repository is provided as-is for personal use. Third-party packages keep their own licenses.
