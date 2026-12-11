# Settings and presets

**Status: Decided**

## Settings levels

Later levels override earlier ones:

| Level | Where it's saved | Who changes it |
|---|---|---|
| **1. App defaults** | Built into the app | Nobody |
| **2. Preset** | A library's presets, or the user's own | Library editors / the user |
| **3. Song settings** | On the song, in its library | Whoever can edit that library |
| **4. This presentation** | With the presentation, if it's saved ([presentations.md](presentations.md#saved-presentations)) | Whoever is presenting |

- "This presentation" has two layers: changes for **all songs** (the "use for all songs" buttons), then changes for **one song**, which win.
- Each setting shows **where its value comes from** (app default, preset, song, this presentation), with a **reset** button that drops back to the level below.

## Where each setting lives

**The song decides how its lyrics fit on slides; the preset decides how they look.** This applies in every library, including the app library.

| Home | Settings |
|---|---|
| **Preset** (how it looks) | Aspect ratio, background, colours by position, margins, gap, alignment, title slide, footer, section-label option, max lines per slide, minimum font size, default font and size, default break rules (incl. break marker), blank slide between songs |
| **Song** (how it fits) | Break rules (incl. break marker), chorus repeat, layout (+ line-by-line group size), and per version: font family, font size, line spacing, bold, italic |
| **This presentation** | Versions shown and their order, stanza selection, lyric and title edits, temporary changes to any setting |

## Presets

Presets are needed early, so presentations stay consistent across a church's operators.

- A preset is a named set of settings, e.g. "Sunday – dark".
- **Library presets:**
  - every library can hold presets, edited by its editors;
  - a device library (apps only) keeps them in its folder;
  - a library can mark one preset as its **default**, chosen automatically when presenting from that library.
- **My presets:** the user's own, saved on their device. They can be exported and imported as a file.
- A presentation uses **one preset**. Presets don't stack.
- The app ships with **built-in presets** as starting points. Users can change them and save the result as their own preset or a library preset.
- If no preset has been saved or chosen, the app reopens with the **last used settings**.

## Stage presets

- A **separate kind of preset** for the stage PPT and stage window ([export.md](export.md#stage-ppt)). The user picks an audience preset and a stage preset independently.
- Saved like other presets: in a library or by the user. A library can mark a **default stage preset**, and the app ships with a built-in one.
- Anything that changes the **number or order of slides** (title slides, blank slides between songs) comes **only from the audience preset**. The stage preset controls only how each slide looks, so audience and stage always match slide for slide.

## Font size and font for all songs

- Each song's saved font and size are used by default.
- In presentation settings, buttons apply one **font** or one **size** to every song, **in this presentation only**:
  - "use this font for all songs";
  - "use this size for all songs".
- Songs aren't changed unless the user saves each one.

## Saving is always explicit

- Lyrics, song settings and presets are saved **only when the user presses save**, and only where they have edit rights.
- Any other change applies only to the current presentation or session.
- Kept automatically:
  - the **last used settings**;
  - the **temporary copy of the latest presentation** ([presentations.md](presentations.md)).

## Reader preferences

Kept separate from presentation settings, and saved on the device: versions, font size, dark mode, show labels, show chords ([reader.md](reader.md)).

## Dropped

- A preferred-versions setting in presets or presentations ([presentations.md](presentations.md#versions-shown)).
- Relative font sizes on songs.
- Stage settings inside each audience preset (replaced by separate stage presets).
