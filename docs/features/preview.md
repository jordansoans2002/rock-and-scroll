# Preview

**Status: Decided**

## Layout

- A **strip of all the song's slides**, including its title slide, **all the same size**. The current slide is highlighted and the strip **scrolls to keep it in the middle**, so the previous and next slides show on either side. *(Changed 2026-12-12: was "current slide shown larger".)*
- Updates **live while typing**, after a short pause.
- Each thumbnail shows its **section label** underneath (e.g. "Chorus") as an operator aid. This is separate from the preset option that puts labels on the slide itself.
- A **switch between the audience and stage previews** ([export.md](export.md#stage-ppt)).

## Cursor and click

- The preview **follows the cursor**: it selects the slide containing the cursor, in either version's lyrics box.
- **Single-clicking a slide scrolls the lyrics** to that slide **without moving the cursor**. Both versions scroll, and the slide's lines are briefly highlighted.
- **Double-clicking a slide presents it** when a display is open ([live-display.md](live-display.md)).
- **Repeated chorus:** with the cursor in the chorus, every slide showing it is marked, and the first is selected.
- **Unselected stanzas don't appear.** With the cursor in one, **no slide is selected**. A small note may say the stanza isn't in this presentation.

## Warnings

Shown as a **badge on the affected slide**:
- text doesn't fit;
- more lines than the preset's maximum;
- font size below the preset's minimum;
- the versions have different numbers of slides, or a section is missing from one;
- line-by-line layout with different line counts;
- a custom font that may not be on the presenting computer.

## Known limitation

The preview matches the app's own display **exactly**. An exported PPT matches **closely, not exactly**: PowerPoint arranges text itself, so lines can wrap differently, especially with different fonts. The export summary says so ([export.md](export.md)).

## Later

- **Whole-presentation view** (every song's slides in order).
- **Warnings list** per song or presentation.
- **Full-screen preview.**
- **"Split here" and "merge with next"** buttons on slides, which insert or remove the break in the text.
