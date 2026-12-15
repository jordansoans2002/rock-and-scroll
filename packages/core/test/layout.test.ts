import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SLIDE_STYLE,
  layoutSlide,
  layoutSong,
  versionStyleOf,
  type SlideStyle,
  type SongItem,
  type SongSlide,
  type VersionStyle,
} from '../src'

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
  const v = (lines: string[] | null) =>
    lines ? { lines, fromLine: 1, toLine: lines.length } : null
  return { label: '1', index: 0, repeat: false, versions: [v(first), v(second)], warnings: [] }
}

const rect = (b: { x: number; y: number; width: number; height: number }) => [
  b.x,
  b.y,
  b.width,
  b.height,
]

describe('layoutSlide', () => {
  it('fills the content area with one version, using the first position', () => {
    const layout = layoutSlide(slide(['a', 'b'], null), [kannada, null], style)
    expect(layout.boxes).toHaveLength(1)
    expect(rect(layout.boxes[0]!)).toEqual([40, 40, 880, 460])
    expect(layout.boxes[0]).toMatchObject({ size: 40, lineSpacing: 48, colour: 'FFFFFF' })
  })

  it('uses the first position for a second version shown alone', () => {
    const layout = layoutSlide(slide(null, ['a']), [null, english], style)
    expect(layout.boxes[0]).toMatchObject({ version: 1, size: 40, colour: 'FFFFFF' })
  })

  it('stacks two versions in equal halves with a gap', () => {
    const layout = layoutSlide(slide(['a'], ['b']), [kannada, english], style)
    expect(layout.boxes.map(rect)).toEqual([
      [40, 40, 880, 220],
      [40, 280, 880, 220],
    ])
    expect(layout.boxes.map((b) => [b.size, b.colour])).toEqual([
      [40, 'FFFFFF'],
      [36, 'FDE047'],
    ])
  })

  it('puts two versions side by side in equal columns', () => {
    const layout = layoutSlide(slide(['a'], ['b']), [kannada, english], {
      ...style,
      layout: 'sideBySide',
    })
    expect(layout.boxes.map(rect)).toEqual([
      [40, 40, 430, 460],
      [490, 40, 430, 460],
    ])
  })

  it('keeps an empty place for a version with no slide here', () => {
    const layout = layoutSlide(slide(['a'], null), [kannada, english], style)
    expect(layout.boxes.map((b) => b.paragraphs)).toEqual([['a'], []])
  })

  it("caps a song's own size at the position's largest", () => {
    const layout = layoutSlide(slide(['a'], null), [{ ...kannada, size: 80 }, null], style)
    expect(layout.boxes[0]!.size).toBe(54)
  })

  it('alternates groups of lines, line by line, each at its own height', () => {
    const layout = layoutSlide(slide(['k1', 'k2', 'k3'], ['e1', 'e2', 'e3']), [kannada, english], {
      ...style,
      layout: 'lineByLine',
      groupSize: 2,
    })
    expect(layout.boxes.map((b) => [b.version, b.paragraphs])).toEqual([
      [0, ['k1', 'k2']],
      [1, ['e1', 'e2']],
      [0, ['k3']],
      [1, ['e3']],
    ])
    // Lines inside a pair are set at 85% of the line spacing: Kannada 40pt x
    // 1.2 = 48 becomes 40.8 per line, English 36 x 1.2 = 43.2 becomes 36.7.
    expect(layout.boxes.map((b) => b.height)).toEqual([81.6, 73.4, 40.8, 36.7])
    // A gap of 3/4 of the first size (30) before the second pair: the block
    // (232.5 + 30) is centred in the content area (460 high, from 40).
    const top = 40 + (460 - 262.5) / 2
    expect(layout.boxes.map((b) => b.y)).toEqual([
      expect.closeTo(top),
      expect.closeTo(top + 81.6),
      expect.closeTo(top + 81.6 + 73.4 + 30),
      expect.closeTo(top + 81.6 + 73.4 + 30 + 40.8),
    ])
    // Later groups know where their lines start, to underline the right lyric line.
    expect(layout.boxes.map((b) => b.lineOffset)).toEqual([0, 0, 2, 2])
    expect(layout.boxes.map((b) => b.width)).toEqual([880, 880, 880, 880])
    expect(layout.warnings).toEqual([])
  })

  it('warns line by line when the versions have different numbers of lines', () => {
    const layout = layoutSlide(slide(['k1', 'k2'], ['e1']), [kannada, english], {
      ...style,
      layout: 'lineByLine',
    })
    expect(layout.warnings).toContain('line-count')
  })

  it('warns when lines are too many to fit, over the maximum, or too small', () => {
    const ten = Array.from({ length: 10 }, (_, i) => `line ${i}`)
    expect(layoutSlide(slide(ten, null), [kannada, null], style).warnings).toEqual(['too-tall'])
    expect(
      layoutSlide(slide(['a', 'b', 'c'], null), [kannada, null], { ...style, maxLines: 2 })
        .warnings,
    ).toEqual(['too-many-lines'])
    expect(
      layoutSlide(slide(['a'], null), [{ ...kannada, size: 20 }, null], style).warnings,
    ).toEqual(['below-smallest'])
  })

  it('checks each version against its own smallest size', () => {
    const positions: SlideStyle['positions'] = [
      { ...style.positions[0], smallest: 30 },
      { ...style.positions[1], smallest: 38 },
    ]
    // The first version is 40 pt, the second 36 pt: only the second is too small.
    expect(
      layoutSlide(slide(['a'], ['b']), [kannada, english], { ...style, positions }).warnings,
    ).toEqual(['below-smallest'])
    positions[1] = { ...positions[1], smallest: 30 }
    expect(
      layoutSlide(slide(['a'], ['b']), [kannada, english], { ...style, positions }).warnings,
    ).toEqual([])
  })

  it('aligns the vertical block to the top or bottom', () => {
    const base = { ...style, layout: 'lineByLine' as const }
    const top = layoutSlide(slide(['a'], ['b']), [kannada, english], { ...base, anchor: 'top' })
    expect(top.boxes[0]!.y).toBe(40)
    const bottom = layoutSlide(slide(['a'], ['b']), [kannada, english], {
      ...base,
      anchor: 'bottom',
    })
    expect(bottom.boxes[1]!.y + bottom.boxes[1]!.height).toBeCloseTo(500)
  })
})

