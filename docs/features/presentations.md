# Presentations

**Status: Decided**

## What a presentation is

- A presentation is built in the app from songs in the selected library, or typed or pasted in directly.
- It is **not saved**. In church, the user either shows an exported PPT or builds the presentation there, e.g. from a device library.
- The **latest presentation is kept on the device temporarily**, so an accidental refresh, crash or closed tab doesn't lose it.
- Anyone can **edit lyrics and titles** in a presentation. Edits apply only to that presentation unless the user saves them to a song ([song-editor.md](song-editor.md)).
- Output: **display** from the app ([live-display.md](live-display.md)) or **export** to PPT ([export.md](export.md)).

## Items

- A presentation is a **list of items**. At first the only item type is a **song**, but the design must leave room for other types.
- **Later item types:**
  - **Bible passage** ([bible.md](bible.md));
  - **announcement / custom text slide** (welcome, prayer, notices).
- **Maybe later:** blank, black or logo slides placed anywhere; images or video. (A blank slide *between songs* is already a preset option.)

## Building the presentation

- The **song list is on the left** of the editor, with the selected song's lyrics in the middle and its preview below.
- **Add song:** adds an empty song with the cursor in its title bar.
- **Reorder** songs by dragging; **remove** a song.
- **Duplicate** a song (e.g. sung at the start and the end). The copy keeps its own versions, stanza selection and edits.
- Per song: stanza selection, turning chorus repeat off, and temporary changes to any setting ([settings.md](settings.md)).

## Song title bar

Each song has a title bar at the top of its editor:
- Typing **searches** the selected library. Matches appear in a dropdown.
- **Only choosing a match changes the song.** Otherwise the typed text simply becomes the title.
- Once a song is chosen, the bar shows the **title that matched**, and the **title slide** uses it. The user can edit it for this presentation.
- Replacing a song that has unsaved edits **asks for confirmation** first.
- A new song not from any library starts the same way: type a title, then paste the lyrics.

## Versions shown

- There are **no default versions** saved on a song.
- Matching happens **once, when a song is added**. Changing a song's versions later never changes other songs.
- The new song gets each of its versions whose **name** is used by the song **before or after** it:
  - previous "English", next "Hindi" + "English", new song has both → **Hindi + English**;
  - previous "Hindi" + "English", new song has "Kannada" + "English" → **English** only; the presenter adds "Kannada" if wanted;
  - at most two; if more than two names match, the previous song's take priority;
  - order follows the previous song, then the next song.
- A song with **only one version** always shows it.
- A song with several versions and **no matching names** gets nothing preselected. It shows a **"choose versions"** notice.
- The **first song** is set manually.
- **Order is the order selected:** the first version goes on the left or top, the second on the right or bottom. The presenter can swap them.
- **Songs with no versions chosen** at display or export get a warning, and are left out if the user continues.

## Later

- **Add songs from a pasted list** (e.g. "KH 112, Na Daroonga, EH 45"). The app finds each song by number or title and asks when more than one matches.

## Dropped

- Saving presentations.
- Stanza selection saved on songs (it's always chosen per presentation).
- A preferred-versions setting in presets or presentations, or an on/off switch for matching.
