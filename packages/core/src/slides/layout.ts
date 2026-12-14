// Slide layout (docs/tech/slide-rendering.md, docs/features/slides.md#layout).
// One layout per slide, in PowerPoint's units (points, 16:9 is 960 x 540): the
// HTML renderer and the PPT writer both draw from it, so they agree.

import type { SongSlide } from '../lyrics/sequence'
import type { Colour } from '../pptx/writer'

export type VersionLayout = 'stacked' | 'sideBySide' | 'lineByLine'
export type Align = 'left' | 'center' | 'right'
export type Anchor = 'top' | 'middle' | 'bottom'

/** Text settings for a position: first version (left or top) or second (right or bottom). */
export interface PositionStyle {
  /** Font size for songs that don't set their own. */
  size: number
  /** A cap: a song's own size above it is shown at this size. */
  largest: number
  colour: Colour
  /** Background behind this version's area; null for none. */
  boxBackground: Colour | null
}

/** A version's own text settings, saved on the song. */
export interface VersionStyle {
  font: string
  /** Points; the position's size when unset. */
  size?: number
  /** A multiple of the font size, e.g. 1.2. Written as fixed points. */
  lineSpacing: number
  bold: boolean
  italic: boolean
  /** Language tag for the PPT, e.g. "kn-IN". */
  lang: string
}

/** Everything that decides how a song's slides look, as effective values. */
export interface SlideStyle {
  /** Slide size in points: 960 x 540 for 16:9, 720 x 540 for 4:3. */
  width: number
  height: number
  background: Colour
  /** Space inside the slide edges, in points. */
  margin: number
  /** Space between the two versions, in points. */
  gap: number
  align: Align
  anchor: Anchor
  layout: VersionLayout
  /** Lines per group in the line-by-line layout. */
  groupSize: number
  positions: [PositionStyle, PositionStyle]
  /** Most lines on a slide, per version; null for no limit. */
  maxLines: number | null
  /** Smallest font size; songs below it get a warning. */
  smallestSize: number
  /** Space kept free at the bottom of the content area, for the footer, in points. */
  footerSpace: number
}

/** What a text box holds. */
export type BoxRole = 'lyrics' | 'title' | 'details' | 'footer' | 'label'

export interface SlideBox {
  role: BoxRole
  /** Which shown version the text is from (lyrics boxes; 0 for the others). */
  version: 0 | 1
  /** Position and size in points, from the slide's top left. */
  x: number
  y: number
  width: number
  height: number
  /** One paragraph per lyric line; an empty string is an empty line. */
  paragraphs: string[]
  /**
   * Where the first paragraph is in its version's slide lines (above 0 for later
   * groups in the line-by-line layout), to find the lyric line it came from.
   */
  lineOffset: number
  font: string
  size: number
  /** Fixed line spacing in points. */
  lineSpacing: number
  colour: Colour
  /** Fills the whole box; null for none. */
  background: Colour | null
  lang: string
  align: Align
  anchor: Anchor
  bold: boolean
  italic: boolean
}

export type LayoutWarning =
  /** More lines than fit in the box at its line spacing. */
  | 'too-tall'
  /** More lines than the preset's maximum. */
  | 'too-many-lines'
  /** A font size below the preset's smallest. */
  | 'below-smallest'
  /** Line by line, with different numbers of lines in the two versions. */
  | 'line-count'

export interface SlideLayout {
  width: number
  height: number
  background: Colour
  boxes: SlideBox[]
  warnings: LayoutWarning[]
}

interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/** Font size for a version at a position: its own size, capped by the position's largest. */
export function fontSizeFor(version: VersionStyle, position: PositionStyle): number {
  return Math.min(version.size ?? position.size, position.largest)
}

/** Line spacing in points, rounded to tenths so the PPT and preview use the same value. */
function lineSpacingFor(version: VersionStyle, size: number): number {
  return Math.round(size * version.lineSpacing * 10) / 10
}

