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

- "This presentation" has two layers: changes for **all songs** (made in Presentation settings without saving the preset), then changes for **one song**, which win.
- A setting **changed from the level below** is marked, with a **reset** button that drops back to that level. Settings that just follow the preset or app defaults show no mark. Hovering the mark says where the value comes from. *(Changed 2026-12-12: was a source label on every setting.)*

## Where each setting lives

**The song decides how its lyrics fit on slides; the preset decides how they look.** This applies in every library, including the app library.

| Home | Settings |
|---|---|
| **Preset** (how it looks) | Aspect ratio, background, text settings by position (below), margins, gap, alignment, **lines per slide**, **stacked layout (equal halves or together)**, **text background shape (area, band or box) with its colour and padding**, title slide, footer, section-label option, max lines per slide, default font, blank slide between songs, fade between slides |
| **Song** (how it fits) | Break rules (incl. break marker; the default is the app's, not the preset's), chorus repeat, layout (+ line-by-line group size), and per version: font family, font size, line spacing, bold, italic |
| **This presentation** | Versions shown and their order, stanza selection, lyric and title edits, temporary changes to any setting |

## Presets

Presets are needed early, so presentations stay consistent across a church's operators.

- A preset is a named set of settings, e.g. "Sunday – dark".
- **Library presets:**
  - every library can hold presets, edited by its editors;
  - a device library (apps only) keeps them in its folder;
  - a library can mark one preset as its **default**, chosen automatically when presenting from that library.
  - **optional**: a church can instead reuse a saved presentation week to week, which keeps its settings ([presentations.md](presentations.md#saved-presentations)).
- **My presets:** the user's own, saved on their device. They can be exported and imported as a file.
- A presentation uses **one preset**. Presets don't stack.
- The app ships with **no presets**, only its **app defaults** as the starting point. Users change them and save the result as their own preset or a library preset. *(Changed 2026-12-12: there were built-in presets.)*
- If no preset has been saved or chosen, the app reopens with the **last used settings**.
- **Choosing a preset drops this presentation's changes** for all songs, so it starts clean from that preset, with an **Undo** notice. *(Decided 2026-12-13.)*
- **The preset picker holds the actions** *(decided 2026-12-13)*: after the presets come **Save as new preset…**, **Update "…"** (when the chosen preset has changes on top) and **Manage presets…**, a dialog to rename, delete (with Undo in the dialog), export a preset to a file, and import one. Saving or updating moves this presentation's changes into the preset.
- **Deleting the chosen preset** keeps the slides as they were: its settings become this presentation's changes, on top of the app defaults.

## Stage presets

- A **separate kind of preset** for the stage PPT and stage window ([export.md](export.md#stage-ppt)). The user picks an audience preset and a stage preset independently.
- Saved like other presets: in a library or by the user. A library can mark a **default stage preset**; otherwise the app's stage defaults apply.
- Anything that changes the **number or order of slides** (title slides, blank slides between songs) comes **only from the audience preset**. The stage preset controls only how each slide looks, so audience and stage always match slide for slide.

## Text settings by position

A presentation usually has the same two languages in the same order in every song, so the preset styles text **by position**, whatever the script:

- **First version** (left or top) and **second version** (right or bottom) each have:
  - **font size**, used for songs with no size of their own;
  - **largest size**: a cap. A song whose own size is bigger is shown at the largest size, so songs keep sizes tuned to fit but nothing gets huge;
  - **smallest size**: songs with a smaller size get a warning. Set for each position, since scripts read differently at the same size *(changed 2026-12-15: was one minimum for both)*;
  - **text colour**;
  - **area background**: none, or a colour behind that version's area. Used only when the text background shape is Area ([slides.md](slides.md#styling)).
- A song with **one version** uses the first-version settings.
- **Font family stays per version on the song**, since a font only covers some scripts.
- Changed in Presentation settings without saving the preset, these apply to all songs **in this presentation only**.

*(Changed 2026-12-12: replaces the "use this font / size for all songs" buttons.)*

## Saving is always explicit

- Lyrics, song settings and presets are saved **only when the user presses save**, and only where they have edit rights.
- Any other change applies only to the current presentation or session.
- Kept automatically:
  - the **last used settings**;
  - the **temporary copy of the latest presentation** ([presentations.md](presentations.md)).

## App settings

The user's own preferences for how the app behaves, saved on the device and separate from presets:
- **present from the editor** on or off ([live-display.md](live-display.md#presenting-from-the-editor));
- dark mode; margins shown in cm or inches.

More are added as needed during building.

## Reader preferences

Kept separate from presentation settings, and saved on the device: versions, font size, dark mode, show labels, show chords ([reader.md](reader.md)).

## Dropped

- Default break rules in the preset (break rules are only on the song, with the app's default). *(Dropped 2026-12-15.)*

- "Use this font for all songs" and "use this size for all songs" buttons (replaced by text settings by position).

- A preferred-versions setting in presets or presentations ([presentations.md](presentations.md#versions-shown)).
- Relative font sizes on songs.
- Stage settings inside each audience preset (replaced by separate stage presets).
