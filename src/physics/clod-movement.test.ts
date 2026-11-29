import { describe, expect, it } from 'vitest'
import { EMPTY_SWARM_BAG, Clod, DEFAULT_WHIP_LAB, EMPTY_HOUSE, GameState, Office, Player, PortProgress, Shop, Troll, TUTORIAL_OFF, type Vec2 } from '../core'
import { moveFleeingClod, walkBackClod } from './clod-movement'
import { createPhysicsSystem } from './physics-system'
import { DEFAULT_PHYSICS_TUNING } from './tuning'

const STEP = 1 / 60
const tuning = DEFAULT_PHYSICS_TUNING
const BOUNDS = { x: 0, y: 0, width: 400, height: 300 }

function fleeingClod(position: Vec2, heading = 0, secondsUntilTurn = 1): Clod {
  return new Clod({
    id: 'clod-1',
    deskId: 'desk-1',
    tier: 'free',
    motivation: 0,
    activity: { kind: 'fleeing', position, heading, secondsUntilTurn },
    frenzy: { kind: 'calm' },
  })
}

function troll(position: Vec2): Troll {
  return new Troll({
    id: 'enemy-1',
    variant: 'eta-guy', level: 1,
    position,
    radius: 10,
    health: 3,
    maxHealth: 3,    push: { kind: 'none' },
    activity: { kind: 'walking', target: position, clodId: 'clod-1' },
  })
}

function makeState(clod: Clod, player: Vec2, enemies: readonly Troll[] = []): GameState {
  return new GameState({
    office: new Office({
      level: 1,
      bounds: BOUNDS,
      lockedRooms: [],
      house: EMPTY_HOUSE,
      entrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      trollEntrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      desks: [
        {
          id: 'desk-1',
          bounds: { x: 180, y: 100, width: 40, height: 30 },
          seat: { x: 200, y: 140 },
        },
      ],
      deskSpots: [],
      tv: { bounds: { x: 20, y: 0, width: 40, height: 16 } },
      jayson: { bounds: { x: 340, y: 200, width: 32, height: 32 } },
      drumKit: { bounds: { x: 340, y: 40, width: 48, height: 32 } },
    }),
    player: new Player({
      position: player,
      radius: 10,
      facing: 'down',
      motion: 'still',
      whip: { kind: 'ready' },
      whipLevel: 0,
      repel: { kind: 'none' },
      speedBoost: { kind: 'none' },
      repelCooldownSeconds: 0,
    }),
    clods: [clod],
    enemies,
    trollSchedule: { secondsUntilNext: 10, swarm: EMPTY_SWARM_BAG },
    dmcaSchedule: { secondsUntilNext: 30 },
    subagents: [],
    officeTick: { seconds: 0, share: 0 },
    recursiveSubagents: false,
    whipLab: DEFAULT_WHIP_LAB,
    tutorial: TUTORIAL_OFF,
    tokens: 0,
    tokenRemainder: 0,
    shop: new Shop({
      clodPrice: 20,
      deskPrice: 50,
      tierUpgradePrices: { free: 40, pro: 80, max: 160, ultra: 1600, mythical: 16000 },
      officeUpgrade: { kind: 'locked' },
      whipUpgrade: { kind: 'max-level' },
      unlockedOfficeLevel: 1,
    }),
    progress: new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] }),
    nextEntityNumber: 2,
  })
}

function position(clod: Clod): Vec2 {
  if (clod.activity.kind !== 'fleeing') throw new Error('not fleeing')
  return clod.activity.position
}

const noRandom = (): number => 0.5

