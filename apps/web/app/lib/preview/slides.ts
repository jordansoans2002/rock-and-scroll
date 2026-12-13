// The preview's slides for one song: the layout from core, with what the
// preview strip shows under and on each thumbnail (docs/features/preview.md).
import {
  layoutSong,
  type LayoutWarning,
  type SlideLayout,
  type SongItem,
  type SongSlide,
  type SongSlideWarning,
  type SongWarning,
} from '@rock-and-scroll/core'

export type PreviewWarning = SongSlideWarning | LayoutWarning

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
}

export interface PreviewSong {
  slides: PreviewSlide[]
  warnings: SongWarning[]
}

export function previewSong(item: SongItem | null): PreviewSong {
  if (!item) return { slides: [], warnings: [] }
  const laid = layoutSong(item)
  return {
    warnings: laid.warnings,
    slides: laid.slides.map((s, i) => ({
      id: `${s.kind}-${i}`,
      kind: s.kind,
      label: s.slide?.label ?? null,
      continued: (s.slide?.index ?? 0) > 0,
      ...(s.slide && { slide: s.slide }),
      layout: s.layout,
      warnings: [...(s.slide?.warnings ?? []), ...s.layout.warnings],
    })),
  }
}
