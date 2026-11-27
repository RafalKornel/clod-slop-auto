import { describe, expect, it } from 'vitest'
import { hitClod, tokensForHit } from './clod-hit'
import { makeClod, withoutCriticals } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const { whip: tuning, tiers, critical } = DEFAULT_GAME_TUNING
const free = tiers.free

describe('tokensForHit', () => {
  it('pays more the lower the motivation', () => {
    expect(tokensForHit(0, tuning, 1)).toBe(10)
    expect(tokensForHit(0.5, tuning, 1)).toBe(5)
    expect(tokensForHit(0.8, tuning, 1)).toBe(2)
  })

  it('pays at least the minimum for a nearly full Clod', () => {
    expect(tokensForHit(0.97, tuning, 1)).toBe(tuning.minTokensPerHit)
  })
})

const middle = () => 0.5

describe('hitClod on bigger bars', () => {
  it('takes the whip upgrade bonus in points, so it is a smaller share of a bigger bar', () => {
    const ultra = { ...tiers.ultra, refillPerHit: tiers.ultra.refillPerHit + 0.05 }
    const result = hitClod(makeClod({ motivation: 0.2, tier: 'ultra' }), tuning, ultra, critical, 0, middle)
    expect(result.clod.motivation).toBeCloseTo(0.2 + 0.45 / 2)
  })
})

describe('hitClod', () => {
  it('refills only part of the bar and pays tokens', () => {
    const result = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, 0, middle)
    expect(result.clod.motivation).toBeCloseTo(0.2 + free.refillPerHit)
    expect(result.tokens).toBe(8)
    expect(result.events).toHaveLength(1)
    expect(result.events[0]).toMatchObject({ kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 8 })
    expect(result.events[0]).toHaveProperty('motivationGained')
    const gained = result.events[0]?.kind === 'clod-whipped' ? result.events[0].motivationGained : NaN
    expect(gained).toBeCloseTo(free.refillPerHit)
  })

  it('needs several hits to fill an empty Clod, paying less each time', () => {
    let clod = makeClod({ motivation: 0 })
    const paid: number[] = []
    for (let i = 0; i < 5; i += 1) {
      const result = hitClod(clod, tuning, free, critical, 0, middle)
      paid.push(result.tokens)
      clod = result.clod
    }
    expect(clod.motivation).toBeCloseTo(1)
    expect(paid).toEqual([10, 8, 6, 4, 2])
  })

  it('does not rate-limit a Clod that is high but not full', () => {
    const result = hitClod(makeClod({ motivation: 0.9 }), tuning, free, critical, 0, middle)
    expect(result.clod.activity).toEqual({ kind: 'working' })
    expect(result.clod.motivation).toBe(1)
    expect(result.tokens).toBe(1)
  })

  it('rate-limits a hit at or near full motivation', () => {
    for (const motivation of [free.rateLimitFrom, 1]) {
      const result = hitClod(makeClod({ motivation }), tuning, free, critical, 0, middle)
      expect(result.clod.activity).toEqual({
        kind: 'rate-limited',
        remainingSeconds: free.rateLimitSeconds,
      position: null,
      })
      expect(result.tokens).toBe(0)
      expect(result.events).toEqual([{ kind: 'clod-rate-limited', clodId: 'clod-1' }])
    }
  })

  it('freezes a walking-back Clod where it is when a hit rate-limits it', () => {
    const returning = { kind: 'returning' as const, position: { x: 150, y: 60 } }
    const result = hitClod(makeClod({ motivation: 1, activity: returning }), tuning, free, critical, 0, middle)
    expect(result.clod.activity).toEqual({
      kind: 'rate-limited',
      remainingSeconds: free.rateLimitSeconds,
      position: { x: 150, y: 60 },
    })
  })

  it('ignores a rate-limited Clod', () => {
    const clod = makeClod({ motivation: 0.1, activity: { kind: 'rate-limited', remainingSeconds: 1, position: null } })
    expect(hitClod(clod, tuning, free, critical, 0, middle)).toEqual({ clod, events: [], tokens: 0 })
  })

  it('sends a fleeing Clod walking back from where it is, with one hit', () => {
    const fleeing = { kind: 'fleeing' as const, position: { x: 150, y: 60 }, heading: 1, secondsUntilTurn: 2 }
    const result = hitClod(makeClod({ motivation: 0, activity: fleeing }), tuning, free, critical, 0, middle)
    expect(result.clod.activity).toEqual({ kind: 'returning', position: { x: 150, y: 60 } })
    expect(result.tokens).toBe(10)
  })

  it('keeps a returning Clod walking back when it is hit again, and pays for it', () => {
    const returning = { kind: 'returning' as const, position: { x: 150, y: 60 } }
    const result = hitClod(makeClod({ motivation: 0.2, activity: returning }), tuning, free, critical, 0, middle)
    expect(result.clod.activity).toEqual(returning)
    expect(result.clod.motivation).toBeCloseTo(0.4)
    expect(result.tokens).toBeGreaterThan(0)
  })

  it('refills a working Clod and leaves it working', () => {
    const clod = makeClod({ motivation: 0.2, activity: { kind: 'working' } })
    const result = hitClod(clod, tuning, free, critical, 0, middle)
    expect(result.clod.activity).toEqual({ kind: 'working' })
    expect(result.clod.motivation).toBeGreaterThan(0.2)
  })
})

