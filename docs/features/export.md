# Export

**Status: Decided**

Available to everyone, no sign-in.

## Audience PPT

- Export the **whole presentation** or a **single song**.
- **Real, editable text**, not images.
- Title slides, footers and blank slides between songs, as set in the audience preset ([slides.md](slides.md)).
- **Speaker notes:** each slide's notes hold the song title and section label, for operators using PowerPoint's presenter view.

## Stage PPT

- Generated alongside the audience PPT, with **exactly the same slides in the same order**, so the desktop app can keep the two in sync ([desktop-and-phone.md](desktop-and-phone.md)).
- Styled by a **stage preset** ([settings.md](settings.md#stage-presets)):
  - colours and background;
  - **one font size for all songs** (ignoring songs' saved sizes), with the usual overflow warnings;
  - versions shown: the same as the audience, or one only;
  - section label, song title, slide number;
  - **chords**, above or inline ([chords.md](chords.md)).
- **Next slide**, as an option:
  - the **first line of the next slide**, small at the bottom; or
  - with **one version**, the **current and next slides together**, splitting the screen side by side or stacked.
  - On a song's last slide, "next" shows the next song's title, or nothing at the end.

## Export summary

Shown before downloading:
- **every song, with the versions chosen for it**;
- **warnings** next to each affected song (possible overflow, possibly missing fonts);
- songs with no versions chosen, marked as left out;
- the note that the PPT matches the preview **closely, not exactly** ([preview.md](preview.md#known-limitation)).

The user can go back or export anyway.

## File name

- A **generic default** ("Lyrics", "Lyrics – Stage"), editable in the export summary.
- Many browsers save straight to Downloads without asking, so the name is set in the app.

## Later

- PDF lyric sheets.
- Plain-text set list.
- Images of each slide (for streaming software).
- Other worship-software formats.
- Fades between slides in PPTs, if not possible at first.
