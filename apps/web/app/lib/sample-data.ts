// Sample songs for building and reviewing the editor frame, until songs can be
// typed in and kept. The Kannada and Hindi lyrics are simple placeholder text
// written for this; the English hymns are in the public domain. Amazing Grace is
// numbered the way lyrics copied from websites usually are, to try Detect sections.
import type { Presentation, Song, SongItem } from '@rock-and-scroll/core'
import { newId } from '~/lib/id'

function song(
  titles: string[],
  details: Partial<Song['details']>,
  versions: [string, 'script' | 'translation', string][],
  settings: Song['settings'] = {},
): Song {
  return {
    id: newId(),
    titles,
    details: { songbooks: [], ...details },
    settings,
    versions: versions.map(([name, type, lyrics]) => ({
      id: newId(),
      name,
      type,
      lyrics: lyrics.trim() + '\n',
    })),
  }
}

function item(s: Song, shown: [number | null, number | null], stanzas = ''): SongItem {
  const pick = (i: number | null) => (i === null ? null : (s.versions[i]?.id ?? null))
  return {
    kind: 'song',
    id: newId(),
    song: s,
    title: s.titles[0] ?? '',
    shownVersions: [pick(shown[0]), pick(shown[1])],
    stanzas,
  }
}

const kannadaSong = () =>
  song(
    ['ಯೇಸು ನನ್ನ ಬೆಳಕು', 'Yesu Nanna Belaku'],
    { language: 'Kannada', songbooks: [{ songbook: 'KH', number: '112' }] },
    [
      [
        'Kannada',
        'script',
        `
[1]
ಯೇಸು ನನ್ನ ರಕ್ಷಕನು
ಆತನೇ ನನ್ನ ಬೆಳಕು
ಕತ್ತಲಲ್ಲಿ ದಾರಿ ತೋರಿ
ನನ್ನನ್ನು ನಡೆಸುವನು

[Chorus]
ಹಲ್ಲೆಲೂಯಾ ಹಲ್ಲೆಲೂಯಾ
ಯೇಸುವಿಗೆ ಸ್ತೋತ್ರವು

[2]
ಕಷ್ಟಗಳ ನಡುವೆಯೂ
ಆತನು ನನ್ನ ಜೊತೆ ಇರುವನು
---
ಭಯಪಡೆನು ನಾನು ಎಂದಿಗೂ
ಆತನೇ ನನ್ನ ಬಲವು

[3]
ಆತನ ಪ್ರೀತಿ ಅಪಾರವು
ಆತನ ಕೃಪೆ ಶಾಶ್ವತವು
`,
      ],
      [
        'English (meaning)',
        'translation',
        `
[1]
Jesus is my saviour
He alone is my light
Showing the way in darkness
He leads me on

[Chorus]
Hallelujah, hallelujah
Praise be to Jesus

[2]
Even in the midst of troubles
He stays with me
---
I will never be afraid
He alone is my strength

[3]
His love is boundless
His grace is everlasting
`,
      ],
    ],
    { repeatChorus: true },
  )

const hindiSong = () =>
  song(
    ['यीशु मेरा चरवाहा', 'Yeshu Mera Charvaha'],
    { language: 'Hindi' },
    [
      [
        'Hindi',
        'script',
        `
[1]
यीशु मेरा चरवाहा है
मुझे कुछ घटी न होगी
हरी चराइयों में वह
मुझे विश्राम देता है

[Chorus]
धन्यवाद, धन्यवाद
प्रभु यीशु धन्यवाद

[2]
अंधेरी घाटी में भी
मैं न डरूँगा कभी
तेरी लाठी और सोंटा
मुझे शान्ति देते हैं
`,
      ],
      [
        'English',
        'script',
        `
[1]
Yeshu mera charvaha hai
Mujhe kuch ghati na hogi
Hari charaiyon mein vah
Mujhe vishram deta hai

[Chorus]
Dhanyavad, dhanyavad
Prabhu Yeshu dhanyavad

[2]
Andheri ghati mein bhi
Main na darunga kabhi
Teri lathi aur sonta
Mujhe shanti dete hain
`,
      ],
    ],
    { repeatChorus: true },
  )

const amazingGrace = () =>
  song(['Amazing Grace'], { language: 'English', lyricist: 'John Newton' }, [
    [
      'English',
      'script',
      `
1. Amazing grace! How sweet the sound
That saved a wretch like me!
I once was lost, but now am found;
Was blind, but now I see.

2. 'Twas grace that taught my heart to fear,
And grace my fears relieved;
How precious did that grace appear
The hour I first believed.

3. Through many dangers, toils and snares,
I have already come;
'Tis grace hath brought me safe thus far,
And grace will lead me home.
`,
    ],
  ])

const holyHolyHoly = () =>
  song(['Holy, Holy, Holy'], { language: 'English', lyricist: 'Reginald Heber' }, [
    [
      'English',
      'script',
      `
[1]
Holy, holy, holy! Lord God Almighty!
Early in the morning our song shall rise to Thee;
Holy, holy, holy, merciful and mighty!
God in three Persons, blessed Trinity!

[2]
Holy, holy, holy! All the saints adore Thee,
Casting down their golden crowns around the glassy sea;
Cherubim and seraphim falling down before Thee,
Who wert, and art, and evermore shalt be.
`,
    ],
  ])

export function samplePresentation(): Presentation {
  return {
    id: newId(),
    name: '',
    items: [
      item(kannadaSong(), [0, 1]),
      item(hindiSong(), [0, 1]),
      item(amazingGrace(), [0, null]),
      item(holyHolyHoly(), [0, null]),
    ],
  }
}

/** A presentation in the Recent list: shown with its song count and when it was last changed. */
export interface RecentPresentation {
  id: string
  name: string
  songCount: number
  changed: Date
}

export function sampleRecent(): RecentPresentation[] {
  const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000)
  return [
    { id: newId(), name: '', songCount: 6, changed: daysAgo(5) },
    { id: newId(), name: 'Youth night', songCount: 5, changed: daysAgo(7) },
    { id: newId(), name: '', songCount: 3, changed: daysAgo(12) },
  ]
}
