# Songs

**Status: Decided**

What a song holds and how its lyrics are structured. For how songs are edited, see [song-editor.md](song-editor.md); for chords, see [chords.md](chords.md).

## Titles

- A song is identified by its **songbook and number** (e.g. KH 112; a song can be in several songbooks, [libraries.md](libraries.md#songbooks)) and/or its **titles**. *(Changed 2026-12-12: titles were required.)*
- **Adding to a songbook** (in Song details): choose the songbook, then enter the song's number or name in it.
- **Titles are optional** and a song can have **several**, in any script. A song needs **at least a songbook number or a title**.
- All titles are **equal for search**, with **no order or preference**.
- *To discuss:* what a song list shows when nothing was searched (e.g. songbook and number, then a title or the first line).
- **Search results show the title that matched.** Searching "Na Daroonga" shows "Na Daroonga" even if the first title is in Devanagari.
- **On the title slide**, the song's title comes from the presentation's **title bar** ([presentations.md](presentations.md)). That's the title that matched the search, and it can be edited for that presentation.
- **Later:** a title can be **linked to a version** (e.g. the Kannada-script title ↔ the "Kannada" version), so a title slide showing Kannada + English can show both titles.

## Details

All optional:

| Detail | Notes | Who sees it |
|---|---|---|
| **Language** | Filter; helps default version names for Devanagari | Everyone |
| **Songbooks and numbers** | See [libraries.md § Songbooks](libraries.md#songbooks) | Everyone |
| **Lyricist** | | Everyone |
| **Composer** | | Everyone |
| **Translator** | | Everyone |
| **Singer / artist** | Searchable: contemporary songs are often known by singer or album | Everyone |
| **Copyright** | | Everyone |
| **CCLI number** | | Everyone |
| **Key** | For musicians, with chords | Everyone |
| **Tags** | e.g. communion, Christmas. Chosen from a **list each library's editors manage**; new tags can be added while editing. | Everyone |
| **Notes** | For operators and musicians. Never on slides. | **Editor and presentations only**, not the public reader |
| **Permission status** | *Public domain*, *permission obtained* or *unknown* (default). See [libraries.md § Copyright](libraries.md#copyright-and-moderation). | **Editors only** |

- Where details appear on slides (title slide, footer) is set in the preset ([slides.md](slides.md)).
- **Later:** tempo and time signature.

**Filled in by the app:**
- created / last edited by, and when;
- copied from ([libraries.md § Copying](libraries.md#copying-songs));
- review status ([libraries.md § Copyright](libraries.md#copyright-and-moderation));
- first line, taken from the lyrics for search and lists.

Fields will be added or removed as needed during building.

## Lyric versions

- A song can have **any number** of versions.
- Versions have **no order**; which ones show, and where, is picked when the song is used.
- Each version is either a **script** of the same words (transliteration) or a **translation**.
- Each version has a **name**, which is required. Versions are picked by name.
  - The name **defaults to the language the lyrics are written in**, suggested automatically from the text. The user can change it.
  - Kannada script gives "Kannada", English letters give "English", and so on.
  - Devanagari is used by Hindi and Marathi, so the default comes from the **song's language** if set. If not, the user is asked.
  - **Translations** default to the language plus "(meaning)", e.g. "English (meaning)".
  - Names must be **unique** within a song.
- At most **two versions** are shown at once, on a slide or in the reader. Which ones is chosen at the time of use.

## Sections

- Sections are **optional** and exist only when the user types labels, e.g. `[1]`, `[Chorus]`, `[Bridge]`.
- The app **never guesses sections on its own**. A song without labels is one section.
- **Detect sections** button *(decided 2026-12-13)*: converts the numbering common in lyrics found online into labels, only when clicked. See [song-editor.md § Detect sections](song-editor.md#detect-sections).
- Labels must be typed in **each version** that should pair by section. They match regardless of case (`[chorus]` = `[Chorus]`).
- **Text before the first label** is an unnamed first section, shown as "Start" in stanza selection.
- `[Chorus]` and `[Refrain]` are treated the same.

## Matching versions

How two versions are paired on slides:
- **With labels:** section by section, then slide by slide within each section.
- **Without labels:** slide by slide, by position.
- **Different numbers of sections or slides:** a warning, but allowed.
- **A section missing from one version** (e.g. Kannada has `[3]`, English doesn't): those slides show only the version that has it, with a warning.

## Stanza selection

- Only for songs with labelled sections.
- **Never saved on the song.** It's chosen each time, in a presentation or in the reader. By default all sections show in the order written.
- The user chooses which sections to show and can change their order.

## Chorus repeat

- **"Repeat chorus after each stanza"** is **saved on the song**. It can be switched off for one presentation.
- With stanzas 1, 3, 4 selected: `1, Chorus, 3, Chorus, 4, Chorus`.
- **Repeated after numbered stanzas only**, after the stanza and the sections that go with it ([presentations.md](presentations.md#building-the-presentation)): `[1] [Pre-chorus] [Chorus] [2] [Bridge]` shows `1, Pre-chorus, Chorus, 2, Bridge, Chorus`. *(Decided 2026-12-13.)*
- **Chorus written before the first stanza** (a pallavi sung first): it's also shown first, so `[Chorus] [1] [2]` shows `Chorus, 1, Chorus, 2, Chorus`. *(Decided 2026-12-13.)*
- Only a section labelled **Chorus** or **Refrain** is repeated. If there are several, the first is used.
- With repeat on, the chorus **isn't listed in stanza selection**, since it's added automatically. With repeat off, it's an ordinary section.
- `[Pre-chorus]`, `[Chorus 2]` and similar are ordinary sections.

## Dropped

- A separate single title plus "alternative titles" (replaced by one list of titles).
- Per-version titles (a lighter "link a title to a version" is *Later*).
- Linking the same song across languages.
- A full arrangement editor (typing `V1 C V2 C B C`). Stanza selection plus chorus repeat replaces it.
- Automatic section detection or numbering (the app never changes lyrics without a click; the **Detect sections** button converts on request).