describe('moveFleeingClod', () => {
  it('runs straight away from the player when the player is within the flee radius', () => {
    const clod = fleeingClod({ x: 200, y: 150 })
    const state = makeState(clod, { x: 150, y: 150 })
    const moved = moveFleeingClod(clod, state, STEP, noRandom, tuning)
    expect(position(moved).x).toBeGreaterThan(200)
    expect(position(moved).y).toBeCloseTo(150, 6)
    expect(position(moved).x - 200).toBeCloseTo(tuning.fleeSpeed * STEP, 6)
  })

  it('runs from the nearest troll when no player is in range', () => {
    const clod = fleeingClod({ x: 200, y: 150 })
    const state = makeState(clod, { x: 10, y: 10 }, [troll({ x: 200, y: 120 })])
    const moved = moveFleeingClod(clod, state, STEP, noRandom, tuning)
    expect(position(moved).y).toBeGreaterThan(150)
    expect(position(moved).x).toBeCloseTo(200, 6)
  })

  it('runs from the nearer threat when both are in range', () => {
    const clod = fleeingClod({ x: 200, y: 150 })
    // Player 100 to the left (out of the way), troll 20 above: the troll is nearer.
    const state = makeState(clod, { x: 100, y: 150 }, [troll({ x: 200, y: 130 })])
    const moved = moveFleeingClod(clod, state, STEP, noRandom, tuning)
    expect(position(moved).y).toBeGreaterThan(150)
  })

  it('ignores threats beyond the flee radius and roams slowly instead', () => {
    const clod = fleeingClod({ x: 200, y: 150 }, 0, 5)
    const state = makeState(clod, { x: 10, y: 10 })
    const moved = moveFleeingClod(clod, state, STEP, noRandom, tuning)
    const travelled = position(moved).x - 200
    expect(travelled).toBeCloseTo(tuning.roamSpeed * STEP, 6)
    expect(travelled).toBeLessThan(tuning.fleeSpeed * STEP)
  })

  it('picks a new roaming heading when its timer runs out, drawing random once per pick', () => {
    const clod = fleeingClod({ x: 200, y: 150 }, 0, 0)
    const state = makeState(clod, { x: 10, y: 10 })
    let draws = 0
    const counting = (): number => {
      draws += 1
      return 0.5
    }
    const moved = moveFleeingClod(clod, state, STEP, counting, tuning)
    expect(draws).toBe(2)
    expect(moved.activity.kind).toBe('fleeing')
    if (moved.activity.kind !== 'fleeing') return
    // random 0.5 gives heading pi (pointing left), and a timer in the middle of the range.
    expect(moved.activity.heading).toBeCloseTo(Math.PI, 6)
    expect(moved.activity.secondsUntilTurn).toBeCloseTo(
      tuning.roamMinSeconds + 0.5 * (tuning.roamMaxSeconds - tuning.roamMinSeconds),
      6,
    )
  })

  it('stops at a wall without bouncing, then runs along it instead of standing pinned', () => {
    // Player on the left; the Clod is up against the right wall, running straight into it.
    const clod = fleeingClod({ x: BOUNDS.width - 9, y: 150 })
    const state = makeState(clod, { x: BOUNDS.width - 80, y: 150 })
    let current = moveFleeingClod(clod, state, STEP, noRandom, tuning)
    expect(position(current)).toEqual({ x: BOUNDS.width - tuning.clodRadius, y: 150 })
    for (let i = 0; i < 30; i += 1) {
      current = moveFleeingClod(current, state, STEP, noRandom, tuning)
      const { x } = position(current)
      expect(x).toBeGreaterThanOrEqual(BOUNDS.x + tuning.clodRadius)
      expect(x).toBeCloseTo(BOUNDS.width - tuning.clodRadius, 6)
    }
    // It turned aside along the wall (never back towards the player), covering ground every step.
    expect(Math.abs(position(current).y - 150)).toBeGreaterThan(30 * tuning.fleeSpeed * STEP * 0.5)
    const heading = current.activity.kind === 'fleeing' ? current.activity.heading : Math.PI
    expect(Math.abs(heading)).toBeLessThan(Math.PI / 2)
  })

  it('runs along an inner wall it is pinned against, and never through it', () => {
    // A wall at x 300..310 between the Clod (left of it) and nothing: the player is on the left.
    const house = {
      walls: [{ axis: 'vertical' as const, at: 305, from: 50, to: 250, thickness: 8 }],
      railings: [],
      openings: [],
    }
    const clod = fleeingClod({ x: 290, y: 150 })
    const base = makeState(clod, { x: 230, y: 150 })
    const state = base.withOffice(new Office({ ...base.office, house }))
    let current = clod
    for (let i = 0; i < 60; i += 1) {
      current = moveFleeingClod(current, state, STEP, noRandom, tuning)
      expect(state.office.isClear(position(current), tuning.clodRadius)).toBe(true)
    }
    expect(position(current).x).toBeLessThan(305)
    expect(Math.abs(position(current).y - 150)).toBeGreaterThan(20)
  })

  it('leaves Clods that are not fleeing unchanged', () => {
    const working = fleeingClod({ x: 0, y: 0 }).backToWork()
    const state = makeState(working, { x: 150, y: 150 })
    expect(moveFleeingClod(working, state, STEP, noRandom, tuning)).toBe(working)
  })
})

describe('physics system with fleeing Clods', () => {
  it('moves a fleeing Clod as part of the step and leaves the rest of the state alone', () => {
    const clod = fleeingClod({ x: 200, y: 150 })
    const state = makeState(clod, { x: 150, y: 150 })
    const system = createPhysicsSystem(tuning)
    const result = system(state, { actions: [], stepSeconds: STEP, random: noRandom })
    expect(position(result.state.clods[0] ?? clod).x).toBeGreaterThan(200)
    expect(result.state.enemies).toEqual(state.enemies)
    expect(result.events).toEqual([])
  })
})

describe('walkBackClod', () => {
  const returning = (position: Vec2): Clod =>
    fleeingClod(position).startWalkingBack()

  it('walks a returning Clod towards its seat at return speed', () => {
    const clod = returning({ x: 300, y: 250 })
    const state = makeState(clod, { x: 10, y: 10 })
    const moved = walkBackClod(clod, state, STEP, tuning)
    const next = moved.activity
    if (next.kind !== 'returning') throw new Error('not returning')
    const seat = { x: 200, y: 140 }
    const before = Math.hypot(300 - seat.x, 250 - seat.y)
    const after = Math.hypot(next.position.x - seat.x, next.position.y - seat.y)
    expect(before - after).toBeCloseTo(tuning.returnSpeed * STEP, 6)
  })

  it('stops on the seat, and never overshoots it', () => {
    const clod = returning({ x: 200, y: 140 })
    const state = makeState(clod, { x: 10, y: 10 })
    expect(walkBackClod(clod, state, STEP, tuning)).toBe(clod)
    const near = returning({ x: 200, y: 139.99 })
    const landed = walkBackClod(near, makeState(near, { x: 10, y: 10 }), 1, tuning)
    expect(landed.activity).toEqual({ kind: 'returning', position: { x: 200, y: 140 } })
  })

  it('leaves Clods that are not returning unchanged', () => {
    const fleeing = fleeingClod({ x: 250, y: 200 })
    const state = makeState(fleeing, { x: 10, y: 10 })
    expect(walkBackClod(fleeing, state, STEP, tuning)).toBe(fleeing)
  })
})
