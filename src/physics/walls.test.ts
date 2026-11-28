import { describe, expect, it } from 'vitest'
import { Clod, DmcaAgent, Subagent, Troll, distance } from '../core'
import type { Enemy, GameAction, GameState, Vec2 } from '../core'
import { createPhysicsSystem } from './physics-system'
import { houseState, inWall, splitHouse } from './test-office'
import { DEFAULT_PHYSICS_TUNING } from './tuning'

const STEP = 1 / 60
const system = createPhysicsSystem(DEFAULT_PHYSICS_TUNING)

function run(state: GameState, steps: number, actions: readonly GameAction[] = [], check?: (state: GameState) => void): GameState {
  let current = state
  for (let index = 0; index < steps; index += 1) {
    current = system(current, { actions, stepSeconds: STEP, random: () => 0.25 }).state
    check?.(current)
  }
  return current
}

function troll(position: Vec2, activity: Enemy['activity'], radius = 10): Troll {
  return new Troll({
    id: 'enemy-1',
    variant: 'eta-guy',
    level: 1,
    position,
    radius,
    health: 100,
    maxHealth: 100,
    secondsUntilAttack: 0,
    push: { kind: 'none' },
    activity,
  })
}

/** Within the distance at which physics stops walking an enemy. */
function arrived(enemy: Enemy | undefined, target: Vec2): boolean {
  return enemy !== undefined && distance(enemy.position, target) <= DEFAULT_PHYSICS_TUNING.arrivalDistance
}

function noBodyInWall(state: GameState): void {
  const { office, player } = state
  expect(inWall(office, player.position, player.radius)).toBe(false)
  for (const enemy of state.enemies) expect(inWall(office, enemy.position, enemy.radius)).toBe(false)
  for (const clod of state.clods) {
    const seat = office.seatOf(clod)
    if (seat !== null && clod.isOffSeat) {
      expect(inWall(office, clod.positionAt(seat), DEFAULT_PHYSICS_TUNING.clodRadius)).toBe(false)
    }
  }
  for (const subagent of state.subagents) {
    expect(inWall(office, subagent.position, DEFAULT_PHYSICS_TUNING.subagentRadius)).toBe(false)
  }
}

describe('walls', () => {
  it('stop the player at the wall face, post caps included', () => {
    const next = run(houseState(splitHouse(), { player: { x: 150, y: 50 } }), 60, [
      { kind: 'move', direction: { x: 1, y: 0 } },
    ])
    expect(next.player.position.x).toBeCloseTo(195 - 10)
  })

  it('let the player through the door', () => {
    const next = run(houseState(splitHouse(), { player: { x: 150, y: 160 } }), 60, [
      { kind: 'move', direction: { x: 1, y: 0 } },
    ], noBodyInWall)
    expect(next.player.position.x).toBeGreaterThan(250)
  })

  it('stop a roaming troll, which slides along without passing', () => {
    const roaming = troll({ x: 150, y: 50 }, { kind: 'roaming', heading: 0, secondsUntilTurn: 30 })
    const next = run(houseState(splitHouse(), { enemies: [roaming] }), 600, [], noBodyInWall)
    expect(next.enemies[0]?.position.x).toBeCloseTo(195 - 10)
  })

  it('stop a fleeing Clod running from the player', () => {
    const clod = new Clod({
      id: 'clod-1',
      deskId: 'desk-1',
      tier: 'free',
      motivation: 0,
      activity: { kind: 'fleeing', position: { x: 170, y: 40 }, heading: 0, secondsUntilTurn: 5 },
      frenzy: { kind: 'calm' },
    })
    const next = run(houseState(splitHouse(), { player: { x: 120, y: 40 }, clods: [clod] }), 20, [], noBodyInWall)
    const fled = next.clods[0]
    expect(fled?.activity.kind === 'fleeing' && fled.activity.position.x).toBeCloseTo(195 - 8)
    // Pinned against the wall, it runs along it (here down towards the door) instead of standing still.
    expect(fled?.activity.kind === 'fleeing' && fled.activity.position.y).toBeGreaterThan(45)
  })

  it('keep subagents pushed apart on their own side', () => {
    const at = { x: 192 - DEFAULT_PHYSICS_TUNING.subagentRadius, y: 40 }
    const owner = new Clod({
      id: 'clod-1',
      deskId: 'desk-1',
      tier: 'free',
      motivation: 1,
      activity: { kind: 'working' },
      frenzy: { kind: 'calm' },
    })
    const pair = ['subagent-1', 'subagent-2'].map(
      (id) => new Subagent({ id: id === 'subagent-1' ? 'subagent-1' : 'subagent-2', ownerId: 'clod-1', model: 'haiku', position: at, target: at, remainingSeconds: 10 }),
    )
    // The owner's seat (300, 60) is across the wall: they walk round through the door.
    const next = run(houseState(splitHouse(), { clods: [owner], subagents: pair }), 600, [], noBodyInWall)
    for (const subagent of next.subagents) expect(subagent.position.x).toBeGreaterThan(205)
  })

  it('stop a push on the player', () => {
    const state = houseState(splitHouse(), { player: { x: 170, y: 40 } })
    const pushed = state.withPlayer(state.player.withRepel({ kind: 'pushed', from: { x: 120, y: 40 }, distance: 120 }))
    const next = run(pushed, 30, [], noBodyInWall)
    expect(next.player.position.x).toBeCloseTo(185)
    expect(next.player.repel.kind).toBe('none')
  })
})

