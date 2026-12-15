// Lines per slide, stacked together, and band / box text backgrounds
// (docs/features/slides.md, decided 2026-12-15).
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_BREAK_RULES,
  DEFAULT_SLIDE_STYLE,
  layoutSlide,
  songSlides,
  writePptx,
  type SlideStyle,
  type SongSlide,
  type SongSlidesInput,
  type TextMeasurer,
  type VersionStyle,
} from '../src'
import { unzipSync, strFromU8 } from 'fflate'

function run(input: Partial<SongSlidesInput> & { lyrics: SongSlidesInput['lyrics'] }) {
  return songSlides({ rules: DEFAULT_BREAK_RULES, repeatChorus: false, stanzas: '', ...input })
}

const lines = (r: ReturnType<typeof run>, v: 0 | 1 = 0) =>
  r.slides.map((s) => s.versions[v]?.lines ?? null)

describe('lines per slide', () => {
  const five = '[1]\na\nb\nc\nd\ne'

  it('is off by default', () => {
    expect(lines(run({ lyrics: [five, null] }))).toEqual([['a', 'b', 'c', 'd', 'e']])
  })

  it('cuts each piece, with leftovers on a shorter last slide', () => {
    const r = run({ lyrics: [five, null], linesPerSlide: 2 })
    expect(lines(r)).toEqual([['a', 'b'], ['c', 'd'], ['e']])
    expect(r.slides.map((s) => [s.label, s.index])).toEqual([
      ['1', 0],
      ['1', 1],
      ['1', 2],
    ])
    // Line numbers still point at the lyrics.
    expect(r.slides.map((s) => [s.versions[0]!.fromLine, s.versions[0]!.toLine])).toEqual([
      [2, 3],
      [4, 5],
      [6, 6],
    ])
  })

  it('starts the count again after every break', () => {
    const r = run({ lyrics: ['[1]\na\nb\nc\n---\nd\n[2]\ne\nf\ng', null], linesPerSlide: 2 })
    expect(lines(r)).toEqual([['a', 'b'], ['c'], ['d'], ['e', 'f'], ['g']])
    expect(r.slides.map((s) => `${s.label}.${s.index}`)).toEqual([
      '1.0',
      '1.1',
      '1.2',
      '2.0',
      '2.1',
    ])
  })

  it("doesn't count empty lines, and drops them between slides", () => {
    const rules = { ...DEFAULT_BREAK_RULES, blankLines: 2 }
    const r = run({ lyrics: ['[1]\na\n\nb\nc\n\nd', null], rules, linesPerSlide: 2 })
    expect(lines(r)).toEqual([
      ['a', '', 'b'],
      ['c', '', 'd'],
    ])
    expect(r.slides[1]!.versions[0]).toMatchObject({ fromLine: 5, toLine: 7 })
  })

  it('counts per version, cutting both the same way', () => {
    const r = run({ lyrics: ['[1]\na\nb\nc', '[1]\nA\nB\nC'], linesPerSlide: 1 })
    expect(lines(r, 0)).toEqual([['a'], ['b'], ['c']])
    expect(lines(r, 1)).toEqual([['A'], ['B'], ['C']])
    expect(r.slides.every((s) => s.warnings.length === 0)).toBe(true)
  })

  it("doesn't cut a piece whose versions have different line counts", () => {
    const r = run({ lyrics: ['[1]\na\nb\n[2]\nc\nd', '[1]\nA\nB\nX\n[2]\nC\nD'], linesPerSlide: 2 })
    expect(lines(r, 1)).toEqual([
      ['A', 'B', 'X'],
      ['C', 'D'],
    ])
    expect(r.slides.map((s) => s.warnings)).toEqual([['lines-differ'], []])
  })

  it('cuts a version shown alone where the other has no such section', () => {
    const r = run({ lyrics: ['[1]\na\nb\nc\nd\n[2]\ne', '[2]\nE'], linesPerSlide: 2 })
    expect(lines(r, 0)).toEqual([['a', 'b'], ['c', 'd'], ['e']])
    expect(r.slides.map((s) => s.warnings)).toEqual([
      ['missing-in-second'],
      ['missing-in-second'],
      [],
    ])
  })
})

// ---------------------------------------------------------------------------

const style: SlideStyle = { ...DEFAULT_SLIDE_STYLE, margin: 40, gap: 20 }
const kannada: VersionStyle = {
  font: 'Noto Sans Kannada',
  lineSpacing: 1.2,
  bold: false,
  italic: false,
  lang: 'kn-IN',
}
const english: VersionStyle = { ...kannada, font: 'Noto Sans', lang: 'en-US' }

function slide(first: string[] | null, second: string[] | null): SongSlide {
  const v = (l: string[] | null) => (l ? { lines: l, fromLine: 1, toLine: l.length } : null)
  return { label: '1', index: 0, repeat: false, versions: [v(first), v(second)], warnings: [] }
}

const rect = (b: { x: number; y: number; width: number; height: number }) => [
  b.x,
  b.y,
  b.width,
  b.height,
]

// Kannada: 40 pt, line spacing 48. English: 36 pt, line spacing 43.2.
const lowerThird: SlideStyle = {
  ...style,
  anchor: 'bottom',
  stacking: 'together',
  textBackground: 'band',
  textBackgroundColour: '111111',
  textBackgroundPadding: 10,
}

