import { classifyLine, DEFAULT_BREAK_MARKER, findChords } from '@rock-and-scroll/core'
import type { Extension, Range } from '@codemirror/state'
import {
  Decoration,
  type DecorationSet,
  EditorView,
  ViewPlugin,
  type ViewUpdate,
} from '@codemirror/view'

/** A warning shown on one line of the lyrics box, with the reason as a tooltip. */
export interface LineWarning {
  /** 1-based line number. */
  line: number
  message: string
}

export interface LyricsDecorationOptions {
  /** The song's break marker, read on each redraw; null when switched off. */
  breakMarker?: () => string | null | undefined
  /** Warnings to show, worked out by the caller (later: from the slide layout in core). */
  warnings?: () => readonly LineWarning[]
}

const labelLine = Decoration.line({ class: 'cm-lyrics-label' })
const breakLine = Decoration.line({ class: 'cm-lyrics-break' })
const chordMark = Decoration.mark({ class: 'cm-lyrics-chord' })

function build(view: EditorView, options: LyricsDecorationOptions): DecorationSet {
  const marker = options.breakMarker?.()
  const breakMarker = marker === undefined ? DEFAULT_BREAK_MARKER : marker
  const warnings = new Map<number, string>()
  for (const w of options.warnings?.() ?? []) warnings.set(w.line, w.message)

  const ranges: Range<Decoration>[] = []
  const { doc } = view.state
  for (const { from, to } of view.visibleRanges) {
    let pos = from
    while (pos <= to) {
      const line = doc.lineAt(pos)
      const info = classifyLine(line.text, breakMarker)
      if (info.kind === 'label') ranges.push(labelLine.range(line.from))
      else if (info.kind === 'break') ranges.push(breakLine.range(line.from))
      else if (info.kind === 'text') {
        for (const chord of findChords(line.text)) {
          ranges.push(chordMark.range(line.from + chord.from, line.from + chord.to))
        }
      }
      const warning = warnings.get(line.number)
      if (warning && line.length > 0) {
        ranges.push(
          Decoration.mark({
            class: 'cm-lyrics-warning',
            attributes: { title: warning },
          }).range(line.from, line.to),
        )
      }
      pos = line.to + 1
    }
  }
  return Decoration.set(ranges, true)
}

/** Colours section labels, break markers and chords, and underlines lines with warnings. */
export function lyricsDecorations(options: LyricsDecorationOptions = {}): Extension {
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet
      constructor(view: EditorView) {
        this.decorations = build(view, options)
      }
      update(update: ViewUpdate) {
        if (update.docChanged || update.viewportChanged || update.transactions.length > 0) {
          this.decorations = build(update.view, options)
        }
      }
    },
    { decorations: (v) => v.decorations },
  )
}

/** Looks like a normal text box, using Nuxt UI's colour variables so dark mode works. */
export const lyricsTheme = EditorView.theme({
  '&': {
    color: 'var(--ui-text)',
    backgroundColor: 'var(--ui-bg)',
    border: '1px solid var(--ui-border-accented)',
    borderRadius: 'calc(var(--ui-radius) * 1.5)',
    // Set from the page's look (font and size of the lyrics boxes).
    fontSize: 'var(--lyrics-size, 1rem)',
  },
  '&.cm-focused': {
    outline: '2px solid var(--ui-primary)',
    outlineOffset: '-1px',
  },
  '.cm-scroller': {
    fontFamily: 'var(--lyrics-font, inherit)',
    lineHeight: '1.6',
  },
  '.cm-content': {
    padding: '0.5rem 0',
    caretColor: 'var(--ui-text-highlighted)',
  },
  '.cm-line': {
    padding: '0 0.75rem',
  },
  '.cm-lyrics-label': {
    color: 'var(--ui-primary)',
    fontWeight: '600',
  },
  '.cm-lyrics-break': {
    color: 'var(--ui-text-dimmed)',
  },
  '.cm-lyrics-chord': {
    color: 'var(--ui-info)',
  },
  '.cm-lyrics-warning': {
    textDecoration: 'underline wavy var(--ui-warning)',
    textUnderlineOffset: '0.25em',
  },
  '.cm-placeholder': {
    color: 'var(--ui-text-dimmed)',
  },
})