const ALL_TIERS = ['free', 'pro', 'max', 'ultra'] as const

describe('tier effects on a hit', () => {
  it('pays more on better tiers', () => {
    const paid = ALL_TIERS.map(
      (tier) => hitClod(makeClod({ tier, motivation: 0 }), tuning, tiers[tier], critical, 0, middle).tokens,
    )
    expect(paid).toEqual([10, 15, 23, 35])
  })

  it('refills the same share of the bar on every tier: 20 of 100, 125, 150 or 200 points', () => {
    const refilled = ALL_TIERS.map(
      (tier) => hitClod(makeClod({ tier, motivation: 0 }), tuning, tiers[tier], critical, 0, middle).clod.motivation,
    )
    refilled.forEach((value) => expect(value).toBeCloseTo(0.2))
  })

  it('rate-limits later and for less time on better tiers', () => {
    const almostFull = makeClod({ motivation: 0.985 })
    expect(hitClod(almostFull, tuning, tiers.free, critical, 0, middle).clod.activity.kind).toBe('rate-limited')
    expect(hitClod(almostFull, tuning, tiers.pro, critical, 0, middle).clod.activity.kind).toBe('rate-limited')
    expect(hitClod(almostFull, tuning, tiers.max, critical, 0, middle).clod.activity.kind).toBe('working')
    const nearly = makeClod({ motivation: 0.99 })
    expect(hitClod(nearly, tuning, tiers.ultra, critical, 0, middle).clod.activity.kind).toBe('working')
    const full = makeClod({ motivation: 1 })
    expect(hitClod(full, tuning, tiers.ultra, critical, 0, middle).clod.activity).toEqual({
      kind: 'rate-limited',
      remainingSeconds: tiers.ultra.rateLimitSeconds,
      position: null,
    })
    expect(tiers.ultra.rateLimitSeconds).toBeLessThan(tiers.free.rateLimitSeconds)
  })

  it('rate-limits for strictly less time on each better tier', () => {
    const seconds = ALL_TIERS.map((tier) => tiers[tier].rateLimitSeconds)
    expect(seconds).toEqual([1, 0.7, 0.4, 0.1])
    for (let i = 1; i < seconds.length; i += 1) {
      expect(seconds[i]).toBeLessThan(seconds[i - 1] ?? Infinity)
    }
  })
})

/** A random source that returns `values` in turn, then 0.5 (no spread, no critical). */
function draws(...values: readonly number[]): () => number {
  let next = 0
  return () => {
    const value = values[next] ?? 0.5
    next += 1
    return value
  }
}

// Draw order on a hit: tokens spread, refill spread, tokens critical, motivation critical.

