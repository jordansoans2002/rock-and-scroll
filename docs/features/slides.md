# Slides: splitting, layout and styling

**Status: Decided**

Where each setting is saved (song, preset, or this presentation) is in [settings.md](settings.md).

## Splitting lyrics into slides

**Rules.** There's no mode to pick; the rules always combine:

| Rule | Behaviour |
|---|---|
| **Section label** (`[1]`, `[Chorus]`) | Always starts a new slide |
| **Break marker**: a line containing only the marker | On by default, and then always starts a new slide. Saved on the song; the default (`---`) is the app's. *(Changed 2026-12-15: there was a default in the preset.)* Can be **switched off** for a song whose lyrics really contain the marker; its lines are then ordinary text. **Leaving the marker empty switches it off**, and the marker goes back to the default for when it's switched on again. *(Decided 2026-12-13.)* |
| **Blank lines** | On or off. When on, blank lines start a new slide. How many consecutive blank lines count can be set (default 1). Fewer blank lines than that stay as **an empty line on the slide**; blank lines at the start or end of a slide are dropped. Saved on the song, with the app's default. *(Decided 2026-12-13.)* |
| **Lines per slide** | Off by default; set in the **preset** (below). |

**Break marker and blank lines describe how the lyrics were typed**, so they're saved only on the song, never in the preset: changing preset never moves a song's breaks. *(Decided 2026-12-15.)*

**The user decides the breaks**
- The user places breaks **in each version separately**.
- The app **never splits slides on its own**: it splits only by the rules above, including lines per slide when the user turns it on.
- **Splitting or merging slides is a text edit:** add or remove a break in the lyrics. The preview updates live.

**Lines per slide** *(decided 2026-12-15)*
- **Off** by default. A number (1, 2, 3…) set in the **preset**, since it comes from the look (a lower third, or full screen), not from the lyrics. Like any preset setting it can be changed for this presentation or for one song in it; it's **never saved on the song**.
- **How it splits:** section labels, break markers and blank lines split first. Each piece is then cut into slides of N lines; the count starts again after every break.
- **Leftover lines** go on a shorter last slide: 5 lines with N = 2 make 2 + 2 + 1. No balancing. To change a split, add a break marker, or change the setting for that song in this presentation.
- **Counted per version:** with two versions and N = 2, a slide shows 2 lines of each. N = 1 with the line-by-line layout (group size 1) shows one line and its translation.
- A **"line" is a lyric line**: a line that wraps on screen still counts as one, and wrapping that doesn't fit gives the overflow warning. Empty lines inside a piece stay with the lines around them and don't count.
- **Versions with different line counts:** a piece with a different number of lines in each version **isn't split**. It stays one slide, with a warning to add breaks.
- **Line by line:** a lines-per-slide that isn't a multiple of the group size gives a warning ("works best as a multiple of the group size"); nothing is blocked or changed. With N = 1 the group size doesn't matter.
- **Shown in Song settings › New slide at** as the last rule ("Every N lines", from Presentation settings), so every rule that splits a song is in one place. Changing it there changes this song in this presentation only.
- The **stage** takes its slide count from the audience preset as always, so it still matches slide for slide.

**Max lines per slide**
- **Off** by default; set in the preset.
- Exceeding it gives a **warning only**. The app never blocks and never splits.
- With two versions, lines are counted **per version**.
- **Still applies with lines per slide**, e.g. to pieces left unsplit because the versions differ, or when it's lower than lines per slide.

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
| **Stacked** | First version on top, second below: **equal halves**, or **together** (preset setting, below) |
| **Side by side** | First version left, second right; **equal columns** |
| **Line by line** | The versions alternate in groups of lines. The **group size is set on the song**: with 3, the slide shows 3 lines of version 1, then those 3 lines in version 2, and so on. With 1, single lines alternate. Each pair of groups stays together: lines inside a pair are set a little closer (85% of each version's line spacing), with **a gap before the next pair** (¾ of the first version's font size), so a line reads with its translation, not the next line. *(Decided 2026-12-14.)* |
| *(single version)* | Fills the whole content area |

- The **first selected version** always goes on the left or top ([presentations.md](presentations.md#versions-shown)).
- **Stacked layout: equal halves or together** *(preset; decided 2026-12-15)*. **Together** places both versions as one block, with the gap between them, and the block follows the vertical alignment: so with bottom alignment both versions sit at the bottom. Songs using side by side or line by line aren't affected (line by line is already one block).

## Styling

**Text**
- **Font family, size, line spacing, bold and italic are saved on the song, per version**, since a song can contain several scripts.
- Font sizes are **fixed point sizes**, as in PowerPoint.
- **Colour** is set in the preset **by position**: one for the first version, one for the second (e.g. white and yellow). Each position can also have a **text box background** colour, and its own default and largest font size ([settings.md](settings.md#text-settings-by-position)).
- **Text background shape** *(preset; decided 2026-12-15)*:

| Shape | Behaviour |
|---|---|
| **Area** | Each version's own background colour (set by position) fills its **whole area**: its half or column, inside the margins, whatever the amount of text. With stacked together, each version's background runs full width at that version's height; in the line-by-line layout, each group of lines gets the full width at that group's height. *(Decided 2026-12-12.)* |
| **Band** | **One shared** solid shape behind both versions: the **full slide width**, as tall as the text plus padding. A lower third. |
| **Box** | One shared solid shape that **fits the text block**, plus padding. |

  - Band and Box have their own **colour** and **padding**; the colours by position apply only to Area.
  - **Band and Box need stacked together**: while the stacked layout is equal halves, they're greyed out ("Band and Box need Together"). Switching to equal halves while Band or Box is picked switches the background to Area, with an Undo notice.
  - With **lines per slide** set, the band or box is always **tall enough for that many lines**, so it doesn't change height from slide to slide; on a shorter slide the text follows the vertical alignment inside it. It only grows past that when text wraps, with the overflow warning.
  - Blank slides and title slides have no band or box.
  - **Solid only** for now; see-through backgrounds come with live transparency (Later).
  - **Typical lower third:** green background, lines per slide 2, stacked together, bottom alignment, Band; export the PPT and key out the green in the livestream software. One look per presentation: full screen and lower third can't come from the same presentation at once.
- The preset holds a **default font and size** for songs with none saved, and a **smallest size for each position** (first and second version). Songs below it get a warning.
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
- **See-through band or box** (opacity), with live transparency in the livestream output.
- **Subtitle style**: a strip behind each line.

## Dropped

- Splitting "modes" chosen from a dropdown (replaced by rules that always combine).
- All-capitals text.
- Relative font sizes on songs (fixed point sizes instead).
