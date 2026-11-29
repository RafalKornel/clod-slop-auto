import { describe, expect, it } from 'vitest'
import {
  EMPTY_SWARM_BAG,
  Clod,
  DEFAULT_WHIP_LAB,
  EMPTY_HOUSE,
  GameState,
  Office,
  Player,
  PortProgress,
  Shop,
  Subagent,
  TUTORIAL_OFF,
  type ClodId,
  type DeskId,
  type HouseLayout,
  type RandomSource,
  type SubagentId,
  type Vec2,
} from '../core'
import { moveSubagents } from './subagent-movement'
import { DEFAULT_PHYSICS_TUNING } from './tuning'

const STEP = 1 / 60
const tuning = DEFAULT_PHYSICS_TUNING
const BOUNDS = { x: 0, y: 0, width: 400, height: 300 }
const SEAT: Vec2 = { x: 200, y: 150 }

/** A random source that returns the given values in order, then 0. */
function sequence(values: readonly number[]): RandomSource {
  const queue = [...values]
  return () => queue.shift() ?? 0
}

function clod(id: ClodId, deskId: DeskId, activity: 'working' | 'fleeing'): Clod {
  const base = {
    id,
    deskId,
    tier: 'free' as const,
    motivation: 0,
    frenzy: { kind: 'calm' as const },
  }
  if (activity === 'working') return new Clod({ ...base, activity: { kind: 'working' } })
  return new Clod({
    ...base,
    activity: { kind: 'fleeing', position: SEAT, heading: 0, secondsUntilTurn: 1 },
  })
}

function subagent(
  id: SubagentId,
  position: Vec2,
  target: Vec2,
  ownerId: ClodId = 'clod-1',
): Subagent {
  return new Subagent({ id, ownerId, model: 'haiku', position, target, remainingSeconds: 10 })
}

function makeState(
  clods: readonly Clod[],
  subagents: readonly Subagent[],
  house: HouseLayout = EMPTY_HOUSE,
): GameState {
  return new GameState({
    office: new Office({
      level: 1,
      bounds: BOUNDS,
      lockedRooms: [],
      house,
      entrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      trollEntrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      desks: [{ id: 'desk-1', bounds: { x: 180, y: 130, width: 40, height: 30 }, seat: SEAT }],
      deskSpots: [],
      tv: { bounds: { x: 20, y: 0, width: 40, height: 16 } },
      jayson: { bounds: { x: 340, y: 240, width: 32, height: 32 } },
      drumKit: { bounds: { x: 340, y: 40, width: 48, height: 32 } },
    }),
    player: new Player({
      position: { x: 50, y: 250 },
      radius: 10,
      facing: 'down',
      motion: 'still',
      whip: { kind: 'ready' },
      whipLevel: 0,
      repel: { kind: 'none' },
      speedBoost: { kind: 'none' },
      repelCooldownSeconds: 0,
    }),
    clods,
    enemies: [],
    trollSchedule: { secondsUntilNext: 10, swarm: EMPTY_SWARM_BAG },
    dmcaSchedule: { secondsUntilNext: 30 },
    subagents,
    officeTick: { seconds: 0, share: 0 },
    recursiveSubagents: false,
    whipLab: DEFAULT_WHIP_LAB,
    tutorial: TUTORIAL_OFF,
    tokens: 0,
    tokenRemainder: 0,
    shop: new Shop({
      clodPrice: 10,
      deskPrice: 30,
      tierUpgradePrices: { free: 20, pro: 40, max: 80, ultra: 800, mythical: 8000 },
      officeUpgrade: { kind: 'locked' },
      whipUpgrade: { kind: 'available', price: 40, unlocks: 'none' },
      unlockedOfficeLevel: 1,
    }),
    progress: new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] }),
    nextEntityNumber: 1,
  })
}

const working = clod('clod-1', 'desk-1', 'working')

