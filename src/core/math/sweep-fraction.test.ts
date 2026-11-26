import { describe, expect, it } from 'vitest'
import { sweepFraction } from './sweep-fraction'

describe('sweepFraction', () => {
  it('runs from 0 at the start to 1 at the end', () => {
    expect(sweepFraction(0)).toBe(0)
    expect(sweepFraction(1)).toBe(1)
  })

  it('is ahead of linear (fast start, slow finish)', () => {
    expect(sweepFraction(0.5)).toBeGreaterThan(0.5)
  })

  it('is non-decreasing', () => {
    let previous = sweepFraction(0)
    for (let step = 1; step <= 20; step += 1) {
      const current = sweepFraction(step / 20)
      expect(current).toBeGreaterThanOrEqual(previous)
      previous = current
    }
  })

  it('clamps progress outside 0..1', () => {
    expect(sweepFraction(-1)).toBe(0)
    expect(sweepFraction(2)).toBe(1)
  })
})
