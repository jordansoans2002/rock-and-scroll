import { describe, expect, it } from 'vitest'
import {
  appDefaults,
  breakRulesOf,
  canSet,
  layoutSong,
  levelBelow,
  readSettings,
  resolveSettings,
  settingsForItem,
  type SongItem,
} from '../src'

describe('settings definition', () => {
  it('has app defaults for every setting', () => {
    const defaults = appDefaults()
    expect(defaults.aspectRatio).toBe('16:9')
    expect(defaults.firstSize).toBe(40)
    expect(defaults.breakMarker).toBe('---')
    expect(defaults.maxLines).toBeNull()
  })

  it('knows which levels may set what', () => {
    expect(canSet('background', 'preset')).toBe(true)
    expect(canSet('background', 'song')).toBe(false)
    expect(canSet('layout', 'song')).toBe(true)
    expect(canSet('layout', 'preset')).toBe(false)
    expect(canSet('breakMarker', 'preset')).toBe(false)
    expect(canSet('breakMarker', 'thisSong')).toBe(false)
  })

  it('reads incoming settings, keeping unknown keys and reporting bad ones', () => {
    const read = readSettings(
      { background: '112233', firstSize: -5, layout: 'stacked', futureSetting: 1, margin: 30 },
      'preset',
    )
    expect(read.settings).toEqual({ background: '112233', margin: 30 })
    expect(read.dropped.sort()).toEqual(['firstSize', 'layout'])
    expect(read.unknown).toEqual({ futureSetting: 1 })
    expect(readSettings('nonsense', 'preset').settings).toEqual({})
  })

  it('reads the old single smallest size into both versions', () => {
    expect(readSettings({ smallestSize: 20 }, 'preset').settings).toEqual({
      firstSmallest: 20,
      secondSmallest: 20,
    })
    expect(
      readSettings({ smallestSize: 20, secondSmallest: 30 }, 'preset').settings.secondSmallest,
    ).toBe(30)
  })
})

describe('resolveSettings', () => {
  it('applies the levels in order and says where each value came from', () => {
    const { values, sources } = resolveSettings({
      preset: { background: '111111', firstSize: 44 },
      presentation: { firstSize: 46 },
      thisSong: { background: '222222' },
    })
    expect(values.background).toBe('222222')
    expect(sources.background).toBe('thisSong')
    expect(values.firstSize).toBe(46)
    expect(sources.firstSize).toBe('presentation')
    expect(sources.gap).toBe('app')
  })

  it('ignores a value set at a level that may not set it', () => {
    const { values, sources } = resolveSettings({ song: { background: '333333' } })
    expect(values.background).toBe('000000')
    expect(sources.background).toBe('app')
  })

  it('finds the level below, for reset', () => {
    const layers = { preset: { firstSize: 44 }, presentation: { firstSize: 46 } }
    expect(levelBelow('firstSize', 'presentation', layers)).toBe('preset')
    expect(levelBelow('firstSize', 'thisSong', layers)).toBe('presentation')
    expect(levelBelow('firstSize', 'preset', layers)).toBe('app')
    expect(levelBelow('background', 'thisSong', layers)).toBe('app')
  })
})

describe('settings for a song in a presentation', () => {
  const item: SongItem = {
    kind: 'song',
    id: 'i',
    title: 'Song',
    shownVersions: ['v', null],
    stanzas: '',
    settings: { firstColour: 'FF0000' },
    song: {
      id: 's',
      titles: [],
      details: { songbooks: [] },
      settings: { layout: 'sideBySide', blankLines: 2 },
      versions: [{ id: 'v', name: 'English', type: 'script', lyrics: 'a\n\nb\n\n\nc' }],
    },
  }

  it('combines the preset, the song, the presentation and this song', () => {
    const { values, sources } = settingsForItem(item, {
      preset: { blankLines: 3, background: '111111' },
      presentation: { background: '222222' },
    })
    expect(values.blankLines).toBe(2)
    expect(sources.blankLines).toBe('song')
    expect(values.layout).toBe('sideBySide')
    expect(values.background).toBe('222222')
    expect(values.firstColour).toBe('FF0000')
  })

  it('never takes break rules from the preset', () => {
    expect(canSet('breakMarker', 'preset')).toBe(false)
    expect(canSet('blankLines', 'preset')).toBe(false)
    const { values } = resolveSettings({ preset: { breakMarker: '***', blankLines: 2 } })
    expect(values.breakMarker).toBe('---')
    expect(values.blankLines).toBe(1)
    expect(breakRulesOf({ breakMarker: '%%' }).breakMarker).toBe('%%')
  })

  it('lays out slides with the resolved settings', () => {
    const laid = layoutSong(item, { context: { preset: { aspectRatio: '4:3' } } })
    const lyrics = laid.slides.filter((s) => s.kind === 'lyrics')
    // Two blank lines start a slide (the song's rule): "a" and "b" share one.
    expect(lyrics.map((s) => s.layout.boxes[0]!.paragraphs)).toEqual([['a', '', 'b'], ['c']])
    expect(laid.slides[0]!.layout.width).toBe(720)
    expect(lyrics[0]!.layout.boxes[0]!.colour).toBe('FF0000')
  })
})
