/** The break marker used when a song doesn't set its own. */
export const DEFAULT_BREAK_MARKER = '---'

/** What a single line of lyrics text is. See docs/tech/lyrics-format.md. */
export type LineInfo =
  { kind: 'blank' } | { kind: 'break' } | { kind: 'label'; label: string } | { kind: 'text' }

const LABEL = /^\[([^[\]]+)\]$/

/**
 * Classifies one line of lyrics. Surrounding spaces are ignored, so a label or
 * break marker with stray spaces still counts.
 */
export function classifyLine(line: string, breakMarker: string = DEFAULT_BREAK_MARKER): LineInfo {
  const trimmed = line.trim()
  if (trimmed === '') return { kind: 'blank' }
  if (trimmed === breakMarker) return { kind: 'break' }
  const label = LABEL.exec(trimmed)?.[1]?.trim()
  if (label) return { kind: 'label', label }
  return { kind: 'text' }
}

/** A chord written inline, e.g. `{G}`. `from` and `to` cover the braces. */
export interface ChordMatch {
  from: number
  to: number
  chord: string
}

const CHORD = /\{([^{}\n]+)\}/g

/** Finds the inline chords in one line, in order. Offsets are UTF-16 indices into the line. */
export function findChords(line: string): ChordMatch[] {
  return Array.from(line.matchAll(CHORD), (m) => ({
    from: m.index,
    to: m.index + m[0].length,
    chord: m[1] ?? '',
  }))
}
