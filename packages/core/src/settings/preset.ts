// Presets (docs/features/settings.md#presets): a named set of settings. My
// presets are kept on the device and can be exported to a small, readable
// .json file (docs/tech/settings-model.md, decisions 5 and 6).

import { FORMAT_VERSION } from '../version'
import { readSettings, type PartialSettings } from './definition'

export interface Preset {
  id: string
  name: string
  /** Only what the preset changes from the app defaults. */
  settings: PartialSettings
  /** Settings this version of the app doesn't know, kept as they were. */
  unknown?: Record<string, unknown>
  formatVersion: number
}

const FILE_KIND = 'rock-and-scroll-preset'

/** The preset as a file: readable JSON, without its device id. */
export function presetToFile(preset: Preset): string {
  return (
    JSON.stringify(
      {
        kind: FILE_KIND,
        formatVersion: FORMAT_VERSION,
        name: preset.name,
        settings: { ...preset.unknown, ...preset.settings },
      },
      null,
      2,
    ) + '\n'
  )
}

export type PresetFileResult =
  | {
      ok: true
      name: string
      settings: PartialSettings
      unknown: Record<string, unknown>
      /** Settings that were left out: not preset settings, or not valid values. */
      dropped: string[]
    }
  | { ok: false; reason: 'not-json' | 'not-a-preset' }

/** Reads a preset file. Bad values are left out and reported; the rest is kept. */
export function presetFromFile(text: string): PresetFileResult {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, reason: 'not-json' }
  }
  if (typeof data !== 'object' || data === null) return { ok: false, reason: 'not-a-preset' }
  const file = data as Record<string, unknown>
  if (file.kind !== FILE_KIND || typeof file.settings !== 'object') {
    return { ok: false, reason: 'not-a-preset' }
  }
  const read = readSettings(file.settings, 'preset')
  const name =
    typeof file.name === 'string' && file.name.trim() ? file.name.trim() : 'Imported preset'
  return { ok: true, name, settings: read.settings, unknown: read.unknown, dropped: read.dropped }
}