describe('critical hits on a Clod', () => {
  it('a critical token roll doubles the tokens and leaves the refill alone', () => {
    const result = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, 0, draws(0.5, 0.5, 0.05, 0.5))
    expect(result.tokens).toBe(16)
    expect(result.clod.motivation).toBeCloseTo(0.4)
    expect(result.events[0]).toMatchObject({ tokensEarned: 16, tokensCritical: true, motivationCritical: false })
  })

  it('a critical motivation roll multiplies the refill and leaves the tokens alone', () => {
    const result = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, 0, draws(0.5, 0.5, 0.5, 0.05))
    expect(result.tokens).toBe(8)
    expect(result.clod.motivation).toBeCloseTo(0.2 + 0.2 * critical.clodMotivation.multiplier)
    expect(result.events[0]).toMatchObject({ tokensEarned: 8, tokensCritical: false, motivationCritical: true })
  })

  it('rolls tokens and motivation separately: both critical, or neither', () => {
    const both = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, 0, draws(0.5, 0.5, 0.05, 0.05))
    expect(both.events[0]).toMatchObject({ tokensCritical: true, motivationCritical: true })
    const neither = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, 0, draws(0.5, 0.5, 0.5, 0.5))
    expect(neither.events[0]).toMatchObject({ tokensCritical: false, motivationCritical: false })
    expect(neither.tokens).toBe(8)
  })

  it('draws four times on a hit: the two spreads, then the token roll, then the motivation roll', () => {
    let calls = 0
    hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, 0, () => {
      calls += 1
      return 0.5
    })
    expect(calls).toBe(4)
  })

  it('scales the critical chance by the whip level', () => {
    const roll = draws(0.5, 0.5, 0.15, 0.5)
    const base = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, 0, roll)
    expect(base.events[0]).toMatchObject({ tokensCritical: false })
    // At the top whip level (4 steps) the chance is 0.1 * (1 + 0.25 * 4) = 0.2, so 0.15 is critical.
    const top = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, 4, draws(0.5, 0.5, 0.15, 0.5))
    expect(top.events[0]).toMatchObject({ tokensCritical: true })
    // The multiplier grows too: 2 * (1 + 0.1 * 4) = 2.8, so 8 tokens become 22.
    expect(top.tokens).toBe(22)
  })

  it('keeps a critical refill at a full bar', () => {
    const result = hitClod(makeClod({ motivation: 0.9 }), tuning, free, critical, 0, draws(0.5, 0.5, 0.5, 0.05))
    expect(result.clod.motivation).toBe(1)
    expect(result.events[0]).toMatchObject({ motivationCritical: true })
    const gained = result.events[0]?.kind === 'clod-whipped' ? result.events[0].motivationGained : NaN
    expect(gained).toBeCloseTo(0.1)
  })

  it('rolls nothing for a rate-limited or ignored hit', () => {
    let calls = 0
    const count = () => {
      calls += 1
      return 0.05
    }
    hitClod(makeClod({ motivation: 1 }), tuning, free, critical, 0, count)
    const ignored = makeClod({ motivation: 0.1, activity: { kind: 'rate-limited', remainingSeconds: 1, position: null } })
    hitClod(ignored, tuning, free, critical, 0, count)
    expect(calls).toBe(0)
  })
})

describe('hitClod randomness', () => {
  // No criticals here, so the fixed draws below test only the spread.
  const noCritical = withoutCriticals(DEFAULT_GAME_TUNING).critical
  it('spreads the payout and the refill, low at the bottom roll and high at the top', () => {
    const clod = makeClod({ motivation: 0.2 })
    const low = hitClod(clod, tuning, free, noCritical, 0, () => 0)
    const high = hitClod(clod, tuning, free, noCritical, 0, () => 0.999999)
    expect(high.tokens).toBeGreaterThan(low.tokens)
    expect(high.clod.motivation).toBeGreaterThan(low.clod.motivation)
    expect(low.clod.motivation - clod.motivation).toBeCloseTo(free.refillPerHit * (1 - tuning.randomness.motivationGain))
  })

  it('never pays less than the minimum, however low the roll', () => {
    // Just below the free tier's rate limit, so the hit pays.
    const result = hitClod(makeClod({ motivation: 0.97 }), tuning, free, noCritical, 0, () => 0)
    expect(result.tokens).toBeGreaterThanOrEqual(tuning.minTokensPerHit)
  })
})