/**
 * Lays out one lyrics slide. `versions` are the styles of the versions shown
 * (null where none is shown): with one, it fills the content area; with two,
 * they share it by the style's layout. A version with no slide here keeps its
 * place, left empty.
 */
export function layoutSlide(
  slide: SongSlide,
  versions: [VersionStyle | null, VersionStyle | null],
  style: SlideStyle,
): SlideLayout {
  const content: Rect = {
    x: style.margin,
    y: style.margin,
    width: style.width - 2 * style.margin,
    height: style.height - 2 * style.margin - style.footerSpace,
  }
  const shown = ([0, 1] as const).filter((i) => versions[i] !== null)
  const warnings = new Set<LayoutWarning>()

  const box = (
    index: 0 | 1,
    rect: Rect,
    paragraphs: string[],
    anchor: Anchor,
    lineOffset = 0,
  ): SlideBox => {
    const version = versions[index]!
    // One version alone uses the first position's settings.
    const position = style.positions[shown.length === 1 ? 0 : index]
    const size = fontSizeFor(version, position)
    const lineSpacing = lineSpacingFor(version, size)
    if (size < style.smallestSize) warnings.add('below-smallest')
    if (paragraphs.length * lineSpacing > rect.height + 0.5) warnings.add('too-tall')
    return {
      role: 'lyrics',
      version: index,
      ...rect,
      paragraphs,
      lineOffset,
      font: version.font,
      size,
      lineSpacing,
      colour: position.colour,
      background: position.boxBackground,
      lang: version.lang,
      align: style.align,
      anchor,
      bold: version.bold,
      italic: version.italic,
    }
  }

  const lines = (i: 0 | 1) => slide.versions[i]?.lines ?? []
  for (const i of shown) {
    if (style.maxLines !== null && lines(i).length > style.maxLines) warnings.add('too-many-lines')
  }

  let boxes: SlideBox[]
  if (shown.length === 1) {
    boxes = [box(shown[0]!, content, lines(shown[0]!), style.anchor)]
  } else if (shown.length === 2 && style.layout === 'lineByLine') {
    const placed = lineByLine(slide, content, style, box)
    boxes = placed.boxes
    if (placed.overflow) warnings.add('too-tall')
    if (lines(0).length !== lines(1).length) warnings.add('line-count')
  } else if (shown.length === 2) {
    const halves = split(content, style.layout === 'sideBySide' ? 'columns' : 'rows', style.gap)
    boxes = [box(0, halves[0], lines(0), style.anchor), box(1, halves[1], lines(1), style.anchor)]
  } else {
    boxes = []
  }

  return {
    width: style.width,
    height: style.height,
    background: style.background,
    boxes,
    warnings: [...warnings],
  }
}

/**
 * Line by line: lines are set closer inside each pair (a share of each
 * version's line spacing), and each new pair starts after a gap (a share of
 * the first version's size), so a line reads with its translation.
 */
const PAIR_TIGHTENING = 0.85
const PAIR_GAP = 0.75

/** Two equal halves with a gap between: side by side (columns) or one above the other (rows). */
function split(area: Rect, how: 'columns' | 'rows', gap: number): [Rect, Rect] {
  if (how === 'columns') {
    const width = (area.width - gap) / 2
    return [
      { ...area, width },
      { ...area, x: area.x + width + gap, width },
    ]
  }
  const height = (area.height - gap) / 2
  return [
    { ...area, height },
    { ...area, y: area.y + height + gap, height },
  ]
}

/**
 * Line by line: groups of lines alternate between the versions, each group a
 * full-width box at its own height. The whole block is placed by the vertical
 * alignment; extra lines of the longer version follow in their own groups.
 */
