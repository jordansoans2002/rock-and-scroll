# UI components, visual design and screen language

**Status: Decided** (2026-12-11)

## Components

- **Nuxt UI**: Nuxt's own component library, built on **Reka UI** (accessible components: keyboard, focus, screen readers) and styled with **Tailwind CSS**. Covers dialogs, menus, tabs, the title-bar search dropdown, colour picker, command palette, toasts and dark mode.
- **vue-draggable-plus** (SortableJS) for drag-to-reorder, including touch on phones.
- **splitpanes** for resizable panels.
- Rejected: Vuetify and Quasar (Material Design look), PrimeVue (heavier, less tied to Nuxt), shadcn-vue (component code copied into the project and maintained by us).

## Visual design

- Designed while building the Phase 1 screens, with **mockups of the main screens reviewed first**: presentation editor with preview, settings, phone layout.
- **Dark mode** from the start: operators work in dark rooms.

## Screen layout

Decided 2026-12-12, from the wireframes ([canvas](https://claude.ai/artifact/HQyhUfBQ5c8UEZSo2n5WVV)):

- **Top bar:** a **Library** button picks the **active library** (default: the app library; any library the user can access, with search if the list is long). Song search, songbooks and presets come from it (Phase 3). New presentation and Recent move to the Presentations panel.
- **Side panels open from vertical tabs on the screen edges:** **Presentations** (new presentation, the recent ones on this device, later saved ones) and **Songs** on the left; **Song settings** and **Presentation settings** on the right. Each tab opens and closes its panel, and the panels push the editor narrower rather than covering it. **Songs starts open; settings start closed.**
- **Settings are two lists, not one:**
  - **Song settings:** in this order:
    - **Stanzas shown** (text box);
    - **Layout**: three picture buttons (stacked, side by side, line by line);
    - **New slide at**: section labels (always), break marker, blank lines in a row, and repeat the chorus after each stanza;
    - **font, size, line spacing, bold / italic** for each version;
    - **Style for this song (not saved)**, a section that opens and closes: slide background, a background for each version's text box, text colours, alignment and margins, for this song only.
  - **Presentation settings:** the preset picker and how every slide looks (aspect ratio, background, colours, margins, title slide, footer and so on), with text settings for the **first** and **second version** (size, largest size, text colour, box background).
  - No source labels: a **mark on changed settings**, with a reset button ([settings.md](../features/settings.md#settings-levels)).
- **Saving:** each part saves on its own: a save button at the **bottom of each lyrics box** (that version's lyrics; later also *import from image or PDF*), on **Song settings**, on **Song details**, and the preset in **Presentation settings**. **Song details** also has **Save song** (whole song) to the active library, with a dropdown for other libraries, the device library and save as new.
- **Versions:** a dropdown above each lyrics box picks which version it shows, so the order is set there. The dropdown also adds and manages versions.
- **Lyrics boxes** for two versions sit **side by side** on wide screens and one above the other on narrow screens.
- **Preview** goes **below** the lyrics. A **minimise icon** on its right collapses it to a thin bar with the **Audience** and **Stage** buttons and the warning count; pressing either button opens the preview again. Open by default; the choice is remembered.
- **Phone:** *to discuss*; the wireframe shows tabs for Songs / Lyrics / Preview / Settings, but a different layout is being considered.
- **Resizable panels:** the song list width and the split between lyrics and preview.

## Screen language

- **English now; Kannada and Hindi possible later.**
- All screen text lives in **translation files from day one**, using `@nuxtjs/i18n`, so adding a language later is translation work only.
- This is about the app's own buttons and menus, not lyrics.
