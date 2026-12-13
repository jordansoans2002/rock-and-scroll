import { describe, expect, it } from 'vitest'
import { DEFAULT_BREAK_RULES, parseStanzas, songSlides, type SongSlidesInput } from '../src'

const lyrics = (...sections: [string, ...string[]][]) =>
  sections.map(([label, ...lines]) => `[${label}]\n${lines.join('\n')}`).join('\n\n')

function run(input: Partial<SongSlidesInput> & { lyrics: SongSlidesInput['lyrics'] }) {
  return songSlides({ rules: DEFAULT_BREAK_RULES, repeatChorus: false, stanzas: '', ...input })
}

/** Labels of the slides, with "+" on repeated choruses and ".n" on continued slides. */
const order = (input: Parameters<typeof run>[0]) =>
  run(input).slides.map(
    (s) => `${s.label ?? 'Start'}${s.index > 0 ? `.${s.index}` : ''}${s.repeat ? '+' : ''}`,
  )

const song = lyrics(['1', 'a'], ['Chorus', 'c'], ['2', 'b'], ['3', 'd'])

describe('parseStanzas', () => {
  it('reads numbers and ranges in the order typed', () => {
    expect(parseStanzas('1-4, 7')).toEqual({ stanzas: [1, 2, 3, 4, 7], invalid: [] })
    expect(parseStanzas('1, 2, 1')).toEqual({ stanzas: [1, 2, 1], invalid: [] })
    expect(parseStanzas('3 - 1')).toEqual({ stanzas: [3, 2, 1], invalid: [] })
    expect(parseStanzas('1 2;5')).toEqual({ stanzas: [1, 2, 5], invalid: [] })
    expect(parseStanzas('')).toEqual({ stanzas: [], invalid: [] })
  })

  it('reports what it cannot read', () => {
    expect(parseStanzas('1, two, 3-')).toEqual({ stanzas: [1], invalid: ['two', '3-'] })
    expect(parseStanzas('1-1000').invalid).toEqual(['1-1000'])
  })
})

describe('songSlides: order', () => {
  it('shows every section as written by default', () => {
    expect(order({ lyrics: [song, null] })).toEqual(['1', 'Chorus', '2', '3'])
  })

  it('repeats the chorus after each stanza', () => {
    expect(order({ lyrics: [song, null], repeatChorus: true })).toEqual([
      '1',
      'Chorus',
      '2',
      'Chorus+',
      '3',
      'Chorus+',
    ])
  })

  it('follows the stanza selection, in the order typed', () => {
    expect(order({ lyrics: [song, null], repeatChorus: true, stanzas: '3, 1' })).toEqual([
      '3',
      'Chorus',
      '1',
      'Chorus+',
    ])
    expect(order({ lyrics: [song, null], stanzas: '1, 1' })).toEqual(['1', 'Chorus', '1', 'Chorus'])
  })

  it('shows a chorus written before the first stanza first, too', () => {
    const pallavi = lyrics(['Chorus', 'c'], ['1', 'a'], ['2', 'b'])
    expect(order({ lyrics: [pallavi, null], repeatChorus: true })).toEqual([
      'Chorus',
      '1',
      'Chorus+',
      '2',
      'Chorus+',
    ])
  })

  it('keeps named sections with the stanza before them', () => {
    const text = lyrics(
      ['1', 'a'],
      ['Pre-chorus', 'p'],
      ['Chorus', 'c'],
      ['2', 'b'],
      ['Bridge', 'x'],
    )
    expect(order({ lyrics: [text, null], repeatChorus: true })).toEqual([
      '1',
      'Pre-chorus',
      'Chorus',
      '2',
      'Bridge',
      'Chorus+',
    ])
    expect(order({ lyrics: [text, null], repeatChorus: true, stanzas: '2' })).toEqual([
      '2',
      'Bridge',
      'Chorus',
    ])
    // With repeat off, the chorus is an ordinary section and goes with stanza 1.
    expect(order({ lyrics: [text, null], stanzas: '2' })).toEqual(['2', 'Bridge'])
  })

  it('always shows text before the first stanza', () => {
    const text = `intro line\n\n${lyrics(['1', 'a'], ['2', 'b'])}`
    expect(order({ lyrics: [text, null], stanzas: '2' })).toEqual(['Start', '2'])
  })

  it('ignores selection and repeat without numbered stanzas', () => {
    const text = lyrics(['Verse', 'a'], ['Chorus', 'c'], ['Verse 2', 'b'])
    expect(order({ lyrics: [text, null], repeatChorus: true, stanzas: '1' })).toEqual([
      'Verse',
      'Chorus',
      'Verse 2',
    ])
    expect(run({ lyrics: [text, null], stanzas: '1' }).warnings).toEqual([])
  })

  it('warns about stanzas the song lacks and text it cannot read', () => {
    expect(run({ lyrics: [song, null], stanzas: '1, 9, x, 9' }).warnings).toEqual([
      { kind: 'invalid-selection', text: 'x' },
      { kind: 'unknown-stanza', stanza: 9 },
    ])
  })

  it('shows continued slides of a section', () => {
    const text = '[1]\na\n---\nb\n\n[2]\nc'
    expect(order({ lyrics: [text, null] })).toEqual(['1', '1.1', '2'])
  })
})

