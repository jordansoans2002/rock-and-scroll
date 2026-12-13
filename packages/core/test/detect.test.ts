import { describe, expect, it } from 'vitest'
import { detectSections } from '../src'

const lines = (...l: string[]) => l.join('\n') + '\n'

describe('detectSections', () => {
  it('turns numbered stanzas into labels, keeping the first line', () => {
    const result = detectSections(
      lines('1. first line', 'second line', '', '2. third line', 'fourth'),
    )
    expect(result.text).toBe(
      lines('[1]', 'first line', 'second line', '', '[2]', 'third line', 'fourth'),
    )
    expect(result.labelled).toBe(2)
    expect(result.removedChoruses).toBe(0)
  })

  it('reads 1), Verse 1, Verse 1:, a bare number and (1)', () => {
    expect(detectSections('1) a').text).toBe('[1]\na')
    expect(detectSections('Verse 2\na').text).toBe('[2]\na')
    expect(detectSections('Stanza 3: a').text).toBe('[3]\na')
    expect(detectSections('4\na').text).toBe('[4]\na')
    expect(detectSections('(5)\na').text).toBe('[5]\na')
  })

  it('writes Kannada and Devanagari numbers as 0-9', () => {
    expect(detectSections('೧. ಯೇಸು\n\n೧೨. ನನ್ನ').text).toBe('[1]\nಯೇಸು\n\n[12]\nನನ್ನ')
    expect(detectSections('२. यीशु').text).toBe('[2]\nयीशु')
  })

  it('turns chorus headings into [Chorus]', () => {
    for (const heading of ['Chorus', 'chorus:', 'CHORUS', '(Chorus)', 'Refrain', 'Ch.', 'Ch:']) {
      expect(detectSections(`${heading}\nla la`).text).toBe('[Chorus]\nla la')
    }
    expect(detectSections('Chorus: la la\nmore').text).toBe('[Chorus]\nla la\nmore')
  })

  it('leaves lyric lines that only look like headings alone', () => {
    // Not at the start of a block.
    expect(detectSections('first line\n2. not a stanza').text).toBe('first line\n2. not a stanza')
    // No full stop or bracket after the number.
    expect(detectSections('3 days later').text).toBe('3 days later')
    // "Chorus" followed by words without a colon.
    expect(detectSections('Chorus of angels').text).toBe('Chorus of angels')
    // Too long to be a stanza number.
    expect(detectSections('2026. a year').text).toBe('2026. a year')
  })

  it('removes empty later choruses and switches repeat on', () => {
    const result = detectSections(
      lines('1. a', '', 'Chorus', 'c1', 'c2', '', '2. b', '', 'Chorus', '', '3. d'),
    )
    expect(result.text).toBe(
      lines('[1]', 'a', '', '[Chorus]', 'c1', 'c2', '', '[2]', 'b', '', '[3]', 'd'),
    )
    expect(result.removedChoruses).toBe(1)
  })

  it('removes later choruses with the same words, ignoring spacing', () => {
    const result = detectSections(
      lines('1. a', '', 'Chorus', 'c1', 'c2', '', '2. b', '', 'Chorus', 'c1 ', '  c2', ''),
    )
    expect(result.text).toBe(lines('[1]', 'a', '', '[Chorus]', 'c1', 'c2', '', '[2]', 'b'))
    expect(result.removedChoruses).toBe(1)
  })

  it('keeps a later chorus with different words', () => {
    const text = lines('[Chorus]', 'c1', '', '[1]', 'a', '', '[Chorus]', 'c1 changed')
    const result = detectSections(text)
    expect(result.text).toBe(text)
    expect(result.removedChoruses).toBe(0)
  })

  it('treats [Refrain] as a chorus when comparing', () => {
    const result = detectSections(lines('[Chorus]', 'c', '', '[1]', 'a', '', '[Refrain]', 'c'))
    expect(result.text).toBe(lines('[Chorus]', 'c', '', '[1]', 'a'))
    expect(result.removedChoruses).toBe(1)
  })

  it('changes nothing when run again', () => {
    const once = detectSections(lines('1. a', '', 'Chorus', 'c', '', '2. b', '', 'Chorus')).text
    const twice = detectSections(once)
    expect(twice.text).toBe(once)
    expect(twice.labelled).toBe(0)
    expect(twice.removedChoruses).toBe(0)
  })

  it('treats a break marker as the start of a block', () => {
    expect(detectSections('a\n---\n2. b').text).toBe('a\n---\n[2]\nb')
    expect(detectSections('a\n***\n2. b', '***').text).toBe('a\n***\n[2]\nb')
  })

  it('returns the text unchanged when there is nothing to do', () => {
    const text = 'line one\r\nline two\r\n'
    expect(detectSections(text)).toEqual({ text, labelled: 0, removedChoruses: 0 })
  })
})
