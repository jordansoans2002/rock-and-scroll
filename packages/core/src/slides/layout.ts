// Slide layout (docs/tech/slide-rendering.md, docs/features/slides.md#layout).
// One layout per slide, in PowerPoint's units (points, 16:9 is 960 x 540): the
// HTML renderer and the PPT writer both draw from it, so they agree.

import type { SongSlide } from '../lyrics/sequence'
import type { Colour } from '../pptx/writer'
import type { TextMeasurer } from './fit'

export type VersionLayout = 'stacked' | 'sideBySide' | 'lineByLine'
/** Stacked layout: two equal halves, or both versions together as one block. */
export type Stacking = 'halves' | 'together'
/** The shape behind the text (docs/features/slides.md#styling). */
export type TextBackground = 'area' | 'band' | 'box'
export type Align = 'left' | 'center' | 'right'
export type Anchor = 'top' | 'middle' | 'bottom'

/** Text settings for a position: first version (left or top) or second (right or bottom). */
export interface PositionStyle {
  /** Font size for songs that don't set their own. */
  size: number
  /** A cap: a song's own size above it is shown at this size. */
  largest: number
  colour: Colour
  /** Background behind this version's area (text background "area" only); null for none. */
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
  stacking: Stacking
  /** Area: each version's own background. Band and box: one shared shape, which needs stacking "together". */
  textBackground: TextBackground
  /** The band or box colour. */
  textBackgroundColour: Colour
  /** Around the text inside the band or box, in points. */
  textBackgroundPadding: number
  /** Lines per slide, per version: the band or box is always tall enough for this many. */
  linesPerSlide: number | null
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
  /** Line by line, with lines per slide not a multiple of the group size. */
  | 'group-size'

/** A solid shape behind the text: the band or box. */
export interface SlideShape {
  x: number
  y: number
  width: number
  height: number
  colour: Colour
}

export interface SlideLayout {
  width: number
  height: number
  background: Colour
  /** Drawn behind the text boxes. */
  shapes: SlideShape[]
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

/** Where a block of this height starts in an area, by the vertical alignment. */
function placed(area: Rect, height: number, anchor: Anchor): number {
  const free = area.height - height
  const offset = anchor === 'top' ? 0 : anchor === 'bottom' ? free : free / 2
  return area.y + Math.max(0, offset)
}

/** The text background in use: band and box need the stacked layout's "together". */
export function textBackgroundOf(style: SlideStyle): TextBackground {
  return style.stacking === 'together' ? style.textBackground : 'area'
}

/**
 * Lays out one lyrics slide. `versions` are the styles of the versions shown
 * (null where none is shown): with one, it fills the content area; with two,
 * they share it by the style's layout. A version with no slide here keeps its
 * place, left empty. With a band or box, the text is one block with the shape
 * behind it; a measurer, when given, fits the box to the widest line.
 */
export function layoutSlide(
  slide: SongSlide,
  versions: [VersionStyle | null, VersionStyle | null],
  style: SlideStyle,
  measurer?: TextMeasurer,
): SlideLayout {
  const content: Rect = {
    x: style.margin,
    y: style.margin,
    width: style.width - 2 * style.margin,
    height: style.height - 2 * style.margin - style.footerSpace,
  }
  const shown = ([0, 1] as const).filter((i) => versions[i] !== null)
  const warnings = new Set<LayoutWarning>()
  const background = textBackgroundOf(style)
  const shared = background !== 'area'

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
      background: shared ? null : position.boxBackground,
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

  const reserve = style.linesPerSlide ?? 0
  /** Lines a version's part of the block is tall enough for: lines per slide at least. */
  const reserved = (i: 0 | 1) => Math.max(lines(i).length, reserve)
  const spacing = (i: 0 | 1) => box(i, content, [], 'top').lineSpacing

  let boxes: SlideBox[]
  /** The block the band or box goes behind, as tall as lines per slide needs. */
  let block: Rect | null = null
  if (shown.length === 2 && style.layout === 'lineByLine') {
    const laid = lineByLine(slide, content, style, box)
    boxes = laid.boxes
    if (laid.overflow) warnings.add('too-tall')
    if (lines(0).length !== lines(1).length) warnings.add('line-count')
    const n = style.linesPerSlide
    if (n !== null && n > 1 && n % Math.max(1, Math.round(style.groupSize)) !== 0) {
      warnings.add('group-size')
    }
    if (boxes.length > 0) {
      const height = Math.max(laid.reservedHeight, laid.height)
      block = { ...content, y: placed(content, height, style.anchor), height }
    }
  } else if (shown.length === 2 && style.layout === 'sideBySide') {
    const columns = split(content, 'columns', style.gap)
    if (shared) {
      // One block: both columns as tall as the taller one.
      const height = Math.max(...shown.map((i) => lines(i).length * spacing(i)))
      const full = Math.max(height, ...shown.map((i) => reserved(i) * spacing(i)))
      const y = placed(content, height, style.anchor)
      boxes = shown.map((i) => box(i, { ...columns[i], y, height }, lines(i), style.anchor))
      if (height > content.height + 0.5) warnings.add('too-tall')
      block = { ...content, y: placed(content, full, style.anchor), height: full }
    } else {
      boxes = shown.map((i) => box(i, columns[i], lines(i), style.anchor))
    }
  } else if (
    shown.length > 0 &&
    (shared || (shown.length === 2 && style.stacking === 'together'))
  ) {
    // Stacked together, or one version with a band or box: one block of rows,
    // each version as tall as its lines, with the gap between.
    const gap = shown.length === 2 ? style.gap : 0
    const height = shown.reduce((sum, i) => sum + lines(i).length * spacing(i), gap)
    const full = shown.reduce((sum, i) => sum + reserved(i) * spacing(i), gap)
    let y = placed(content, height, style.anchor)
    boxes = shown.map((i) => {
      const rows = lines(i).length * spacing(i)
      const b = box(i, { ...content, y, height: rows }, lines(i), 'top')
      y += rows + gap
      return b
    })
    if (height > content.height + 0.5) warnings.add('too-tall')
    const tallest = Math.max(height, full)
    block = { ...content, y: placed(content, tallest, style.anchor), height: tallest }
  } else if (shown.length === 1) {
    boxes = [box(shown[0]!, content, lines(shown[0]!), style.anchor)]
  } else if (shown.length === 2) {
    const halves = split(content, 'rows', style.gap)
    boxes = [box(0, halves[0], lines(0), style.anchor), box(1, halves[1], lines(1), style.anchor)]
  } else {
    boxes = []
  }

  const shapes: SlideShape[] = []
  if (shared && block) {
    const pad = style.textBackgroundPadding
    const y = block.y - pad
    const height = block.height + 2 * pad
    if (background === 'band') {
      shapes.push({ x: 0, y, width: style.width, height, colour: style.textBackgroundColour })
    } else {
      // The box fits the widest line when text can be measured; else the content width.
      const widest =
        measurer && style.layout !== 'sideBySide'
          ? Math.max(0, ...boxes.flatMap((b) => b.paragraphs.map((p) => widthOf(p, b, measurer))))
          : content.width
      const width = Math.min(widest, content.width) + 2 * pad
      const x =
        style.align === 'left'
          ? content.x - pad
          : style.align === 'right'
            ? content.x + content.width + pad - width
            : content.x + (content.width - width) / 2
      shapes.push({ x, y, width, height, colour: style.textBackgroundColour })
    }
  }

  return {
    width: style.width,
    height: style.height,
    background: style.background,
    shapes,
    boxes,
    warnings: [...warnings],
  }
}

function widthOf(text: string, box: SlideBox, measurer: TextMeasurer): number {
  if (text.trim() === '') return 0
  return measurer.width(text, {
    family: box.font,
    size: box.size,
    bold: box.bold,
    italic: box.italic,
  })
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
 * Also returns how tall the block would be with lines per slide in each
 * version, for the band or box behind it.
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
): { boxes: SlideBox[]; overflow: boolean; height: number; reservedHeight: number } {
  const size = Math.max(1, Math.round(style.groupSize))
  const pairGap = Math.round(style.positions[0].size * PAIR_GAP)

  // Each group is as tall as its lines at its own line spacing. A gap comes
  // before each new pair of groups, so a line stays close to its translation
  // rather than to the next pair.
  const plan = (a: string[], b: string[]) => {
    const groups: { version: 0 | 1; lines: string[]; offset: number }[] = []
    for (let at = 0; at < Math.max(a.length, b.length); at += size) {
      const first = a.slice(at, at + size)
      const second = b.slice(at, at + size)
      if (first.length) groups.push({ version: 0, lines: first, offset: at })
      if (second.length) groups.push({ version: 1, lines: second, offset: at })
    }
    const measured = groups.map((g) => {
      const b = box(g.version, { ...content, height: Infinity }, g.lines, 'top', g.offset)
      return { ...b, lineSpacing: Math.round(b.lineSpacing * PAIR_TIGHTENING * 10) / 10 }
    })
    const heights = measured.map((m) => m.paragraphs.length * m.lineSpacing)
    const gaps = groups.map((g, i) => (i > 0 && g.version <= groups[i - 1]!.version ? pairGap : 0))
    const total = heights.reduce((sum, h, i) => sum + h + gaps[i]!, 0)
    return { measured, heights, gaps, total }
  }

  const a = slide.versions[0]?.lines ?? []
  const b = slide.versions[1]?.lines ?? []
  const { measured, heights, gaps, total } = plan(a, b)
  const pad = (lines: string[]) =>
    lines.length >= (style.linesPerSlide ?? 0)
      ? lines
      : [...lines, ...Array<string>((style.linesPerSlide ?? 0) - lines.length).fill('')]
  const reservedHeight = style.linesPerSlide ? plan(pad(a), pad(b)).total : total

  let y = placed(content, total, style.anchor)
  const boxes = measured.map((m, i) => {
    y += gaps[i]!
    const at = { ...m, y, height: heights[i]! }
    y += heights[i]!
    return at
  })
  return { boxes, overflow: total > content.height + 0.5, height: total, reservedHeight }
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
    shapes: [],
    boxes,
    warnings: [],
  }
}
