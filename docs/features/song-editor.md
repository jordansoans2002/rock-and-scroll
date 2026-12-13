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

## Adding and managing versions

*(Decided 2026-12-13.)* Naming rules are in [songs.md § Lyric versions](songs.md#lyric-versions).

- **New version:** the version dropdown above each lyrics box has **New version – another script** and **New version – translation**. An empty version opens in that box, called "New version".
- **The name fills in from the lyrics:** once text is typed or pasted, the version is named after its script ("Kannada", "English (meaning)"), and follows the text until the user names it. Renaming it, or picking a language, stops this.
- **Script used by several languages** (Devanagari, Bengali) with no song language set: a line in the box footer asks **"Which language?"** with a button for each language and **Other…**. Picking one names the version and sets the song's language if it's empty.
- **Manage versions…** in the dropdown opens a dialog listing the song's versions: a **name** field (required, unique ignoring case), **Script / Translation**, and **Remove**, with **Undo** shown in the dialog in place of the removed version (a notice behind the dialog couldn't be clicked). Switching a version named after its language between script and translation adds or drops "(meaning)".
- **Picking the version shown in the other box swaps the two boxes.**

## Detect sections

*(Decided 2026-12-13.)* Most lyrics found online number their stanzas (`1. first line`) and put `Chorus` on a line of its own. A **Detect sections** button rewrites this into labels, so the stored format stays `[1]`, `[Chorus]`.

- **Only on a click.** The button sits in the **footer of each version's lyrics box** and works on that version only (run it again for a translation).
- **Optional hint:** after a paste that looks numbered, a small hint offers "Label stanzas?". The app still changes nothing without a click.
- **What it converts:**
  - a number at the start of a line (`1.`, `1)`, `Verse 1`, also Kannada and Devanagari digits) becomes a label on its own line, `[1]`, with the rest of the line kept as the first lyric line;
  - a line that is only `Chorus`, `Chorus:`, `(Chorus)`, `Refrain` and similar becomes `[Chorus]`.
- **Repeated choruses:** if later `Chorus` sections are **empty** or **exactly match** the first chorus, they are removed and **"Repeat chorus after each stanza"** is switched on. A later chorus with different text is kept as an ordinary section.
- **One edit:** a single undo reverses the whole conversion. The user corrects anything it got wrong.
- Lines it doesn't recognise are left alone; it never invents numbers for unnumbered stanzas.

## Later

- **Duplicate warning** when saving a new song whose title or first line matches a song already in that library.
- **Tidy button** (never automatic): removes extra spaces and repeated blank lines left over from pasting. Section labelling is done by [Detect sections](#detect-sections), not here.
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
