import { describe, expect, it } from 'vitest'
import {
  detectScript,
  isVersionNameTaken,
  nameForType,
  suggestVersionName,
  uniqueVersionName,
  versionNameFor,
} from '../src'

describe('detectScript', () => {
  it('finds the main script, ignoring labels, breaks and chords', () => {
    expect(detectScript('[Chorus]\nಯೇಸು ನನ್ನ {G}ಬೆಳಕು\n---')).toBe('kannada')
    expect(detectScript('[1]\nयीशु मेरा चरवाहा')).toBe('devanagari')
    expect(detectScript('Amazing grace {D}how sweet')).toBe('latin')
    expect(detectScript('இயேசு')).toBe('tamil')
  })

  it('goes by the majority when scripts are mixed', () => {
    expect(detectScript('ಯೇಸು ನನ್ನ ಬೆಳಕು (Jesus)')).toBe('kannada')
  })

  it('returns null with no letters', () => {
    expect(detectScript('')).toBeNull()
    expect(detectScript('[1]\n---\n{G} 123')).toBeNull()
  })
})

describe('suggestVersionName', () => {
  it('names a version after its script', () => {
    expect(suggestVersionName('ಯೇಸು', { type: 'script' })).toEqual({
      kind: 'name',
      name: 'Kannada',
    })
    expect(suggestVersionName('Jesus', { type: 'script' })).toEqual({
      kind: 'name',
      name: 'English',
    })
  })

  it('adds "(meaning)" for translations', () => {
    expect(suggestVersionName('Jesus', { type: 'translation' })).toEqual({
      kind: 'name',
      name: 'English (meaning)',
    })
    expect(versionNameFor('Hindi', 'translation')).toBe('Hindi (meaning)')
  })

  it("uses the song's language for Devanagari, or asks", () => {
    expect(suggestVersionName('यीशु', { type: 'script', songLanguage: 'marathi' })).toEqual({
      kind: 'name',
      name: 'Marathi',
    })
    const asked = suggestVersionName('यीशु', { type: 'script' })
    expect(asked.kind).toBe('ask')
    if (asked.kind === 'ask') expect(asked.languages).toContain('Hindi')
    // A song language that isn't written in Devanagari doesn't decide it.
    expect(suggestVersionName('यीशु', { type: 'script', songLanguage: 'Kannada' }).kind).toBe('ask')
  })

  it('keeps the name unique within the song', () => {
    expect(suggestVersionName('Jesus', { type: 'script', takenNames: ['english'] })).toEqual({
      kind: 'name',
      name: 'English 2',
    })
  })

  it('suggests nothing before there are letters', () => {
    expect(suggestVersionName('[1]\n', { type: 'script' })).toEqual({ kind: 'none' })
  })
})

describe('version names', () => {
  it('compares names ignoring case and surrounding spaces', () => {
    expect(isVersionNameTaken(' KANNADA ', ['Kannada'])).toBe(true)
    expect(isVersionNameTaken('Kannada 2', ['Kannada'])).toBe(false)
  })

  it('numbers a taken name', () => {
    expect(uniqueVersionName('English', [])).toBe('English')
    expect(uniqueVersionName('English', ['English', 'English 2'])).toBe('English 3')
  })
})

describe('nameForType', () => {
  it('adds or drops "(meaning)" for names that are a language', () => {
    expect(nameForType('English', 'translation')).toBe('English (meaning)')
    expect(nameForType('Kannada (meaning)', 'script')).toBe('Kannada')
  })

  it("leaves the user's own names alone", () => {
    expect(nameForType('Old hymnal', 'translation')).toBeNull()
    expect(nameForType('English (meaning)', 'translation')).toBeNull()
  })
})