function lineByLine(
  slide: SongSlide,
  content: Rect,
  style: SlideStyle,
  box: (
    index: 0 | 1,
    rect: Rect,
    paragraphs: string[],
    anchor: Anchor,
    lineOffset?: number,
  ) => SlideBox,
): { boxes: SlideBox[]; overflow: boolean } {
  const size = Math.max(1, Math.round(style.groupSize))
  const groups: { version: 0 | 1; lines: string[]; offset: number }[] = []
  const a = slide.versions[0]?.lines ?? []
  const b = slide.versions[1]?.lines ?? []
  for (let at = 0; at < Math.max(a.length, b.length); at += size) {
    const first = a.slice(at, at + size)
    const second = b.slice(at, at + size)
    if (first.length) groups.push({ version: 0, lines: first, offset: at })
    if (second.length) groups.push({ version: 1, lines: second, offset: at })
  }

  // Each group is as tall as its lines at its own line spacing. A gap comes
  // before each new pair of groups, so a line stays close to its translation
  // rather than to the next pair.
  const measured = groups.map((g) => {
    const b = box(g.version, { ...content, height: Infinity }, g.lines, 'top', g.offset)
    return { ...b, lineSpacing: Math.round(b.lineSpacing * PAIR_TIGHTENING * 10) / 10 }
  })
  const heights = measured.map((m) => m.paragraphs.length * m.lineSpacing)
  const pairGap = Math.round(style.positions[0].size * PAIR_GAP)
  const gaps = groups.map((g, i) => (i > 0 && g.version <= groups[i - 1]!.version ? pairGap : 0))
  const total = heights.reduce((sum, h, i) => sum + h + gaps[i]!, 0)
  const free = content.height - total
  const offset = style.anchor === 'top' ? 0 : style.anchor === 'bottom' ? free : free / 2
  let y = content.y + Math.max(0, offset)
  const boxes = measured.map((m, i) => {
    y += gaps[i]!
    const placed = { ...m, y, height: heights[i]! }
    y += heights[i]!
    return placed
  })
  return { boxes, overflow: free < -0.5 }
}

/** The title slide's text settings (a preset option; docs/features/slides.md#styling). */
export interface TitleStyle {
  font: string
  size: number
  colour: Colour
  bold: boolean
  lang: string
}

/** Smaller lines under the title: songbook, credits, copyright. */
export interface TitleDetails {
  lines: string[]
  font: string
  lang: string
}

/** Detail lines are this share of the title's size. */
const DETAIL_SCALE = 0.45

/**
 * Lays out a song's title slide: the title, and any detail lines below it,
 * centred together in the content area.
 */
export function layoutTitleSlide(
  title: string,
  titleStyle: TitleStyle,
  style: SlideStyle,
  details?: TitleDetails,
): SlideLayout {
  const width = style.width - 2 * style.margin
  const height = style.height - 2 * style.margin
  const titleSpacing = Math.round(titleStyle.size * 1.15 * 10) / 10
  const detailSize = Math.round(titleStyle.size * DETAIL_SCALE)
  const detailSpacing = Math.round(detailSize * 1.3 * 10) / 10
  const detailLines = details?.lines ?? []
  const gap = detailLines.length > 0 ? Math.round(titleStyle.size * 0.4) : 0
  const block = titleSpacing + gap + detailLines.length * detailSpacing
  const top = style.margin + Math.max(0, (height - block) / 2)

  const base = {
    version: 0 as const,
    x: style.margin,
    width,
    lineOffset: 0,
    colour: titleStyle.colour,
    background: null,
    align: 'center' as const,
    italic: false,
  }
  const boxes: SlideBox[] = [
    {
      ...base,
      role: 'title',
      y: top,
      height: titleSpacing,
      paragraphs: [title],
      font: titleStyle.font,
      size: titleStyle.size,
      lineSpacing: titleSpacing,
      lang: titleStyle.lang,
      anchor: 'middle',
      bold: titleStyle.bold,
    },
  ]
  if (details && detailLines.length > 0) {
    boxes.push({
      ...base,
      role: 'details',
      y: top + titleSpacing + gap,
      height: detailLines.length * detailSpacing,
      paragraphs: detailLines,
      font: details.font,
      size: detailSize,
      lineSpacing: detailSpacing,
      lang: details.lang,
      anchor: 'top',
      bold: false,
    })
  }
  return {
    width: style.width,
    height: style.height,
    background: style.background,
    boxes,
    warnings: [],
  }
}
