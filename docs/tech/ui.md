# UI components, visual design and screen language

**Status: Decided** (2026-12-11)

## Components

- **Nuxt UI**: Nuxt's own component library, built on **Reka UI** (accessible components: keyboard, focus, screen readers) and styled with **Tailwind CSS**. Covers dialogs, menus, tabs, the title-bar search dropdown, colour picker, command palette, toasts and dark mode.
- **vue-draggable-plus** (SortableJS) for drag-to-reorder, including touch on phones.
- **Nuxt UI's Splitter** (Reka UI) for the split between lyrics and preview; it remembers the size between visits and can be resized from the keyboard. The **side panel width** uses a small handle of our own, because the Splitter keeps sizes as proportions and the panel would shrink whenever another panel opened. *(Changed 2026-12-12: was splitpanes.)*
- Rejected: Vuetify and Quasar (Material Design look), PrimeVue (heavier, less tied to Nuxt), shadcn-vue (component code copied into the project and maintained by us).

## Visual design

- **Wireframes done (2026-12-12):** layout only, grey boxes, on a design canvas: <https://claude.ai/artifact/HQyhUfBQ5c8UEZSo2n5WVV> (private to the owner; the first agreed layout is saved as the version labelled *"Layout v1 agreed (2026-12-12)"*). Boards: presentation editor (desktop, with every panel), export, menus and dialogs, phone, live display (Present dialog, operator view, editor while live), reader (home, search, song page, phone, Slide view). The decisions are written below in *Screen layout*; this file is the record, the canvas is the picture.
- **No separate Nuxt mockup.** *(Decided 2026-12-12.)* The real screens are built straight from the wireframes with Nuxt UI, starting with the editor's outer frame (top bar, edge tabs, panels, preview strip) filled with sample songs. The **look** (colours, type, spacing, dark mode) is reviewed on that first real screen, then features are added to the same code.
- **Dark mode** from the start: operators work in dark rooms.

## Look

Decided 2026-12-13, reviewed live on the editor frame. Set in `app.config.ts` and `main.css`; easy to change later.

- **Main colour: violet** (selection, the cursor, main buttons). In light mode the darker 600 shade, so white text on buttons is readable; in dark mode Nuxt UI's 400.
- **Colours with fixed meanings**, which the main colour must stay clear of:
  - **red:** live / on screen, and delete;
  - **amber / yellow:** warnings (e.g. "may not fit", Update display);
  - **green:** success.

  Orange and greens were considered and rejected: orange is too close to red and amber, and green next to red can't be told apart with red–green colour blindness (the operator view shows red and selection frames side by side).
