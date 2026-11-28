import { describe, expect, it } from 'vitest'
import { hitClod, tokensForHit } from './clod-hit'
import { makeClod, withoutCriticals } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const { whip: tuning, tiers, critical, frenzy, subagents } = DEFAULT_GAME_TUNING
const free = tiers.free

describe('tokensForHit', () => {
  it('pays the base tokens', () => {
    expect(tokensForHit(tuning, 1)).toBe(10)
  })

  it('scales by the multiplier and rounds', () => {
    expect(tokensForHit(tuning, 2.25)).toBe(23)
  })

  it('stays a whole number at the largest multipliers', () => {
    // AGI, frenzy and whip level 4.
    expect(tokensForHit(tuning, tiers.agi.tokenMultiplier * 3 * 81)).toBe(5_598_720_000)
  })

  it('pays at least the minimum', () => {
    expect(tokensForHit(tuning, 0.01)).toBe(tuning.minTokensPerHit)
  })
})

const middle = () => 0.5

describe('hitClod on bigger bars', () => {
  it('takes the whip upgrade bonus in points, so it is a smaller share of a bigger bar', () => {
    const ultra = { ...tiers.ultra, refillPerHit: tiers.ultra.refillPerHit + 0.05 }
    const result = hitClod(makeClod({ motivation: 0.2, tier: 'ultra' }), tuning, ultra, critical, frenzy, subagents, 0, 1, middle)
    expect(result.clod.motivation).toBeCloseTo(0.2 + 0.45 / 2)
  })
})

describe('hitClod', () => {
  it('refills only part of the bar and pays tokens', () => {
    const result = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, frenzy, subagents, 0, 1, middle)
    expect(result.clod.motivation).toBeCloseTo(0.2 + free.refillPerHit)
    expect(result.tokens).toBe(10)
    expect(result.events).toHaveLength(1)
    expect(result.events[0]).toMatchObject({ kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 10 })
    expect(result.events[0]).toHaveProperty('motivationGained')
    const gained = result.events[0]?.kind === 'clod-whipped' ? result.events[0].motivationGained : NaN
    expect(gained).toBeCloseTo(free.refillPerHit)
  })

  it('pays the same however motivated the Clod is, up to and at a full bar', () => {
    const paid = [0, 0.5, 0.99, 1].map(
      (motivation) => hitClod(makeClod({ motivation }), tuning, free, critical, frenzy, subagents, 2, 1, middle).tokens,
    )
    expect(paid).toEqual([10, 10, 10, 10])
  })

  it('multiplies the pay by the income multiplier', () => {
    const result = hitClod(makeClod({ motivation: 0.2 }), tuning, tiers.pro, critical, frenzy, subagents, 0, 72, middle)
    expect(result.tokens).toBe(10 * 160 * 72)
  })

  it('needs several hits to fill an empty Clod, and the filling hit starts frenzy', () => {
    let clod = makeClod({ motivation: 0 })
    const paid: number[] = []
    const before: string[] = []
    for (let i = 0; i < 5; i += 1) {
      before.push(clod.frenzy.kind)
      const result = hitClod(clod, tuning, free, critical, frenzy, subagents, 0, 1, middle)
      paid.push(result.tokens)
      clod = result.clod
    }
    expect(clod.motivation).toBe(1)
    expect(paid).toEqual([10, 10, 10, 10, 10])
    expect(before).toEqual(['calm', 'calm', 'calm', 'calm', 'calm'])
    expect(clod.frenzy).toEqual({ kind: 'frenzied', remainingSeconds: frenzy.durationSeconds })
  })

  it('does not rate-limit a hit at or near full motivation', () => {
    for (const motivation of [free.rateLimitFrom, 1]) {
      const result = hitClod(makeClod({ motivation }), tuning, free, critical, frenzy, subagents, 0, 1, middle)
      expect(result.clod.activity).toEqual({ kind: 'working' })
      expect(result.tokens).toBe(10)
      expect(result.events.map((event) => event.kind)).toEqual(['clod-whipped', 'clod-frenzy-started'])
    }
  })

  it('ignores a rate-limited Clod', () => {
    const clod = makeClod({ motivation: 0.1, activity: { kind: 'rate-limited', remainingSeconds: 1, position: null } })
    expect(hitClod(clod, tuning, free, critical, frenzy, subagents, 0, 1, middle)).toEqual({ clod, events: [], tokens: 0, subagentsToSpawn: 0 })
  })

  it('sends a fleeing Clod walking back from where it is, with one hit', () => {
    const fleeing = { kind: 'fleeing' as const, position: { x: 150, y: 60 }, heading: 1, secondsUntilTurn: 2 }
    const result = hitClod(makeClod({ motivation: 0, activity: fleeing }), tuning, free, critical, frenzy, subagents, 0, 1, middle)
    expect(result.clod.activity).toEqual({ kind: 'returning', position: { x: 150, y: 60 } })
    expect(result.tokens).toBe(10)
  })

  it('keeps a returning Clod walking back when it is hit again, and pays for it', () => {
    const returning = { kind: 'returning' as const, position: { x: 150, y: 60 } }
    const result = hitClod(makeClod({ motivation: 0.2, activity: returning }), tuning, free, critical, frenzy, subagents, 0, 1, middle)
    expect(result.clod.activity).toEqual(returning)
    expect(result.clod.motivation).toBeCloseTo(0.4)
    expect(result.tokens).toBeGreaterThan(0)
  })

  it('refills a working Clod and leaves it working', () => {
    const clod = makeClod({ motivation: 0.2, activity: { kind: 'working' } })
    const result = hitClod(clod, tuning, free, critical, frenzy, subagents, 0, 1, middle)
    expect(result.clod.activity).toEqual({ kind: 'working' })
    expect(result.clod.motivation).toBeGreaterThan(0.2)
  })
})

