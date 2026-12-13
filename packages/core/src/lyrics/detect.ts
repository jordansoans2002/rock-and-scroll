// Detect sections: turns the numbering found in lyrics copied from elsewhere
// ("1. first line", a "Chorus" line) into section labels. Runs only when the
// user clicks the button (docs/features/song-editor.md#detect-sections).

import { classifyLine, DEFAULT_BREAK_MARKER } from './lines'

export interface DetectResult {
  /** The lyrics with labels added and repeated choruses removed. */
  text: string
  /** How many headings were turned into labels. */
  labelled: number
  /** How many repeated choruses were removed. When above 0, chorus repeat should be switched on. */
  removedChoruses: number
}

// Digits as written in English, Kannada and Devanagari; labels always use 0-9
// so versions in different scripts pair by section.
const DIGIT = '[0-9೦-೯०-९]'
const NUMBER = `${DIGIT}{1,2}`

/** "1. first line", "1) first line", "Verse 1: first line" */
const NUMBERED_LINE = new RegExp(`^(?:(?:verse|stanza)\\s*)?(${NUMBER})\\s*[.):]\\s*(.*)$`, 'i')
/** "Verse 1", "Stanza 2" alone on a line */
const VERSE_HEADING = new RegExp(`^(?:verse|stanza)\\s*(${NUMBER})$`, 'i')
/** "1" or "(1)" alone on a line */
const BARE_NUMBER = new RegExp(`^\\(?(${NUMBER})\\)?$`)
/** "Chorus", "Chorus:", "(Chorus)", "[Refrain]" is already a label, "Ch." */
const CHORUS_HEADING = /^\(?\s*(?:chorus|refrain|ch\.?)\s*\)?\s*:?$/i
/** "Chorus: first line" */
const CHORUS_LINE = /^(?:chorus|refrain)\s*:\s*(.+)$/i

const CHORUS_LABELS = new Set(['chorus', 'refrain'])

function toAsciiDigits(number: string): string {
  return number.replace(/[೦-೯०-९]/g, (d) => {
    const code = d.charCodeAt(0)
    return String(code >= 0x0ce6 ? code - 0x0ce6 : code - 0x0966)
  })
}

interface Heading {
  label: string
  /** Text after the number on the same line, kept as the first lyric line. */
  rest: string
}

/**
 * Reads a line as a stanza or chorus heading. A bare "1." number counts only
 * at the start of a block, so a lyric line that happens to start with a number
 * mid-stanza is left alone.
 */
function readHeading(trimmed: string, startOfBlock: boolean): Heading | null {
  if (CHORUS_HEADING.test(trimmed)) return { label: 'Chorus', rest: '' }
  const chorusLine = CHORUS_LINE.exec(trimmed)
  if (chorusLine) return { label: 'Chorus', rest: chorusLine[1]!.trim() }

  const verse = VERSE_HEADING.exec(trimmed)
  if (verse) return { label: toAsciiDigits(verse[1]!), rest: '' }
  if (!startOfBlock) return null

  const bare = BARE_NUMBER.exec(trimmed)
  if (bare) return { label: toAsciiDigits(bare[1]!), rest: '' }
  const numbered = NUMBERED_LINE.exec(trimmed)
  if (numbered) return { label: toAsciiDigits(numbered[1]!), rest: numbered[2]!.trim() }
  return null
}

/** Turns headings into labels. Lines it doesn't recognise are kept exactly. */
function labelHeadings(
  lines: string[],
  breakMarker: string | null,
): { lines: string[]; labelled: number } {
  const out: string[] = []
  let labelled = 0
  let startOfBlock = true
  for (const line of lines) {
    const info = classifyLine(line, breakMarker)
    if (info.kind !== 'text') {
      out.push(line)
      startOfBlock = true
      continue
    }
    const heading = readHeading(line.trim(), startOfBlock)
    if (heading) {
      out.push(`[${heading.label}]`)
      labelled++
      if (heading.rest) {
        out.push(heading.rest)
        startOfBlock = false
      } else {
        startOfBlock = true
      }
    } else {
      out.push(line)
      startOfBlock = false
    }
  }
  return { lines: out, labelled }
}

interface Section {
  /** Index of the label line. */
  start: number
  /** Index after the section's last line. */
  end: number
  label: string
}

function sectionsOf(lines: string[], breakMarker: string | null): Section[] {
  const sections: Section[] = []
  lines.forEach((line, i) => {
    const info = classifyLine(line, breakMarker)
    if (info.kind !== 'label') return
    const last = sections.at(-1)
    if (last) last.end = i
    sections.push({ start: i, end: lines.length, label: info.label })
  })
  return sections
}

/** A section's words, for comparing choruses: blank lines and spacing ignored. */
function bodyOf(lines: string[], section: Section): string {
  return lines
    .slice(section.start + 1, section.end)
    .map((l) => l.trim().replace(/\s+/g, ' '))
    .filter((l) => l !== '')
    .join('\n')
}

/** Removes later choruses that are empty or the same as the first one. */
function removeRepeatedChoruses(
  lines: string[],
  breakMarker: string | null,
): { lines: string[]; removed: number } {
  const choruses = sectionsOf(lines, breakMarker).filter((s) =>
    CHORUS_LABELS.has(s.label.toLowerCase()),
  )
  const [first, ...later] = choruses
  if (!first) return { lines, removed: 0 }
  const firstBody = bodyOf(lines, first)
  if (firstBody === '') return { lines, removed: 0 }

  const drop = later.filter((s) => {
    const body = bodyOf(lines, s)
    return body === '' || body === firstBody
  })
  if (drop.length === 0) return { lines, removed: 0 }

  const keep = lines.filter((_, i) => !drop.some((s) => i >= s.start && i < s.end))
  return { lines: keep, removed: drop.length }
}

/**
 * Detect sections (docs/features/song-editor.md#detect-sections). Turns
 * numbered stanzas and chorus headings into labels, and removes later choruses
 * that only repeat the first one. Running it again changes nothing more.
 */
export function detectSections(
  text: string,
  breakMarker: string | null = DEFAULT_BREAK_MARKER,
): DetectResult {
  const endsWithNewline = /\r?\n$/.test(text)
  const original = text.split(/\r?\n/)
  if (endsWithNewline) original.pop()

  const labelled = labelHeadings(original, breakMarker)
  const repeats = removeRepeatedChoruses(labelled.lines, breakMarker)

  let lines = repeats.lines
  if (repeats.removed > 0) {
    // Removing a chorus at the end can leave blank lines behind.
    while (lines.length > 0 && lines.at(-1)!.trim() === '') lines = lines.slice(0, -1)
  }
  const result = lines.join('\n') + (endsWithNewline ? '\n' : '')
  return {
    text: labelled.labelled === 0 && repeats.removed === 0 ? text : result,
    labelled: labelled.labelled,
    removedChoruses: repeats.removed,
  }
}
