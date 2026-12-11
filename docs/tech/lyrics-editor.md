# Lyrics text box

**Status: Decided** (2026-12-11)

## Decision

- The lyrics box (one per version, in the song editor) uses **CodeMirror 6**.
- Wrapped in a **thin Vue component of our own**, not a third-party wrapper.
- Styled like a normal text box: no line numbers, line wrapping on.

## What it provides

- **Colour** for section labels, break markers and `{G}` chords.
- **Warnings on the line**: underline or margin icon, with the reason.
- **Exact cursor position**, so the preview follows the slide being typed; clicking a slide in the preview scrolls the lyrics to its text and briefly highlights it ([preview.md](../features/preview.md)).
- A base for the **visual chord editor** later: chords shown as tags above words while the stored text stays `{G}` ([chords.md](../features/chords.md)).

## Typing test (first task of Phase 1)

Before building on it, a small test page checks typing and pasting in Kannada, Devanagari and English:

| Keyboard | Must work |
|---|---|
| Gboard on Android (Kannada, Hindi, and their English-letters modes) | Yes |
| Windows built-in Kannada and Hindi keyboards | Yes |
| Mac built-in Kannada and Hindi keyboards | Yes |
| Pasting from WhatsApp, web pages and Word | Yes |
| Third-party tools (Nudi, Baraha and similar) | Not required; may be supported later |

**Result (2026-12-11):** the test page was built (`/dev/typing-test`) and, after trying it, the decision was to **go ahead with CodeMirror**.

**If the test had failed:** a plain text box instead. The preview still follows the cursor; warnings show only in the preview; the visual chord editor needs another approach.
