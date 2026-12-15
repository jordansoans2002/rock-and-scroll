# Roadmap

**Status: Suggested order.** Updated as plans change.

This file covers what gets built, and in what order. What each feature does is described in [features/](features/README.md). Tech and implementation are decided in [tech/](tech/README.md).

## Principles

- **Each phase ends with something usable**, not just groundwork.
- **Design for later features from the start**, even when not building them:
  - a presentation is a list of items, not just songs;
  - songs have any number of versions;
  - every library type can hold presets;
  - chords have a place in the lyrics format.
- **Songs take time to enter**, so the app library should be available to the team early.

## Phases

### Phase 1: Presentation builder (no accounts, no server storage)
Rebuilds what the current app does, on the new design. Songs are typed or pasted in.

**Start with** (tech decisions in [tech/](tech/README.md)):
1. **Repo setup:** pnpm workspace with `packages/core` and `apps/web` (Nuxt), linting, tests and CI ([framework.md](tech/framework.md), [code-quality.md](tech/code-quality.md)). *Done; Playwright added 2026-12-13 (smoke tests on pull requests); staging deploy still to add.*
2. **Typing test:** a CodeMirror page tested with Gboard and the Windows and Mac Kannada and Hindi keyboards ([lyrics-editor.md](tech/lyrics-editor.md#typing-test-first-task-of-phase-1)). *Done: going ahead with CodeMirror.*
3. **PPT milestone:** one slide of Kannada text with an embedded Noto font, opening cleanly in PowerPoint on Windows ([ppt-generation.md](tech/ppt-generation.md#managing-the-risk), [fonts.md](tech/fonts.md)). *Done: fonts embedded as EOT work ([result](tech/fonts.md#embedding-prototype-result-2026-12-12)).*
4. **Wireframes** of the main screens ([ui.md](tech/ui.md#visual-design)). *Done 2026-12-12: editor, settings, export, phone, live display and reader agreed ([ui.md § Screen layout](tech/ui.md#screen-layout)). No separate Nuxt mockup.*
5. **Next:**
   - **PPT export discussion.** *Done 2026-12-12:* slide order with blanks at start and end, one section per song, speaker notes, text box background, fades in Phase 1, which fonts are embedded ([export.md](features/export.md), [ppt-generation.md](tech/ppt-generation.md), [fonts.md](tech/fonts.md)).
   - **Build the editor frame** in Nuxt UI from the wireframes, with sample songs, and review the look (colours, dark mode) on it. Then add the Phase 1 features below to it. *Done 2026-12-13 on `feature/editor-frame`: desktop and phone layouts, look decided ([ui.md § Look](tech/ui.md#look)); Playwright smoke tests in CI.*

Items 2 and 3 are the riskiest assumptions, so they come first.

- Song editor: titles, versions, section labels with a Detect sections button, break rules, chorus repeat ([song-editor.md](features/song-editor.md), [songs.md](features/songs.md))
- Presentation: song list, add, reorder, remove, duplicate, title bar (typing only, no search yet), version selection with neighbour matching, stanza selection ([presentations.md](features/presentations.md))
- Slides: splitting rules, stacked / side-by-side / line-by-line layouts, styling ([slides.md](features/slides.md))
- Lines per slide, stacked together, and band / box text backgrounds for lower thirds on a livestream ([slides.md](features/slides.md#splitting-lyrics-into-slides)) *(added 2026-12-15)*
- Settings: four levels (with where each value comes from, and reset), app defaults, the user's own presets, text settings by position, last-used settings ([settings.md](features/settings.md))
- Preview: strip, cursor following, click to scroll, warnings ([preview.md](features/preview.md))
- Audience PPT export with export summary and speaker notes ([export.md](features/export.md))
- Last 5 unsaved presentations kept on the device for recovery, under Recent on this device; presentation name in the top bar; clear songs ([presentations.md](features/presentations.md#kept-on-this-device))

**Result:** a better version of today's app.

### Phase 2: Live display
- Display windows with a screen picker, one-screen mode ([live-display.md](features/live-display.md))
- Operator view; presenting from the editor
- Controls, black screen, clear text, jump to section
- Add a song while presenting; fade option
- Reload safety: the installed website reopens without internet; a reload restores the current presentation

**Result:** usable for a full Sunday service, from the app or from a PPT.

### Phase 3: App library, team accounts and reader
- Server storage; sign-in (Google and email code) for the team ([libraries.md](features/libraries.md))
- App library: songs, songbooks with short codes and numbers, tags, permission status
- Editors save songs (save each version's lyrics, song settings and song details separately / save as new); simple song history
- Search (titles, numbers, singer, lyrics); title-bar search in presentations
- Library presets, with a default preset
- Reader mode (the landing page): browse, search, song page, Slide view (with one-line option), recently viewed, add to presentation, share link, download PDF ([reader.md](features/reader.md))
- Report a song, needs-review list, takedown email
- PPT import, to fill the app library quickly ([song-editor.md](features/song-editor.md))

**Result:** the public lyrics app. The team can start building the song collection.

### Phase 4: Stage
- Stage presets ([settings.md](features/settings.md#stage-presets))
- Stage preview switch
- Stage PPT with next-slide options ([export.md](features/export.md#stage-ppt))
- Stage window in live display

### Phase 5: Church libraries
- Create a library (one owned per user); owner, editor and viewer roles; invite by email
- Publish a device library as a church library
- Private or public, with shareable link
- Platform admin tools for takedowns

### Phase 6: Android app
- Same app as the website, packaged for the Play Store: reader, presentation builder, export
- Device library ("My library"): open, read, edit and save songs in human-readable files ([libraries.md](features/libraries.md#device-library)); download songs or songbooks into it; save a copy to it; presets kept in the folder
- Offline songbooks chosen by the user, from the app library or church libraries, kept up to date ([libraries.md](features/libraries.md#offline-songbooks))
- Remote control in the app comes with Phases 7 and 8

### Phase 7: Saved presentations and remote control
- Saved presentations in church libraries and device libraries, each with its preset: up to 5 per library, "saved by", check before replacing someone else's save, duplicate ([presentations.md](features/presentations.md#saved-presentations))
- Presentations panel: saved in the library, plus recent on this device ([presentations.md](features/presentations.md#presentations-list))
- Presenter role ([libraries.md](features/libraries.md#roles-per-library))
- Live sessions: phone remote control of the app's display via QR code, in the browser or the phone app ([live-display.md](features/live-display.md#remote-control-from-a-phone))

Device-library saved presentations could come earlier, with Phase 6 (Android).

### Phase 8: Desktop apps (Windows, then Mac)
- Same features as the website, plus the device library (one per device) and offline songbooks
- PowerPoint control; audience and stage PPT sync ([desktop-and-phone.md](features/desktop-and-phone.md))
- Wi-Fi remote as a browser page served by the desktop app, with QR pairing; also in the phone app. Controls PowerPoint and the app's own display, with no internet needed
- Offline songbooks
- Prototype two simultaneous PowerPoint slide shows first
- Mac app: the same app without PowerPoint control

### Phase 9: Chords
- Inline storage, paste conversion, raw editing ([chords.md](features/chords.md))
- Chords in the reader and on the stage (window and PPT)
- Song key

## Later (not yet scheduled)

**Songs and editing**
- Other imports (text, Word, worship-software formats) and bulk import
- Image and PDF import with text recognition, after the desktop apps (Phase 8) ([song-editor.md](features/song-editor.md))
- Duplicate warning, tidy button
- Visual chord editor, transpose
- Tempo and time signature
- Linking titles to versions

**Slides and display**
- Automatic splitting; shrink to fit as an option
- Background images, custom aspect ratios
- Whole-presentation preview, warnings list, full-screen preview
- "Split here" / "merge" buttons
- Livestream output, live follow-along (reusing live sessions)

**Presentations and export**
- Announcements, Bible passages ([bible.md](features/bible.md))
- Add songs from a pasted list
- PDF, set list, slide images, other formats

**Audio** (ideas, to discuss: [audio.md](features/audio.md))
- Song tunes saved as notes: play the tune, show written music, help search by humming; links to recordings
- Auto-follow: the display follows the singer, within a song and across the presentation
- Search for a song by singing or humming

**Libraries and other**
- "Updated by… Reload?" notice and live co-editing of presentations (maybe later)
- Suggest a song to the app library
- Phone display without a computer
- iOS app

## Decided order questions

- **Live display (2) before the app library (3).**
- **Stage (4) stays after the app library.**
- **Church libraries (5) before the Android app (6)**, so the apps' offline songbooks include church libraries from the start.
- **PPT import goes with Phase 3**, to help fill the app library.
