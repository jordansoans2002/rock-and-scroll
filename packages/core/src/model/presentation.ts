// Presentation model (docs/features/presentations.md).
// Settings and presets are added with the Settings feature.

import type { Song } from './song'

/** A song in a presentation: its own copy, so edits stay in this presentation. */
export interface SongItem {
  kind: 'song'
  id: string
  song: Song
  /** What the title bar shows; also the title on the title slide. */
  title: string
  /** Ids of the versions shown first and second; null shows nothing there. */
  shownVersions: [string | null, string | null]
  /** Stanzas shown, as typed (e.g. "1-4, 7"); empty shows every stanza. */
  stanzas: string
}

/** A presentation is a list of items. Songs come first; Bible passages and announcements later. */
export type PresentationItem = SongItem

export interface Presentation {
  id: string
  name: string
  items: PresentationItem[]
}
