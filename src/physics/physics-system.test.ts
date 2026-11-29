import { describe, expect, it } from 'vitest'
import { EMPTY_SWARM_BAG, DEFAULT_WHIP_LAB, DmcaAgent, EMPTY_HOUSE, GameState, Office, Player, PortProgress, Shop, Troll, TUTORIAL_OFF, type Enemy, type GameAction } from '../core'
import { createPhysicsSystem } from './physics-system'
import { DEFAULT_PHYSICS_TUNING } from './tuning'

const STEP = 1 / 60

function makeState(
  x: number,
  y: number,
  enemies: readonly Enemy[] = [],
): GameState {
  return new GameState({
    office: new Office({
      level: 1,
      bounds: { x: 0, y: 0, width: 400, height: 300 },
      lockedRooms: [],
      house: EMPTY_HOUSE,
      entrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      trollEntrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      desks: [
        {
          id: 'desk-1',
          bounds: { x: 100, y: 100, width: 64, height: 32 },
          seat: { x: 132, y: 140 },
        },
      ],
      deskSpots: [],
      tv: { bounds: { x: 20, y: 0, width: 40, height: 16 } },
      jayson: { bounds: { x: 340, y: 200, width: 32, height: 32 } },
      drumKit: { bounds: { x: 340, y: 40, width: 48, height: 32 } },
    }),
    player: new Player({
      position: { x, y },
      radius: 10,
      facing: 'down',
      motion: 'still',
      whip: { kind: 'ready' },
      whipLevel: 0,
      repel: { kind: 'none' },
      speedBoost: { kind: 'none' },
      repelCooldownSeconds: 0,
    }),
    clods: [],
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

function run(
  state: GameState,
  actions: readonly GameAction[],
  steps: number,
): GameState {
  const system = createPhysicsSystem(DEFAULT_PHYSICS_TUNING)
  let current = state
  for (let i = 0; i < steps; i += 1) {
    current = system(current, {
      actions,
      stepSeconds: STEP,
      random: () => 0,
    }).state
  }
  return current
}

const move = (x: number, y: number): GameAction => ({
  kind: 'move',
  direction: { x, y },
})

describe('player movement', () => {
  it('stands still without move actions', () => {
    const next = run(makeState(50, 50), [], 5)
    expect(next.player.position).toEqual({ x: 50, y: 50 })
    expect(next.player.motion).toBe('still')
  })

  it('moves at player speed and faces that way', () => {
    const next = run(makeState(50, 50), [move(1, 0)], 60)
    expect(next.player.position.x).toBeCloseTo(
      50 + DEFAULT_PHYSICS_TUNING.playerSpeed,
    )
    expect(next.player.facing).toBe('right')
    expect(next.player.motion).toBe('walking')
  })

  it('does not move faster diagonally', () => {
    const next = run(makeState(250, 50), [move(1, 1)], 30)
    const travelled = Math.hypot(
      next.player.position.x - 250,
      next.player.position.y - 50,
    )
    expect(travelled).toBeCloseTo(DEFAULT_PHYSICS_TUNING.playerSpeed / 2)
  })

  it('moves faster while the speed boost multiplies walking speed', () => {
    const base = makeState(50, 50)
    const boosted = base.withPlayer(
      base.player.withSpeedBoost({ kind: 'boosted', stacks: 2, multiplier: 1.5, secondsLeft: 1 }),
    )
    const next = run(boosted, [move(1, 0)], 60)
    expect(next.player.position.x).toBeCloseTo(50 + DEFAULT_PHYSICS_TUNING.playerSpeed * 1.5)
  })

  it('keeps facing when stopping', () => {
    const next = run(run(makeState(50, 50), [move(0, -1)], 3), [], 1)
    expect(next.player.facing).toBe('up')
    expect(next.player.motion).toBe('still')
  })

  it('cancels opposite move actions', () => {
    const next = run(makeState(50, 50), [move(1, 0), move(-1, 0)], 5)
    expect(next.player.position).toEqual({ x: 50, y: 50 })
    expect(next.player.motion).toBe('still')
  })

  it('stops at walls with the whole body inside', () => {
    const next = run(makeState(50, 50), [move(-1, 0)], 120)
    expect(next.player.position.x).toBe(10)
  })

  it('walks through a desk', () => {
    // Heading down along x=130, across the desk spanning y 100..132.
    const next = run(makeState(130, 50), [move(0, 1)], 60)
    expect(next.player.position.x).toBeCloseTo(130)
    expect(next.player.position.y).toBeCloseTo(50 + DEFAULT_PHYSICS_TUNING.playerSpeed)
  })

  it('is not pushed out of a desk it starts inside', () => {
    const next = run(makeState(130, 110), [], 1)
    expect(next.player.position).toEqual({ x: 130, y: 110 })
  })

  it('does not change other state or emit events', () => {
    const start = makeState(50, 50)
    const result = createPhysicsSystem(DEFAULT_PHYSICS_TUNING)(start, {
      actions: [move(1, 0)],
      stepSeconds: STEP,
      random: () => 0,
    })
    expect(result.events).toEqual([])
    expect(result.state.office).toBe(start.office)
    expect(result.state.player.whip).toBe(start.player.whip)
    expect(start.player.position).toEqual({ x: 50, y: 50 })
  })
})

describe('drum kit', () => {
  it('does not block the player', () => {
    // Heading right along y=56 from x=250, through the drum kit at x=340, to the wall.
    const next = run(makeState(250, 56), [move(1, 0)], 120)
    expect(next.player.position.x).toBeCloseTo(400 - next.player.radius)
  })
})

describe('Jayson', () => {
  it('does not block the player', () => {
    // Heading right along y=216 from x=250, through Jayson at x 340..372, to the wall.
    const next = run(makeState(250, 216), [move(1, 0)], 120)
    expect(next.player.position.x).toBeCloseTo(400 - next.player.radius)
  })
})

describe('troll movement', () => {
  const makeTroll = (activity: Troll['activity']): Troll =>
    new Troll({
      id: 'enemy-1',
      variant: 'eta-guy', level: 1,
      position: { x: 300, y: 250 },
      radius: 10,
      health: 3,
      maxHealth: 3,      push: { kind: 'none' },
      activity,
    })
  const walkingTo = (x: number, y: number): Troll =>
    makeTroll({ kind: 'walking', target: { x, y }, clodId: 'clod-1' })

  it('walks toward its target', () => {
    const next = run(makeState(50, 50, [walkingTo(300, 150)]), [], 60)
    expect(next.enemies[0]?.position.y).toBeCloseTo(
      250 - DEFAULT_PHYSICS_TUNING.enemySpeed,
    )
  })

  it('stops at the target without overshooting', () => {
    const next = run(makeState(50, 50, [walkingTo(300, 240)]), [], 10)
    expect(next.enemies[0]?.position.y).toBeGreaterThanOrEqual(238)
    expect(next.enemies[0]?.position.y).toBeLessThan(242)
  })

  it('does not move a spamming troll', () => {
    const spamming = makeTroll({ kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0 })
    const next = run(makeState(50, 50, [spamming]), [], 10)
    expect(next.enemies[0]?.position).toEqual({ x: 300, y: 250 })
  })

  it('leaves the activity to the game module', () => {
    const next = run(makeState(50, 50, [walkingTo(300, 240)]), [], 10)
    expect(next.enemies[0]?.activity.kind).toBe('walking')
  })

  it('roams a troll with no Clod at roam speed, keeping its heading until the timer runs out', () => {
    const roaming = makeTroll({ kind: 'roaming', heading: 0, secondsUntilTurn: 5 })
    const next = run(makeState(50, 50, [roaming]), [], 60)
    const moved = next.enemies[0]
    expect(moved?.position.y).toBeCloseTo(250)
    expect(moved?.position.x).toBeCloseTo(300 + DEFAULT_PHYSICS_TUNING.roamSpeed, 0)
    expect(moved?.activity).toMatchObject({ kind: 'roaming', heading: 0 })
  })

  it('does not move a troll that is spamming, even with a roaming sibling', () => {
    const spamming = makeTroll({ kind: 'spamming', clodId: 'clod-1', secondsUntilHit: 0 })
    const roaming = new Troll({
      id: 'enemy-2',
      variant: 'eta-guy', level: 1,
      position: { x: 100, y: 200 },
      radius: 10,
      health: 3,
      maxHealth: 3,      push: { kind: 'none' },
      activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 5 },
    })
    const next = run(makeState(50, 50, [spamming, roaming]), [], 10)
    expect(next.enemies[0]?.position).toEqual({ x: 300, y: 250 })
    expect(next.enemies[1]?.position.x).toBeGreaterThan(100)
  })

  it('can walk through a desk to reach it', () => {
    const troll = walkingTo(132, 116).movedTo({ x: 132, y: 60 })
    const next = run(makeState(300, 250, [troll]), [], 120)
    expect(next.enemies[0]?.position.y).toBeGreaterThan(113)
  })
})

describe('DMCA agent movement', () => {
  function stepAgent(activity: DmcaAgent['activity']) {
    const agent = new DmcaAgent({
      id: 'enemy-1',
      position: { x: 100, y: 200 },
      radius: 11,
      level: 1,
      health: 200,
      maxHealth: 200,
      activity,      push: { kind: 'none' },
      stealTick: { seconds: 0, share: 0 },
    })
    const system = createPhysicsSystem(DEFAULT_PHYSICS_TUNING)
    return system(makeState(20, 280, [agent]), { actions: [], stepSeconds: 1, random: () => 0 })
      .state.enemies[0]
  }

  it('walks to its TV spot at its own speed', () => {
    const moved = stepAgent({ kind: 'walking-to-tv', target: { x: 300, y: 200 } })
    expect(moved?.position.x).toBeCloseTo(100 + DEFAULT_PHYSICS_TUNING.dmcaAgentSpeed)
    expect(moved?.position.y).toBe(200)
  })

  it('stands still at the TV', () => {
    expect(stepAgent({ kind: 'at-tv' })?.position).toEqual({ x: 100, y: 200 })
  })
})

describe('a troll on the boat', () => {
  it('walks straight down onto the floor, past any push, then on to its target', () => {
    const troll = new Troll({
      id: 'enemy-1',
      variant: 'eta-guy',
      level: 1,
      position: { x: 250, y: -32 },
      radius: 10,
      health: 100,
      maxHealth: 100,
      push: { kind: 'none' },
      activity: { kind: 'walking', target: { x: 100, y: 100 }, clodId: 'clod-1' },
    })
    const start = makeState(300, 250, [troll])
    const first = run(start, [], 1).enemies[0]
    expect(first?.position.x).toBe(250)
    expect(first?.position.y).toBeCloseTo(-32 + DEFAULT_PHYSICS_TUNING.enemySpeed * STEP)
    const arrived = run(start, [], 900).enemies[0]
    expect(Math.hypot((arrived?.position.x ?? 0) - 100, (arrived?.position.y ?? 0) - 100)).toBeLessThan(2)
  })
})
