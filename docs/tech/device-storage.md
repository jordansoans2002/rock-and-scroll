# Device storage (website)

**Status: Decided** (2026-12-11)

What the website keeps on the device: recovery copies of presentations, My presets, last used settings, and reader preferences (Phase 3).

## Decisions

1. **IndexedDB**, through the storage service, with the small `idb` wrapper. Not localStorage, which stores only text and blocks the page while writing.
2. **Recovery copies are written** about half a second after typing pauses, and always when the tab is hidden or closed.
3. **The last 5 presentations are kept**, each with a time and its first song titles:
   - each tab saves its own presentation, so two tabs don't overwrite each other;
   - the most recent is restored on opening; a **Recent** menu shows the others;
   - older ones drop off automatically. This is recovery, not saving ([settings.md](../features/settings.md#saving-is-always-explicit)).
4. **Persistent storage is requested** from the browser, so it doesn't clear the data when space runs low. My presets can be exported to a file for a real backup.
5. **Format versions** on recovery copies, as for presets and songs ([settings-model.md](settings-model.md)), so an update can restore a presentation saved by the previous version.
6. **The apps** use the same storage service, backed by the app's own files.
