// Splitting one version's lyrics into sections and slides
// (docs/features/slides.md#splitting-lyrics-into-slides). The rules always
// combine: a section label, a break marker, or enough blank lines in a row each
// start a new slide. The app never splits on its own.

import type { Song, SongSettings } from '../model/song'
import { appDefaults, type PartialSettings, type Settings } from '../settings/definition'
import { resolveSettings, songLayer } from '../settings/resolve'
import { classifyLine, DEFAULT_BREAK_MARKER, removeChords } from './lines'

export interface BreakRules {
  /** The break marker, or null when the song has it switched off. */
  breakMarker: string | null
  /** How many blank lines in a row start a new slide, or null when blank lines don't. */
  blankLines: number | null
}

/** The app default break rules. */
export const DEFAULT_BREAK_RULES: BreakRules = breakRulesFrom(appDefaults())

/** Break rules from settings values. An empty marker counts as the default. */
export function breakRulesFrom(
  values: Pick<Settings, 'useBreakMarker' | 'breakMarker' | 'splitOnBlankLines' | 'blankLines'>,
): BreakRules {
  const marker = values.breakMarker.trim() || DEFAULT_BREAK_MARKER
  return {
    breakMarker: values.useBreakMarker ? marker : null,
    blankLines: values.splitOnBlankLines ? Math.max(1, Math.round(values.blankLines)) : null,
  }
}

/** A song's break rules: what it sets, over the preset's defaults and the app's. */
export function breakRulesOf(settings: SongSettings, preset?: PartialSettings): BreakRules {
  return breakRulesFrom(
    resolveSettings({ ...(preset && { preset }), song: songLayer({ settings } as Song) }).values,
  )
}

export interface LyricsSlide {
  /** The slide's lines, chords taken out. An empty string is a gap between lines. */
  lines: string[]
  /** 1-based line numbers in the lyrics text of the slide's first and last lines. */
  fromLine: number
  toLine: number
}

export interface LyricsSection {
  /** The label as typed, e.g. "1" or "Chorus"; null for text before the first label. */
  label: string | null
  /** 1-based line number of the label (1 for text before the first label). */
  line: number
  slides: LyricsSlide[]
}

/** Splits one version's lyrics into sections, and each section into slides. */
export function splitLyrics(
  lyrics: string,
  rules: BreakRules = DEFAULT_BREAK_RULES,
): LyricsSection[] {
  const sections: LyricsSection[] = [{ label: null, line: 1, slides: [] }]
  let pending: { text: string; line: number }[] = []
  let blankRun = 0

  const flush = () => {
    let from = 0
    let to = pending.length
    while (from < to && pending[from]!.text === '') from++
    while (to > from && pending[to - 1]!.text === '') to--
    if (from < to) {
      const kept = pending.slice(from, to)
      sections.at(-1)!.slides.push({
        lines: kept.map((l) => l.text),
        fromLine: kept[0]!.line,
        toLine: kept.at(-1)!.line,
      })
    }
    pending = []
  }

  lyrics.split(/\r?\n/).forEach((text, i) => {
    const line = i + 1
    const info = classifyLine(text, rules.breakMarker)
    if (info.kind === 'blank') {
      blankRun++
      if (rules.blankLines !== null && blankRun === rules.blankLines) flush()
      else if (pending.length > 0) pending.push({ text: '', line })
      return
    }
    blankRun = 0
    if (info.kind === 'label') {
      flush()
      sections.push({ label: info.label, line, slides: [] })
    } else if (info.kind === 'break') {
      flush()
    } else {
      pending.push({ text: removeChords(text), line })
    }
  })
  flush()

  // Text before the first label is a section only if there is some.
  return sections[0]!.slides.length > 0 ? sections : sections.slice(1)
}
