// Song data model (docs/tech/lyrics-format.md, docs/features/songs.md).
// Song settings: only chorus repeat so far; break rules, layout and fonts are
// added with the Settings feature.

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

/**
 * Settings saved on the song. Each one is optional: only what the song changes
 * is stored (docs/tech/settings-model.md).
 */
export interface SongSettings {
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
