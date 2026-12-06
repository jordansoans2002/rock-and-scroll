# Chords

**Status: Decided.** Built after the core presentation features, since chords mainly serve the stage PPT and the reader.

## Storing chords

- Chords are stored **inline**, attached to positions in the lyric text (e.g. `[G]Amazing [C]grace`). They aren't kept on a separate line above.
  - Inline chords stay on the right syllable in any script or font, which a chord line above can't do for Indian scripts.
  - It's the standard other chord apps use (ChordPro), which helps imports and exports.
- Chords belong to **one version**, usually the one musicians read.
- Chords **don't count as lines** for slide breaks or max lines.
- The inline syntax must **not clash with section labels** (`[1]`, `[Chorus]`). For example, `[C]` could mean a chord or a label. The exact symbols are chosen during implementation.
- Optional song **key** ([songs.md](songs.md#details)).

## Entering and editing chords

- **Paste** the common chords-above-lyrics format; it's converted automatically.
- **Raw text:** view and edit the stored inline form directly.
- **Later:** a **visual chord editor**. In a "Chords" mode, lyrics appear clean with chords as tags above the words:
  - click to add a chord;
  - drag to move it;
  - click to change or delete it.

## Showing chords

| Where | Behaviour |
|---|---|
| **Audience slides** | Never shown |
| **Reader** | Show or hide; chords sit above the right syllable |
| **App's own stage display** | Chords above the right syllable |
| **Stage PPT** | A stage-preset option: **chords above** the lyrics (best effort) or **chords inline** in a different colour (always correct) |

**Known limitation:** in a PPT, chords placed exactly above syllables are **best effort**, because PowerPoint arranges text itself. It's especially unreliable for Indian scripts. Inline chords are always correct.

## Later

- **Transpose** (change key), in the reader and stage.
- Visual chord editor (above).
