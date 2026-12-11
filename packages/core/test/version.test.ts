import { describe, expect, it } from 'vitest'
import { formatVersion } from '../src'

describe('formatVersion', () => {
  it('starts at 1', () => {
    expect(formatVersion()).toBe(1)
  })
})
