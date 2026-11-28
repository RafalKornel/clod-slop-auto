import { describe, expect, it } from 'vitest'
import type { HitEffect } from './hit-effect'
import { CLOD_HIT_SECONDS, clodHitAge, flashAlpha, lungeOffset, shakeOffset } from './hit-effect'
import { LOOK } from './palette'

const DURATION = LOOK.hitEffectSeconds
const RIGHT = { x: 1, y: 0 }

const trollLunge = (direction = RIGHT): HitEffect => ({
  enemyId: 'enemy-1',
  target: { kind: 'clod', clodId: 'clod-1' },
  direction,
  startedAt: 10,
})

describe('lungeOffset', () => {
  it('starts at 0, peaks along the direction in the middle, and returns to 0', () => {
    const effects = [trollLunge({ x: 0, y: 1 })]
    expect(lungeOffset(effects, 'enemy-1', 10)).toEqual({ x: 0, y: 0 })
    expect(lungeOffset(effects, 'enemy-1', 10 + DURATION / 2)).toEqual({ x: 0, y: LOOK.hitLungeDistance })
    expect(lungeOffset(effects, 'enemy-1', 10 + DURATION)).toEqual({ x: 0, y: 0 })
  })

  it('is zero outside the effect and for other enemies', () => {
    const effects = [trollLunge()]
    expect(lungeOffset(effects, 'enemy-1', 9.9)).toEqual({ x: 0, y: 0 })
    expect(lungeOffset(effects, 'enemy-1', 10 + DURATION + 1)).toEqual({ x: 0, y: 0 })
    expect(lungeOffset(effects, 'enemy-2', 10 + DURATION / 2)).toEqual({ x: 0, y: 0 })
  })

  it('follows the latest running hit of the enemy', () => {
    const older = trollLunge()
    const newer: HitEffect = { ...older, target: { kind: 'player' }, direction: { x: 0, y: 1 }, startedAt: 10.1 }
    const offset = lungeOffset([older, newer], 'enemy-1', 10.1 + DURATION / 2)
    expect(offset).toEqual({ x: 0, y: LOOK.hitLungeDistance })
  })

  it('is zero when the direction could not be worked out', () => {
    expect(lungeOffset([trollLunge({ x: 0, y: 0 })], 'enemy-1', 10 + DURATION / 2)).toEqual({ x: 0, y: 0 })
  })
})

describe('shakeOffset', () => {
  const clodHit = trollLunge()

  it('starts at 0 and decays to 0 with a horizontal swing', () => {
    expect(shakeOffset([clodHit], 'clod-1', 10)).toEqual({ x: 0, y: 0 })
    // A quarter of the way into the first swing is its peak, which has decayed a little by then.
    const quarter = 1 / (4 * LOOK.hitShakeCycles)
    const peak = shakeOffset([clodHit], 'clod-1', 10 + CLOD_HIT_SECONDS * quarter)
    expect(peak.x).toBeCloseTo(LOOK.hitShakeDistance * (1 - quarter))
    expect(shakeOffset([clodHit], 'clod-1', 10 + CLOD_HIT_SECONDS + 0.001)).toEqual({ x: 0, y: 0 })
  })

  it('never moves more than the shake distance', () => {
    for (let step = 0; step <= 100; step += 1) {
      const time = 10 + (CLOD_HIT_SECONDS * step) / 100
      expect(Math.abs(shakeOffset([clodHit], 'clod-1', time).x)).toBeLessThanOrEqual(LOOK.hitShakeDistance)
    }
  })

  it('shakes only the Clod it targets, and only horizontally', () => {
    const early = 10 + CLOD_HIT_SECONDS / (4 * LOOK.hitShakeCycles)
    expect(shakeOffset([clodHit], 'clod-2', early)).toEqual({ x: 0, y: 0 })
    expect(shakeOffset([{ ...clodHit, target: { kind: 'player' } }], 'clod-1', early)).toEqual({ x: 0, y: 0 })
    expect(shakeOffset([clodHit], 'clod-1', early).y).toBe(0)
  })
})

describe('clodHitAge', () => {
  it('lasts 0.6 seconds, longer than the enemy lunge', () => {
    expect(CLOD_HIT_SECONDS).toBeCloseTo(0.6)
    expect(clodHitAge([trollLunge()], 'clod-1', 10.59)).toBeCloseTo(0.59)
    expect(clodHitAge([trollLunge()], 'clod-1', 10.601)).toBeNull()
  })
})

describe('flashAlpha', () => {
  const clodHit = trollLunge()

  it('starts at the flash alpha, fades to 0 by the end', () => {
    expect(flashAlpha([clodHit], 'clod-1', 10)).toBeCloseTo(0.6)
    expect(flashAlpha([clodHit], 'clod-1', 10 + CLOD_HIT_SECONDS / 2)).toBeCloseTo(0.3)
    expect(flashAlpha([clodHit], 'clod-1', 10 + CLOD_HIT_SECONDS + 0.001)).toBe(0)
  })

  it('is 0 before, after and for other Clods', () => {
    expect(flashAlpha([clodHit], 'clod-1', 9.9)).toBe(0)
    expect(flashAlpha([clodHit], 'clod-1', 10 + CLOD_HIT_SECONDS + 0.1)).toBe(0)
    expect(flashAlpha([clodHit], 'clod-2', 10)).toBe(0)
  })
})
