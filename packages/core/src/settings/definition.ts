// One settings definition (docs/tech/settings-model.md, decision 3): every
// setting with its type, default and the levels that may set it. It gives the
// app defaults, checks incoming data (preset files, stored presets), and tells
// the levels apart (docs/features/settings.md#where-each-setting-lives).

import { z } from 'zod'

/** Where a value can come from, lowest first. */
export type Level = 'app' | 'preset' | 'song' | 'presentation' | 'thisSong'

/** The levels, in the order they're applied: later ones win. */
export const LEVELS: readonly Level[] = ['app', 'preset', 'song', 'presentation', 'thisSong']

const colour = z.string().regex(/^[0-9A-Fa-f]{6}$/, 'six hex digits')
const points = (max: number) => z.number().min(0).max(max)

/**
 * Which levels may set a setting, besides the app defaults:
 * - look: the preset, and changes in this presentation (all songs or one song);
 * - fit: the song. Break rules describe how the lyrics were typed, so the
 *   preset never sets them (docs/features/slides.md#splitting-lyrics-into-slides).
 */
const LOOK: Level[] = ['preset', 'presentation', 'thisSong']
const FIT: Level[] = ['song']

function setting<T extends z.ZodType>(schema: T, defaultValue: z.infer<T>, levels: Level[]) {
  return { schema, default: defaultValue, levels }
}

export const SETTINGS = {
  // Slide
  aspectRatio: setting(z.enum(['16:9', '4:3']), '16:9', LOOK),
  background: setting(colour, '000000', LOOK),
  /** Inside the slide edges, in points (shown in cm or inches). */
  margin: setting(points(200), 42.5, LOOK),
  /** Between the two versions, in points. */
  gap: setting(points(200), 18, LOOK),
  align: setting(z.enum(['left', 'center', 'right']), 'center', LOOK),
  anchor: setting(z.enum(['top', 'middle', 'bottom']), 'middle', LOOK),

  // Text settings by position (docs/features/settings.md#text-settings-by-position)
  firstSize: setting(points(400), 40, LOOK),
  firstLargest: setting(points(400), 54, LOOK),
  /** Songs below it get a warning. */
  firstSmallest: setting(points(400), 24, LOOK),
  firstColour: setting(colour, 'FFFFFF', LOOK),
  firstBoxBackground: setting(colour.nullable(), null, LOOK),
  secondSize: setting(points(400), 36, LOOK),
  secondLargest: setting(points(400), 48, LOOK),
  secondSmallest: setting(points(400), 24, LOOK),
  secondColour: setting(colour, 'FDE047', LOOK),
  secondBoxBackground: setting(colour.nullable(), null, LOOK),

  // Lower thirds (docs/features/slides.md, decided 2026-12-15)
  /** Cut each piece between breaks into slides of this many lines, per version; null for off. */
  linesPerSlide: setting(z.number().int().min(1).max(50).nullable(), null, LOOK),
  /** Stacked layout: two equal halves, or both versions together as one block. */
  stacking: setting(z.enum(['halves', 'together']), 'halves', LOOK),
  /**
   * The shape behind the text: each version's own area, one full-width band,
   * or one box around the text. Band and box need stacking "together".
   */
  textBackground: setting(z.enum(['area', 'band', 'box']), 'area', LOOK),
  textBackgroundColour: setting(colour, '000000', LOOK),
  /** Around the text inside the band or box, in points. */
  textBackgroundPadding: setting(points(200), 11.3, LOOK),

  // Limits
  /** Most lines on a slide, per version; null for no limit. */
  maxLines: setting(z.number().int().min(1).max(50).nullable(), null, LOOK),

  // Title slide (docs/features/slides.md#styling)
  titleSlide: setting(z.boolean(), true, LOOK),
  titleSize: setting(points(400), 54, LOOK),
  titleColour: setting(colour, 'FFFFFF', LOOK),
  titleShowSongbook: setting(z.boolean(), true, LOOK),
  /** Lyricist and composer. */
  titleShowCredits: setting(z.boolean(), true, LOOK),
  titleShowCopyright: setting(z.boolean(), false, LOOK),

  // Footer: small text at the bottom of lyrics slides
  footer: setting(z.boolean(), false, LOOK),
  footerSize: setting(points(100), 14, LOOK),
  footerColour: setting(colour, 'A1A1AA', LOOK),
  footerShowTitle: setting(z.boolean(), true, LOOK),
  footerShowSongbook: setting(z.boolean(), true, LOOK),
  /** Copyright, or the CCLI number when there's no copyright. */
  footerShowCopyright: setting(z.boolean(), false, LOOK),
  footerShowSlideNumber: setting(z.boolean(), false, LOOK),

  /** The section label (e.g. "Chorus") in a corner of each slide. */
  sectionLabel: setting(z.boolean(), false, LOOK),

  // The whole presentation (used by the export and the live display)
  blankBetweenSongs: setting(z.boolean(), true, LOOK),
  fade: setting(z.boolean(), true, LOOK),

  // How lyrics fit (saved on the song; docs/features/slides.md)
  layout: setting(z.enum(['stacked', 'sideBySide', 'lineByLine']), 'stacked', FIT),
  groupSize: setting(z.number().int().min(1).max(8), 1, FIT),
  repeatChorus: setting(z.boolean(), false, FIT),
  useBreakMarker: setting(z.boolean(), true, FIT),
  breakMarker: setting(z.string().max(20), '---', FIT),
  splitOnBlankLines: setting(z.boolean(), true, FIT),
  blankLines: setting(z.number().int().min(1).max(10), 1, FIT),
} as const

export type SettingKey = keyof typeof SETTINGS
/** Every setting with a value. */
export type Settings = { -readonly [K in SettingKey]: z.infer<(typeof SETTINGS)[K]['schema']> }
/** What one level stores: only what it changes (decision 1). */
export type PartialSettings = Partial<Settings>

export const SETTING_KEYS = Object.keys(SETTINGS) as SettingKey[]

/** The app defaults: level 1. */
export function appDefaults(): Settings {
  return Object.fromEntries(SETTING_KEYS.map((k) => [k, SETTINGS[k].default])) as Settings
}

/** Whether a level may set a setting. */
export function canSet(key: SettingKey, level: Level): boolean {
  return level === 'app' || (SETTINGS[key].levels as readonly Level[]).includes(level)
}

export interface ReadSettings {
  settings: PartialSettings
  /** Settings that were dropped: not allowed at this level, or not a valid value. */
  dropped: string[]
  /** Keys this version of the app doesn't know: kept, so a newer file isn't damaged (decision 5). */
  unknown: Record<string, unknown>
}

/**
 * Checks settings coming in for one level (a preset file, stored data). Valid
 * values the level may set are kept; the rest are reported, never thrown.
 */
export function readSettings(data: unknown, level: Level): ReadSettings {
  const settings: Record<string, unknown> = {}
  const dropped: string[] = []
  const unknown: Record<string, unknown> = {}
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return { settings: {}, dropped: [], unknown: {} }
  }
  // One smallest size for both versions, before it was set by position (2026-12-15).
  const legacy = data as Record<string, unknown>
  if ('smallestSize' in legacy) {
    const { smallestSize, ...rest } = legacy
    data = { firstSmallest: smallestSize, secondSmallest: smallestSize, ...rest }
  }
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    if (!(key in SETTINGS)) {
      unknown[key] = value
      continue
    }
    const k = key as SettingKey
    if (canSet(k, level) && SETTINGS[k].schema.safeParse(value).success) settings[k] = value
    else dropped.push(key)
  }
  return { settings: settings as PartialSettings, dropped, unknown }
}
