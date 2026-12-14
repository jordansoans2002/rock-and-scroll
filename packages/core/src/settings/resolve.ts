// Working out each setting's value from the levels, and where it came from
// (docs/tech/settings-model.md, decisions 1 and 2):
//   app defaults → preset → song → this presentation (all songs) → this presentation (this song)

import type { Song } from '../model/song'
import {
  appDefaults,
  canSet,
  LEVELS,
  SETTING_KEYS,
  type Level,
  type PartialSettings,
  type SettingKey,
  type Settings,
} from './definition'

export type Layers = Partial<Record<Exclude<Level, 'app'>, PartialSettings>>

export interface Resolved {
  values: Settings
  /** Which level each value comes from. */
  sources: Record<SettingKey, Level>
}

/** Applies the levels in order. A level's value for a setting it may not set is ignored. */
export function resolveSettings(layers: Layers): Resolved {
  const values = appDefaults()
  const sources = Object.fromEntries(SETTING_KEYS.map((k) => [k, 'app'])) as Record<
    SettingKey,
    Level
  >
  for (const level of LEVELS) {
    if (level === 'app') continue
    const layer = layers[level]
    if (!layer) continue
    for (const key of SETTING_KEYS) {
      const value = layer[key]
      if (value === undefined || !canSet(key, level)) continue
      ;(values as Record<SettingKey, unknown>)[key] = value
      sources[key] = level
    }
  }
  return { values, sources }
}

/**
 * The level below a level, for a setting: where reset drops back to. Levels
 * that may not set it are skipped.
 */
export function levelBelow(key: SettingKey, level: Level, layers: Layers): Level {
  const at = LEVELS.indexOf(level)
  for (let i = at - 1; i > 0; i--) {
    const below = LEVELS[i]!
    if (
      below !== 'app' &&
      canSet(key, below) &&
      layers[below as Exclude<Level, 'app'>]?.[key] !== undefined
    ) {
      return below
    }
  }
  return 'app'
}

/** The settings a song stores (the "song" level), from its saved settings. */
export function songLayer(song: Song): PartialSettings {
  const s = song.settings
  const layer: PartialSettings = {}
  if (s.layout !== undefined) layer.layout = s.layout
  if (s.groupSize !== undefined) layer.groupSize = s.groupSize
  if (s.repeatChorus !== undefined) layer.repeatChorus = s.repeatChorus
  if (s.useBreakMarker !== undefined) layer.useBreakMarker = s.useBreakMarker
  // An empty marker means the default (while it's being typed).
  if (s.breakMarker?.trim()) layer.breakMarker = s.breakMarker.trim()
  if (s.splitOnBlankLines !== undefined) layer.splitOnBlankLines = s.splitOnBlankLines
  if (s.blankLines !== undefined) layer.blankLines = s.blankLines
  return layer
}

/** The levels above the song that a presentation brings: its preset and its own changes. */
export interface SettingsContext {
  preset?: PartialSettings
  /** This presentation's changes for all songs. */
  presentation?: PartialSettings
}

/** Every setting for one song in a presentation, with where each value came from. */
export function settingsForItem(
  item: { song: Song; settings?: PartialSettings },
  context: SettingsContext = {},
): Resolved {
  return resolveSettings({
    ...(context.preset && { preset: context.preset }),
    song: songLayer(item.song),
    ...(context.presentation && { presentation: context.presentation }),
    ...(item.settings && { thisSong: item.settings }),
  })
}
