// TEMPORARY: a stand-in for the slide layout, so the editor has slides to show.
// The slide order (stanza selection, chorus repeat, pairing versions by
// section) is the real one from core; sizes, positions and fit come with the
// slide layout in core (docs/tech/slide-rendering.md). Replace this then.
import { songSlidesOf, type SongItem, type SongSlideWarning } from '@rock-and-scroll/core'

export interface PlaceholderSlide {
  id: string
  /** Section label shown under the thumbnail, e.g. "Chorus"; empty for the title slide. */
  label: string
  /** A later slide of the same section (shown as "1 (cont.)"). */
  continued: boolean
  kind: 'title' | 'lyrics'
  first: string[]
  second: string[]
  warning?: 'may-not-fit' | SongSlideWarning
}

const MAX_LINES = 4
const LONG_LINE = 42

export function placeholderSlides(item: SongItem | null): PlaceholderSlide[] {
  if (!item) return []
  const slides: PlaceholderSlide[] = [
    { id: 'title', label: '', continued: false, kind: 'title', first: [item.title], second: [] },
  ]
  songSlidesOf(item).slides.forEach((slide, i) => {
    const first = slide.versions[0]?.lines ?? []
    const second = slide.versions[1]?.lines ?? []
    const tooLong = [...first, ...second].some((l) => [...l].length > LONG_LINE)
    slides.push({
      id: `s${i}`,
      label: slide.label ?? '',
      continued: slide.index > 0,
      kind: 'lyrics',
      first,
      second,
      warning:
        slide.warnings[0] ?? (first.length > MAX_LINES || tooLong ? 'may-not-fit' : undefined),
    })
  })
  return slides
}
