import { describe, expect, it } from 'vitest'
import { Troll } from '../core'
import type { Enemy, GameState, Vec2 } from '../core'
import { pushStep } from './enemy-push'
import { houseState, inWall, splitHouse } from './test-office'
import { DEFAULT_PHYSICS_TUNING } from './tuning'

const STEP = 1 / 60

function pushedTroll(position: Vec2, direction: Vec2, distance: number, duration: number): Enemy {
  return new Troll({
    id: 'enemy-1',
    variant: 'eta-guy',
    level: 1,
    position,
    radius: 10,
    health: 100,
    maxHealth: 100,
    secondsUntilAttack: 0,
    push: { kind: 'pushed', origin: position, direction, distance, duration, elapsed: 0 },
    activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 5 },
  })
}

/** Steps the push until it ends (or `limit` steps), returning each position it passes through. */
function runPush(enemy: Enemy, state: GameState, limit = 600): { readonly path: Vec2[]; readonly end: Enemy } {
  const path: Vec2[] = []
  let current = enemy
  for (let index = 0; index < limit && current.push.kind === 'pushed'; index += 1) {
    current = pushStep(current, state, STEP, DEFAULT_PHYSICS_TUNING)
    path.push(current.position)
  }
  return { path, end: current }
}

describe('pushStep', () => {
  it('leaves an enemy without a push where it is', () => {
    const enemy = pushedTroll({ x: 100, y: 100 }, { x: 1, y: 0 }, 10, 0.25).withPush({ kind: 'none' })
    const state = houseState(splitHouse([]))
    expect(pushStep(enemy, state, STEP, DEFAULT_PHYSICS_TUNING)).toBe(enemy)
  })

  it('moves the enemy to the push distance over the duration, then ends the push', () => {
    const state = houseState(splitHouse([]))
    const { path, end } = runPush(pushedTroll({ x: 100, y: 100 }, { x: 1, y: 0 }, 40, 0.25), state)
    expect(end.push.kind).toBe('none')
    expect(path.length).toBeGreaterThanOrEqual(15)
    expect(path.length).toBeLessThanOrEqual(16)
    expect(end.position.x).toBeCloseTo(140, 6)
    expect(end.position.y).toBeCloseTo(100, 6)
  })

  it('eases out: each step moves the enemy less than the step before', () => {
    const state = houseState(splitHouse([]))
    const { path } = runPush(pushedTroll({ x: 60, y: 100 }, { x: 1, y: 0 }, 40, 0.25), state)
    const gaps = path.map((point, index) => point.x - (path[index - 1]?.x ?? 60))
    gaps.slice(1).forEach((gap, index) => {
      expect(gap).toBeLessThanOrEqual((gaps[index] ?? Infinity) + 1e-9)
    })
  })

  it('stops at a wall and ends the push there, never inside it', () => {
    const state = houseState(splitHouse([]))
    const { end } = runPush(pushedTroll({ x: 150, y: 150 }, { x: 1, y: 0 }, 80, 0.25), state)
    expect(end.push.kind).toBe('none')
    expect(end.position.x).toBeLessThan(200)
    expect(inWall(state.office, end.position, end.radius)).toBe(false)
  })
})
