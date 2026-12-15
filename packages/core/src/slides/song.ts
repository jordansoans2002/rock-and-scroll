// A song's slides, laid out: the title slide, then its lyrics slides in
// presentation order (docs/features/slides.md).

import type { SongItem } from '../model/presentation'
import { songSlidesOf, type SongSlide, type SongWarning } from '../lyrics/sequence'
import { layoutSlide, layoutTitleSlide, type SlideLayout } from './layout'
import { checkFit, type FitResult, type TextMeasurer } from './fit'
import { settingsForItem, type Resolved, type SettingsContext } from '../settings/resolve'
import { fontForText, footerHeight, slideStyleFrom, titleStyleFrom, versionStyleOf } from './style'
import type { Settings } from '../settings/definition'
import type { SlideBox } from './layout'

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

  const values = settings.values
  const laidOut: LaidOutSlide[] = slides.map((slide, i) => {
    const layout = layoutSlide(slide, versions, style, options.measurer)
    if (values.footer) {
      const text = footerText(item, values, i + 1, slides.length)
      if (text)
        layout.boxes.push(
          smallBox(
            'footer',
            text,
            values,
            style.height - style.margin - footerHeight(values),
            style,
          ),
        )
    }
    if (values.sectionLabel && slide.label) {
      // In the top margin, in the corner.
      const height = footerHeight(values)
      layout.boxes.push(
        smallBox('label', slide.label, values, Math.max(0, (style.margin - height) / 2), style),
      )
    }
    return { kind: 'lyrics', slide, layout }
  })
  if (values.titleSlide) {
    const details = titleDetails(item, values)
    laidOut.unshift({
      kind: 'title',
      layout: layoutTitleSlide(
        item.title,
        titleStyleFrom(values, item.title),
        style,
        details.length > 0 ? { lines: details, ...fontForText(details.join(' ')) } : undefined,
      ),
    })
  }
  const measurer = options.measurer
  if (measurer) for (const s of laidOut) s.fit = checkFit(s.layout, measurer)
  return { slides: laidOut, warnings, settings }
}

/** The first songbook entry, e.g. "KH 112". */
function songbookOf(item: SongItem): string | null {
  const entry = item.song.details.songbooks[0]
  return entry ? `${entry.songbook} ${entry.number}`.trim() : null
}

/** Copyright, or the CCLI number when there's no copyright. */
function copyrightOf(item: SongItem): string | null {
  const { copyright, ccli } = item.song.details
  if (copyright?.trim()) return copyright.trim()
  return ccli?.trim() ? `CCLI ${ccli.trim()}` : null
}

/** The title slide's detail lines, as the preset chooses. */
function titleDetails(item: SongItem, values: Settings): string[] {
  const lines: string[] = []
  const songbook = songbookOf(item)
  if (values.titleShowSongbook && songbook) lines.push(songbook)
  if (values.titleShowCredits) {
    const { lyricist, composer } = item.song.details
    const credits = [
      lyricist?.trim() && `Words: ${lyricist.trim()}`,
      composer?.trim() && `Music: ${composer.trim()}`,
    ].filter(Boolean)
    if (credits.length > 0) lines.push(credits.join(' · '))
  }
  const copyright = copyrightOf(item)
  if (values.titleShowCopyright && copyright) lines.push(copyright)
  return lines
}

/** The footer of one lyrics slide: the parts the preset chooses, joined. */
function footerText(item: SongItem, values: Settings, number: number, count: number): string {
  const parts = [
    values.footerShowTitle && item.title.trim(),
    values.footerShowSongbook && songbookOf(item),
    values.footerShowCopyright && copyrightOf(item),
    values.footerShowSlideNumber && `${number} / ${count}`,
  ].filter((p): p is string => typeof p === 'string' && p !== '')
  return parts.join(' · ')
}

/** A one-line box in the footer or section label's size and colour. */
function smallBox(
  role: 'footer' | 'label',
  text: string,
  values: Settings,
  y: number,
  style: { width: number; margin: number },
): SlideBox {
  const height = footerHeight(values)
  return {
    role,
    version: 0,
    x: style.margin,
    y,
    width: style.width - 2 * style.margin,
    height,
    paragraphs: [text],
    lineOffset: 0,
    ...fontForText(text),
    size: values.footerSize,
    lineSpacing: height,
    colour: values.footerColour,
    background: null,
    align: role === 'label' ? 'left' : 'center',
    anchor: 'middle',
    bold: false,
    italic: false,
  }
}
