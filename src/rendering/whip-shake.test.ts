import { describe, expect, it } from 'vitest'
import type { GameEvent } from '../core'
import { WHIP_SHAKE } from './palette'
import { makeState } from './test-fixtures'
import { createWhipKickStore } from './whip-kick-store'
import { hitShakeSeconds, hitShakeStrength, whipKicksForEvents, whipShakeOffset } from './whip-shake'
import type { WhipKick } from './whip-shake'

const state = makeState()
const clodHit = (critical: boolean): GameEvent => ({
  kind: 'clod-whipped',
  clodId: 'clod-1',
  tokensEarned: 1,
  motivationGained: 0.1,
  tokensCritical: critical,
  motivationCritical: false,
})
const subagentHit = (critical: boolean): GameEvent => ({
  kind: 'subagent-whipped',
  subagentId: 'subagent-1',
  ownerId: 'clod-1',
  tokensEarned: 1,
  critical,
})

describe('hitShakeStrength', () => {
  it('is the base for a normal hit at whip level 0, and gets smaller as the whip levels up', () => {
    expect(hitShakeStrength(0, false)).toBeCloseTo(WHIP_SHAKE.baseDistance)
    expect(hitShakeStrength(1, false)).toBeLessThan(hitShakeStrength(0, false))
    expect(hitShakeStrength(4, false)).toBeLessThan(hitShakeStrength(3, false))
    expect(hitShakeStrength(10, false)).toBeGreaterThan(0)
  })

  it('builds the critical shake from the base, the level rise and the crit multiplier', () => {
    expect(hitShakeStrength(0, true)).toBeCloseTo(WHIP_SHAKE.baseDistance * WHIP_SHAKE.critMultiplier)
    expect(hitShakeStrength(3, true)).toBeCloseTo(WHIP_SHAKE.baseDistance * (1 + WHIP_SHAKE.critRisePerLevel * 3) * WHIP_SHAKE.critMultiplier)
  })

  it('halves the critical shake: 0.75 times the base at level 0, half the old 1.5', () => {
    expect(WHIP_SHAKE.critMultiplier).toBeCloseTo(0.75)
    expect(hitShakeStrength(0, true)).toBeCloseTo(WHIP_SHAKE.baseDistance * 0.75)
  })

  it('makes a critical hit last twice as long as a normal one', () => {
    expect(hitShakeSeconds(true)).toBeCloseTo(hitShakeSeconds(false) * 2)
  })

  it('makes a critical hit shake less than a normal one at whip levels 0 and 1', () => {
    for (let level = 0; level <= 1; level += 1) {
      expect(hitShakeStrength(level, true)).toBeLessThan(hitShakeStrength(level, false))
    }
  })

  it('makes a critical hit shake more than a normal one from whip level 2 up', () => {
    for (let level = 2; level <= 6; level += 1) {
      expect(hitShakeStrength(level, true)).toBeGreaterThan(hitShakeStrength(level, false))
    }
  })
})

