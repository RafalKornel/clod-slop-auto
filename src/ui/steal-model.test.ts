import { describe, expect, it } from 'vitest'
import { deriveSteal } from './steal-model'

describe('deriveSteal', () => {
  it('is idle when nothing is being stolen', () => {
    expect(deriveSteal(0)).toEqual({ kind: 'idle' })
  })

  it('is idle for a negative or NaN share', () => {
    expect(deriveSteal(-0.01)).toEqual({ kind: 'idle' })
    expect(deriveSteal(Number.NaN)).toEqual({ kind: 'idle' })
  })

  it('shows the share per second as a percent with two decimals', () => {
    expect(deriveSteal(0.004)).toEqual({
      kind: 'stealing',
      label: 'DMCA stealing -0.40%/s',
    })
  })

  it('rounds the percent to two decimals', () => {
    expect(deriveSteal(0.12371)).toEqual({
      kind: 'stealing',
      label: 'DMCA stealing -12.37%/s',
    })
  })
})
