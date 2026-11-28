import { describe, expect, it } from 'vitest'
import { pulseSpeed } from './progress-pulse-model'

describe('pulseSpeed', () => {
  it('stops when nothing advances', () => {
    expect(pulseSpeed(0)).toBe(0)
  })

  it('rises in line with the rate', () => {
    expect(pulseSpeed(0.005)).toBeCloseTo(0.25)
  })

  it('is at full speed from 2% per second', () => {
    expect(pulseSpeed(0.02)).toBe(1)
    expect(pulseSpeed(0.05)).toBe(1)
  })
})
