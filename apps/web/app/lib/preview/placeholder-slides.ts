// TEMPORARY: a stand-in for the slide layout, so the editor frame has slides to
// show. The real splitting rules and layout are computed in core with the Slides
// feature (docs/features/slides.md, docs/tech/slide-rendering.md); replace this then.
import { classifyLine, findChords, type SongItem } from '@rock-and-scroll/core'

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

function withoutChords(line: string): string {
  let out = ''
  let at = 0
  for (const c of findChords(line)) {
    out += line.slice(at, c.from)
    at = c.to
  }
  return out + line.slice(at)
}

/** New slide at each section label, break marker or blank line. */
function chunks(lyrics: string): Chunk[] {
  const out: Chunk[] = []
  let label = ''
  let current: Chunk | null = null
  for (const text of lyrics.split('\n')) {
    const info = classifyLine(text)
    if (info.kind === 'label') {
      label = info.label
      current = null
    } else if (info.kind === 'break' || info.kind === 'blank') {
      current = null
    } else {
      if (!current) {
        const continued = label !== '' && out.some((c) => c.label === label)
        current = { label, continued, lines: [] }
        out.push(current)
      }
      current.lines.push(withoutChords(text))
    }
  }
  return out
}

const MAX_LINES = 4
const LONG_LINE = 42

export function placeholderSlides(item: SongItem | null): PlaceholderSlide[] {
  if (!item) return []
  const lyricsOf = (id: string | null) => item.song.versions.find((v) => v.id === id)?.lyrics ?? ''
  const a = chunks(lyricsOf(item.shownVersions[0]))
  const b = chunks(lyricsOf(item.shownVersions[1]))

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
