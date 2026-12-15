// The order of a song's slides in a presentation: stanza selection, chorus
// repeat, and pairing the two versions shown (docs/features/songs.md#matching-versions,
// #chorus-repeat, docs/features/presentations.md#building-the-presentation).

import type { SongItem } from '../model/presentation'
import { settingsForItem, type SettingsContext } from '../settings/resolve'
import {
  breakRulesFrom,
  splitLyrics,
  type BreakRules,
  type LyricsSection,
  type LyricsSlide,
} from './slides'

// ---------------------------------------------------------------------------
// Stanza selection

export interface StanzaSelection {
  /** Stanza numbers in the order typed; may repeat. */
  stanzas: number[]
  /** Parts of the text that aren't a number or a range. */
  invalid: string[]
}

/** Reads a stanza selection such as "1-4, 7" or "1, 2, 1". Empty means all stanzas. */
export function parseStanzas(text: string): StanzaSelection {
  const stanzas: number[] = []
  const invalid: string[] = []
  const tokens = text
    .replace(/\s*[-–]\s*/g, '-')
    .split(/[,;\s]+/)
    .filter((t) => t !== '')
  for (const token of tokens) {
    const single = /^\d+$/.exec(token)
    const range = /^(\d+)-(\d+)$/.exec(token)
    if (single) {
      stanzas.push(Number(token))
    } else if (range) {
      const from = Number(range[1])
      const to = Number(range[2])
      const step = from <= to ? 1 : -1
      // A typo like "1-1000" shouldn't make a thousand entries.
      if (Math.abs(to - from) > 200) invalid.push(token)
      else for (let n = from; n !== to + step; n += step) stanzas.push(n)
    } else {
      invalid.push(token)
    }
  }
  return { stanzas, invalid }
}

// ---------------------------------------------------------------------------
// Sections, keyed so the two versions can be paired

const CHORUS_LABELS = new Set(['chorus', 'refrain'])

function isNumbered(label: string | null): boolean {
  return label !== null && /^\d+$/.test(label.trim())
}

function baseKey(label: string | null): string {
  if (label === null) return ''
  const key = label.trim().toLowerCase()
  return CHORUS_LABELS.has(key) ? 'chorus' : key
}

interface Keyed {
  /** Label key plus which occurrence it is, so a second [Chorus] pairs with a second [Chorus]. */
  key: string
  label: string | null
  section: LyricsSection
}

function keyed(sections: LyricsSection[]): Keyed[] {
  const seen = new Map<string, number>()
  return sections.map((section) => {
    const base = baseKey(section.label)
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    return { key: n === 1 ? base : `${base}#${n}`, label: section.label, section }
  })
}

/** One entry of the section order: which section, and whether it's a repeated chorus. */
interface Entry {
  key: string
  label: string | null
  repeat: boolean
}

/**
 * Merges the second version's section list into the first's, so a section
 * only one version has still gets a place: after the section it follows there.
 */
function mergeSections(first: Keyed[], second: Keyed[]): { key: string; label: string | null }[] {
  const merged = first.map(({ key, label }) => ({ key, label }))
  let after = -1
  for (const s of second) {
    const at = merged.findIndex((m) => m.key === s.key)
    if (at >= 0) {
      after = at
    } else {
      merged.splice(after + 1, 0, { key: s.key, label: s.label })
      after++
    }
  }
  return merged
}

export type SongWarning =
  /** A stanza number in the selection that the song doesn't have. */
  | { kind: 'unknown-stanza'; stanza: number }
  /** Text in the selection that isn't a number or a range. */
  | { kind: 'invalid-selection'; text: string }
  /** One version has section labels and the other doesn't: paired slide by slide. */
  | { kind: 'labels-differ' }

