import { describe, expect, it } from 'vitest'
import { spreadBy } from './randomness'

describe('spreadBy', () => {
  it('leaves the value alone at the middle roll', () => {
    expect(spreadBy(20, 0.2, () => 0.5)).toBe(20)
  })

  it('reaches the bottom and top of the spread at the extreme rolls', () => {
    expect(spreadBy(20, 0.25, () => 0)).toBeCloseTo(15)
    expect(spreadBy(20, 0.25, () => 0.999999)).toBeCloseTo(25, 3)
  })

  it('does nothing with a spread of zero', () => {
    expect(spreadBy(20, 0, () => 0)).toBe(20)
  })
})