const ALL_TIERS = ['free', 'pro', 'max', 'ultra', 'mythical', 'agi'] as const

describe('tier effects on a hit', () => {
  it('pays more on better tiers', () => {
    const paid = ALL_TIERS.map(
      (tier) => hitClod(makeClod({ tier, motivation: 0 }), tuning, tiers[tier], critical, frenzy, subagents, 0, 1, middle).tokens,
    )
    expect(paid).toEqual([10, 1600, 12800, 128000, 768000, 23040000])
  })

  it('refills the same share of the bar on every tier: 20 of 100, 125, 150, 200, 225 or 250 points', () => {
    const refilled = ALL_TIERS.map(
      (tier) => hitClod(makeClod({ tier, motivation: 0 }), tuning, tiers[tier], critical, frenzy, subagents, 0, 1, middle).clod.motivation,
    )
    refilled.forEach((value) => expect(value).toBeCloseTo(0.2))
  })

  it('keeps the unused rate limit no longer on each better tier, and the same from Ultra up', () => {
    const seconds = ALL_TIERS.map((tier) => tiers[tier].rateLimitSeconds)
    expect(seconds).toEqual([1, 0.7, 0.4, 0.1, 0.1, 0.1])
    for (let i = 1; i < seconds.length; i += 1) {
      expect(seconds[i]).toBeLessThanOrEqual(seconds[i - 1] ?? Infinity)
    }
  })
})

