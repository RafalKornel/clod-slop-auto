import { describe, expect, it } from 'vitest'
import { tokenCounterLabel } from './token-counter-model'

describe('tokenCounterLabel', () => {
  it('shows whole tokens with the T suffix', () => {
    expect(tokenCounterLabel(1234)).toBe('1234 T')
    expect(tokenCounterLabel(0)).toBe('0 T')
  })

  it('floors fractions', () => {
    expect(tokenCounterLabel(123.9)).toBe('123 T')
  })

  it('never goes below zero', () => {
    expect(tokenCounterLabel(-5)).toBe('0 T')
    expect(tokenCounterLabel(-0.5)).toBe('0 T')
  })
})