/** The section order: stanza selection and chorus repeat applied. */
function planOrder(
  sections: { key: string; label: string | null }[],
  repeatChorus: boolean,
  selection: StanzaSelection,
  warnings: SongWarning[],
): Entry[] {
  const firstNumbered = sections.findIndex((s) => isNumbered(s.label))
  const plain = (s: { key: string; label: string | null }): Entry => ({ ...s, repeat: false })

  // No numbered stanzas: everything as written; selection and repeat don't apply.
  if (firstNumbered < 0) return sections.map(plain)

  for (const text of selection.invalid) warnings.push({ kind: 'invalid-selection', text })

  const chorus = repeatChorus ? sections.find((s) => s.key === 'chorus') : undefined
  const chorusAt = chorus ? sections.indexOf(chorus) : -1

  // Sections before the first stanza always show first, as written (a chorus
  // written there is sung first).
  const order: Entry[] = sections.slice(0, firstNumbered).map(plain)

  // Each numbered stanza with the sections written after it, up to the next
  // stanza. The repeated chorus isn't part of any group.
  const groups: { number: number; entries: Entry[] }[] = []
  sections.slice(firstNumbered).forEach((s, i) => {
    if (firstNumbered + i === chorusAt) return
    if (isNumbered(s.label)) groups.push({ number: Number(s.label), entries: [] })
    groups.at(-1)!.entries.push(plain(s))
  })

  let chosen = groups
  if (selection.stanzas.length > 0) {
    chosen = []
    for (const n of selection.stanzas) {
      const group = groups.find((g) => g.number === n)
      if (group) chosen.push(group)
      else if (!warnings.some((w) => w.kind === 'unknown-stanza' && w.stanza === n)) {
        warnings.push({ kind: 'unknown-stanza', stanza: n })
      }
    }
  }

  for (const group of chosen) {
    order.push(...group.entries)
    if (chorus) order.push({ ...chorus, repeat: true })
  }
  // The chorus is "repeated" only after it has been shown once.
  const firstChorus = order.findIndex((e) => e.key === 'chorus')
  if (firstChorus >= 0) order[firstChorus] = { ...order[firstChorus]!, repeat: false }
  return order
}

// ---------------------------------------------------------------------------
// Slides

export type SongSlideWarning =
  /** The first version has no such section, or no such slide in it. */
  | 'missing-in-first'
  /** The second version has no such section, or no such slide in it. */
  | 'missing-in-second'
  /** Lines per slide is on, but the versions have different line counts here: not split. */
  | 'lines-differ'

export interface SongSlide {
  /** The section label as typed in the first version that has it; null before any label. */
  label: string | null
  /** The slide's place within its section, from 0 ("1 (cont.)" when above 0). */
  index: number
  /** A repeat of the chorus, rather than its first showing. */
  repeat: boolean
  /** Each shown version's slide; null where that version has none. */
  versions: [LyricsSlide | null, LyricsSlide | null]
  warnings: SongSlideWarning[]
}

export interface SongSlides {
  slides: SongSlide[]
  warnings: SongWarning[]
}

export interface SongSlidesInput {
  /** Lyrics of the versions shown first and second; null where none is shown. */
  lyrics: [string | null, string | null]
  rules: BreakRules
  repeatChorus: boolean
  /** The stanza selection as typed; empty for all. */
  stanzas: string
  /** Cut each slide into slides of this many lines, per version; null or absent for off. */
  linesPerSlide?: number | null
}

function pairSlides(
  label: string | null,
  repeat: boolean,
  a: LyricsSlide[] | null,
  b: LyricsSlide[] | null,
  both: boolean,
): SongSlide[] {
  const count = Math.max(a?.length ?? 0, b?.length ?? 0)
  const slides: SongSlide[] = []
  for (let i = 0; i < count; i++) {
    const first = a?.[i] ?? null
    const second = b?.[i] ?? null
    const warnings: SongSlideWarning[] = []
    if (both && !first) warnings.push('missing-in-first')
    if (both && !second) warnings.push('missing-in-second')
    slides.push({ label, index: i, repeat, versions: [first, second], warnings })
  }
  return slides
}

