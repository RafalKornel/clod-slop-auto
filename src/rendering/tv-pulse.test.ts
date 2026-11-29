import { describe, expect, it } from 'vitest'
import { FULL_SPEED_PULSE_SECONDS } from '../core'
import { advanceTvPulse } from './tv-pulse'

describe('advanceTvPulse', () => {
  const start = advanceTvPulse(null, 10, 1)

  it('starts at the beginning of a crossing', () => {
    expect(start).toEqual({ timeSeconds: 10, phase: 0 })
  })

  it('moves with the time passed and the speed', () => {
    expect(advanceTvPulse(start, 10 + FULL_SPEED_PULSE_SECONDS / 2, 1).phase).toBeCloseTo(0.5)
    expect(advanceTvPulse(start, 10 + FULL_SPEED_PULSE_SECONDS / 2, 0.5).phase).toBeCloseTo(0.25)
  })

  it('wraps after a full crossing and stays put when nothing advances', () => {
    const wrapped = advanceTvPulse(start, 10 + FULL_SPEED_PULSE_SECONDS * 1.25, 1)
    expect(wrapped.phase).toBeCloseTo(0.25)
    expect(advanceTvPulse(wrapped, 20, 0).phase).toBe(wrapped.phase)
  })
})