- **Greys: zinc.**
- **Font: Noto Sans** for the screen and the lyrics boxes, with Noto Sans Kannada and Devanagari for those scripts: the same family as the slide fonts, so scripts match and the app looks the same on every device. Served from the site (`@nuxt/fonts` downloads it at build time), never from Google. Lyrics boxes at **16 px**.
- **Corners: medium** (0.375 rem).
- **Disabled controls at 50%** (Nuxt UI's 75% still looked clickable).
- **Dark mode** follows the system setting, with a switch.
- **Notices (toasts) at the bottom centre**, just below the lyrics boxes, with **Undo** in the notice for actions that change lyrics or remove things. Inside a dialog, Undo goes in the dialog itself, since the page behind a dialog can't be clicked. Not in the middle of the screen, where they would cover the lyrics being checked. *(Decided 2026-12-13.)*

## Screen layout

Decided 2026-12-12, from the wireframes ([canvas](https://claude.ai/artifact/HQyhUfBQ5c8UEZSo2n5WVV)):

- **Top bar:** the **Library** button, then the **presentation's name**, editable in place ([presentations.md](../features/presentations.md#name)); Present and Export on the right. No app name *(changed 2026-12-15)*; the app's version is at the bottom of the Presentations panel. The **Library** button picks the **active library** (default: the app library; any library the user can access, with search if the list is long). Song search, songbooks and presets come from it (Phase 3). New presentation and Recent move to the Presentations panel.
- **Side panels open from vertical tabs on the screen edges:** **Presentations** (new presentation; from Phase 7, the selected library's saved presentations; and the unsaved recent ones on this device, [presentations.md](../features/presentations.md#presentations-list)) and **Songs** on the left; **Presentation settings**, **Song settings** and **Song details** on the right, in that order *(order changed 2026-12-12)*. Each tab opens and closes its panel, and the panels push the editor narrower rather than covering it. **Songs starts open; settings start closed.**
- **Settings are two lists, not one:**
  - **Song settings:** in this order:
    - **Stanzas shown** (text box);
    - **Layout**: three picture buttons (stacked, side by side, line by line);
    - **New slide at**: section labels (always), break marker, blank lines in a row, repeat the chorus after each stanza, and last **every N lines** (lines per slide, from Presentation settings; a change here is for this song in this presentation only, with the usual mark and reset) *(added 2026-12-15)*;
    - **font, size, line spacing, bold / italic** for each version;
    - **Style for this song (not saved)**, a section that opens and closes: slide background, a background for each version's text box, text colours, alignment and margins, for this song only.
  - **Presentation settings:** the preset picker and how every slide looks (aspect ratio, background, colours, margins, title slide, footer and so on), with text settings for the **first** and **second version** (size, largest size, text colour, area background). **Splitting into slides** holds lines per slide and the max-lines warning; **Two versions** holds stacked layout (equal halves or together) and the gap between versions; **Text background** picks Area, Band or Box with picture buttons, plus colour and padding *(added 2026-12-15; wireframe "Presentation settings: every setting")*. Settings with two or three choices (aspect ratio, alignment, vertical alignment, stacked layout) use a **switch** of buttons rather than a dropdown. **Lines per slide** shows Off when empty; pressing − at 1 turns it off.
  - No source labels: a **mark on changed settings**, with a reset button ([settings.md](../features/settings.md#settings-levels)).
  - **Presentation settings layout** *(decided 2026-12-15, to make the panel less crowded)*:
    - Groups in this order: **Slide** (aspect ratio, background, margins), **Text** (the two versions' size, largest size, smallest size and text colour as a small table with **1st** and **2nd** columns; alignment and vertical alignment), **Two versions** (stacked, gap), **Text background** (Area, Band or Box; with Area, each version's area colour in **1st** and **2nd** columns; with Band or Box, its colour and padding), **Lines** (lines per slide, most lines), **Title slide**, **Footer**, **More**.
    - **Slide** and **Text** are always open. The others **open and close**; closed, they show a one-line summary (e.g. "Not split by lines", "Off") and a dot when something inside was changed. Whether each is open is remembered while the app is open.
    - **Title slide and footer options stay in view when switched off**, greyed out and disabled, so it's clear what turning them on gives.
    - **Help text sits behind an ⓘ** beside the label; only messages explaining why something is greyed out stay on screen.
    - **Alignment switches use icons**; rows have no lines between them, only between groups.
    - The reset button **keeps its space** when hidden, so controls never move while they're being used.
- **Saving:** each part saves on its own: a save button at the **bottom of each lyrics box** (that version's lyrics; later also *import from image or PDF*), on **Song settings**, on **Song details**, and the preset in **Presentation settings**. **Song details** also has **Save song** (whole song) to the active library, with a dropdown for other libraries, the device library and save as new.
- **Versions:** a dropdown above each lyrics box picks which version it shows, so the order is set there. The dropdown also adds and manages versions.
- **Lyrics boxes** for two versions sit **side by side** when the lyrics area has room for two boxes of about 360 px. When it doesn't (side panels open on a smaller screen, phones), **1st / 2nd tabs** show one box at a time. The boxes are **never stacked**. The tabs remember which version was showing. *(Decided 2026-12-12; replaces stacking on narrow screens.)*
- **Desktop layout from 1024 px wide**; below that, and on phones turned sideways, the phone layout with drawers (below). The lyrics area always keeps room for one box, so the Songs panel can't be dragged wide enough to squeeze it.
- **Preview** goes **below** the lyrics. A **minimise icon** on its right collapses it to a thin bar with the **Audience** and **Stage** buttons and the warning count; pressing either button opens the preview again. Open by default; the choice is remembered.
- **Menus:** each presentation and each song in the side lists has a **⋯ menu**:
  - presentation: open, export PPT, duplicate, delete; the open one also has rename and clear songs;
  - song: duplicate, export this song, remove.
- **Delete and remove** live only in the ⋯ menus, never as a separate button. They act at once and show an **Undo** notice for a few seconds, with no "Are you sure?" box.
- **Phone and small tablet: the same screen, made responsive**, not a separate design:
  - the edge tabs become two buttons that open **drawers** over the editor: **☰** (left: Presentations, Songs) and **⚙** (right: Presentation settings, Song settings, Song details);
  - the drawers hold **the same panels** as the desktop, with rows at least 44 px tall for touch;
  - **one lyrics box at a time**, with a **1st / 2nd** switch that also picks the versions; side by side again when the phone is turned sideways;
  - the preview is the same strip with smaller slides; it **minimises itself while the on-screen keyboard is open**;
  - dark mode and Present move into a menu in the top bar;
  - the top bar shows the **presentation's name**; the **Library** button moves to the top of the ☰ drawer *(decided 2026-12-15)*.
- **Live display (Phase 2):**
  - **▶ Present** opens a dialog: what to show (audience, audience + stage, stage only), a screen for each, or one screen only. It remembers the last choices.
  - While presenting, a **live bar** sits under the top bar in every view: LIVE and what's on screen, an **Editor | Operator view** switch, previous and next, **Black (B)**, **Clear text**, **Update display** (lit with a count when edits haven't reached the screen), **Stop**.
  - The **operator view** replaces the editor area: the on-screen slide large, the next slide beside it, all slides grouped by song below. Edge tabs and panels stay the same, with Songs and Presentations on the left.
  - **Red** marks what's on screen (slide border, dot on the song); **blue** stays for selection and the cursor.
  - Opening another presentation while presenting asks first.
- **Reader** ([reader.md](../features/reader.md)): home with one big search box, recently viewed and songbook cards; search results show number, title or first line, versions and why it matched; the song page has **Slide view** as the main button, a **⋯ menu** (add to presentation, PDF, share, report), a version picker with an optional 2nd version, Stanzas, a large **A− / A+**, and **⚙ reading options** in the same settings list as the editor. Top bar: library button and **Create presentation**.
- **Behaviour is the same on every screen size** (menus, delete with undo, saving, minimise); only the layout changes. Double-click becomes double-tap, and hover hints show on tap.
- **Resizable panels:** the song list width and the split between lyrics and preview.

## Open questions

Small points left open during wireframing, to settle while building:
- What a song list shows when nothing was searched (songbook and number, then a title or the first line?) ([songs.md](../features/songs.md#titles)).
- **Add to presentation** from the reader when a presentation is already open: add to it (with Undo), or start a new one? Assumed: add to it.
- **Save song ▾** dropdown details: libraries listed, save as new, device library ([song-editor.md](../features/song-editor.md)).
- The library picker with many libraries: search inside it?

## Screen language

- **English now; Kannada and Hindi possible later.**
- All screen text lives in **translation files from day one**, using `@nuxtjs/i18n`, so adding a language later is translation work only.
- This is about the app's own buttons and menus, not lyrics.
