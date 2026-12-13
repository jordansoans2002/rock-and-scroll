import { describe, expect, it } from 'vitest'
import { breakRulesOf, classifyLine, removeChords, splitLyrics } from '../src'

const text = (...l: string[]) => l.join('\n')
const slideLines = (lyrics: string, rules?: Parameters<typeof splitLyrics>[1]) =>
  splitLyrics(lyrics, rules).map((s) => [s.label, s.slides.map((sl) => sl.lines)])

describe('splitLyrics', () => {
  it('starts a new section at each label', () => {
    expect(slideLines(text('[1]', 'a', 'b', '[Chorus]', 'c'))).toEqual([
      ['1', [['a', 'b']]],
      ['Chorus', [['c']]],
    ])
  })

  it('keeps text before the first label as an unnamed section', () => {
    expect(slideLines(text('intro', '[1]', 'a'))).toEqual([
      [null, [['intro']]],
      ['1', [['a']]],
    ])
    expect(slideLines(text('just text', 'more'))).toEqual([[null, [['just text', 'more']]]])
  })

  it('starts a new slide at each break marker', () => {
    expect(slideLines(text('[1]', 'a', '---', 'b', ' --- ', '---', 'c'))).toEqual([
      ['1', [['a'], ['b'], ['c']]],
    ])
  })

  it('treats the marker as text when it is switched off', () => {
    expect(slideLines(text('a', '---', 'b'), { breakMarker: null, blankLines: 1 })).toEqual([
      [null, [['a', '---', 'b']]],
    ])
  })

  it('uses a custom break marker', () => {
    expect(slideLines(text('a', '***', 'b'), { breakMarker: '***', blankLines: 1 })).toEqual([
      [null, [['a'], ['b']]],
    ])
  })

  it('splits at blank lines, and keeps fewer than the count as a gap', () => {
    const lyrics = text('a', '', 'b', '', '', 'c')
    expect(slideLines(lyrics)).toEqual([[null, [['a'], ['b'], ['c']]]])
    expect(slideLines(lyrics, { breakMarker: '---', blankLines: 2 })).toEqual([
      [null, [['a', '', 'b'], ['c']]],
    ])
    expect(slideLines(lyrics, { breakMarker: '---', blankLines: null })).toEqual([
      [null, [['a', '', 'b', '', '', 'c']]],
    ])
  })

  it('drops blank lines at the start and end of a slide', () => {
    const rules = { breakMarker: '---', blankLines: 3 }
    expect(slideLines(text('[1]', '', 'a', '', '---', '', 'b', ''), rules)).toEqual([
      ['1', [['a'], ['b']]],
    ])
  })

  it('never makes empty slides; a label with no text has no slides', () => {
    expect(slideLines(text('[1]', '---', '---', '', '[Chorus]', '[2]', 'a'))).toEqual([
      ['1', []],
      ['Chorus', []],
      ['2', [['a']]],
    ])
    expect(splitLyrics('')).toEqual([])
  })

  it('takes chords out and records line numbers', () => {
    const [section] = splitLyrics(
      text('[1]', '{G}Amazing {D}grace', 'how sweet', '---', 'the sound'),
    )
    expect(section!.line).toBe(1)
    expect(section!.slides).toEqual([
      { lines: ['Amazing grace', 'how sweet'], fromLine: 2, toLine: 3 },
      { lines: ['the sound'], fromLine: 5, toLine: 5 },
    ])
  })
})

describe('breakRulesOf', () => {
  it('uses the defaults for what the song does not set', () => {
    expect(breakRulesOf({})).toEqual({ breakMarker: '---', blankLines: 1 })
    expect(breakRulesOf({ breakMarker: '  ' })).toEqual({ breakMarker: '---', blankLines: 1 })
  })

  it('applies what the song sets', () => {
    expect(
      breakRulesOf({ useBreakMarker: false, breakMarker: '***', splitOnBlankLines: false }),
    ).toEqual({ breakMarker: null, blankLines: null })
    expect(breakRulesOf({ breakMarker: ' *** ', blankLines: 2 })).toEqual({
      breakMarker: '***',
      blankLines: 2,
    })
    expect(breakRulesOf({ blankLines: 0 }).blankLines).toBe(1)
  })
})

describe('lines', () => {
  it('never finds a break with the marker switched off', () => {
    expect(classifyLine('---', null)).toEqual({ kind: 'text' })
  })

  it('removes chords', () => {
    expect(removeChords('{G}Amazing {D/F#}grace')).toBe('Amazing grace')
  })
})
