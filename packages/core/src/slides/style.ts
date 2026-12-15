// Default slide style and a song's own text settings. Until the Settings
// feature brings presets and levels (docs/tech/settings-model.md), the preset
// values here are the app defaults.

import type { Song } from '../model/song'
import { detectScript, type Script } from '../lyrics/version-name'
import { appDefaults, type Settings } from '../settings/definition'
import type { SlideStyle, TitleStyle, VersionStyle } from './layout'

/** Line spacing, as a multiple of the font size, for English letters and for Indian scripts. */
export const DEFAULT_LINE_SPACING = 1.2
const INDIC_LINE_SPACING = 1.3

/** Points in a centimetre. */
export const PT_PER_CM = 72 / 2.54

/** Slide size in points for each aspect ratio. */
const SLIDE_SIZES = { '16:9': [960, 540], '4:3': [720, 540] } as const

/** The slide style from settings values (docs/features/slides.md#layout). */
export function slideStyleFrom(values: Settings): SlideStyle {
  const [width, height] = SLIDE_SIZES[values.aspectRatio]
  return {
    width,
    height,
    background: values.background,
    margin: values.margin,
    gap: values.gap,
    align: values.align,
    anchor: values.anchor,
    layout: values.layout,
    groupSize: values.groupSize,
    stacking: values.stacking,
    textBackground: values.textBackground,
    textBackgroundColour: values.textBackgroundColour,
    textBackgroundPadding: values.textBackgroundPadding,
    linesPerSlide: values.linesPerSlide,
    positions: [
      {
        size: values.firstSize,
        largest: values.firstLargest,
        smallest: values.firstSmallest,
        colour: values.firstColour,
        boxBackground: values.firstBoxBackground,
      },
      {
        size: values.secondSize,
        largest: values.secondLargest,
        smallest: values.secondSmallest,
        colour: values.secondColour,
        boxBackground: values.secondBoxBackground,
      },
    ],
    maxLines: values.maxLines,
    footerSpace: values.footer ? footerHeight(values) + FOOTER_GAP : 0,
  }
}

/** Space between the footer and the lyrics above it, in points. */
const FOOTER_GAP = 8

/** The footer's height: one line at its size. */
export function footerHeight(values: Pick<Settings, 'footerSize'>): number {
  return Math.round(values.footerSize * 1.3 * 10) / 10
}

/** The default font and language tag for some text, from its script. */
export function fontForText(text: string): { font: string; lang: string } {
  const { font, lang } = SCRIPT_DEFAULTS[detectScript(text) ?? 'latin']
  return { font, lang }
}

/** The title slide's text from settings values, with a font for the title's script. */
export function titleStyleFrom(values: Settings, title = ''): TitleStyle {
  return {
    ...fontForText(title),
    size: values.titleSize,
    colour: values.titleColour,
    bold: true,
  }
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

export const DEFAULT_SLIDE_STYLE: SlideStyle = slideStyleFrom(appDefaults())
export const DEFAULT_TITLE_STYLE: TitleStyle = titleStyleFrom(appDefaults())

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