describe('songSlides: two versions', () => {
  const lines = (input: Parameters<typeof run>[0]) =>
    run(input).slides.map((s) => s.versions.map((v) => v?.lines.join('/') ?? '-'))

  it('pairs by section, whatever order the labels are written in', () => {
    const kannada = lyrics(['1', 'k1'], ['Chorus', 'kc'])
    const english = lyrics(['Refrain', 'ec'], ['1', 'e1'])
    expect(lines({ lyrics: [kannada, english] })).toEqual([
      ['k1', 'e1'],
      ['kc', 'ec'],
    ])
  })

  it('pairs slide by slide within a section, and warns on a missing slide', () => {
    const result = run({ lyrics: ['[1]\na\n---\nb', '[1]\nx'] })
    expect(result.slides.map((s) => s.versions.map((v) => v?.lines[0] ?? '-'))).toEqual([
      ['a', 'x'],
      ['b', '-'],
    ])
    expect(result.slides.map((s) => s.warnings)).toEqual([[], ['missing-in-second']])
  })

  it('shows a section only one version has, in its place, with a warning', () => {
    const kannada = lyrics(['1', 'k1'], ['2', 'k2'], ['3', 'k3'])
    const english = lyrics(['1', 'e1'], ['3', 'e3'])
    const result = run({ lyrics: [kannada, english] })
    expect(result.slides.map((s) => [s.label, s.warnings])).toEqual([
      ['1', []],
      ['2', ['missing-in-second']],
      ['3', []],
    ])
    const first = run({ lyrics: [english, kannada] })
    expect(first.slides.map((s) => s.label)).toEqual(['1', '2', '3'])
    expect(first.slides[1]!.warnings).toEqual(['missing-in-first'])
  })

  it('pairs by position without labels', () => {
    expect(lines({ lyrics: ['a\n\nb\n\nc', 'x\n\ny'] })).toEqual([
      ['a', 'x'],
      ['b', 'y'],
      ['c', '-'],
    ])
  })

  it('pairs by position, with a warning, when only one version has labels', () => {
    const result = run({ lyrics: [lyrics(['1', 'a'], ['2', 'b']), 'x\n\ny'] })
    expect(result.warnings).toEqual([{ kind: 'labels-differ' }])
    expect(result.slides.map((s) => [s.label, s.versions[1]?.lines[0]])).toEqual([
      ['1', 'x'],
      ['2', 'y'],
    ])
  })

  it('works with only the second version shown, and with none', () => {
    expect(order({ lyrics: [null, song] })).toEqual(['1', 'Chorus', '2', '3'])
    expect(run({ lyrics: [null, null] }).slides).toEqual([])
  })

  it('keeps line numbers for each version', () => {
    const [slide] = run({ lyrics: ['[1]\na', 'x\n[1]\ny'] }).slides.filter((s) => s.label === '1')
    expect(slide!.versions.map((v) => v?.fromLine)).toEqual([2, 3])
  })
})
