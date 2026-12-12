# Presentations

**Status: Decided**

## What a presentation is

- A presentation is built in the app from songs in the selected library, or typed or pasted in directly.
- It can be **saved** to prepare in advance (see *Saved presentations*). Without saving, the user shows an exported PPT, or builds the presentation in church.
- The **last 5 presentations are kept on the device temporarily**, so an accidental refresh, crash, closed tab or "New presentation" doesn't lose work. The most recent is restored on opening; a **Recent** menu shows the others. Each browser tab keeps its own.
- Anyone can **edit lyrics and titles** in a presentation. Edits apply only to that presentation unless the user saves them to a song ([song-editor.md](song-editor.md)).
- The presentation builder works on **phones too**, on the website and in the phone app, even though a small screen makes it harder to use.
- Output: **display** from the app ([live-display.md](live-display.md)) or **export** to PPT ([export.md](export.md)).

## Saved presentations

**Purpose:** prepare a presentation in advance (e.g. at home) and present it later (e.g. in church). Remote control and collaboration are added benefits.

- Presentations are saved **in a library**, not attached to a preset. Each saved presentation **records the preset it uses**.
  - **Church libraries:** shared with the library's team (editors and presenters, [libraries.md](libraries.md#roles-per-library)).
  - **Device library** (apps only): saved as a file in the folder.
  - **Without sign-in or a device library:** no saved presentations; the temporary recovery copy still applies.
- A saved presentation has a **name** and optionally a **date**.
- **How many** per library: more than one (e.g. morning and evening services, or two weeks ahead). The exact limit, or automatic removal of old presentations, is decided during building.
- **Saving is explicit**, like everything else ([settings.md](settings.md#saving-is-always-explicit)).

- **Own copy of the lyrics:** a saved presentation keeps its own copy of every song it uses: lyrics, titles and settings, including edits made for the presentation.
  - Later edits to a song in its library **don't change** a prepared presentation. What was prepared is what shows.
  - Once opened on the presenting device, it works **without internet**.
  - The copy remembers which song it came from, as songs copied between libraries do ([libraries.md](libraries.md#copying-songs)). There are no "song was updated" notifications.

**Open**
- **Collaboration:** several team members preparing the same presentation. Suggested starting point: shared and explicitly saved, with an **"Updated by Priya at 6:40. Reload?"** notice instead of silently overwriting. **Maybe later:** live co-editing (everyone sees changes as they happen).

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
- **Stanza selection** is a text box in the song's settings: a list or ranges of stanza numbers, e.g. `1-4, 7`. Empty means all. **The typed order is the order shown**, and a stanza can repeat (`1, 2, 5, 3, 9` or `1, 2, 1`); the preview and export follow it. The chorus follows the chorus repeat rule. Unselected stanzas are greyed out in the lyrics boxes.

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
- A song with several versions and **no matching names** gets nothing preselected: the version dropdowns are **left empty** for the user to pick, with **no notice**. *(Changed 2026-12-12: was a "choose versions" notice.)*
- The **first song** is set manually.
- **Order is the order selected:** the first version goes on the left or top, the second on the right or bottom. Each lyrics box has a **version dropdown** above it (1st, 2nd); picking a version there changes what that box shows, and picking the other box's version swaps them.
- **Songs with no versions chosen** at display or export get a warning, and are left out if the user continues.

## Later

- **Add songs from a pasted list** (e.g. "KH 112, Na Daroonga, EH 45"). The app finds each song by number or title and asks when more than one matches.

## Dropped

- Saving one presentation per preset (presentations are saved in libraries instead).
- Stanza selection saved on songs (it's always chosen per presentation).
- A preferred-versions setting in presets or presentations, or an on/off switch for matching.
