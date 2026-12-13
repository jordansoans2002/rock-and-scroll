# Presentations

**Status: Decided**

## What a presentation is

- A presentation is built in the app from songs in the selected library, or typed or pasted in directly.
- It can be **saved** to prepare in advance (see *Saved presentations*). Without saving, the user shows an exported PPT, or builds the presentation in church.
- The **last 5 unsaved presentations are kept on the device temporarily**, so an accidental refresh, crash, closed tab or "New presentation" doesn't lose work. The most recent is restored on opening; the others are under **Recent on this device** ([list](#presentations-list)). Each browser tab keeps its own.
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
- **Up to 5 per library**, kept until someone deletes them. Five covers what a church prepares at once (morning and evening, next week, a special event). The number is easy to change later if bigger churches need more. *(Decided 2026-12-12.)*
  - When the library is full, saving shows its 5 presentations, **oldest first**, and asks which one to replace.
  - **Presenters and editors can delete** saved presentations.
- **Saving is explicit**, like everything else ([settings.md](settings.md#saving-is-always-explicit)).

- **Own copy of the lyrics:** a saved presentation keeps its own copy of every song it uses: lyrics, titles and settings, including edits made for the presentation.
  - Later edits to a song in its library **don't change** a prepared presentation. What was prepared is what shows.
  - Once opened on the presenting device, it works **without internet**.
  - The copy remembers which song it came from, as songs copied between libraries do ([libraries.md](libraries.md#copying-songs)). There are no "song was updated" notifications.

**Reusing a presentation**
- Many churches will **reuse one presentation every week** instead of making a new one: it keeps the look, and stays within the limit.
- **Clear songs:** removes every song and keeps the presentation's settings.
- **Duplicate presentation:** to prepare next week while this week's is still needed.
- Library presets stay ([settings.md](settings.md#presets)). They're **optional**: a church can rely on reusing its presentation instead. Presets still give the church's look to presentations built on the spot, and only editors can change them.

**Several people editing** *(Decided 2026-12-12: no collaboration for now)*
- A saved presentation shows **"Saved by Priya, Sat 6:40"** in the list and the editor. There's no history of who changed which song.
- A presentation is saved **as one piece**. Changes aren't merged song by song.
- **Saving checks first** whether someone else saved since it was opened. If so, it asks: **"Priya saved this at 6:40. Replace their version / Save as a new presentation / Cancel"**.
  - **Replace:** this version wins; the other person's changes are lost (e.g. a song they removed comes back).
  - **Save as new:** both are kept, within the 5 limit.
  - **Cancel:** nothing is saved; the unsaved version stays under Recent on this device.
- Edits **saved to a song in its library** are separate from the presentation, so removing the song from a presentation doesn't affect them. Only edits made for the presentation can clash.
- **Maybe later:** an "Updated by Priya at 6:40. Reload?" notice while editing; live co-editing.

## Presentations list

The **Presentations** panel has two sections:
- **Saved in [library]:** the selected library's saved presentations, with who saved them and when. Shown for church libraries the user is a member of, and the device library in the apps. Hidden when the selected library can't hold presentations (the app library, or not signed in).
- **Recent on this device:** up to 5 **unsaved** presentations, for recovery. A saved presentation with unsaved changes shows here as e.g. "Sunday morning – unsaved changes"; saving moves it back to its library.
- Saved presentations **don't** appear under Recent, so nothing is listed twice. Another library's presentations are seen by switching library, as for songs and presets.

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
  - **Only numbered sections are selected** (`[1]`, `[2]`…). Other sections (`[Bridge]`, `[Pre-chorus]`, a chorus with repeat off) **stay in place**: each goes with the numbered stanza written before it, and shows wherever that stanza shows. Sections written before the first numbered stanza (including text before any label) always show at the start. *(Decided 2026-12-13.)*
  - A number that isn't in the song, or text that isn't a number or range, gets a warning and is skipped.
  - A song with no numbered stanzas ignores the selection and shows everything in written order.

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
- Only one saved presentation per library (churches need to prepare more than one).
- Saved presentations replacing presets, with a presentation's settings used as presets (presets are kept; reusing a presentation is supported alongside them).
- Automatic removal of old presentations (they're kept until deleted, within the limit).
- Saved presentations listed under Recent (they're listed in their library only).
- Stanza selection saved on songs (it's always chosen per presentation).
- A preferred-versions setting in presets or presentations, or an on/off switch for matching.
