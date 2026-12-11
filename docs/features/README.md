# Features

These files describe **what** the rebuilt Rock and Scroll does, one feature area per file. **How** it's built (tech and implementation) is in [../tech/](../tech/README.md). The order in which features get built is in [../roadmap.md](../roadmap.md).

The pre-rebuild app is preserved under the git tag `legacy-v1`, for reference only. It isn't a source of requirements.

## What the app is

Rock and Scroll is a lyrics app for churches with two modes:

- **Reader mode:** find a song and read its lyrics, choosing which versions to show (e.g. Kannada script and English letters).
- **Presentation mode:** build a set of songs, preview the slides, then display them from the app or export PowerPoint (.pptx) files for the audience and the stage.

The app's own screens are in **English** at first; **Kannada and Hindi** screens can be added later.

Anyone can use both modes without signing in. Signing in is only needed to edit a shared library, or to read a private one.

The app comes as a **website** first. A **Windows desktop app**, a **Mac app** and an **Android phone app** come later ([desktop-and-phone.md](desktop-and-phone.md)).

## Feature files

| File | Covers |
|---|---|
| [songs.md](songs.md) | What a song holds: titles, details, lyric versions, sections, stanza selection, chorus repeat |
| [song-editor.md](song-editor.md) | The single editor for songs, save options, imports |
| [chords.md](chords.md) | Storing, entering and showing chords |
| [libraries.md](libraries.md) | App, church and device libraries; sign-in; roles; visibility; songbooks; copying; history; copyright and moderation |
| [slides.md](slides.md) | Splitting lyrics into slides, slide layout, styling |
| [settings.md](settings.md) | Settings levels, presets, stage presets, where each setting lives |
| [presentations.md](presentations.md) | Building a presentation: items, song list, title bar, choosing versions |
| [preview.md](preview.md) | The slide preview while editing |
| [live-display.md](live-display.md) | Presenting from the app: screens, operator view, controls |
| [export.md](export.md) | Audience and stage PPT export |
| [reader.md](reader.md) | Reader mode: finding and reading songs |
| [desktop-and-phone.md](desktop-and-phone.md) | Windows desktop app (PowerPoint control) and Android phone app |
| [bible.md](bible.md) | Bible translations, verse search and presenting (later) |
| [audio.md](audio.md) | Song tunes saved as notes, auto-follow the singer, search by singing or humming (ideas, to discuss) |

## Terms

| Term | Meaning |
|---|---|
| **Library** | A collection of songs: the *app library*, a *church library*, or a *device library* (a folder on the user's device). |
| **Songbook** | A named group of songs inside a library, like a printed hymnal, e.g. "Kannada Hymns". A song can have a number in a songbook. |
| **Song** | One song, with one or more titles, optional details, and one or more lyric versions. Songs in different languages are separate songs even if they share a tune (e.g. "Na Daroonga" in Hindi and "Bhayapadenu" in Kannada). |
| **Lyric version** | The song's lyrics in one script (e.g. Devanagari, or Hindi in English letters), or a translation (the meaning in another language). |
| **Section** | A labelled part of the lyrics, such as `[1]`, `[Chorus]`. Sections exist only if the user types labels. |
| **Slide break** | Where one slide ends and the next begins (a label, a break marker, or blank lines). Breaks never create sections. |
| **Stanza selection** | Choosing which sections to show, and in what order, for one use of a song. |
| **Preset** | A named set of presentation settings (how slides look). There are audience presets and stage presets. |
| **Presentation** | The songs being shown or exported. Can be saved in a library to prepare in advance. |

## Status labels

| Status | Meaning |
|---|---|
| **Decided** | Agreed. Build as described. |
| **Later** | Agreed as a future feature. Not in the first builds, but the design must leave room for it. |
| **Maybe later** | Not agreed. Revisit if needed. |
| **To discuss** | Not yet reviewed in detail. |
| **Dropped** | Considered and rejected. Kept so it isn't proposed again. |