describe('song styles', () => {
  const item: SongItem = {
    kind: 'song',
    id: 'i',
    title: 'Yesu',
    shownVersions: ['kn', 'en'],
    stanzas: '',
    song: {
      id: 's',
      titles: [],
      details: { songbooks: [] },
      settings: { layout: 'sideBySide', versions: { en: { size: 30, bold: true } } },
      versions: [
        { id: 'kn', name: 'Kannada', type: 'script', lyrics: '[1]\nಯೇಸು' },
        { id: 'en', name: 'English', type: 'translation', lyrics: '[1]\nJesus' },
        { id: 'mr', name: 'Marathi', type: 'script', lyrics: 'येशू' },
      ],
    },
  }

  it('defaults a version font and language from its script, under what the song saves', () => {
    expect(versionStyleOf(item.song, 'kn')).toMatchObject({
      font: 'Noto Sans Kannada',
      lang: 'kn-IN',
      lineSpacing: 1.3,
    })
    expect(versionStyleOf(item.song, 'en')).toMatchObject({
      lineSpacing: 1.2,
      font: 'Noto Sans',
      size: 30,
      bold: true,
    })
    expect(versionStyleOf(item.song, 'mr')).toMatchObject({
      font: 'Noto Sans Devanagari',
      lang: 'mr-IN',
    })
    expect(versionStyleOf(item.song, 'missing')).toBeNull()
  })

  it('lays out a title slide and the lyrics slides with the song layout', () => {
    const laid = layoutSong(item)
    expect(laid.slides.map((s) => s.kind)).toEqual(['title', 'lyrics'])
    expect(laid.slides[0]!.layout.boxes[0]!.paragraphs).toEqual(['Yesu'])
    const boxes = laid.slides[1]!.layout.boxes
    expect(boxes[0]!.y).toBe(boxes[1]!.y)
    expect(boxes[1]).toMatchObject({ size: 30, bold: true, paragraphs: ['Jesus'] })
    expect(layoutSong(item, { context: { preset: { titleSlide: false } } }).slides).toHaveLength(1)
  })
})
