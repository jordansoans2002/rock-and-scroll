import { describe, expect, it } from 'vitest'
import {
  continueCandidate,
  copiesToDrop,
  isBlankPresentation,
  presentationTitles,
  readRecoveryCopy,
  type Presentation,
  type SongItem,
} from '../src'

function item(title: string, lyrics = '', titles: string[] = []): SongItem {
  return {
    kind: 'song',
    id: `i-${title}-${lyrics}`,
    song: {
      id: 's',
      titles,
      details: { songbooks: [] },
      settings: {},
      versions: lyrics ? [{ id: 'v', name: 'English', type: 'script', lyrics }] : [],
    },
    title,
    shownVersions: [null, null],
    stanzas: '',
  }
}

const presentation = (items: SongItem[], name = '', id = 'p'): Presentation => ({
  id,
  name,
  items,
})

describe('blank presentations', () => {
  it('is blank with no songs, or only empty ones', () => {
    expect(isBlankPresentation(presentation([]))).toBe(true)
    expect(isBlankPresentation(presentation([item(''), item('  ')]))).toBe(true)
  })

  it('is not blank once a name, a title or lyrics are typed', () => {
    expect(isBlankPresentation(presentation([item('')], 'Sunday'))).toBe(false)
    expect(isBlankPresentation(presentation([item('Amazing Grace')]))).toBe(false)
    expect(isBlankPresentation(presentation([item('', 'Amazing grace')]))).toBe(false)
    expect(isBlankPresentation(presentation([item('', '', ['Amazing Grace'])]))).toBe(false)
  })
})

describe('presentation titles', () => {
  it('lists the first song titles and counts the rest, skipping untitled songs', () => {
    const p = presentation([item('A'), item(''), item('B'), item('C'), item('', '', ['D'])])
    expect(presentationTitles(p)).toEqual({ titles: ['A', 'B'], more: 2 })
    expect(presentationTitles(presentation([item('')]))).toEqual({ titles: [], more: 0 })
  })
})

const copy = (id: string, changed: number) => ({ presentation: presentation([], '', id), changed })

describe('keeping the last 5', () => {
  const copies = [
    copy('a', 1),
    copy('b', 6),
    copy('c', 3),
    copy('d', 4),
    copy('e', 5),
    copy('f', 2),
  ]

  it('drops the one changed longest ago', () => {
    expect(copiesToDrop(copies, new Set())).toEqual(['a'])
    expect(copiesToDrop(copies.slice(0, 5), new Set())).toEqual([])
  })

  it('never drops one that is open in a tab', () => {
    expect(copiesToDrop(copies, new Set(['a']))).toEqual(['f'])
    expect(copiesToDrop(copies, new Set(['a', 'b', 'c', 'd', 'e', 'f']))).toEqual([])
  })
})

describe('Continue', () => {
  const hour = 3_600_000
  const now = 100 * hour

  it('offers the most recent copy from the last 12 hours that is not open', () => {
    const copies = [copy('old', now - 13 * hour), copy('a', now - 2 * hour), copy('b', now - hour)]
    expect(continueCandidate(copies, new Set(), now)?.presentation.id).toBe('b')
    expect(continueCandidate(copies, new Set(['b']), now)?.presentation.id).toBe('a')
    expect(continueCandidate(copies, new Set(['a', 'b']), now)).toBeNull()
  })
})

describe('reading copies', () => {
  const good = {
    presentation: presentation([item('A')]),
    changed: 5,
    selectedId: 'x',
    autoNamed: ['v', 3],
    formatVersion: 1,
  }

  it('reads a copy, dropping bad parts', () => {
    expect(readRecoveryCopy(good)).toEqual({ ...good, autoNamed: ['v'] })
  })

  it('leaves out copies from a newer app, or that are not copies', () => {
    expect(readRecoveryCopy({ ...good, formatVersion: 99 })).toBeNull()
    expect(readRecoveryCopy({ ...good, presentation: { id: 'p' } })).toBeNull()
    expect(readRecoveryCopy('nope')).toBeNull()
  })
})