describe('chasing across a wall', () => {
  it('walks a troll through the door to the spot beside its Clod, never into the wall', () => {
    // The Clod sits at (300, 60), right of the wall; the troll starts left of it.
    const target = { x: 280, y: 60 }
    const chaser = troll({ x: 120, y: 40 }, { kind: 'walking', target, clodId: 'clod-1' })
    let crossedAt = -1
    const next = run(houseState(splitHouse(), { enemies: [chaser] }), 60 * 10, [], (state) => {
      noBodyInWall(state)
      const [enemy] = state.enemies
      if (crossedAt < 0 && enemy !== undefined && enemy.position.x > 200) crossedAt = enemy.position.y
    })
    expect(arrived(next.enemies[0], target)).toBe(true)
    expect(crossedAt).toBeGreaterThan(125)
    expect(crossedAt).toBeLessThan(195)
  })

  it('gets the largest troll and a DMCA agent through the door too', () => {
    const huge = troll({ x: 100, y: 260 }, { kind: 'walking', target: { x: 320, y: 40 }, clodId: 'clod-1' }, 26)
    const agent = new DmcaAgent({
      id: 'enemy-2',
      level: 4,
      position: { x: 330, y: 260 },
      radius: 17,
      health: 200,
      maxHealth: 200,
      secondsUntilAttack: 0,
      push: { kind: 'none' },
      activity: { kind: 'walking-to-tv', target: { x: 90, y: 30 } },
      stealTick: { seconds: 0, share: 0 },
    })
    const next = run(houseState(splitHouse(), { enemies: [huge, agent] }), 60 * 12, [], noBodyInWall)
    expect(arrived(next.enemies[0], { x: 320, y: 40 })).toBe(true)
    expect(arrived(next.enemies[1], { x: 90, y: 30 })).toBe(true)
  })

  it('walks a returning Clod back to its seat round the wall', () => {
    const clod = new Clod({
      id: 'clod-1',
      deskId: 'desk-1',
      tier: 'free',
      motivation: 1,
      activity: { kind: 'returning', position: { x: 60, y: 60 } },
      frenzy: { kind: 'calm' },
    })
    const next = run(houseState(splitHouse(), { player: { x: 50, y: 280 }, clods: [clod] }), 60 * 12, [], noBodyInWall)
    expect(next.clods[0]?.activity).toEqual({ kind: 'returning', position: { x: 300, y: 60 } })
  })
})
