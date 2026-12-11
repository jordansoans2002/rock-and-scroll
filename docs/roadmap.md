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
- Song editor: titles, versions, section labels, break rules, chorus repeat ([song-editor.md](features/song-editor.md), [songs.md](features/songs.md))
- Presentation: song list, add, reorder, remove, duplicate, title bar (typing only, no search yet), version selection with neighbour matching, stanza selection ([presentations.md](features/presentations.md))
- Slides: splitting rules, stacked / side-by-side / line-by-line layouts, styling ([slides.md](features/slides.md))
- Settings: four levels, built-in presets, the user's own presets, "use for all songs" buttons, last-used settings ([settings.md](features/settings.md))
- Preview: strip, cursor following, click to scroll, warnings ([preview.md](features/preview.md))
- Audience PPT export with export summary and speaker notes ([export.md](features/export.md))
- Latest presentation kept on the device for recovery

**Result:** a better version of today's app.

### Phase 2: Live display
- Display windows with a screen picker, one-screen mode ([live-display.md](features/live-display.md))
- Operator view; presenting from the editor
- Controls, black screen, clear text, jump to section
- Add a song while presenting; fade option
- Reload safety: the installed website reopens without internet and restores the current presentation

**Result:** usable for a full Sunday service, from the app or from a PPT.

### Phase 3: App library, team accounts and reader
- Server storage; sign-in (Google and email code) for the team ([libraries.md](features/libraries.md))
- App library: songs, songbooks with short codes and numbers, tags, permission status
- Editors save songs (save to library / save as new); simple song history
- Search (titles, numbers, singer, lyrics); title-bar search in presentations
- Library presets, with a default preset
- Reader mode: browse, search, song page, recently viewed, add to presentation, share link, download song file ([reader.md](features/reader.md))
- Report a song, needs-review list, takedown email

**Result:** the public lyrics app. The team can start building the song collection.

### Phase 4: Stage
- Stage presets ([settings.md](features/settings.md#stage-presets))
- Stage preview switch
- Stage PPT with next-slide options ([export.md](features/export.md#stage-ppt))
- Stage window in live display

### Phase 5: Android app
- Same app as the website, packaged for the Play Store: reader, presentation builder, export
- Device library ("My library"): open, read, edit and save songs in human-readable files ([libraries.md](features/libraries.md#device-library)); download songs or songbooks into it; save a copy to it; presets kept in the folder
- Offline copy of the app library, kept up to date ([libraries.md](features/libraries.md#offline-copies-of-shared-libraries))
- Church libraries join the offline copy in Phase 6; remote control in the app comes with Phases 7 and 8

### Phase 6: Church libraries
- Create a library; owner, editor and viewer roles; invite by email
- Private or public, with shareable link
- Platform admin tools for takedowns

### Phase 7: Saved presentations and remote control
- Saved presentations in church libraries and device libraries, each with its preset ([presentations.md](features/presentations.md#saved-presentations))
- Presenter role ([libraries.md](features/libraries.md#roles-per-library))
- "Updated by… Reload?" notice for shared presentations
- Live sessions: phone remote control of the app's display via QR code, in the browser or the phone app ([live-display.md](features/live-display.md#remote-control-from-a-phone))

Device-library saved presentations could come earlier, with Phase 5 (Android) or Phase 8 (desktop).

### Phase 8: Desktop apps (Windows, then Mac)
- Same features as the website, plus device libraries (several per computer) and offline copies
- PowerPoint control; audience and stage PPT sync ([desktop-and-phone.md](features/desktop-and-phone.md))
- Wi-Fi remote as a browser page served by the desktop app, with QR pairing; also in the phone app. Controls PowerPoint and the app's own display, with no internet needed
- Offline copy of the app library and church libraries
- Prototype two simultaneous PowerPoint slide shows first
- Mac app: the same app without PowerPoint control

### Phase 9: Chords
- Inline storage, paste conversion, raw editing ([chords.md](features/chords.md))
- Chords in the reader and on the stage (window and PPT)
- Song key

## Later (not yet scheduled)

**Songs and editing**
- PPT import (first), then other imports (song files, text, Word) and bulk import
- Image and PDF import with text recognition, after the desktop apps (Phase 8) ([song-editor.md](features/song-editor.md))
- Duplicate warning, tidy button
- Visual chord editor, transpose
- Tempo and time signature
- Linking titles to versions

**Slides and display**
- Automatic splitting and text shrinking
- Background images, custom aspect ratios
- Whole-presentation preview, warnings list, full-screen preview
- "Split here" / "merge" buttons
- Livestream output, live follow-along (reusing live sessions)

**Presentations and export**
- Announcements, Bible passages ([bible.md](features/bible.md))
- Add songs from a pasted list
- PDF, set list, slide images, other formats

**Libraries and other**
- Live co-editing of presentations
- Suggest a song to the app library
- Phone display without a computer
- iOS app

## Open questions

1. Phase order: **live display (2) before the app library (3)**, or the other way round so the team can start entering songs sooner?
2. Should the **stage (4)** come before the app library, since the stage PPT is mostly an export feature?
3. Is **device library (5)** more urgent than **church libraries (6)** for your own church?
4. Where should **PPT import** go? It would help fill the app library quickly, so maybe alongside Phase 3.