describe('frenzy on a hit', () => {
  const running = () => makeClod({ motivation: 0.2 }).startFrenzy(2)

  it('does not start below a full bar', () => {
    const result = hitClod(makeClod({ motivation: 0.7 }), tuning, free, critical, frenzy, subagents, 0, 1, middle)
    expect(result.clod.frenzy).toEqual({ kind: 'calm' })
    expect(result.events).toHaveLength(1)
  })

  it('starts when a hit fills a calm Clod, with an event and the normal pay', () => {
    const result = hitClod(makeClod({ motivation: 0.9 }), tuning, free, critical, frenzy, subagents, 0, 1, middle)
    expect(result.clod.frenzy).toEqual({ kind: 'frenzied', remainingSeconds: frenzy.durationSeconds })
    expect(result.tokens).toBe(10)
    expect(result.events[1]).toEqual({ kind: 'clod-frenzy-started', clodId: 'clod-1' })
  })

  it('multiplies the pay of a frenzied Clod, before a critical', () => {
    expect(hitClod(running(), tuning, free, critical, frenzy, subagents, 0, 1, middle).tokens).toBe(30)
    // Pro in frenzy: 10 * 160 * 3.
    expect(hitClod(running(), tuning, tiers.pro, critical, frenzy, subagents, 1, 1, middle).tokens).toBe(4800)
    const crit = hitClod(running(), tuning, free, critical, frenzy, subagents, 0, 1, draws(0.5, 0.5, 0.02, 0.5))
    expect(crit.tokens).toBe(60)
  })

  it('neither refreshes a running frenzy nor starts one during the cooldown', () => {
    const full = makeClod({ motivation: 0.9 }).startFrenzy(2)
    for (const clod of [full, full.endFrenzy(3)]) {
      const result = hitClod(clod, tuning, free, critical, frenzy, subagents, 0, 1, middle)
      expect(result.clod.motivation).toBe(1)
      expect(result.clod.frenzy).toEqual(clod.frenzy)
      expect(result.events.map((event) => event.kind)).toEqual(['clod-whipped'])
    }
  })

  it('pays the normal amount while cooling down', () => {
    expect(hitClod(running().endFrenzy(3), tuning, free, critical, frenzy, subagents, 0, 1, middle).tokens).toBe(10)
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
    const result = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, frenzy, subagents, 0, 1, draws(0.5, 0.5, 0.02, 0.5))
    expect(result.tokens).toBe(20)
    expect(result.clod.motivation).toBeCloseTo(0.4)
    expect(result.events[0]).toMatchObject({ tokensEarned: 20, tokensCritical: true, motivationCritical: false })
  })

  it('a critical motivation roll multiplies the refill and leaves the tokens alone', () => {
    const result = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, frenzy, subagents, 0, 1, draws(0.5, 0.5, 0.5, 0.02))
    expect(result.tokens).toBe(10)
    expect(result.clod.motivation).toBeCloseTo(0.2 + 0.2 * critical.clodMotivation.multiplier)
    expect(result.events[0]).toMatchObject({ tokensEarned: 10, tokensCritical: false, motivationCritical: true })
  })

  it('rolls tokens and motivation separately: both critical, or neither', () => {
    const both = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, frenzy, subagents, 0, 1, draws(0.5, 0.5, 0.02, 0.02))
    expect(both.events[0]).toMatchObject({ tokensCritical: true, motivationCritical: true })
    const neither = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, frenzy, subagents, 0, 1, draws(0.5, 0.5, 0.5, 0.5))
    expect(neither.events[0]).toMatchObject({ tokensCritical: false, motivationCritical: false })
    expect(neither.tokens).toBe(10)
  })

  it('draws four times on a hit: the two spreads, then the token roll, then the motivation roll', () => {
    let calls = 0
    hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, frenzy, subagents, 0, 1, () => {
      calls += 1
      return 0.5
    })
    expect(calls).toBe(4)
  })

  it('scales the critical chance by the whip level', () => {
    const roll = draws(0.5, 0.5, 0.07, 0.5)
    const base = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, frenzy, subagents, 0, 1, roll)
    expect(base.events[0]).toMatchObject({ tokensCritical: false })
    // At the top whip level (4 steps) the chance is 0.05 * (1 + 0.25 * 4) = 0.1, so 0.07 is critical.
    const top = hitClod(makeClod({ motivation: 0.2 }), tuning, free, critical, frenzy, subagents, 4, 1, draws(0.5, 0.5, 0.07, 0.5))
    expect(top.events[0]).toMatchObject({ tokensCritical: true })
    // The multiplier grows too: 2 * (1 + 0.1 * 4) = 2.8, so 10 tokens become 28.
    expect(top.tokens).toBe(28)
  })

  it('keeps a critical refill at a full bar', () => {
    const result = hitClod(makeClod({ motivation: 0.9 }), tuning, free, critical, frenzy, subagents, 0, 1, draws(0.5, 0.5, 0.5, 0.02))
    expect(result.clod.motivation).toBe(1)
    expect(result.events[0]).toMatchObject({ motivationCritical: true })
    const gained = result.events[0]?.kind === 'clod-whipped' ? result.events[0].motivationGained : NaN
    expect(gained).toBeCloseTo(0.1)
  })

  it('rolls nothing for an ignored hit', () => {
    let calls = 0
    const count = () => {
      calls += 1
      return 0.05
    }
    const ignored = makeClod({ motivation: 0.1, activity: { kind: 'rate-limited', remainingSeconds: 1, position: null } })
    hitClod(ignored, tuning, free, critical, frenzy, subagents, 0, 1, count)
    expect(calls).toBe(0)
  })
})

