import { describe, expect, it } from 'vitest'
import { checkFit, type SlideBox, type SlideLayout, type TextMeasurer } from '../src'

// Every character is half the font size wide.
const measurer: TextMeasurer = { width: (text, font) => [...text].length * font.size * 0.5 }

function layout(paragraphs: string[], width = 200, height = 100): SlideLayout {
  const box: SlideBox = {
    role: 'lyrics',
    version: 0,
    x: 0,
    y: 0,
    width,
    height,
    paragraphs,
    lineOffset: 0,
    font: 'Test',
    size: 20,
    lineSpacing: 25,
    colour: 'FFFFFF',
    background: null,
    lang: 'en-US',
    align: 'center',
    anchor: 'middle',
    bold: false,
    italic: false,
  }
  return { width: 960, height: 540, background: '000000', shapes: [], boxes: [box], warnings: [] }
}

describe('checkFit', () => {
  it('passes lines well within the box', () => {
    // 10 characters x 10 = 100 of 200.
    expect(checkFit(layout(['0123456789']), measurer)).toEqual({ warnings: [], lines: [] })
  })

  it('warns when a line is close to the width', () => {
    // 20 characters = 200 of 200: over 95%.
    const result = checkFit(layout(['short', '01234567890123456789']), measurer)
    expect(result.warnings).toEqual(['may-wrap'])
    expect(result.lines).toEqual([{ box: 0, paragraph: 1, warning: 'may-wrap' }])
  })

  it('warns when a line wraps, and counts the wrapped lines for the height', () => {
    // "aaaa bbbb cccc dddd eeee" is 24 characters = 240: wraps to 2 lines.
    const wide = 'aaaa bbbb cccc dddd eeee'
    const one = checkFit(layout([wide]), measurer)
    expect(one.warnings).toEqual(['wraps'])
    // Four lines of 25 fit in 100; with one wrapping into two, five don't.
    expect(checkFit(layout(['a', 'b', 'c', 'd']), measurer).warnings).toEqual([])
    expect(checkFit(layout(['a', 'b', 'c', wide]), measurer).warnings).toEqual([
      'wraps',
      'too-tall',
    ])
  })

  it('counts a word wider than the box as breaking inside it', () => {
    const long = 'x'.repeat(45) // 450 wide: 3 lines of 200
    expect(checkFit(layout([long, 'a'], 200, 75), measurer).warnings).toEqual(['wraps', 'too-tall'])
    expect(checkFit(layout([long], 200, 75), measurer).warnings).toEqual(['wraps'])
  })

  it('ignores empty gap lines for width', () => {
    expect(checkFit(layout(['', 'a']), measurer).warnings).toEqual([])
  })
})
