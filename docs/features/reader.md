# Reader mode

**Status: Decided**

Finding and reading lyrics. Doesn't need a presentation or a sign-in.

- **Separate addresses:** the reader at `/`, each song at its own readable address (e.g. `/song/kh-112-song-title-b`; church libraries add their name), and the presentation editor at `/presenter`.
- **Everyone lands on the reader.** Building a presentation is one step away (**Create presentation**, and **Add to presentation** on each song). *(Decided 2026-12-12.)*
- The reader is **focused on lyrics**: as little on screen as possible besides the search box and the song.
- **Older people reading on phones** are a main audience: large, easy controls, and the **Slide view** below.

## Finding songs

- **Search** by any title, songbook number ("112", "KH 112"), singer / artist, tags, or words from the lyrics ([libraries.md § Songbooks](libraries.md#songbooks)).
- Searches the **app library** by default, or the library the user has selected.
- **Browse:** library → songbook → songs, sorted by number or title, with a "go to number" box.
- **Recently viewed** songs, saved on the device.

## Song page

- **One version by default.** The version picked is **remembered by name**, so the next song opens in the same language without choosing again.
- A **second version** (e.g. a translation) is optional and added by hand.
- **Two versions on screen** *(changed 2026-12-12: was stacked on phones)*:
  - **side by side** on wide screens and on phones in landscape;
  - on phones in portrait, **a switch** flips between the two, one version at a time.
- Full sections, ignoring slide breaks.
- Show or hide:
  - **section labels**;
  - **chords** (when present);
  - **song details** (lyricist, composer, copyright, songbook number, key).
- **Stanza selection**, **font size** (a large **A− / A+** on the page, not in a menu; the last size is remembered) and **dark mode**.
- Preferences are saved on the device ([settings.md](settings.md#reader-preferences)).
- Mobile-friendly.

## Slide view

*(Decided 2026-12-12; replaces "View as slides", which was Later.)*

A simple full-screen mode for reading along in church, especially for older people on phones. Opened from one button on the song page.

- **Full screen, one version only**: the one being read (the first, if two were showing). No menus or settings, just the lyrics and a small ✕ to leave.
- **One slide per screen**, using the **song's slide breaks**, the same as when presenting, so it matches what the projector shows.
- **Text fills the screen automatically**, as large as the slide allows.
- **Tap the right half or swipe** for the next slide; the left half goes back. A small "3 / 8" shows the position. The chorus repeats in sung order.
- **One line** option: one line at a time, larger still, with the **next line smaller and dimmed underneath** so the reader can read ahead.
- **High contrast** (white on black, or black on white), and the **screen stays awake** while it's open.
- Later, **live follow-along** uses this screen: the phone follows the operator's display instead of being tapped.

**Actions**: **Slide view** is the main button; the others are in a **⋯ menu**:
- **Add to presentation:** opens the presenter (`/presenter`) with this song added. *(No longer a main button, 2026-12-12; Create presentation stays in the top bar.)*
- **Download PDF:** one song, for reading, printing or sharing: the title, the lyrics in the versions being shown, the chosen stanzas, and chords if switched on. Single songs only, never whole songbooks or libraries.
- **Save to device library** (apps only).
- **Share link** (public libraries only).
- **Report this song.**

## Later

- **Transpose** chords.

## Maybe later

- Favourites.

## Dropped

- A line-by-line layout in the reader. Line by line is a slide layout only ([slides.md](slides.md#layout)).
