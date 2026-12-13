// A song's slides, laid out: the title slide, then its lyrics slides in
// presentation order (docs/features/slides.md).

import type { SongItem } from '../model/presentation'
import { songSlidesOf, type SongSlide, type SongWarning } from '../lyrics/sequence'
import {
  layoutSlide,
  layoutTitleSlide,
  type SlideLayout,
  type SlideStyle,
  type TitleStyle,
} from './layout'
import { checkFit, type FitResult, type TextMeasurer } from './fit'
import { DEFAULT_SLIDE_STYLE, DEFAULT_TITLE_STYLE, slideStyleOf, versionStyleOf } from './style'

export interface LaidOutSlide {
  kind: 'title' | 'lyrics'
  /** The lyrics slide it shows; absent on the title slide. */
  slide?: SongSlide
  layout: SlideLayout
  /** Width and wrapping checks; present when a measurer was given. */
  fit?: FitResult
}

export interface LaidOutSong {
  slides: LaidOutSlide[]
  warnings: SongWarning[]
}

export interface SongLayoutOptions {
  style?: SlideStyle
  titleStyle?: TitleStyle
  /** The title slide is a preset option; on by default. */
  titleSlide?: boolean
  /** Measures text, for the width and wrapping checks; without it they're skipped. */
  measurer?: TextMeasurer
}

/** Lays out every slide of a song in a presentation. */
export function layoutSong(item: SongItem, options: SongLayoutOptions = {}): LaidOutSong {
  const style = slideStyleOf(item.song, options.style ?? DEFAULT_SLIDE_STYLE)
  const versions = item.shownVersions.map((id) =>
    id === null ? null : versionStyleOf(item.song, id),
  ) as [ReturnType<typeof versionStyleOf>, ReturnType<typeof versionStyleOf>]
  const { slides, warnings } = songSlidesOf(item)

  const laidOut: LaidOutSlide[] = slides.map((slide) => ({
    kind: 'lyrics',
    slide,
    layout: layoutSlide(slide, versions, style),
  }))
  if (options.titleSlide ?? true) {
    laidOut.unshift({
      kind: 'title',
      layout: layoutTitleSlide(item.title, options.titleStyle ?? DEFAULT_TITLE_STYLE, style),
    })
  }
  const measurer = options.measurer
  if (measurer) for (const s of laidOut) s.fit = checkFit(s.layout, measurer)
  return { slides: laidOut, warnings }
}
