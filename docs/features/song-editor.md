# Song editor

**Status: Decided**

## One editor everywhere

- The **presentation editor** and the **library song editor** are the **same editor**. Only the save options differ:
  - **save to library**, in parts, each with its own save button, shown only if the user can edit the song's library: *(changed 2026-12-12)*
    - **each version's lyrics**, saved from a button at the **bottom of that version's lyrics box** (where importing lyrics from an image or PDF will also go, later);
    - **song settings** (breaks, chorus repeat, layout, fonts);
    - **song details** (songbooks, titles, credits, notes);
  - **save the whole song**, from Song details: saves to the **active library** by default; a dropdown next to the button picks another library the user can edit, the device library (apps), or **save as new song**. *(Details to refine.)*
- **Saving is always explicit.** Without saving, edits apply only to the current presentation ([settings.md](settings.md#saving-is-always-explicit)).

## What the editor contains

- **Song:** titles, details, songbooks and numbers, permission status ([songs.md](songs.md)).
- **Versions:** add, remove, rename (no order). Each has a name, a type (script or translation) and its **lyrics text**. The text holds section labels, break markers and chords.
- **Song settings:**
  - break rules and chorus repeat;
  - layout, with the line-by-line group size;
  - per version: font, size, line spacing, bold and italic.

  See [slides.md](slides.md) and [settings.md](settings.md).
- **Preview** alongside ([preview.md](preview.md)).

## Later

- **Duplicate warning** when saving a new song whose title or first line matches a song already in that library.
- **Tidy button** (never automatic): removes extra spaces and repeated blank lines left over from pasting. Never guesses sections.
- **Import from existing PPTs: the first import to build.** Rough idea, to detail later:
  - the user uploads a PPT, and the app shows its slides;
  - the app **suggests where each song starts** (e.g. a slide with one short line looks like a title slide), and the user confirms or corrects;
  - each slide becomes a **slide break**; each text box can become a **version** (the user maps "box 1 → Kannada, box 2 → English");
  - the user reviews each song before saving.
- **Open any file** to get lyrics from it, on the website and in the apps. The text goes into the editor for the user to check; nothing is saved automatically.
  - **Text and documents:** .txt, .docx, other worship-software formats (ChordPro, OpenLyrics).
  - **PDFs:** text is read from the PDF, or recognised from the page image when the PDF has no usable text.
  - **Images** (a photo or screenshot of lyrics): the text is **recognised** from the picture, so the user doesn't have to type it. Must handle Kannada, Devanagari and other Indian scripts, not just English.
  - **Image and PDF import: Later**, after the desktop apps. PDFs are read as page images too, because many Kannada and Hindi PDFs use older non-Unicode fonts whose text comes out garbled.
  - **How text is recognised** (to confirm with a prototype when built): the **website** uses Tesseract, running in the browser, free. The **apps** use an **AI vision model running on the device**, which can also detect sections and separate scripts into versions. If no on-device model reads Kannada well enough at that time, the apps fall back to a server-side AI model for signed-in users, with a daily limit.
- **Bulk import** for the app team, to load a whole songbook at once.
