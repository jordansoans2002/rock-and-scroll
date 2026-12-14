// The preview's slides for one song: the layout from core, with what the
// preview strip shows under and on each thumbnail (docs/features/preview.md).
import {
  layoutSong,
  type FitWarning,
  type LayoutWarning,
  type LineFit,
  type SlideLayout,
  type SongItem,
  type SongSlide,
  type SongSlideWarning,
  type SettingsContext,
  type SongWarning,
  type TextMeasurer,
} from '@rock-and-scroll/core'

export type PreviewWarning = SongSlideWarning | LayoutWarning | FitWarning

export interface PreviewSlide {
  id: string
  kind: 'title' | 'lyrics'
  /** Section label shown under the thumbnail; null before any label. */
  label: string | null
  /** A later slide of the same section (shown as "1 (cont.)"). */
  continued: boolean
  /** The lyrics slide it shows, for finding its lines in the lyrics boxes. */
  slide?: SongSlide
  layout: SlideLayout
  warnings: PreviewWarning[]
  /** Lines too wide for their box. */
  lineFits: LineFit[]
}

export interface PreviewSong {
  slides: PreviewSlide[]
  warnings: SongWarning[]
}

export function previewSong(
  item: SongItem | null,
  context: SettingsContext,
  measurer?: TextMeasurer,
): PreviewSong {
  if (!item) return { slides: [], warnings: [] }
  const laid = layoutSong(item, { context, ...(measurer && { measurer }) })
  return {
    warnings: laid.warnings,
    slides: laid.slides.map((s, i) => ({
      id: `${s.kind}-${i}`,
      kind: s.kind,
      label: s.slide?.label ?? null,
      continued: (s.slide?.index ?? 0) > 0,
      ...(s.slide && { slide: s.slide }),
      layout: s.layout,
      warnings: [
        ...new Set([
          ...(s.slide?.warnings ?? []),
          ...s.layout.warnings,
          ...(s.fit?.warnings ?? []),
        ]),
      ],
      lineFits: s.fit?.lines ?? [],
    })),
  }
}

/** A lyric line with a fit problem, in one shown version's lyrics. */
export interface LyricLineFit {
  /** 1-based line number in the version's lyrics. */
  line: number
  warning: 'wraps' | 'may-wrap'
}

/**
 * The lyric lines of the version shown at `position` that are too wide on some
 * slide. A repeated chorus is the same lines, so each line is listed once.
 */
export function lyricLineFits(preview: PreviewSong, position: 0 | 1): LyricLineFit[] {
  const found = new Map<number, LyricLineFit['warning']>()
  for (const slide of preview.slides) {
    const source = slide.slide?.versions[position]
    if (!source) continue
    for (const fit of slide.lineFits) {
      const box = slide.layout.boxes[fit.box]
      if (!box || box.role !== 'lyrics' || box.version !== position) continue
      const line = source.fromLine + box.lineOffset + fit.paragraph
      if (found.get(line) !== 'wraps') found.set(line, fit.warning)
    }
  }
  return [...found].map(([line, warning]) => ({ line, warning }))
}
