# Slides: splitting, layout and styling

**Status: Decided**

Where each setting is saved (song, preset, or this presentation) is in [settings.md](settings.md).

## Splitting lyrics into slides

**Rules.** There's no mode to pick; the rules always combine:

| Rule | Behaviour |
|---|---|
| **Section label** (`[1]`, `[Chorus]`) | Always starts a new slide |
| **Break marker**: a line containing only the marker | On by default, and then always starts a new slide. Saved on the song; the default (`---`) comes from the preset. Can be **switched off** for a song whose lyrics really contain the marker; its lines are then ordinary text. **Leaving the marker empty switches it off**, and the marker goes back to the default for when it's switched on again. *(Decided 2026-12-13.)* |
| **Blank lines** | On or off. When on, blank lines start a new slide. How many consecutive blank lines count can be set (default 1). Fewer blank lines than that stay as **an empty line on the slide**; blank lines at the start or end of a slide are dropped. *(Decided 2026-12-13.)* |

**The user decides the breaks**
- The user places breaks **in each version separately**.
- The app **never splits slides on its own**.
- **Splitting or merging slides is a text edit:** add or remove a break in the lyrics. The preview updates live.

**Max lines per slide**
- **Off** by default; set in the preset.
- Exceeding it gives a **warning only**. The app never blocks and never splits.
- With two versions, lines are counted **per version**.

**Two versions on one slide**
- Paired as described in [songs.md § Matching versions](songs.md#matching-versions).
- **No warning** for different numbers of lines on a paired slide, since translations differ. **Exception:** the line-by-line layout warns, because it depends on matching lines.

**Overflow:** text that doesn't fit gives a **warning**. By default there's no automatic resizing; **shrink to fit** is a later option (below).

**Reader mode** ignores slide breaks and shows full sections.

## Layout

- **Aspect ratio:** 16:9 or 4:3.
- **Margins:** in cm or inches (the user's choice, as in PowerPoint).
- **Gap** between the two versions.
- **Alignment:** horizontal (left, centre, right) and vertical (top, middle, bottom).
- **Version layout**, saved on the song:

| Layout | Behaviour |
|---|---|
| **Stacked** | First version on top, second below; **equal halves** |
| **Side by side** | First version left, second right; **equal columns** |
| **Line by line** | The versions alternate in groups of lines. The **group size is set on the song**: with 3, the slide shows 3 lines of version 1, then those 3 lines in version 2, and so on. With 1, single lines alternate. Each pair of groups stays together: lines inside a pair are set a little closer (85% of each version's line spacing), with **a gap before the next pair** (¾ of the first version's font size), so a line reads with its translation, not the next line. *(Decided 2026-12-14.)* |
| *(single version)* | Fills the whole content area |

- The **first selected version** always goes on the left or top ([presentations.md](presentations.md#versions-shown)).

## Styling

**Text**
- **Font family, size, line spacing, bold and italic are saved on the song, per version**, since a song can contain several scripts.
- Font sizes are **fixed point sizes**, as in PowerPoint.
- **Colour** is set in the preset **by position**: one for the first version, one for the second (e.g. white and yellow). Each position can also have a **text box background** colour, and its own default and largest font size ([settings.md](settings.md#text-settings-by-position)).
- The **text box background** fills the version's **whole area** (its half or column, inside the margins), whatever the amount of text. In the line-by-line layout, each group of lines gets the full width at that group's height. *(Decided 2026-12-12.)*
- The preset holds a **default font and size** for songs with none saved, and a **minimum font size**. Songs below the minimum get a warning.
- **Fonts must exist on the computer showing the PPT.** If they don't, PowerPoint substitutes another font, and Indian scripts may break.
  - The app **suggests fonts that support each script** and are widely available (e.g. the Noto families).
  - Custom fonts are allowed, with a warning.

**Background:** a solid colour.

**Title slide** (preset)
- On or off.
- Its own font, size and colour.
- Details shown, each on or off: title, songbook number, lyricist / composer, copyright.
- The title is the **title-bar text** from the presentation ([presentations.md](presentations.md#song-title-bar)).

**Footer** (preset)
- On or off.
- Small text at the bottom, with its own size and colour.
- Details shown, each on or off: song title, songbook number, copyright or CCLI, slide number ("3 / 8").

**Section label on slides** (e.g. "Chorus" in a corner): a preset option, **off by default**.

## Later

- **Automatic splitting** by max lines, with **balanced** splits (5 lines with max 4 becomes 3 + 2, not 4 + 1).
- **Shrink to fit**, as an option: text that doesn't fit is made smaller, never below the preset's minimum size. The app calculates the smaller size itself and writes it into the PPT, so the preview and the PPT agree.
- **Stacked split by amount of text**, instead of equal halves.
- **Custom aspect ratios** (e.g. LED walls).
- **Background image**, with a text outline or shadow for readability.

## Dropped

- Splitting "modes" chosen from a dropdown (replaced by rules that always combine).
- All-capitals text.
- Relative font sizes on songs (fixed point sizes instead).
