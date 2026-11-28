import { describe, expect, it } from 'vitest'
import { Troll } from '../core'
import type { ClodId, EnemyActivity } from '../core'
import { HURT_LOOK, hurtStrength } from './claude-hurt'

const { steady, peak, riseSeconds, fallSeconds } = HURT_LOOK
const INTERVAL = 1

function troll(activity: EnemyActivity): Troll {
  return new Troll({
    id: 'enemy-1',
    position: { x: 0, y: 0 },
    radius: 8,
    health: 1,
    maxHealth: 1,
    activity,
    secondsUntilAttack: 0,
    push: { kind: 'none' },
    variant: 'eta-guy',
    level: 1,
  })
}

/** A troll that spams `clodId` and last hit it `seconds` ago. */
function hitAgo(seconds: number, clodId: ClodId = 'clod-0'): Troll {
  return troll({ kind: 'spamming', clodId, secondsUntilHit: INTERVAL - seconds })
}

function strength(...enemies: readonly Troll[]): number {
  return hurtStrength('clod-0', enemies, () => INTERVAL)
}

describe('hurtStrength', () => {
  it('is 0 with no enemy spamming the Clod', () => {
    const walker = troll({ kind: 'walking', target: { x: 0, y: 0 }, clodId: 'clod-0' })
    expect(strength()).toBe(0)
    expect(strength(walker, hitAgo(riseSeconds, 'clod-1'))).toBe(0)
  })

  it('stays steady until the first hit', () => {
    const arrived = troll({ kind: 'spamming', clodId: 'clod-0', secondsUntilHit: 0 })
    expect(strength(arrived)).toBe(steady)
  })

  it('rises from steady to the peak after a hit', () => {
    expect(strength(hitAgo(0))).toBeCloseTo(steady)
    expect(strength(hitAgo(riseSeconds / 2))).toBeCloseTo((steady + peak) / 2)
    expect(strength(hitAgo(riseSeconds))).toBeCloseTo(peak)
  })

  it('settles back to steady', () => {
    expect(strength(hitAgo(riseSeconds + fallSeconds / 2))).toBeCloseTo((steady + peak) / 2)
    expect(strength(hitAgo(riseSeconds + fallSeconds))).toBeCloseTo(steady)
    expect(strength(hitAgo(0.9))).toBeCloseTo(steady)
  })

  it('never jumps between neighbouring frames', () => {
    const frame = 1 / 60
    const samples = Array.from({ length: 59 }, (_, i) => strength(hitAgo(i * frame)))
    const steps = samples.slice(1).map((value, i) => Math.abs(value - (samples[i] ?? value)))
    expect(Math.max(...steps)).toBeLessThan((peak - steady) / 2)
  })

  it('takes the strongest of several enemies', () => {
    expect(strength(hitAgo(0.9), hitAgo(riseSeconds))).toBeCloseTo(peak)
    expect(strength(hitAgo(riseSeconds), hitAgo(0.9))).toBeCloseTo(peak)
  })
})