describe('hitClod randomness', () => {
  // No criticals here, so the fixed draws below test only the spread.
  const noCritical = withoutCriticals(DEFAULT_GAME_TUNING).critical
  it('spreads the payout and the refill, low at the bottom roll and high at the top', () => {
    const clod = makeClod({ motivation: 0.2 })
    const low = hitClod(clod, tuning, free, noCritical, frenzy, subagents, 4, 1, () => 0)
    const high = hitClod(clod, tuning, free, noCritical, frenzy, subagents, 4, 1, () => 0.999999)
    expect(high.tokens).toBeGreaterThan(low.tokens)
    expect(high.clod.motivation).toBeGreaterThan(low.clod.motivation)
    expect(low.clod.motivation - clod.motivation).toBeCloseTo(free.refillPerHit * (1 - tuning.randomness.motivationGain))
  })

  it('never pays less than the minimum, however low the roll', () => {
    const result = hitClod(makeClod({ motivation: 0.97 }), tuning, free, noCritical, frenzy, subagents, 0, 1, () => 0)
    expect(result.tokens).toBeGreaterThanOrEqual(tuning.minTokensPerHit)
  })
})

describe('hitClod subagent spawning', () => {
  const frenzied = { kind: 'frenzied', remainingSeconds: 3 } as const
  const hitWith = (clod: ReturnType<typeof makeClod>, random: () => number, whipSteps = 0) =>
    hitClod(clod, tuning, free, critical, frenzy, subagents, whipSteps, 1, random)

  it('asks for one more when the roll is under the fraction of the average', () => {
    // Free tier at whip level 0: 0.375 on average.
    expect(hitWith(makeClod({ frenzy: frenzied }), () => 0.2).subagentsToSpawn).toBe(1)
    expect(hitWith(makeClod({ frenzy: frenzied }), () => 0.5).subagentsToSpawn).toBe(0)
  })

  it('asks for more at a higher whip level', () => {
    // Free tier at whip level 4: 1.25 on average.
    expect(hitWith(makeClod({ frenzy: frenzied }), () => 0.2, 4).subagentsToSpawn).toBe(2)
    expect(hitWith(makeClod({ frenzy: frenzied }), () => 0.3, 4).subagentsToSpawn).toBe(1)
  })

  it('asks for more on a higher tier', () => {
    // Ultra at whip level 4: 1.25 x 2 = 2.5.
    const ultra = makeClod({ tier: 'ultra', frenzy: frenzied })
    expect(hitWith(ultra, () => 0.4, 4).subagentsToSpawn).toBe(3)
    expect(hitWith(ultra, () => 0.6, 4).subagentsToSpawn).toBe(2)
  })

  it('does not depend on criticals', () => {
    const plain = hitWith(makeClod({ frenzy: frenzied }), draws(0.5, 0.5, 0.5, 0.5, 0.1))
    expect(plain.events[0]).toMatchObject({ tokensCritical: false, motivationCritical: false })
    expect(plain.subagentsToSpawn).toBe(1)
    const crit = hitWith(makeClod({ frenzy: frenzied }), draws(0.02, 0.02, 0.02, 0.02, 0.9))
    expect(crit.events[0]).toMatchObject({ tokensCritical: true, motivationCritical: true })
    expect(crit.subagentsToSpawn).toBe(0)
  })

  it('spawns nothing on the hit that starts the frenzy', () => {
    const hit = hitWith(makeClod({ motivation: 1 }), () => 0)
    expect(hit.clod.isFrenzied).toBe(true)
    expect(hit.subagentsToSpawn).toBe(0)
  })

  it('spawns nothing while the Clod cools down', () => {
    const cooling = makeClod({ frenzy: { kind: 'cooling-down', remainingSeconds: 3 } })
    expect(hitWith(cooling, () => 0).subagentsToSpawn).toBe(0)
  })

  it('draws the spawn roll last, and only on a frenzied Clod', () => {
    let calls = 0
    const count = () => {
      calls += 1
      return 0.5
    }
    hitWith(makeClod({ frenzy: frenzied }), count)
    expect(calls).toBe(5)
    calls = 0
    hitWith(makeClod({ motivation: 0.2 }), count)
    expect(calls).toBe(4)
  })
})
