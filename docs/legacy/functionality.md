# Functionality

> **Legacy:** this describes the app as it was before the rebuild (commit `5e8526e`). It's kept for reference only. It is **not** a source of requirements or design decisions for the rebuild; see [../features/](../features/README.md) and [../roadmap.md](../roadmap.md).

This describes what the app does today, based on the code at commit `5e8526e`. Where the UI shows something that doesn't work yet, this doc says so.

## 1. User workflow

1. Open the app. It starts with one blank song.
2. In the **song editor** (center), enter a title and paste lyrics into one or both lyric panes. Each pane has its own language label.
3. Add more songs with **Add song** (in the editor header or the `+` at the bottom of the song list).
4. Reorder songs by dragging cards in the **song list** (left). Select a card to edit that song. Use the trash icon to delete it.
5. Open **Song Settings** (vertical button bar, far right) to change how the selected song is split and styled.
6. Open **Presentation Settings** to change slide ratio, units and title style. This panel also holds the **default song settings**, which apply to songs created afterwards.
7. Use **Show Preview** (footer) to see the selected song's lyric slides in a resizable tray at the bottom.
8. Use **Create Presentation** (footer) to send everything to the backend. The browser then downloads `lyrics.pptx`.

### Screen layout

```
┌──────────────┬───────────────────────────────┬──────────────┬──┐
│ Song list    │ Song editor                   │ Settings     │ P│
│ (300–350px,  │  Title [.........] [Add song] │ panel        │ r│
│  resizable)  │  ┌─ Lang 1 ──┐ ┌─ Lang 2 ──┐  │ (250–300px,  │ e│
│              │  │ lyrics    │ │ lyrics    │  │  resizable,  │ s│
│ [drag cards] │  │           │ │           │  │  toggled)    │ /│
│     [+]      │  └───────────┘ └───────────┘  │              │ S│
├──────────────┴───────────────────────────────┴──────────────┤ o│
│ Preview tray (100–400px, resizable, toggled)                │ n│
├─────────────────────────────────────────────────────────────┤ g│
│                        [Show Preview] [Create Presentation] │  │
└─────────────────────────────────────────────────────────────┴──┘
```

Panel sizes are kept in React state and CSS variables. They are not persisted.

## 2. What the generated PPTX contains

For each song, in list order:

1. **A title slide.** It shows the song title, using the presentation-level *title style* (bold, no wrap) on the song's background color. The text box is fixed at x = 0.5in, y = 40%, w = 90%, h = 1in.
2. **One lyric slide per chunk** produced by the splitting rules in §4. Each slide uses the song's background color and holds one or two text boxes (§5).

The output is a single file named `lyrics.pptx`.

## 3. Settings reference

The settings UI is generated from metadata in [shared/src/types/settingsMetadata.ts](../../shared/src/types/settingsMetadata.ts). Defaults come from [shared/src/defaults/defaultSettings.ts](../../shared/src/defaults/defaultSettings.ts).

### Presentation settings (global, persisted to localStorage)

| Setting | Options / range | Default |
| --- | --- | --- |
| Slide ratio | `16x9` (13.33 × 7.5 in), `4x3` (10 × 7.5 in) | `16x9` |
| Unit | `px` (96/in), `cm`, `in`. Applies to padding and gap. | `px` |
| Title style | Text style (see below) | Arial 64, black, centered |

### Song settings (per song; defaults persisted to localStorage)

| Group | Setting | Options / range | Default |
| --- | --- | --- | --- |
| — | Orientation | `sideBySide` (two columns), `stacked` (two rows) | `sideBySide` |
| — | Stanzas | Comma-separated numbers. **Not implemented** (§7). | `[]` |
| Separation | Mode | blank lines / lines per slide / symbol (§4) | blank lines |
| Separation | Blank lines | 1–10 | 2 |
| Separation | Lines | 1–16 | 1 |
| Separation | Symbol | Free text (suggestions `;`, `###`) | `%` |
| Padding | Left / Top / Right / Bottom | 0–800, in the chosen unit | 12 |
| Padding | Gap | 0–800. Space between the two language boxes. | 12 |
| Text1 style / Text2 style | Font | Free text (suggestions Arial, Times New Roman) | Arial |
| | Size | 1–144 pt | 32 |
| | Color | Hex `#RRGGBB` (text box or color picker) | `#000000` |
| | Horizontal align | center / left / right / justify | center |
| | Vertical align | middle / top / bottom | middle |
| Background | Color | Hex | `#FFFFFF` |

