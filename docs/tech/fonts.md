# Fonts

**Status: Decided** (2026-12-11)

The preview matches the PPT only if the browser and PowerPoint use the same font ([slide-rendering.md](slide-rendering.md)).

## Decisions

1. **A small, chosen set of open-licence fonts is bundled** with the app, served from the app itself (never from Google Fonts or other outside services) and loaded only when a slide uses them. Starting list, final picks during building:
   - **Kannada:** Noto Sans Kannada, Noto Serif Kannada, one display-style font (e.g. Baloo Tamma 2 or Anek Kannada);
   - **Devanagari:** Noto Sans Devanagari, Noto Serif Devanagari, one display-style font (e.g. Baloo 2 or Anek Devanagari);
   - **English:** Noto Sans, Noto Serif, one or two others.
   - **Built-in presets use bundled fonts**, so the preview is exact on every device.
2. **Fonts are embedded in the exported PPT**, so it looks right on any church PC without installing anything. Most PPT libraries can't do this, so it needs a **prototype**, tested on PowerPoint for Windows with Kannada and Devanagari fonts.
3. **Fallbacks** if embedding isn't reliable:
   - the export summary lists the fonts the PPT needs, with a download link to install them once;
   - built-in **"Windows" presets** using **Nirmala UI**, which every Windows 10 and 11 PC has. It's also what PowerPoint on Windows falls back to for Kannada and Devanagari today, so it's the look churches already know. Exact preview on Windows, close elsewhere.
4. **Custom fonts** (installed by the user): allowed, with a warning. Chrome and Edge can list installed fonts with the user's permission. If the device showing the preview doesn't have the font, measuring isn't reliable and the warning says so.
5. **The same bundled fonts are used for the PDF download**.

## Notes

- The user's church currently uses PowerPoint's defaults, so for Kannada and Devanagari it sees Nirmala UI.
