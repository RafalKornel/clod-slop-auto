import { describe, expect, it } from 'vitest'
import { Clod } from '../core'
import type { ClodActivity, SubscriptionTier, TierRates } from '../core'
import { tokenCounterLabel, tokenRateLabel, tokensPerSecond } from './token-counter-model'

const RATES: TierRates = { free: 1, pro: 2, max: 4, ultra: 8, mythical: 16, agi: 32 }

function clod(tier: SubscriptionTier, activity: ClodActivity = { kind: 'working' }): Clod {
  return new Clod({ id: 'clod-1', deskId: 'desk-1', tier, motivation: 1, activity, frenzy: { kind: 'calm' } })
}

describe('tokenCounterLabel', () => {
  it('shows whole tokens below 1000 as they are', () => {
    expect(tokenCounterLabel(0)).toBe('0')
    expect(tokenCounterLabel(999)).toBe('999')
  })

  it('abbreviates big amounts', () => {
    expect(tokenCounterLabel(1234)).toBe('1.23K')
    expect(tokenCounterLabel(3_100_000_000)).toBe('3.1B')
  })

  it('floors fractions', () => {
    expect(tokenCounterLabel(123.9)).toBe('123')
  })

  it('never goes below zero', () => {
    expect(tokenCounterLabel(-5)).toBe('0')
    expect(tokenCounterLabel(-0.5)).toBe('0')
  })
})

describe('tokensPerSecond', () => {
  it('sums the rates of the working Clods', () => {
    expect(tokensPerSecond([clod('free'), clod('pro')], RATES, 3, 1)).toBe(3)
  })

  it('multiplies the rate of a frenzied Clod only', () => {
    expect(tokensPerSecond([clod('free').startFrenzy(6), clod('pro')], RATES, 3, 1)).toBe(5)
    expect(tokensPerSecond([clod('pro').startFrenzy(6).endFrenzy(6)], RATES, 3, 1)).toBe(2)
  })

  it('counts nothing for a frenzied Clod that is not working', () => {
    const returning = clod('max', { kind: 'returning', position: { x: 0, y: 0 } }).startFrenzy(6)
    expect(tokensPerSecond([returning], RATES, 3, 1)).toBe(0)
  })

  it('counts nothing for Clods that are not working', () => {
    const fleeing = clod('ultra', { kind: 'fleeing', position: { x: 0, y: 0 }, heading: 0, secondsUntilTurn: 0 })
    expect(tokensPerSecond([fleeing, clod('max', { kind: 'returning', position: { x: 0, y: 0 } })], RATES, 3, 1)).toBe(0)
  })

  it('multiplies the total by the income multiplier', () => {
    expect(tokensPerSecond([clod('free').startFrenzy(6), clod('pro')], RATES, 3, 72)).toBe(360)
  })

  it('is zero with no Clods', () => {
    expect(tokensPerSecond([], RATES, 3, 1)).toBe(0)
  })
})

describe('tokenRateLabel', () => {
  it('shows the whole-number income with a plus sign', () => {
    expect(tokenRateLabel(3)).toBe('+3/s')
    expect(tokenRateLabel(8)).toBe('+8/s')
  })

  it('abbreviates big income', () => {
    expect(tokenRateLabel(1250)).toBe('+1.25K/s')
  })

  it('shows 0/s when nothing flows', () => {
    expect(tokenRateLabel(0)).toBe('0/s')
  })
})