describe('moveSubagents', () => {
  it('picks a new target at a random angle and distance from the seat on arrival', () => {
    // Angle 0 (+x), radius = 40 + 0.5 * 80 = 80.
    const state = makeState([working], [subagent('subagent-1', SEAT, SEAT)])
    const [moved] = moveSubagents(state, STEP, sequence([0, 0.5]), tuning)
    expect(moved?.target.x).toBeCloseTo(SEAT.x + 80)
    expect(moved?.target.y).toBeCloseTo(SEAT.y)
  })

  it('draws the angle before the radius', () => {
    // Angle 0.25 * 2PI = PI/2 (+y), radius = 40 + 0 = 40.
    const state = makeState([working], [subagent('subagent-1', SEAT, SEAT)])
    const [moved] = moveSubagents(state, STEP, sequence([0.25, 0]), tuning)
    expect(moved?.target.x).toBeCloseTo(SEAT.x)
    expect(moved?.target.y).toBeCloseTo(SEAT.y + 40)
  })

  it('keeps its target while it is still far from it', () => {
    const target = { x: 300, y: 150 }
    const state = makeState([working], [subagent('subagent-1', SEAT, target)])
    const [moved] = moveSubagents(state, STEP, sequence([]), tuning)
    expect(moved?.target).toEqual(target)
  })

  it('walks at subagentSpeed while the owner works', () => {
    const state = makeState([working], [subagent('subagent-1', SEAT, { x: 300, y: 150 })])
    const [moved] = moveSubagents(state, STEP, sequence([]), tuning)
    expect(moved?.position.x).toBeCloseTo(SEAT.x + tuning.subagentSpeed * STEP)
    expect(moved?.position.y).toBeCloseTo(SEAT.y)
  })

  it('walks at subagentHurrySpeed while the owner is not working', () => {
    const fleeing = clod('clod-1', 'desk-1', 'fleeing')
    const state = makeState([fleeing], [subagent('subagent-1', SEAT, { x: 300, y: 150 })])
    const [moved] = moveSubagents(state, STEP, sequence([]), tuning)
    expect(moved?.position.x).toBeCloseTo(SEAT.x + tuning.subagentHurrySpeed * STEP)
  })

  it('clamps a picked target inside the office bounds, minus its radius', () => {
    // Seat at x 200: angle 0 (+x) and a radius of ~240 would reach x 440, past the right wall.
    const state = makeState([working], [subagent('subagent-1', SEAT, SEAT)])
    const [moved] = moveSubagents(state, STEP, sequence([0, 1 - 1e-9]), {
      ...tuning,
      subagentWanderMaxDistance: 240,
    })
    expect(moved?.target.x).toBeCloseTo(BOUNDS.x + BOUNDS.width - tuning.subagentRadius)
    expect(moved?.target.y).toBeCloseTo(SEAT.y)
  })

  it('stops a picked target short of a wall, on the seat side', () => {
    // A wall at x 250 (post caps from 245): angle 0 (+x) and radius 80 would reach x 280, behind it.
    const house: HouseLayout = {
      walls: [{ axis: 'vertical', at: 250, from: 0, to: 300, thickness: 8 }],
      railings: [],
      openings: [],
    }
    const state = makeState([working], [subagent('subagent-1', SEAT, SEAT)], house)
    const [moved] = moveSubagents(state, STEP, sequence([0, 0.5]), tuning)
    const target = moved?.target ?? SEAT
    expect(target.y).toBeCloseTo(SEAT.y)
    expect(target.x).toBeLessThanOrEqual(245 - tuning.subagentRadius)
    expect(target.x).toBeGreaterThan(245 - tuning.subagentRadius - 2)
    expect(state.office.isClear(target, tuning.subagentRadius)).toBe(true)
  })

  it('keeps the body inside the office bounds while walking', () => {
    const edge: Vec2 = { x: 6, y: 150 }
    const state = makeState([working], [subagent('subagent-1', edge, { x: -100, y: 150 })])
    const [moved] = moveSubagents(state, STEP, sequence([]), tuning)
    expect(moved?.position.x).toBeGreaterThanOrEqual(BOUNDS.x + tuning.subagentRadius)
  })

  it('pushes apart overlapping subagents, each by at most subagentSpeed per step', () => {
    const a = subagent('subagent-1', { x: 100, y: 100 }, { x: 100, y: 150 })
    const b = subagent('subagent-2', { x: 105, y: 100 }, { x: 105, y: 150 })
    const state = makeState([working], [a, b])
    const [first, second] = moveSubagents(state, STEP, sequence([]), tuning)
    // Both walk 80/60 down. The overlap is 13, so each would take 6.5. The cap is 80/60.
    const cap = tuning.subagentSpeed * STEP
    expect(first?.position.x).toBeCloseTo(100 - cap)
    expect(second?.position.x).toBeCloseTo(105 + cap)
  })

  it('separates subagents at exactly the same point by index, without random', () => {
    const a = subagent('subagent-1', { x: 100, y: 100 }, { x: 100, y: 150 })
    const b = subagent('subagent-2', { x: 100, y: 100 }, { x: 100, y: 150 })
    const state = makeState([working], [a, b])
    const [first, second] = moveSubagents(state, STEP, sequence([]), tuning)
    expect(first?.position.x).toBeLessThan(100)
    expect(second?.position.x).toBeGreaterThan(100)
  })

  it('does not push subagents that are at least subagentSeparation apart', () => {
    const a = subagent('subagent-1', { x: 100, y: 100 }, { x: 100, y: 150 })
    const b = subagent('subagent-2', { x: 150, y: 100 }, { x: 150, y: 150 })
    const state = makeState([working], [a, b])
    const [first, second] = moveSubagents(state, STEP, sequence([]), tuning)
    expect(first?.position.x).toBeCloseTo(100)
    expect(second?.position.x).toBeCloseTo(150)
  })

  it('leaves a subagent unchanged when its owner is missing', () => {
    const orphan = subagent('subagent-1', { x: 100, y: 100 }, { x: 300, y: 150 }, 'clod-9')
    const state = makeState([working], [orphan])
    const [result] = moveSubagents(state, STEP, sequence([]), tuning)
    expect(result).toBe(orphan)
  })

  it('leaves a subagent unchanged when its owner has no desk', () => {
    const lostDesk = clod('clod-2', 'desk-9', 'working')
    const lost = subagent('subagent-1', { x: 100, y: 100 }, { x: 300, y: 150 }, 'clod-2')
    const state = makeState([working, lostDesk], [lost])
    const [result] = moveSubagents(state, STEP, sequence([]), tuning)
    expect(result).toBe(lost)
  })

  it('draws no random values while walking to a target it has not reached', () => {
    const state = makeState([working], [subagent('subagent-1', SEAT, { x: 300, y: 150 })])
    const failing: RandomSource = () => {
      throw new Error('random must not be used here')
    }
    expect(() => moveSubagents(state, STEP, failing, tuning)).not.toThrow()
  })
})
