# Lyrics format and song data model

**Status: Decided** (2026-12-11)

## Song data model

- A song has an **id**, **titles**, **details**, **song settings** (break rules, chorus repeat, layout, per-version fonts) and a list of **versions**.
- Each version has a **name**, a **type** (script or translation) and its **lyrics as plain text**.
- **The lyrics text is the stored form.** Sections, slides and chords are worked out from it in core whenever needed, never stored separately. What the user typed is kept exactly, and there's no second copy to fall out of step.

## Lyrics text

One version's lyrics:

```
[1]
first line of stanza one
second line
---
third line, on a new slide

[Chorus]
chorus line {G}with a {D/F#}chord
```

| Element | Syntax | Notes |
|---|---|---|
| **Section label** | A line containing only `[label]` | Upper or lower case doesn't matter; `[Refrain]` counts as `[Chorus]` ([songs.md](../features/songs.md#sections)) |
| **Break marker** | A line containing only the marker | `---` by default; the marker is a song setting ([slides.md](../features/slides.md#splitting-lyrics-into-slides)) |
| **Blank lines** | One or more empty lines | A slide break or not, depending on the setting |
| **Chord** | `{G}` inside a line, before the syllable it belongs to | Reserved from Phase 1; core removes chords from slides. Curly braces avoid confusing a chord `[C]` with a label `[C]`. ChordPro's `[G]` is converted on import and export ([chords.md](../features/chords.md)) |

## Server storage

- **Everything in the database, including lyrics**, as a text column per version. Large values are compressed and stored outside the row by the database itself (e.g. PostgreSQL), so long lyrics don't slow queries. Lyrics must be in the database anyway for lyrics search.
- **Size limits** enforced by the API, e.g. 50 KB of lyrics per version and a maximum number of versions per song. Exact numbers decided when building.
- **S3 (or similar) only for large files:** background images, uploaded files for import, generated files if ever stored.
- Lyrics in S3 with a key in the database was rejected: two requests per read, many requests per sync, saves that can half-fail, and search would still need the text in the database.

## Device library layout

```
My library/
  library.json            <- managed by the app: songs, titles, details, settings,
                             songbooks, presets
  Bhayapadenu/
    Kannada.txt           <- just lyrics
    English.txt
    English (meaning).txt
```

- **Lyrics files hold only lyrics**, editable in any text editor. One folder per song, one `.txt` per version.
- **`library.json` holds everything else**, as the **same records as the server**, with a file path in place of the lyrics text. It's written by the app and not meant for hand editing:
  - safe writes (write a temporary file, then swap it in) and a backup copy;
  - a JSON file rather than SQLite, because Android's access to user-picked folders doesn't work with SQLite.
- File and folder names start from the song's first title and the version name, with characters that aren't allowed in file names replaced. `library.json` records the actual paths, so a version name can still contain any character.
- **The folder is the whole library:** copying or backing it up keeps everything.
- **Missing lyrics file:** the song is flagged; the user can find the file, re-import it, or remove the version.
- **Unknown folder or `.txt` file:** the app offers to add it as a song.
- **Offline songbooks from shared libraries** are kept separately, in the app's private storage, in whatever format is fastest.

## Downloads

- The website downloads a single song as a **PDF** ([reader.md](../features/reader.md)). There is no separate song-file format for downloads.
- **Risk:** most JavaScript PDF libraries draw Kannada and Devanagari incorrectly. Decided with the PDF and fonts topics.
