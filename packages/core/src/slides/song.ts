// A song's slides, laid out: the title slide, then its lyrics slides in
// presentation order (docs/features/slides.md).

import type { SongItem } from '../model/presentation'
import { songSlidesOf, type SongSlide, type SongWarning } from '../lyrics/sequence'
import { layoutSlide, layoutTitleSlide, type SlideLayout } from './layout'
import { checkFit, type FitResult, type TextMeasurer } from './fit'
import { settingsForItem, type Resolved, type SettingsContext } from '../settings/resolve'
import { slideStyleFrom, titleStyleFrom, versionStyleOf } from './style'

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
  /** The settings used, with where each came from. */
  settings: Resolved
}

export interface SongLayoutOptions {
  /** The presentation's preset and its changes for all songs. */
  context?: SettingsContext
  /** Measures text, for the width and wrapping checks; without it they're skipped. */
  measurer?: TextMeasurer
}

/** Lays out every slide of a song in a presentation. */
export function layoutSong(item: SongItem, options: SongLayoutOptions = {}): LaidOutSong {
  const settings = settingsForItem(item, options.context)
  const style = slideStyleFrom(settings.values)
  const versions = item.shownVersions.map((id) =>
    id === null ? null : versionStyleOf(item.song, id),
  ) as [ReturnType<typeof versionStyleOf>, ReturnType<typeof versionStyleOf>]
  const { slides, warnings } = songSlidesOf(item, options.context)

  const laidOut: LaidOutSlide[] = slides.map((slide) => ({
    kind: 'lyrics',
    slide,
    layout: layoutSlide(slide, versions, style),
  }))
  if (settings.values.titleSlide) {
    laidOut.unshift({
      kind: 'title',
      layout: layoutTitleSlide(item.title, titleStyleFrom(settings.values), style),
    })
  }
  const measurer = options.measurer
  if (measurer) for (const s of laidOut) s.fit = checkFit(s.layout, measurer)
  return { slides: laidOut, warnings, settings }
}
