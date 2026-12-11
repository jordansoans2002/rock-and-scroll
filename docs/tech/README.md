# Tech decisions

These files describe **how** the rebuilt Rock and Scroll is built, one topic per file. **What** it does is in [../features/](../features/README.md), and the build order is in [../roadmap.md](../roadmap.md).

Statuses match the feature files: **Decided**, **Later**, **To discuss**, **Dropped**.

| File | Covers | Status |
|---|---|---|
| [platform.md](platform.md) | Platform shape: website, desktop apps, phone apps; code layers | Decided |
| [framework.md](framework.md) | Language, UI framework (Vue + Nuxt), state, repo layout | Decided |
| [lyrics-format.md](lyrics-format.md) | Song data model, lyrics text syntax, server storage, device library layout | Decided |

## Topics still to decide

**For Phase 1**
1. **Lyrics text box:** CodeMirror or a plain text box
2. **Slide rendering and text measuring:** how the preview draws slides so line wrapping matches the exported PPT
3. **Fonts:** which fonts are bundled for Kannada, Devanagari and English, licensing, and how they reach the PPT
4. **PPT generation:** library, and how slides, notes and styles map into the file
5. **Settings and presets model:** four levels, overrides, preset storage
6. **Device storage:** recovery copy, own presets, last-used settings
7. **UI components and visual design**
8. **Code quality:** tests, linting, formatting, CI
9. **Website hosting and deployment** for Phase 1

**Later phases**
- Phase 2: display windows on chosen screens; reload safety (offline app files)
- Phase 3: database, sign-in provider, server hosting, API design, search across scripts, email sending, error reporting
- Phase 5: Capacitor setup, device library file layout, sync protocol for offline copies
- Phase 7: live sessions over WebSocket
- Phase 8: Electron or Tauri, PowerPoint helper, local Wi-Fi server and pairing
- After Phase 8: text recognition for images and PDFs
