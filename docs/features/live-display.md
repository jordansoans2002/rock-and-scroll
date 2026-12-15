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
- **Song list on the left**, the same Songs panel as in the editor *(changed 2026-12-12: was on the right)*:
  - **click** a song to scroll to its slides;
  - **double-click** a song to show its first slide;
  - **add a song** from a search box under the list.
- The **Presentations** panel is there too: opening another presentation while presenting asks first. The display keeps the current slide until a slide from the new presentation is shown.
- Song title, section label and slide number ("3 / 8") for orientation.

## Presenting from the editor

- **An app setting** turns presenting from the editor on or off (on by default, *to confirm*).
- While presenting, the operator can **switch from the operator view to the editor**, change songs and settings, and the display follows. Changes reach the display when the operator presses **Update display** (or moves to another slide), so half-typed edits never show.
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

## Not depending on the internet

- Once a presentation is open, presenting **never needs the internet**: slides, fonts and backgrounds are all on the device.
- **Reload safety:** the website can be installed, and then reopens **without internet** after a reload or crash, restoring the current presentation from the recovery copy ([presentations.md](presentations.md#kept-on-this-device)); after a closed tab, the **Continue** link brings it back. No songs or libraries are kept offline on the website; that's what the apps are for ([libraries.md](libraries.md#offline-use)).

## Avoiding accidental changes on screen

- **Single click selects or scrolls; double-click presents**, everywhere.
- **Slide controls only work when the cursor isn't in a text box**, e.g. after pressing **Esc** or clicking the preview. In the lyrics box, arrow keys move the cursor as usual.
- **Editing a song that's on screen:** edits appear the **next time a slide is shown**. The slide on screen doesn't change while someone types.

## Other

- **Add a song while presenting:** search for and add a song without leaving the display. The audience sees nothing until the operator moves to it.
- **Fade between slides:** an option in **Presentation settings** (saved in the preset). The same option adds fades to exported PPTs, with the same fixed short duration ([export.md](export.md)).

## Remote control from a phone

**Status: Decided** (built after saved presentations; see the roadmap)

- The operator starts a **live session** from the display. A phone joins by scanning a **QR code**, which **opens the phone app if it's installed** and the browser otherwise. The phone can:
  - see the song list and slides;
  - go to the next or previous slide;
  - jump to a song or section;
  - use black screen and clear text.
- In the desktop apps, the remote also works **over the local Wi-Fi with no internet** ([desktop-and-phone.md](desktop-and-phone.md#connection)).
- On the website, works **through the internet** (via the app's server). Browsers can't talk directly to devices on the local Wi-Fi. Churches without internet can use a desktop app.
- Doesn't need the presentation to be saved: the live session shares it while presenting.
- **Safety:**
  - the QR code is shown **only on the operator's screen**, never on the audience or stage display, so people in the room can't scan it;
  - sessions end when the presentation is closed.
- The same live-session mechanism can later power **live follow-along** on congregation phones.

## Later

- **Livestream output** (lyrics on a transparent or green background).
- **Live follow-along** on congregation phones.
- **Showing slides from the phone** ([desktop-and-phone.md](desktop-and-phone.md)).