**How defaults flow:** the *default song settings* are copied into each **new** song when it is created. Changing the defaults does not change songs that already exist. Each song's own settings are held in memory only.

## 4. How lyrics are split into slides

The logic is in [shared/src/utils/separateIntoSlides.ts](../../shared/src/utils/separateIntoSlides.ts). The same function runs in the browser for the preview and on the server for generation.

The two language texts are split **independently** with the same rule. The pieces are then **paired by index**: piece *i* of language 1 goes on the same slide as piece *i* of language 2. If one language has fewer pieces, its side of the extra slides is empty.

| Mode | Rule |
| --- | --- |
| **Blank lines** | Split wherever there are at least *N* consecutive blank lines (lines that contain only spaces or tabs count as blank). With the default *N* = 2, **a single blank line does not split**. Each piece is trimmed. |
| **Lines per slide** | Take *N* lines at a time. Language 1 line *k* stays aligned with language 2 line *k*. |
| **Symbol** | Split on every occurrence of the symbol string (matched literally). Each piece is trimmed. |
| Blank lines + lines per slide, Symbol + lines per slide | Defined in the type system. They currently behave like *lines per slide* alone, and the UI cannot select them (§7). |

Limits: a song that splits into more than **50** slides is rejected with an error. See [shared/src/config.ts](../../shared/src/config.ts).

Edge cases worth knowing:
- A leading or trailing separator (for example lyrics that end with `%`) produces an empty piece. That becomes a blank slide with background only.
- If the two languages have different stanza counts, every slide after the first mismatch is misaligned. Nothing warns about this.

## 5. Slide layout

The layout is computed in [shared/src/utils/arrangeInSlide.ts](../../shared/src/utils/arrangeInSlide.ts). Everything is in inches, using the slide sizes from §3.

- **Content area** = slide size minus left/right/top/bottom padding.
- **Side by side:** two equal columns, `(contentWidth − gap) / 2` wide, each the full content height. If a slide has only language 1, its box takes the full content width.
- **Stacked:** two equal rows, `(contentHeight − gap) / 2` tall, each the full content width. If a slide has only language 1, its box takes the full content height.
- Text boxes wrap. The font size is used exactly as entered: nothing shrinks text to fit. (An unused `adaptiveFontSize` helper exists.)
- The generated PPTX names fonts but doesn't embed them. A font must be installed on the presenting machine. For Devanagari or other non-Latin scripts, pick a font that supports them.

## 6. Preview

The preview tray renders the **selected song's lyric slides** as SVG at the true slide aspect ratio, using the same split and layout code as the generator. A text box whose content overflows is visually flagged, which helps catch font sizes that are too large.

What the preview does **not** show yet: the title slide, the background color (it always draws white), and per-slide layout changes. See [review.md](review.md#preview-does-not-match-output).

## 7. Partially built or placeholder features

These appear in the UI or code but don't work yet:

| Feature | State |
| --- | --- |
| Stanzas (pick and order stanzas) | `splitByStanzas` is a stub that returns the full text. Typing into the field also corrupts the value type and makes generation fail (see review). |
| Combined separation modes | The dropdown entries map to `symbol`. The splitting logic overwrites results instead of chaining them. |
| Lyrics pane **Upload / Save / Reset** buttons | No-ops |
| Title and language suggestions | Hard-coded placeholders (`a, b, c`, `ABC, BCD`) |
| Google Sign-In | The GSI script is loaded and `VITE_GOOGLE_CLIENT_ID` is configured, but nothing uses them |
| `GET /presentations/default-settings` | Listed in the frontend endpoint constants. No such backend route exists. |
| Error and loading display | `isCreating` and `creationError` are computed but not rendered. A failed generation is silent. |
| Saving songs | Songs are lost on page refresh. Only settings are persisted. |
| Max 100 slides total | Defined in `limits.maxSlides` but never enforced |
