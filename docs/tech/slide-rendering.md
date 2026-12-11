# Slide rendering and text measuring

**Status: Decided** (2026-12-11)

The preview and the app's display are drawn by the browser; an exported PPT is drawn by PowerPoint. The preview matches the display exactly and the PPT closely ([preview.md](../features/preview.md#known-limitation)). These rules make "closely" as close as possible.

## Rules

1. **One slide layout, computed in core.** For each slide, core works out text boxes, positions, sizes, lines, fonts, sizes, colours and line spacing, in **PowerPoint's units** (points; 13.33 x 7.5 in for 16:9). The HTML renderer and the PPT writer both draw from it.
2. **HTML and CSS renderer**, as a fixed-size slide scaled to fit. One Vue component for the preview strip, operator view and display windows.
3. **Line spacing fixed in points** in both outputs, never "automatic", because browsers and PowerPoint calculate automatic spacing differently, especially for Kannada fonts.
4. **Line breaks only from the user.** Each lyric line is a line in the PPT. PPT text boxes have wrapping on (an over-long line wraps rather than running off the slide) and PowerPoint's own "shrink text on overflow" off.
5. **Text measured through a platform service.** Core asks a text measurer whether lines fit; the browser version uses the loaded fonts and waits for them to finish loading.
6. **Warnings with a safety margin:** "may wrap in PowerPoint" when a line uses more than about 95% of the box width. The exact figure comes from testing.
7. **Early check against PowerPoint on Windows** (the first target, used by the user's church): a test presentation with long Kannada, Devanagari and English lines, compared with the preview. Other viewers only if really used.

## Shrink to fit (later option)

- Calculated by the app with the text measurer, never left to PowerPoint, which only recalculates its own shrinking when text is edited.
- The smaller size is written into the PPT as a fixed size, so preview and PPT agree. Never below the preset's minimum font size ([slides.md](../features/slides.md)).