describe('whipKicksForEvents', () => {
  it('kicks on every Clod and subagent hit, critical or not', () => {
    expect(whipKicksForEvents([clodHit(false)], state, 5)).toHaveLength(1)
    expect(whipKicksForEvents([clodHit(true)], state, 5)).toHaveLength(1)
    expect(whipKicksForEvents([subagentHit(false), subagentHit(true)], state, 5)).toHaveLength(2)
  })

  it('uses the crit strength and duration for a critical hit', () => {
    const crit = whipKicksForEvents([clodHit(true)], state, 5)[0]
    const normal = whipKicksForEvents([clodHit(false)], state, 5)[0]
    expect(crit?.strength).toBeCloseTo(hitShakeStrength(0, true))
    expect(crit?.seconds).toBeCloseTo(WHIP_SHAKE.seconds * 2)
    expect(normal?.strength).toBeCloseTo(hitShakeStrength(0, false))
    expect(normal?.seconds).toBeCloseTo(WHIP_SHAKE.seconds)
  })

  it('keeps a critical kick running past the normal kick duration', () => {
    const crit = whipKicksForEvents([clodHit(true)], state, 5)[0]
    expect(whipShakeOffset(crit ? [crit] : [], 5 + WHIP_SHAKE.seconds * 1.5)).not.toEqual({ x: 0, y: 0 })
  })

  it('kicks on enemy hits the same way as Clod hits, and a defeat as a critical', () => {
    const hit = (critical: boolean): GameEvent => ({
      kind: 'enemy-hit',
      enemyId: 'enemy-1',
      enemyKind: 'troll',
      damage: 10,
      critical,
    })
    const defeat: GameEvent = { kind: 'enemy-defeated', enemyId: 'enemy-1', enemyKind: 'troll', tokensEarned: 5 }
    expect(whipKicksForEvents([hit(false)], state, 5)[0]?.strength).toBeCloseTo(hitShakeStrength(0, false))
    expect(whipKicksForEvents([hit(true)], state, 5)[0]?.seconds).toBeCloseTo(hitShakeSeconds(true))
    expect(whipKicksForEvents([defeat], state, 5)[0]?.strength).toBeCloseTo(hitShakeStrength(0, true))
  })

  it('does not kick on swings or misses', () => {
    expect(whipKicksForEvents([{ kind: 'whip-cracked', aimAngle: 0, direction: 1 }], state, 5)).toEqual([])
  })
})

describe('whipShakeOffset', () => {
  const kick: WhipKick = { startedAt: 10, strength: 1, seconds: WHIP_SHAKE.seconds }

  it('is still with no kicks, before a kick starts, and once it is over', () => {
    expect(whipShakeOffset([], 10)).toEqual({ x: 0, y: 0 })
    expect(whipShakeOffset([kick], 9.99)).toEqual({ x: 0, y: 0 })
    expect(whipShakeOffset([kick], 10 + WHIP_SHAKE.seconds + 0.01)).toEqual({ x: 0, y: 0 })
  })

  it('never moves further than the kick strength', () => {
    for (let index = 0; index < 100; index += 1) {
      const offset = whipShakeOffset([kick], 10 + (WHIP_SHAKE.seconds * index) / 100)
      expect(Math.hypot(offset.x, offset.y)).toBeLessThanOrEqual(kick.strength * Math.SQRT2 + 1e-9)
    }
  })

  it('does not stack: several kicks at once shake no harder than the strongest one', () => {
    const time = 10 + WHIP_SHAKE.seconds / 10
    const strong: WhipKick = { startedAt: 10, strength: 2, seconds: WHIP_SHAKE.seconds }
    const weak: WhipKick = { startedAt: 10, strength: 0.5, seconds: WHIP_SHAKE.seconds }
    expect(whipShakeOffset([strong, weak], time)).toEqual(whipShakeOffset([strong], time))
    expect(whipShakeOffset([strong, strong], time)).toEqual(whipShakeOffset([strong], time))
  })

  it('is stronger for a stronger kick at the same moment', () => {
    const time = 10 + WHIP_SHAKE.seconds / 10
    const weak = whipShakeOffset([{ startedAt: 10, strength: 0.5, seconds: WHIP_SHAKE.seconds }], time)
    const strong = whipShakeOffset([{ startedAt: 10, strength: 2, seconds: WHIP_SHAKE.seconds }], time)
    expect(Math.hypot(strong.x, strong.y)).toBeGreaterThan(Math.hypot(weak.x, weak.y))
  })
})

describe('createWhipKickStore', () => {
  it('keeps kicks only while they are running', () => {
    const store = createWhipKickStore()
    store.record([clodHit(false)], state, 5)
    expect(store.live(5 + WHIP_SHAKE.seconds / 2)).toHaveLength(1)
    expect(store.live(5 + WHIP_SHAKE.seconds)).toHaveLength(0)
  })
})
