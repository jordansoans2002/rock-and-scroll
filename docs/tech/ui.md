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

## Screen language

- **English now; Kannada and Hindi possible later.**
- All screen text lives in **translation files from day one**, using `@nuxtjs/i18n`, so adding a language later is translation work only.
- This is about the app's own buttons and menus, not lyrics.
