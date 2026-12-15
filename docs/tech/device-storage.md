# Device storage (website)

**Status: Decided** (2026-12-11)

What the website keeps on the device: recovery copies of presentations, My presets, last used settings, and reader preferences (Phase 3).

## Decisions

1. **IndexedDB**, through the storage service, with the small `idb` wrapper. Not localStorage, which stores only text and blocks the page while writing.
2. **Recovery copies are written** about half a second after typing pauses, and always when the tab is hidden or closed.
3. **The last 5 presentations are kept**, each with the time it was changed. What the user sees is in [presentations.md](../features/presentations.md#kept-on-this-device). *(Updated 2026-12-15.)*
   - **Each tab remembers its presentation in `sessionStorage`**, which survives a refresh and Ctrl+Shift+T but not a new tab. That's how a refresh restores and a new visit starts blank.
   - **A tab holds a Web Lock named after its presentation** while it has it open. A tab duplicated by the browser (which copies `sessionStorage`) can't take the lock, so it starts blank instead of sharing the copy. The Recent list asks which locks are held to show "open in another tab", and tabs tell each other about changes to the list over a `BroadcastChannel`.
   - Blank presentations aren't written; one that becomes blank again is removed.
   - **Leaving the page also writes the copy to `sessionStorage` at once**, because IndexedDB may not finish writing while a page unloads. The next load of that tab uses it if it's newer.
   - Older ones drop off automatically, never one that's open. This is recovery, not saving ([settings.md](../features/settings.md#saving-is-always-explicit)).
4. **Persistent storage is requested** from the browser, so it doesn't clear the data when space runs low. My presets can be exported to a file for a real backup.
5. **Format versions** on recovery copies, as for presets and songs ([settings-model.md](settings-model.md)), so an update can restore a presentation saved by the previous version.
6. **The apps** use the same storage service, backed by the app's own files.
