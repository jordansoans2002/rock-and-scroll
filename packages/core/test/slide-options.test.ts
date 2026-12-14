import { describe, expect, it } from 'vitest'
import { layoutSong, type SongItem } from '../src'

const item: SongItem = {
  kind: 'song',
  id: 'i',
  title: 'ಯೇಸು ನನ್ನ ಬೆಳಕು',
  shownVersions: ['v', null],
  stanzas: '',
  song: {
    id: 's',
    titles: [],
    details: {
      songbooks: [{ songbook: 'KH', number: '112' }],
      lyricist: 'A. Writer',
      composer: 'B. Composer',
      ccli: '12345',
    },
    settings: {},
    versions: [{ id: 'v', name: 'English', type: 'script', lyrics: '[1]\na\n\n[Chorus]\nc' }],
  },
}

const lyricsSlides = (preset: Parameters<typeof layoutSong>[1]) =>
  layoutSong(item, preset).slides.filter((s) => s.kind === 'lyrics')

describe('title slide', () => {
  it('shows the title in a font for its script, with detail lines below', () => {
    const [title] = layoutSong(item).slides
    const [main, details] = title!.layout.boxes
    expect(main).toMatchObject({ role: 'title', font: 'Noto Sans Kannada', lang: 'kn-IN' })
    expect(details).toMatchObject({
      role: 'details',
      paragraphs: ['KH 112', 'Words: A. Writer · Music: B. Composer'],
    })
    expect(details!.y).toBeGreaterThan(main!.y)
  })

  it('shows the details the preset chooses', () => {
    const [title] = layoutSong(item, {
      context: {
        preset: { titleShowSongbook: false, titleShowCredits: false, titleShowCopyright: true },
      },
    }).slides
    expect(title!.layout.boxes[1]!.paragraphs).toEqual(['CCLI 12345'])
  })
})

describe('footer', () => {
  it('is off by default', () => {
    expect(lyricsSlides({})[0]!.layout.boxes.map((b) => b.role)).toEqual(['lyrics'])
  })

  it('shows the chosen parts, and keeps its own strip at the bottom', () => {
    const slides = lyricsSlides({
      context: { preset: { footer: true, footerShowSlideNumber: true } },
    })
    const footer = slides[1]!.layout.boxes.find((b) => b.role === 'footer')!
    expect(footer.paragraphs).toEqual(['ಯೇಸು ನನ್ನ ಬೆಳಕು · KH 112 · 2 / 2'])
    const lyrics = slides[1]!.layout.boxes.find((b) => b.role === 'lyrics')!
    expect(lyrics.y + lyrics.height).toBeLessThanOrEqual(footer.y)
    expect(footer.y + footer.height).toBeCloseTo(540 - 42.5)
  })
})

describe('section label', () => {
  it('shows the label in the corner when on', () => {
    const slides = lyricsSlides({ context: { preset: { sectionLabel: true } } })
    const label = slides[1]!.layout.boxes.find((b) => b.role === 'label')!
    expect(label).toMatchObject({ paragraphs: ['Chorus'], align: 'left' })
    expect(label.y).toBeLessThan(42.5)
  })
})
