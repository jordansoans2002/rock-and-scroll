// Song data model (docs/tech/lyrics-format.md, docs/features/songs.md).
// Song settings: break rules, chorus repeat, layout and each version's text
// settings. Presets and the other levels come with the Settings feature.

/** Whether a version is the same words in another script, or a translation. */
export type VersionType = 'script' | 'translation'

/** One version of a song's lyrics. Versions have no order; they are picked by name. */
export interface SongVersion {
  id: string
  /** Required and unique within the song, e.g. "Kannada", "English (meaning)". */
  name: string
  type: VersionType
  /** The stored form: labels, break markers and chords are worked out from it. */
  lyrics: string
}

/** A song's place in a songbook, e.g. KH 112. */
export interface SongbookEntry {
  songbook: string
  number: string
}

/** Optional details (docs/features/songs.md#details). */
export interface SongDetails {
  language?: string
  songbooks: SongbookEntry[]
  lyricist?: string
  composer?: string
  translator?: string
  singer?: string
  copyright?: string
  ccli?: string
  key?: string
  /** For operators and musicians; never on slides. */
  notes?: string
}

/** A version's text settings saved on the song. Each one is optional. */
export interface VersionTextSettings {
  font?: string
  /** Points. */
  size?: number
  /** A multiple of the font size, e.g. 1.2. */
  lineSpacing?: number
  bold?: boolean
  italic?: boolean
}

/**
 * Settings saved on the song. Each one is optional: only what the song changes
 * is stored (docs/tech/settings-model.md).
 */
export interface SongSettings {
  /** Break marker lines start a new slide (docs/features/slides.md). On when unset. */
  useBreakMarker?: boolean
  /** The break marker; the default ("---") when unset or empty. */
  breakMarker?: string
  /** Blank lines start a new slide. On when unset. */
  splitOnBlankLines?: boolean
  /** How many blank lines in a row start a new slide; 1 when unset. */
  blankLines?: number
  /** How two versions share a slide (docs/features/slides.md#layout); the preset's when unset. */
  layout?: 'stacked' | 'sideBySide' | 'lineByLine'
  /** Lines per group in the line-by-line layout; 1 when unset. */
  groupSize?: number
  /** Each version's text settings, by version id; defaults from its script when unset. */
  versions?: Record<string, VersionTextSettings>
  /** Repeat the chorus after each stanza (docs/features/songs.md#chorus-repeat). Off when unset. */
  repeatChorus?: boolean
}

export interface Song {
  id: string
  /** Optional and all equal; a song needs a title or a songbook number. */
  titles: string[]
  details: SongDetails
  settings: SongSettings
  versions: SongVersion[]
}
