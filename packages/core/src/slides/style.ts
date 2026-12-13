// Default slide style and a song's own text settings. Until the Settings
// feature brings presets and levels (docs/tech/settings-model.md), the preset
// values here are the app defaults.

import type { Song } from '../model/song'
import { detectScript, type Script } from '../lyrics/version-name'
import type { SlideStyle, TitleStyle, VersionStyle } from './layout'

/** Line spacing, as a multiple of the font size, for English letters and for Indian scripts. */
export const DEFAULT_LINE_SPACING = 1.2
const INDIC_LINE_SPACING = 1.5

/** Points in a centimetre. */
export const PT_PER_CM = 72 / 2.54

export const DEFAULT_SLIDE_STYLE: SlideStyle = {
  width: 960,
  height: 540,
  background: '000000',
  margin: Math.round(1.5 * PT_PER_CM * 10) / 10,
  gap: 18,
  align: 'center',
  anchor: 'middle',
  layout: 'stacked',
  groupSize: 1,
  positions: [
    { size: 40, largest: 54, colour: 'FFFFFF', boxBackground: null },
    { size: 36, largest: 48, colour: 'FDE047', boxBackground: null },
  ],
  maxLines: null,
  smallestSize: 24,
}

export const DEFAULT_TITLE_STYLE: TitleStyle = {
  font: 'Noto Sans',
  size: 54,
  colour: 'FFFFFF',
  bold: true,
  lang: 'en-US',
}

/**
 * Default font, language tag and line spacing for each script: Noto fonts,
 * which cover them. Indian scripts need more line spacing than English, since
 * their letters reach further above and below the line.
 */
const SCRIPT_DEFAULTS: Record<Script, { font: string; lang: string; lineSpacing?: number }> = {
  latin: { font: 'Noto Sans', lang: 'en-US' },
  kannada: { font: 'Noto Sans Kannada', lang: 'kn-IN', lineSpacing: INDIC_LINE_SPACING },
  devanagari: { font: 'Noto Sans Devanagari', lang: 'hi-IN', lineSpacing: INDIC_LINE_SPACING },
  tamil: { font: 'Noto Sans Tamil', lang: 'ta-IN', lineSpacing: INDIC_LINE_SPACING },
  telugu: { font: 'Noto Sans Telugu', lang: 'te-IN', lineSpacing: INDIC_LINE_SPACING },
  malayalam: { font: 'Noto Sans Malayalam', lang: 'ml-IN', lineSpacing: INDIC_LINE_SPACING },
  bengali: { font: 'Noto Sans Bengali', lang: 'bn-IN', lineSpacing: INDIC_LINE_SPACING },
  gujarati: { font: 'Noto Sans Gujarati', lang: 'gu-IN', lineSpacing: INDIC_LINE_SPACING },
  gurmukhi: { font: 'Noto Sans Gurmukhi', lang: 'pa-IN', lineSpacing: INDIC_LINE_SPACING },
  odia: { font: 'Noto Sans Oriya', lang: 'or-IN', lineSpacing: INDIC_LINE_SPACING },
}

/** Language tags for languages that share a script with others. */
const LANGUAGE_TAGS: Record<string, string> = {
  marathi: 'mr-IN',
  nepali: 'ne-NP',
  konkani: 'kok-IN',
  sanskrit: 'sa-IN',
  assamese: 'as-IN',
}

/** A version's text settings: what the song saves for it, over defaults from its script. */
export function versionStyleOf(song: Song, versionId: string): VersionStyle | null {
  const version = song.versions.find((v) => v.id === versionId)
  if (!version) return null
  const script = detectScript(version.lyrics) ?? 'latin'
  const defaults = SCRIPT_DEFAULTS[script]
  const named =
    LANGUAGE_TAGS[
      version.name
        .replace(/\s*\(meaning\)$/, '')
        .trim()
        .toLowerCase()
    ]
  const saved = song.settings.versions?.[versionId] ?? {}
  return {
    font: saved.font ?? defaults.font,
    ...(saved.size !== undefined && { size: saved.size }),
    lineSpacing: saved.lineSpacing ?? defaults.lineSpacing ?? DEFAULT_LINE_SPACING,
    bold: saved.bold ?? false,
    italic: saved.italic ?? false,
    lang: named && script !== 'latin' ? named : defaults.lang,
  }
}

/** The style for a song's slides: the base style with the song's layout. */
export function slideStyleOf(song: Song, base: SlideStyle = DEFAULT_SLIDE_STYLE): SlideStyle {
  return {
    ...base,
    layout: song.settings.layout ?? base.layout,
    groupSize: song.settings.groupSize ?? base.groupSize,
  }
}
