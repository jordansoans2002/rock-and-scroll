// TEMPORARY: a stand-in for the slide layout, so the editor frame has slides to
// show. Splitting uses the real break rules from core; pairing versions by
// section, sizes and fit come with the Slides feature (docs/features/slides.md,
// docs/tech/slide-rendering.md). Replace this then.
import { breakRulesOf, splitLyrics, type SongItem } from '@rock-and-scroll/core'

export interface PlaceholderSlide {
  id: string
  /** Section label shown under the thumbnail, e.g. "Chorus"; empty for the title slide. */
  label: string
  /** A later slide of the same section (shown as "1 (cont.)"). */
  continued: boolean
  kind: 'title' | 'lyrics'
  first: string[]
  second: string[]
  warning?: 'may-not-fit'
}

interface Chunk {
  label: string
  continued: boolean
  lines: string[]
}

/** The slides of one version, split by the song's break rules in core. */
function chunks(lyrics: string, rules: ReturnType<typeof breakRulesOf>): Chunk[] {
  return splitLyrics(lyrics, rules).flatMap((section) =>
    section.slides.map((slide, i) => ({
      label: section.label ?? '',
      continued: i > 0,
      lines: slide.lines,
    })),
  )
}

const MAX_LINES = 4
const LONG_LINE = 42

export function placeholderSlides(item: SongItem | null): PlaceholderSlide[] {
  if (!item) return []
  const lyricsOf = (id: string | null) => item.song.versions.find((v) => v.id === id)?.lyrics ?? ''
  const rules = breakRulesOf(item.song.settings)
  const a = chunks(lyricsOf(item.shownVersions[0]), rules)
  const b = chunks(lyricsOf(item.shownVersions[1]), rules)

  const slides: PlaceholderSlide[] = [
    { id: 'title', label: '', continued: false, kind: 'title', first: [item.title], second: [] },
  ]
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const first = a[i]?.lines ?? []
    const second = b[i]?.lines ?? []
    const tooLong = [...first, ...second].some((l) => [...l].length > LONG_LINE)
    slides.push({
      id: `s${i}`,
      label: a[i]?.label || b[i]?.label || '',
      continued: a[i]?.continued ?? b[i]?.continued ?? false,
      kind: 'lyrics',
      first,
      second,
      warning: first.length > MAX_LINES || tooLong ? 'may-not-fit' : undefined,
    })
  }
  return slides
}
