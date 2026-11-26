import { describe, expect, it } from 'vitest'
import { hitClod, tokensForHit } from './clod-hit'
import { makeClod } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const { whip: tuning } = DEFAULT_GAME_TUNING

describe('tokensForHit', () => {
  it('pays more the lower the motivation', () => {
    expect(tokensForHit(0, tuning)).toBe(10)
    expect(tokensForHit(0.5, tuning)).toBe(5)
    expect(tokensForHit(0.8, tuning)).toBe(2)
  })

  it('pays at least the minimum for a nearly full Clod', () => {
    expect(tokensForHit(0.97, tuning)).toBe(tuning.minTokensPerHit)
  })
})

describe('hitClod', () => {
  it('refills only part of the bar and pays tokens', () => {
    const result = hitClod(makeClod({ motivation: 0.2 }), tuning)
    expect(result.clod.motivation).toBeCloseTo(0.2 + tuning.refillPerHit)
    expect(result.tokens).toBe(8)
    expect(result.events).toEqual([{ kind: 'clod-whipped', clodId: 'clod-1', tokensEarned: 8 }])
  })

  it('needs several hits to fill an empty Clod, paying less each time', () => {
    let clod = makeClod({ motivation: 0 })
    const paid: number[] = []
    for (let i = 0; i < 5; i += 1) {
      const result = hitClod(clod, tuning)
      paid.push(result.tokens)
      clod = result.clod
    }
    expect(clod.motivation).toBeCloseTo(1)
    expect(paid).toEqual([10, 8, 6, 4, 2])
  })

  it('does not rate-limit a Clod that is high but not full', () => {
    const result = hitClod(makeClod({ motivation: 0.9 }), tuning)
    expect(result.clod.activity).toEqual({ kind: 'working' })
    expect(result.clod.motivation).toBe(1)
    expect(result.tokens).toBe(1)
  })

  it('rate-limits a hit at or near full motivation', () => {
    for (const motivation of [tuning.rateLimitFrom, 1]) {
      const result = hitClod(makeClod({ motivation }), tuning)
      expect(result.clod.activity).toEqual({
        kind: 'rate-limited',
        remainingSeconds: tuning.rateLimitSeconds,
      })
      expect(result.tokens).toBe(0)
      expect(result.events).toEqual([{ kind: 'clod-rate-limited', clodId: 'clod-1' }])
    }
  })

  it('ignores a rate-limited Clod', () => {
    const clod = makeClod({ motivation: 0.1, activity: { kind: 'rate-limited', remainingSeconds: 1 } })
    expect(hitClod(clod, tuning)).toEqual({ clod, events: [], tokens: 0 })
  })

  it('puts a slacking Clod back to work', () => {
    const result = hitClod(makeClod({ motivation: 0, activity: { kind: 'slacking' } }), tuning)
    expect(result.clod.activity).toEqual({ kind: 'working' })
    expect(result.tokens).toBe(10)
  })

  it('refills a distracted Clod but keeps it distracted', () => {
    const clod = makeClod({ motivation: 0.2, activity: { kind: 'distracted', trollId: 'troll-7' } })
    const result = hitClod(clod, tuning)
    expect(result.clod.activity).toEqual(clod.activity)
    expect(result.clod.motivation).toBeGreaterThan(0.2)
  })
})
