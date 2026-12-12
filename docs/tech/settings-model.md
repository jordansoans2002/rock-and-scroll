# Settings and presets model

**Status: Decided** (2026-12-11)

How settings are stored and combined. The rules for what goes where are in [settings.md](../features/settings.md).

## Decisions

1. **Each level stores only what it changes** (a partial set of settings). Core works out each effective value by applying the levels in order:

   ```
   app defaults → preset → song → this presentation (all songs) → this presentation (this song)
   ```

   Changing a Presentation setting without saving the preset sets the **all songs** layer; a temporary change to one song sits above it.
2. **Core reports where each value came from** (app default, preset, song, presentation). The UI marks values changed from the level below and offers **reset**, which drops back to the level below. In Phase 1.
3. **One settings definition in core** describes every setting: type, allowed values, default, unit, which levels may set it, UI label and control type. It drives defaults, validation of all incoming data (API, `library.json`, preset files, imports), and the generated settings panels. Level rules follow from it: e.g. a song can't set the background, and a **stage preset's definition has no settings that change the slide count**. Validation with **Zod**.
4. **Units:** all sizes stored in **points**. Margins shown in cm or inches, as the user chooses, converted for display only.
5. **Format version** on every stored preset and song record. Core upgrades old records when reading; unknown settings are kept, missing ones fall back to defaults.
6. **Exported presets** are a small, readable `.json` file.
7. **Last used settings** = the chosen preset plus the "all songs" presentation layer.
