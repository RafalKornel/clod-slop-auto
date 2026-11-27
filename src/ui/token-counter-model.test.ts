import { describe, expect, it } from 'vitest'
import { Clod } from '../core'
import type { ClodActivity, SubscriptionTier, TierRates } from '../core'
import { tokenCounterLabel, tokenRateLabel, tokensPerSecond } from './token-counter-model'

const RATES: TierRates = { free: 1, pro: 2, max: 4, ultra: 8 }

function clod(tier: SubscriptionTier, activity: ClodActivity = { kind: 'working' }): Clod {
  return new Clod({ id: 'clod-1', deskId: 'desk-1', tier, motivation: 1, activity, progressTick: { seconds: 0, share: 0 } })
}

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

describe('tokensPerSecond', () => {
  it('sums the rates of the working Clods', () => {
    expect(tokensPerSecond([clod('free'), clod('pro')], RATES)).toBe(3)
  })

  it('counts nothing for Clods that are not working', () => {
    const fleeing = clod('ultra', { kind: 'fleeing', position: { x: 0, y: 0 }, heading: 0, secondsUntilTurn: 0 })
    expect(tokensPerSecond([fleeing, clod('max', { kind: 'returning', position: { x: 0, y: 0 } })], RATES)).toBe(0)
  })

  it('is zero with no Clods', () => {
    expect(tokensPerSecond([], RATES)).toBe(0)
  })
})

describe('tokenRateLabel', () => {
  it('shows the whole-number income with a plus sign', () => {
    expect(tokenRateLabel(3)).toBe('+3/s')
    expect(tokenRateLabel(8)).toBe('+8/s')
  })

  it('shows 0/s when nothing flows', () => {
    expect(tokenRateLabel(0)).toBe('0/s')
  })
})
