# Platform shape

**Status: Decided** (2026-12-11)

## Summary

**One TypeScript codebase that runs in the browser.** The Windows desktop app and the Android app are **thin shells** around it, not separate apps.

| Platform | When | How |
|---|---|---|
| Website | Phase 1 onward | Static site in Phase 1; server-rendered reader pages from Phase 3. Offline use is for the apps |
| Windows desktop app | Phase 8 | Same UI and core in a desktop shell (Electron or Tauri, chosen later) plus a small Windows helper for PowerPoint control |
| Android app | Phase 6 | Same UI and core packaged with **Capacitor** as a Play Store app, with native plugins |
| Mac app | Phase 8, after Windows | Same desktop shell, built for macOS, without the PowerPoint helper |
| iOS app | Later | Same Capacitor project. Needs a Mac with Xcode and Apple's yearly developer fee |

## Code layers

1. **Core.** Plain TypeScript with no browser or UI code: the lyrics format, sections and stanza selection, slide splitting, version neighbour matching, settings and presets, and building the PPT file. Every platform runs the same core. This is where most tests live.
2. **Platform services.** Small interfaces for anything that differs by platform, each with a web version first:
   - storage (latest presentation for recovery, the user's own presets, last-used settings);
   - files and folders (device library, Phases 6 and 8);
   - display windows and screen choice (Phase 2);
   - later: PowerPoint control and the Wi-Fi remote (desktop), QR scanning and local networking (phone).
3. **UI.** One web UI. Reader screens must work on a phone-sized screen, because the Android app reuses them.

## Rules

- **Core never touches the browser**: no `window`, DOM, `localStorage`, or file pickers. Anything platform-specific goes through a platform service.
- **Phase 1 has no server.** The app is a static site. The server arrives in Phase 3 (libraries, sign-in, live sessions) and sits beside the app, not underneath it: anything that works without a server keeps working without one.
- **The PPT file is built in core, on the user's device**, not on a server.
- **Display windows open through a display service**, so the desktop app can swap in its own window handling.
- **A presentation never depends on the internet once open.** Fonts, images and everything needed to show slides are bundled with the app, never loaded from outside services. The installed website reopens without internet and restores the current presentation.
- **Recovery and presets go through the storage service**, never straight to browser storage.
- **Reader data comes from API endpoints**, never from server-only page loading. The website renders reader pages on the server; the desktop and phone apps have no server and call the same endpoints.
- **QR codes link to an address on the app's own domain**, so the phone app opens if installed (Android App Links, iOS Universal Links) and the browser page opens otherwise.

## Choices made and why

- **Thin shells, not separate apps.** The lyrics format, reader and device library are written once. Separate native apps would mean keeping two or three copies in step.
- **Capacitor for Android, not a fully native Kotlin app.** Users still get a Play Store app with access to files, the camera (for QR) and the local network. A fully native app would only add polish a lyrics reader doesn't need.
- **Desktop shell chosen at Phase 8**, after the two-PowerPoint-slideshow prototype ([desktop-and-phone.md](../features/desktop-and-phone.md)). Leaning Electron. On Windows both Electron and Tauri use Chromium, so slides look the same as in Chrome. PowerPoint control is likely a small Windows helper either way. Phase 1 doesn't depend on this choice, as long as the platform-services layer exists.

## Later

- Choose the desktop shell (Electron or Tauri) and the PowerPoint helper approach (Phase 8).
- Choose Capacitor plugins for files, QR scanning and local networking (Phase 6).
