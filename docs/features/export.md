# Export

**Status: Decided**

Available to everyone, no sign-in.

## Audience PPT

- Export the **whole presentation** or a **single song**.
- **Real, editable text**, not images.
- Title slides, footers and blank slides between songs, as set in the audience preset ([slides.md](slides.md)).
- **Slide order**, with both options on:
  `[blank]  Title A  A1 A2 A3  [blank]  Title B  B1 B2  [blank]`
  - The blank between songs comes **before** the next song's title slide, so the title appears just before the song.
  - The "blank slide between songs" option also adds a blank at the **start** (the slide show can be started before the service) and at the **end** (PowerPoint doesn't drop to "End of slide show" and then the editing window).
  - The same for every song; no per-song exceptions for now.
- **One PowerPoint section per song**, named with the title-bar text, holding its title slide and slides, so the operator can find songs in the slide list and in presenter view's "See all slides".
  - A blank between songs goes at the end of the previous song's section. The blank at the start goes at the start of the first song's section.
  - No hidden title boxes for PowerPoint's "Go to slide" list.
- **Single-song export:** the title slide follows the preset; **no blank slides**, so the song can be pasted into another PPT as it is.
- **Speaker notes**, for operators using PowerPoint's presenter view (which already shows the next slide, so no lyrics in the notes):
  - lyric slides: song title, section label and position in the song, e.g. `How Great Thou Art · Chorus · 3 / 8`;
  - title slides: song title and `Song 2 of 5`;
  - blank slides: `Next: <song title>`, or `End of presentation` for the last one.
  - In English for now.
- **Fades:** when the preset's "fade between slides" option is on, every slide fades in (including blank and title slides), with the same fixed short duration as the live display (about 0.3–0.5 s, final value from testing). No separate PPT setting.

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
- **warnings** next to each affected song (possible overflow, possibly missing fonts). Bundled fonts are embedded in the PPT; a **custom font** gets a warning that it must be installed on the computer showing the presentation ([fonts.md](../tech/fonts.md#which-fonts-are-embedded-2026-12-12));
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
- Fade only between songs (cut within a song), if asked for.
- A fade-length setting, if asked for.
