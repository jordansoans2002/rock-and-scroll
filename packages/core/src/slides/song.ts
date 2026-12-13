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
import { DEFAULT_SLIDE_STYLE, DEFAULT_TITLE_STYLE, slideStyleOf, versionStyleOf } from './style'

export interface LaidOutSlide {
  kind: 'title' | 'lyrics'
  /** The lyrics slide it shows; absent on the title slide. */
  slide?: SongSlide
  layout: SlideLayout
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
  return { slides: laidOut, warnings }
}
