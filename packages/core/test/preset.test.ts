import { describe, expect, it } from 'vitest'
import { presetFromFile, presetToFile, type Preset } from '../src'

const preset: Preset = {
  id: 'p1',
  name: 'Sunday – dark',
  settings: { background: '101010', firstSize: 44, maxLines: 4 },
  unknown: { futureSetting: 'kept' },
  formatVersion: 1,
}

describe('preset files', () => {
  it('writes readable JSON without the device id, and reads it back', () => {
    const text = presetToFile(preset)
    expect(text).toContain('"name": "Sunday – dark"')
    expect(text).not.toContain('p1')
    expect(presetFromFile(text)).toEqual({
      ok: true,
      name: 'Sunday – dark',
      settings: preset.settings,
      unknown: { futureSetting: 'kept' },
      dropped: [],
    })
  })

  it('leaves out bad values and settings a preset may not set', () => {
    const text = JSON.stringify({
      kind: 'rock-and-scroll-preset',
      formatVersion: 1,
      name: '  ',
      settings: { background: 'red', layout: 'stacked', gap: 20 },
    })
    const result = presetFromFile(text)
    expect(result).toMatchObject({ ok: true, name: 'Imported preset', settings: { gap: 20 } })
    if (result.ok) expect(result.dropped.sort()).toEqual(['background', 'layout'])
  })

  it('refuses files that are not presets', () => {
    expect(presetFromFile('not json')).toEqual({ ok: false, reason: 'not-json' })
    expect(presetFromFile('{"settings":{}}')).toEqual({ ok: false, reason: 'not-a-preset' })
  })
})
