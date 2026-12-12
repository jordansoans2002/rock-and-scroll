# Tech decisions

These files describe **how** the rebuilt Rock and Scroll is built, one topic per file. **What** it does is in [../features/](../features/README.md), and the build order is in [../roadmap.md](../roadmap.md).

Statuses match the feature files: **Decided**, **Later**, **To discuss**, **Dropped**.

| File | Covers | Status |
|---|---|---|
| [platform.md](platform.md) | Platform shape: website, desktop apps, phone apps; code layers | Decided |
| [framework.md](framework.md) | Language, UI framework (Vue + Nuxt), state, repo layout | Decided |
| [lyrics-format.md](lyrics-format.md) | Song data model, lyrics text syntax, server storage, device library layout | Decided |
| [lyrics-editor.md](lyrics-editor.md) | Lyrics text box (CodeMirror 6) and the typing test | Decided |
| [slide-rendering.md](slide-rendering.md) | Slide layout in core, HTML renderer, text measuring, PowerPoint matching | Decided |
| [fonts.md](fonts.md) | Bundled fonts, embedding in PPT, fallbacks, custom fonts | Decided |
| [ppt-generation.md](ppt-generation.md) | Our own PPTX writer, mapping, validation | Decided |
| [settings-model.md](settings-model.md) | Settings levels, sources and reset, settings definition, format versions | Decided |
| [device-storage.md](device-storage.md) | IndexedDB, recovery copies (last 5), persistent storage | Decided |
| [ui.md](ui.md) | Nuxt UI, drag and panels, visual design process, screen language | Decided |
| [code-quality.md](code-quality.md) | Toolchain, linting, tests, CI | Decided |
| [hosting.md](hosting.md) | Website hosting and deployment, domain | Decided |

## Topics still to decide

**For Phase 1:** all decided.

**Later phases**
- Phase 2: display windows on chosen screens; reload safety (offline app files)
- Phase 3: database, sign-in provider, server hosting, API design, search across scripts, email sending, error reporting, PPT import, domain (worship.man-behind.com to confirm)
- Phase 6: Capacitor setup, sync protocol for offline songbooks
- Phase 7: live sessions over WebSocket
- Phase 8: Electron or Tauri, PowerPoint helper, local Wi-Fi server and pairing
- After Phase 8: text recognition for images and PDFs
