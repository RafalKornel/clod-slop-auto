import { describe, expect, it } from 'vitest'
import { Troll, DmcaAgent } from '../core'
import type { Enemy, Vec2 } from '../core'
import { makeDmcaAgent, makePlayer, makeState, withoutCriticals } from './testing'
import { pushEnemy } from './enemy-push'
import { DEFAULT_GAME_TUNING } from './tuning'
import type { EnemyTuning } from './tuning'
import { LASH_POWER, hitWhipTargets } from './whip-hits'
import { whipStats } from './whip-stats'

const body: EnemyTuning = DEFAULT_GAME_TUNING.enemies.troll[1]
const NO_SCALE = 1

function troll(position: Vec2, activity: Enemy['activity']): Troll {
  return new Troll({
    id: 'enemy-1',
    variant: 'eta-guy',
    level: 1,
    position,
    radius: 10,
    health: 100,
    maxHealth: 100,
    secondsUntilAttack: 0,
    push: { kind: 'none' },
    activity,
  })
}

describe('pushEnemy', () => {
  it('pushes the enemy straight away from the whip hit, for the tuned distance and duration', () => {
    const enemy = troll({ x: 100, y: 120 }, { kind: 'roaming', heading: 0, secondsUntilTurn: 5 })
    const pushed = pushEnemy(enemy, { x: 100, y: 140 }, body, NO_SCALE)
    expect(pushed.push).toEqual({
      kind: 'pushed',
      origin: { x: 100, y: 120 },
      direction: { x: 0, y: -1 },
      distance: body.pushDistance,
      duration: body.pushSeconds,
      elapsed: 0,
    })
    expect(pushed.activity).toEqual(enemy.activity)
  })

  it('pushes diagonally away from the hit, not only along an axis', () => {
    const enemy = troll({ x: 130, y: 100 }, { kind: 'roaming', heading: 0, secondsUntilTurn: 5 })
    const pushed = pushEnemy(enemy, { x: 100, y: 120 }, body, NO_SCALE)
    expect(pushed.push.kind).toBe('pushed')
    if (pushed.push.kind !== 'pushed') return
    // The hit is at (100, 120) and the enemy at (130, 100): a 30 by -20 offset, normalised.
    expect(pushed.push.direction.x).toBeCloseTo(30 / Math.sqrt(1300), 6)
    expect(pushed.push.direction.y).toBeCloseTo(-20 / Math.sqrt(1300), 6)
  })

  it('scales the distance by the whip level share', () => {
    const enemy = troll({ x: 100, y: 120 }, { kind: 'roaming', heading: 0, secondsUntilTurn: 5 })
    const pushed = pushEnemy(enemy, { x: 100, y: 140 }, body, 1.6)
    expect(pushed.push.kind === 'pushed' && pushed.push.distance).toBeCloseTo(body.pushDistance * 1.6, 9)
  })

  it('stops a spamming enemy spamming and sends it back to its Clod', () => {
    const enemy = troll({ x: 100, y: 120 }, { kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0.4 })
    const pushed = pushEnemy(enemy, { x: 100, y: 140 }, body, NO_SCALE)
    expect(pushed.activity).toEqual({ kind: 'walking', target: { x: 100, y: 120 }, clodId: 'clod-1' })
    expect(pushed.push.kind).toBe('pushed')
  })

  it('pushes a DMCA agent off its TV spot, and it walks back to the spot afterwards', () => {
    const agent = makeDmcaAgent({ position: { x: 100, y: 120 } })
    const dmcaBody = DEFAULT_GAME_TUNING.enemies.dmcaAgent[1]
    expect(dmcaBody.pushDistance).toBeGreaterThan(0)
    const pushed = pushEnemy(agent, { x: 100, y: 140 }, dmcaBody, NO_SCALE)
    expect(pushed).toBeInstanceOf(DmcaAgent)
    expect(pushed.push.kind).toBe('pushed')
    expect(pushed.activity).toEqual({ kind: 'walking-to-tv', target: { x: 100, y: 120 } })
  })

  it('leaves an enemy whose tuning does not push it', () => {
    const enemy = troll({ x: 100, y: 120 }, { kind: 'roaming', heading: 0, secondsUntilTurn: 5 })
    const still = { ...body, pushDistance: 0 }
    expect(pushEnemy(enemy, { x: 100, y: 140 }, still, NO_SCALE)).toBe(enemy)
  })
})

describe('a whip hit that does not defeat an enemy', () => {
  it('pushes the survivor away from the player, further at a higher whip level', () => {
    const tuning = withoutCriticals(DEFAULT_GAME_TUNING)
    const state = makeState({
      player: makePlayer({ position: { x: 100, y: 140 } }),
      enemies: [troll({ x: 100, y: 120 }, { kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0 })],
    })
    const pushedDistance = (level: number): number => {
      const hit = hitWhipTargets(state, () => true, [], whipStats(tuning, level), LASH_POWER, tuning, () => 0.5)
      const survivor = hit.state.enemyById('enemy-1')
      expect(survivor?.activity.kind).toBe('walking')
      expect(hit.hitIds).toContain('enemy-1')
      return survivor?.push.kind === 'pushed' ? survivor.push.distance : 0
    }
    const starting = pushedDistance(0)
    expect(starting).toBeCloseTo(body.pushDistance, 9)
    expect(pushedDistance(4)).toBeCloseTo(body.pushDistance * whipStats(tuning, 4).pushScale, 9)
    expect(pushedDistance(4)).toBeGreaterThan(starting)
  })

  it('removes a defeated enemy instead of pushing it', () => {
    const tuning = withoutCriticals(DEFAULT_GAME_TUNING)
    const frail = new Troll({
      id: 'enemy-1',
      variant: 'eta-guy',
      level: 1,
      position: { x: 100, y: 120 },
      radius: 10,
      health: 1,
      maxHealth: 100,
      secondsUntilAttack: 0,
      push: { kind: 'none' },
      activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 5 },
    })
    const state = makeState({ player: makePlayer({ position: { x: 100, y: 140 } }), enemies: [frail] })
    const hit = hitWhipTargets(state, () => true, [], whipStats(tuning, 1), LASH_POWER, tuning, () => 0.5)
    expect(hit.state.enemyById('enemy-1')).toBeNull()
  })
})
