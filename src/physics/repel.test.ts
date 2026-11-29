import { describe, expect, it } from 'vitest'
import { EMPTY_SWARM_BAG, DEFAULT_WHIP_LAB, EMPTY_HOUSE, GameState, Office, Player, PortProgress, Shop, TUTORIAL_OFF, type OfficeData } from '../core'
import { createPhysicsSystem } from './physics-system'
import { DEFAULT_PHYSICS_TUNING } from './tuning'

// An office with Jayson and the drum kit tucked into the right corners, so by
// default only the walls are in the way.
function stateWithPlayer(player: Player, office: Partial<OfficeData> = {}): GameState {
  return new GameState({
    office: new Office({
      level: 1,
      bounds: { x: 0, y: 0, width: 400, height: 300 },
      lockedRooms: [],
      house: EMPTY_HOUSE,
      entrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      trollEntrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      desks: [],
      deskSpots: [],
      tv: { bounds: { x: 20, y: 0, width: 40, height: 16 } },
      jayson: { bounds: { x: 380, y: 290, width: 10, height: 10 } },
      drumKit: { bounds: { x: 380, y: 0, width: 10, height: 10 } },
      ...office,
    }),
    player,
    clods: [],
    enemies: [],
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

function playerAt(x: number, y: number, repel: Player['repel']): Player {
  return new Player({
    position: { x, y },
    radius: 10,
    facing: 'down',
    motion: 'still',
    whip: { kind: 'ready' },
    whipLevel: 0,
    repel,
    speedBoost: { kind: 'none' },
    repelCooldownSeconds: 0,
  })
}

const STEP = 1 / 60

function stepOnce(state: GameState): GameState {
  return createPhysicsSystem(DEFAULT_PHYSICS_TUNING)(state, {
    actions: [],
    stepSeconds: STEP,
    random: () => 0.5,
  }).state
}

function stepUntilSettled(state: GameState, maxSteps = 600): GameState {
  let current = state
  for (let i = 0; i < maxSteps && current.player.repel.kind === 'pushed'; i++) {
    current = stepOnce(current)
  }
  return current
}

describe('player repel (physics)', () => {
  it('slides the player out to the repel distance, away from the enemy', () => {
    const state = stateWithPlayer(
      playerAt(110, 100, { kind: 'pushed', from: { x: 100, y: 100 }, distance: 40 }),
    )
    const settled = stepUntilSettled(state)
    expect(settled.player.position.x).toBeCloseTo(140, 6)
    expect(settled.player.position.y).toBeCloseTo(100, 6)
    expect(settled.player.repel).toEqual({ kind: 'none' })
  })

  it('is not instant: the player moves only part of the way in one step', () => {
    const state = stateWithPlayer(
      playerAt(110, 100, { kind: 'pushed', from: { x: 100, y: 100 }, distance: 40 }),
    )
    const first = stepOnce(state)
    expect(first.player.position.x).toBeGreaterThan(110)
    expect(first.player.position.x).toBeLessThan(140)
    expect(first.player.repel.kind).toBe('pushed')
  })

  it('stops at a wall and ends the push there', () => {
    const state = stateWithPlayer(
      playerAt(20, 100, { kind: 'pushed', from: { x: 40, y: 100 }, distance: 40 }),
    )
    const settled = stepUntilSettled(state)
    expect(settled.player.position.x).toBe(10)
    expect(settled.player.repel).toEqual({ kind: 'none' })
  })

  it('slides through a desk', () => {
    const desk = {
      id: 'desk-1',
      bounds: { x: 120, y: 80, width: 10, height: 40 },
      seat: { x: 125, y: 130 },
    } as const
    const state = stateWithPlayer(
      playerAt(110, 100, { kind: 'pushed', from: { x: 100, y: 100 }, distance: 40 }),
      { desks: [desk] },
    )
    const settled = stepUntilSettled(state)
    expect(settled.player.position.x).toBeCloseTo(140, 6)
    expect(settled.player.repel).toEqual({ kind: 'none' })
  })

  it('slides through the drum kit', () => {
    const state = stateWithPlayer(
      playerAt(110, 100, { kind: 'pushed', from: { x: 100, y: 100 }, distance: 40 }),
      { drumKit: { bounds: { x: 130, y: 80, width: 40, height: 40 } } },
    )
    const settled = stepUntilSettled(state)
    expect(settled.player.position.x).toBeCloseTo(140, 6)
    expect(settled.player.repel).toEqual({ kind: 'none' })
  })

  it('leaves the player where it is without a push', () => {
    const state = stateWithPlayer(playerAt(110, 100, { kind: 'none' }))
    expect(stepOnce(state).player.position).toEqual({ x: 110, y: 100 })
  })
})
