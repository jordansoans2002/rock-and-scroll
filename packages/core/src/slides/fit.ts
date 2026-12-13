// Fit checks that need text measured (docs/tech/slide-rendering.md, rules 5
// and 6). Core doesn't know fonts: the platform gives it a measurer (in the
// browser, the loaded fonts on a canvas).

import type { SlideBox, SlideLayout } from './layout'

export interface MeasureFont {
  family: string
  /** Points. Measured at one CSS pixel per point, as the slide is drawn. */
  size: number
  bold: boolean
  italic: boolean
}

/** Measures text with the fonts the slides use. */
export interface TextMeasurer {
  /** Width of one line of text, in points. */
  width(text: string, font: MeasureFont): number
}

/**
 * Share of a box's width a line can use before it "may wrap in PowerPoint",
 * which arranges text a little differently from browsers. To be checked against
 * PowerPoint on Windows (rule 7).
 */
export const WRAP_SAFETY = 0.95

export type FitWarning =
  /** A line is wider than its box: it wraps onto another line. */
  | 'wraps'
  /** A line is close to its box's width and may wrap in PowerPoint. */
  | 'may-wrap'
  /** With wrapped lines, the text is taller than its box. */
  | 'too-tall'

/** A line with a fit problem: which box, and which of its paragraphs. */
export interface LineFit {
  box: number
  paragraph: number
  warning: 'wraps' | 'may-wrap'
}

export interface FitResult {
  warnings: FitWarning[]
  lines: LineFit[]
}

function fontOf(box: SlideBox): MeasureFont {
  return { family: box.font, size: box.size, bold: box.bold, italic: box.italic }
}

/** How many lines a paragraph takes in a box, wrapping at spaces as text boxes do. */
function wrappedLines(text: string, box: SlideBox, measurer: TextMeasurer): number {
  if (text.trim() === '') return 1
  const font = fontOf(box)
  const words = text.split(/(\s+)/).filter((w) => w !== '')
  let lines = 1
  let current = ''
  for (const word of words) {
    const next = current + word
    if (current.trim() !== '' && measurer.width(next.trimEnd(), font) > box.width) {
      lines++
      current = word.trimStart()
    } else {
      current = next
    }
    // A single word wider than the box breaks inside the word; what's left of
    // it starts the next line (roughly: counted as a fresh line).
    const wide = measurer.width(current.trim(), font)
    if (wide > box.width) {
      lines += Math.ceil(wide / box.width) - 1
      current = ''
    }
  }
  return lines
}

/** Checks each line's width against its box, and the height with wrapped lines. */
export function checkFit(layout: SlideLayout, measurer: TextMeasurer): FitResult {
  const warnings = new Set<FitWarning>()
  const lines: LineFit[] = []
  layout.boxes.forEach((box, b) => {
    let height = 0
    box.paragraphs.forEach((text, p) => {
      const width = text === '' ? 0 : measurer.width(text, fontOf(box))
      if (width > box.width) {
        lines.push({ box: b, paragraph: p, warning: 'wraps' })
        warnings.add('wraps')
      } else if (width > box.width * WRAP_SAFETY) {
        lines.push({ box: b, paragraph: p, warning: 'may-wrap' })
        warnings.add('may-wrap')
      }
      height += wrappedLines(text, box, measurer) * box.lineSpacing
    })
    if (height > box.height + 0.5) warnings.add('too-tall')
  })
  return { warnings: [...warnings], lines }
}