describe('stacked together', () => {
  it('places both versions as one block by the vertical alignment', () => {
    const layout = layoutSlide(slide(['a'], ['b']), [kannada, english], {
      ...style,
      stacking: 'together',
      anchor: 'bottom',
    })
    // Bottom of the content area is 500; block = 48 + 20 + 43.2.
    expect(layout.boxes.map(rect)).toEqual([
      [40, 388.8, 880, 48],
      [40, 456.8, 880, 43.2],
    ])
    expect(layout.shapes).toEqual([])
  })

  it('keeps each version’s own background at its own height (area)', () => {
    const layout = layoutSlide(slide(['a'], ['b']), [kannada, english], {
      ...style,
      stacking: 'together',
      positions: [
        { ...style.positions[0], boxBackground: '222222' },
        { ...style.positions[1], boxBackground: '333333' },
      ],
    })
    expect(layout.boxes.map((b) => b.background)).toEqual(['222222', '333333'])
  })

  it('leaves equal halves as they were', () => {
    const layout = layoutSlide(slide(['a'], ['b']), [kannada, english], style)
    expect(layout.boxes.map(rect)).toEqual([
      [40, 40, 880, 220],
      [40, 280, 880, 220],
    ])
  })
})

describe('band and box', () => {
  it('puts a full-width band behind the block, and no backgrounds on the boxes', () => {
    const layout = layoutSlide(slide(['a'], ['b']), [kannada, english], {
      ...lowerThird,
      positions: [{ ...style.positions[0], boxBackground: '222222' }, style.positions[1]],
    })
    expect(layout.shapes).toEqual([{ x: 0, y: 378.8, width: 960, height: 131.2, colour: '111111' }])
    expect(layout.boxes.map((b) => b.background)).toEqual([null, null])
  })

  it('keeps the band tall enough for lines per slide', () => {
    const style2 = { ...lowerThird, linesPerSlide: 2 }
    const full = layoutSlide(slide(['a', 'b'], null), [kannada, null], style2)
    const short = layoutSlide(slide(['c'], null), [kannada, null], style2)
    expect(full.shapes[0]).toMatchObject({ y: 394, height: 116 })
    expect(short.shapes[0]).toEqual(full.shapes[0])
    // The single line follows the bottom alignment inside the band.
    expect(rect(short.boxes[0]!)).toEqual([40, 452, 880, 48])
  })

  it('needs stacking "together": with equal halves it falls back to area', () => {
    const layout = layoutSlide(slide(['a'], ['b']), [kannada, english], {
      ...lowerThird,
      stacking: 'halves',
    })
    expect(layout.shapes).toEqual([])
    expect(layout.boxes.map(rect)).toEqual([
      [40, 40, 880, 220],
      [40, 280, 880, 220],
    ])
  })

  it('fits a box to the widest line when text can be measured', () => {
    const measurer: TextMeasurer = { width: (text) => text.length * 10 }
    const layout = layoutSlide(
      slide(['abcdef', 'abc'], null),
      [kannada, null],
      { ...lowerThird, textBackground: 'box' },
      measurer,
    )
    // 60 wide, plus padding, centred on the slide.
    expect(layout.shapes[0]).toMatchObject({ x: 440, width: 80 })
  })

  it('uses the content width for a box when text can’t be measured', () => {
    const layout = layoutSlide(slide(['a'], null), [kannada, null], {
      ...lowerThird,
      textBackground: 'box',
    })
    expect(layout.shapes[0]).toMatchObject({ x: 30, width: 900 })
  })

  it('spans both columns side by side', () => {
    const layout = layoutSlide(slide(['a', 'b'], ['c']), [kannada, english], {
      ...lowerThird,
      layout: 'sideBySide',
    })
    expect(layout.boxes.map((b) => [b.y, b.height])).toEqual([
      [404, 96],
      [404, 96],
    ])
    expect(layout.shapes[0]).toMatchObject({ x: 0, y: 394, width: 960, height: 116 })
  })

  it('goes behind every group line by line', () => {
    const layout = layoutSlide(slide(['a'], ['b']), [kannada, english], {
      ...lowerThird,
      layout: 'lineByLine',
    })
    const top = Math.min(...layout.boxes.map((b) => b.y))
    expect(layout.shapes[0]!.y).toBe(top - 10)
    expect(layout.shapes[0]!.y + layout.shapes[0]!.height).toBeCloseTo(510)
  })
})

describe('line by line with lines per slide', () => {
  it('warns when lines per slide is not a multiple of the group size', () => {
    const at = (linesPerSlide: number, groupSize: number) =>
      layoutSlide(slide(['a'], ['b']), [kannada, english], {
        ...style,
        layout: 'lineByLine',
        linesPerSlide,
        groupSize,
      }).warnings
    expect(at(3, 2)).toContain('group-size')
    expect(at(4, 2)).not.toContain('group-size')
    expect(at(1, 3)).not.toContain('group-size')
  })
})

describe('PPT shapes', () => {
  it('writes shapes behind the text boxes', () => {
    const bytes = writePptx({
      width: 960,
      height: 540,
      created: new Date('2026-01-01T00:00:00Z'),
      slides: [
        {
          background: '00B140',
          shapes: [{ x: 0, y: 400, width: 960, height: 100, colour: '000000' }],
          boxes: [
            {
              x: 40,
              y: 410,
              width: 880,
              height: 80,
              paragraphs: ['a'],
              font: 'Noto Sans',
              size: 40,
              colour: 'FFFFFF',
              lang: 'en-US',
              lineSpacing: 48,
            },
          ],
        },
      ],
    })
    const xml = strFromU8(unzipSync(bytes)['ppt/slides/slide1.xml']!)
    const shape = xml.indexOf('name="Background 1"')
    const text = xml.indexOf('name="Text 2"')
    expect(shape).toBeGreaterThan(0)
    expect(text).toBeGreaterThan(shape)
    expect(xml).toContain('<a:solidFill><a:srgbClr val="000000"/></a:solidFill><a:ln>')
  })
})
