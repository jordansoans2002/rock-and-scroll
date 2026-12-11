import { describe, expect, it } from 'vitest'
import { classifyLine, findChords } from '../src'

describe('classifyLine', () => {
  it('recognises blank lines, including whitespace-only', () => {
    expect(classifyLine('')).toEqual({ kind: 'blank' })
    expect(classifyLine('   \t')).toEqual({ kind: 'blank' })
  })

  it('recognises section labels', () => {
    expect(classifyLine('[1]')).toEqual({ kind: 'label', label: '1' })
    expect(classifyLine('  [Chorus] ')).toEqual({ kind: 'label', label: 'Chorus' })
    expect(classifyLine('[ಪಲ್ಲವಿ]')).toEqual({ kind: 'label', label: 'ಪಲ್ಲವಿ' })
  })

  it('treats brackets inside a line as text', () => {
    expect(classifyLine('[1] first line')).toEqual({ kind: 'text' })
    expect(classifyLine('[]')).toEqual({ kind: 'text' })
    expect(classifyLine('[ ]')).toEqual({ kind: 'text' })
    expect(classifyLine('[a]b]')).toEqual({ kind: 'text' })
  })

  it('recognises the default and custom break markers', () => {
    expect(classifyLine('---')).toEqual({ kind: 'break' })
    expect(classifyLine(' --- ')).toEqual({ kind: 'break' })
    expect(classifyLine('----')).toEqual({ kind: 'text' })
    expect(classifyLine('***', '***')).toEqual({ kind: 'break' })
    expect(classifyLine('---', '***')).toEqual({ kind: 'text' })
  })

  it('treats Kannada and Devanagari lyrics as text', () => {
    expect(classifyLine('ಯೇಸು ನನ್ನ ರಕ್ಷಕ')).toEqual({ kind: 'text' })
    expect(classifyLine('यीशु मेरा उद्धारकर्ता')).toEqual({ kind: 'text' })
  })
})

describe('findChords', () => {
  it('finds chords with their positions', () => {
    const line = 'chorus line {G}with a {D/F#}chord'
    expect(findChords(line)).toEqual([
      { from: 12, to: 15, chord: 'G' },
      { from: 22, to: 28, chord: 'D/F#' },
    ])
  })

  it('ignores empty and unclosed braces', () => {
    expect(findChords('a {} b {G c')).toEqual([])
  })

  it('returns UTF-16 offsets for Indic text', () => {
    const line = 'ಯೇಸು {C}ನನ್ನ'
    const [chord] = findChords(line)
    expect(chord).toBeDefined()
    expect(line.slice(chord!.from, chord!.to)).toBe('{C}')
  })
})
