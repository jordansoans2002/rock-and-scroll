# Live display

**Status: Decided**

Presenting slides from the app itself. Controlling PowerPoint is a desktop-app feature ([desktop-and-phone.md](desktop-and-phone.md)).

## Starting a presentation

- The user chooses what to present:
  - **audience only**;
  - **audience + stage**;
  - **stage only**.
- For each, the user **chooses a screen**:
  - in **Chrome and Edge**, the app lists the connected screens and opens each window full-screen on the chosen one (the browser asks permission once);
  - in other browsers, the user drags each window to its screen.
- **One screen only:** slides go full-screen on the laptop, with keyboard control.
- The **stage window** uses the stage preset ([settings.md](settings.md#stage-presets)) and always shows the same slide as the audience window.
- Slides look exactly as in the preview: title slides, blank slides between songs, and so on.

## Operator view

- **Current** and **next** slide, large, plus all slides of the presentation.
- **Song list on the right:**
  - **click** a song to scroll to its slides;
  - **double-click** a song to show its first slide.
- Song title, section label and slide number ("3 / 8") for orientation.

## Presenting from the editor

- The user can present **directly from the editor**, without switching to the operator view:
  - **double-click** a slide in the preview to show it;
  - **double-click** a song in the song list to present it;
  - the keyboard controls below work there too.
- The slide currently on screen is clearly marked (e.g. a red border) in the preview and song list.

## Controls

| Action | How |
|---|---|
| Next / previous slide | Arrow keys, and **Page Up / Page Down** (which presentation clickers send) |
| Next / previous song | **Ctrl + ↑ / ↓** |
| **Black screen** | **B**: the screen goes black; press again to return |
| **Clear text** | Hides the lyrics, keeps the background |
| **Jump to a section** | Type its label: **1**, **2**… for stanzas, **C** for chorus, when labels exist |

## Avoiding accidental changes on screen

- **Single click selects or scrolls; double-click presents**, everywhere.
- **Slide controls only work when the cursor isn't in a text box**, e.g. after pressing **Esc** or clicking the preview. In the lyrics box, arrow keys move the cursor as usual.
- **Editing a song that's on screen:** edits appear the **next time a slide is shown**. The slide on screen doesn't change while someone types.

## Other

- **Add a song while presenting:** search for and add a song without leaving the display. The audience sees nothing until the operator moves to it.
- **Fade between slides:** an option for the app's display. Whether exported PPTs can include fades is checked during implementation.

## Later

- **Remote control** of the app's display (e.g. from the phone).
- **Livestream output** (lyrics on a transparent or green background).
- **Live follow-along** on congregation phones.
- **Showing slides from the phone** ([desktop-and-phone.md](desktop-and-phone.md)).
