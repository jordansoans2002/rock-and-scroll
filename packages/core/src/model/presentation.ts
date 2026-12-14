// Presentation model (docs/features/presentations.md).

import type { PartialSettings } from '../settings/definition'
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
  /** Changes for this song in this presentation only ("Style for this song"). */
  settings?: PartialSettings
}

/** A presentation is a list of items. Songs come first; Bible passages and announcements later. */
export type PresentationItem = SongItem

/** A presentation's settings: its preset, and its own changes for all songs. */
export interface PresentationSettings {
  /** The preset chosen; null for the app defaults. */
  presetId: string | null
  /** Changes for all songs in this presentation (docs/features/settings.md#settings-levels). */
  changes: PartialSettings
}

export interface Presentation {
  id: string
  name: string
  items: PresentationItem[]
  settings?: PresentationSettings
}
