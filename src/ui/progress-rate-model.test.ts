import { describe, expect, it } from 'vitest'
import { progressRateLabel } from './progress-rate-model'

describe('progressRateLabel', () => {
  it('shows percent per second with two decimals', () => {
    expect(progressRateLabel(0.004)).toBe('+0.40%/s')
  })

  it('shows zero when nothing advances', () => {
    expect(progressRateLabel(0)).toBe('0%/s')
  })
})