/** A song's slides in presentation order, with the two versions paired. */
export function songSlides(input: SongSlidesInput): SongSlides {
  const [lyricsA, lyricsB] = input.lyrics
  const a = lyricsA === null ? null : keyed(splitLyrics(lyricsA, input.rules))
  const b = lyricsB === null ? null : keyed(splitLyrics(lyricsB, input.rules))
  const both = a !== null && b !== null
  const warnings: SongWarning[] = []
  const selection = parseStanzas(input.stanzas)

  const labelled = (k: Keyed[] | null) => k !== null && k.some((s) => s.label !== null)

  // Without labels on both sides: slide by slide, by position, as written.
  if (both && !(labelled(a) && labelled(b))) {
    if (labelled(a) || labelled(b)) warnings.push({ kind: 'labels-differ' })
    const flat = (k: Keyed[]) => k.flatMap((s) => s.section.slides)
    const first = flat(a)
    const second = flat(b)
    // Labels come from whichever version has them, slide by slide.
    const labelsOf = (k: Keyed[]) =>
      k.flatMap((s) => s.section.slides.map((_, i) => ({ label: s.label, index: i })))
    const labels = labelled(a) ? labelsOf(a) : labelsOf(b)
    const slides = pairSlides(null, false, first, second, true).map((slide, i) => ({
      ...slide,
      label: labels[i]?.label ?? null,
      index: labels[i]?.index ?? i,
    }))
    return { slides: byLinesPerSlide(slides, input.linesPerSlide ?? null), warnings }
  }

  const sections = mergeSections(a ?? [], b ?? [])
  const order = planOrder(sections, input.repeatChorus, selection, warnings)
  const find = (k: Keyed[] | null, key: string) => k?.find((s) => s.key === key)?.section.slides

  const slides = order.flatMap((entry) => {
    const first = find(a, entry.key) ?? (a ? [] : null)
    const second = find(b, entry.key) ?? (b ? [] : null)
    return pairSlides(entry.label, entry.repeat, first, second, both)
  })
  return { slides: byLinesPerSlide(slides, input.linesPerSlide ?? null), warnings }
}

// ---------------------------------------------------------------------------
// Lines per slide (docs/features/slides.md#splitting-lyrics-into-slides)

/** Lyric lines on a slide: empty lines (gaps) don't count. */
function lyricLines(slide: LyricsSlide): number {
  return slide.lines.filter((line) => line !== '').length
}

/**
 * Cuts one version's slide into slides of `n` lyric lines; the last may have
 * fewer. Empty lines inside a slide stay; between slides they're dropped.
 */
function cutLines(slide: LyricsSlide, n: number): LyricsSlide[] {
  const cut: LyricsSlide[] = []
  let start = -1
  let end = -1
  let count = 0
  const push = () => {
    cut.push({
      lines: slide.lines.slice(start, end + 1),
      fromLine: slide.fromLine + start,
      toLine: slide.fromLine + end,
    })
    start = -1
    count = 0
  }
  slide.lines.forEach((line, i) => {
    if (line === '') return
    if (start < 0) start = i
    end = i
    if (++count === n) push()
  })
  if (start >= 0) push()
  return cut
}

/**
 * Applies lines per slide to paired slides. Both versions are cut the same
 * way; a slide whose versions have different line counts isn't cut, and is
 * marked so the user can add breaks.
 */
function byLinesPerSlide(slides: SongSlide[], n: number | null): SongSlide[] {
  if (n === null || n < 1) return slides
  const result: SongSlide[] = []
  let index = 0
  for (const slide of slides) {
    const [a, b] = slide.versions
    let parts: SongSlide['versions'][]
    let warnings = slide.warnings
    if (a && b && lyricLines(a) !== lyricLines(b)) {
      parts = [slide.versions]
      warnings = [...warnings, 'lines-differ']
    } else {
      const cutA = a && cutLines(a, n)
      const cutB = b && cutLines(b, n)
      const count = Math.max(cutA?.length ?? 0, cutB?.length ?? 0, 1)
      parts = Array.from({ length: count }, (_, i) => [cutA?.[i] ?? null, cutB?.[i] ?? null])
    }
    parts.forEach((versions, i) => {
      // Numbered within the section: a section's first slide stays 0.
      index = slide.index === 0 && i === 0 ? 0 : index + 1
      result.push({ ...slide, index, versions, warnings: [...warnings] })
    })
  }
  return result
}

/** The slides of a song in a presentation, with its versions, settings and stanza selection. */
export function songSlidesOf(item: SongItem, context: SettingsContext = {}): SongSlides {
  const { values } = settingsForItem(item, context)
  const lyricsOf = (id: string | null) =>
    id === null ? null : (item.song.versions.find((v) => v.id === id)?.lyrics ?? null)
  return songSlides({
    lyrics: [lyricsOf(item.shownVersions[0]), lyricsOf(item.shownVersions[1])],
    rules: breakRulesFrom(values),
    repeatChorus: values.repeatChorus,
    stanzas: item.stanzas,
    linesPerSlide: values.linesPerSlide,
  })
}
