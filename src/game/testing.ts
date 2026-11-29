import {
  EMPTY_SWARM_BAG,
  Clod,
  DEFAULT_WHIP_LAB,
  DmcaAgent,
  EMPTY_HOUSE,
  GameState,
  Office,
  Player,
  PortProgress,
  Shop,
  Subagent,
  TUTORIAL_OFF,
} from '../core'
import type { GameEvent } from '../core'
import type {
  ClodData,
  DeskId,
  DmcaAgentData,
  GameStateData,
  PlayerData,
  ShopData,
  StepInput,
  SubagentData,
} from '../core'
import type { OfficeLevels, SpotPlace } from './office-levels'
import type { CriticalChance, GameTuning } from './tuning'

/** Builders for tests only. */
export function makeClod(overrides: Partial<ClodData> = {}): Clod {
  return new Clod({
    id: 'clod-1',
    deskId: 'desk-1',
    tier: 'free',
    motivation: 1,
    activity: { kind: 'working' },
    frenzy: { kind: 'calm' },
    ...overrides,
  })
}

export function makeSubagent(overrides: Partial<SubagentData> = {}): Subagent {
  return new Subagent({
    id: 'subagent-1',
    ownerId: 'clod-1',
    model: 'haiku',
    position: { x: 100, y: 100 },
    target: { x: 100, y: 100 },
    remainingSeconds: 3,
    ...overrides,
  })
}

/** A DMCA agent standing on the left of `makeState`'s TV. */
export function makeDmcaAgent(overrides: Partial<DmcaAgentData> = {}): DmcaAgent {
  return new DmcaAgent({
    id: 'enemy-1',
    position: { x: 285, y: 40 },
    radius: 11,
    level: 1,
    health: 200,
    maxHealth: 200,
    activity: { kind: 'at-tv' },    push: { kind: 'none' },
    stealTick: { seconds: 0, share: 0 },
    ...overrides,
  })
}

function makeDesk(n: number, x: number) {
  const id: DeskId = `desk-${n}`
  return {
    id,
    bounds: { x: x - 16, y: 80, width: 32, height: 32 },
    seat: { x, y: 100 },
  }
}

export function makeShop(overrides: Partial<ShopData> = {}): Shop {
  return new Shop({
    clodPrice: 20,
    deskPrice: 50,
    tierUpgradePrices: { free: 40, pro: 80, max: 160, ultra: 320, mythical: 640 },
    officeUpgrade: { kind: 'locked' },
    whipUpgrade: { kind: 'available', price: 40, unlocks: 'none' },
    unlockedOfficeLevel: 1,
    ...overrides,
  })
}

/** Player at (100, 140) facing up, so the whip lands on desk 1's seat at (100, 100)... within reach. */
export function makePlayer(overrides: Partial<PlayerData> = {}): Player {
  return new Player({
    position: { x: 100, y: 140 },
    radius: 10,
    facing: 'up',
    motion: 'still',
    whip: { kind: 'ready' },
    whipLevel: 0,
    repel: { kind: 'none' },
    repelCooldownSeconds: 0,
    speedBoost: { kind: 'none' },
    ...overrides,
  })
}

/** Default state from `makePlayer`, the desks, and one Clod. Overrides replace whole fields. */
export function makeState(overrides: Partial<GameStateData> = {}): GameState {
  return new GameState({
    office: new Office({
      level: 1,
      bounds: { x: 0, y: 0, width: 400, height: 300 },
      lockedRooms: [],
      house: EMPTY_HOUSE,
      entrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      trollEntrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      desks: [makeDesk(1, 100), makeDesk(2, 200)],
      deskSpots: [],
      tv: { bounds: { x: 300, y: 20, width: 40, height: 20 } },
      jayson: { bounds: { x: 330, y: 80, width: 32, height: 32 } },
      drumKit: { bounds: { x: 330, y: 200, width: 48, height: 32 } },
    }),
    player: makePlayer(),
    clods: [makeClod()],
    enemies: [],
    trollSchedule: { secondsUntilNext: 30, swarm: EMPTY_SWARM_BAG },
    dmcaSchedule: { secondsUntilNext: 30 },
    subagents: [],
    officeTick: { seconds: 0, share: 0 },
    recursiveSubagents: false,
    whipLab: DEFAULT_WHIP_LAB,
    tutorial: TUTORIAL_OFF,
    tokens: 0,
    tokenRemainder: 0,
    shop: makeShop(),
    progress: new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] }),
    nextEntityNumber: 2,
    ...overrides,
  })
}

/**
 * `tuning` with every critical chance at 0, so a fixed random draw never makes a critical.
 * For tests that check the plain values (the spread) under a fixed roll.
 */
export function withoutCriticals(tuning: GameTuning): GameTuning {
  const { critical } = tuning
  const never = (rule: CriticalChance): CriticalChance => ({ ...rule, chance: 0 })
  return {
    ...tuning,
    critical: {
      ...critical,
      clodTokens: never(critical.clodTokens),
      clodMotivation: never(critical.clodMotivation),
      enemyDamage: never(critical.enemyDamage),
      progress: never(critical.progress),
      trollDrain: never(critical.trollDrain),
    },
  }
}

export function makeInput(overrides: Partial<StepInput> = {}): StepInput {
  return { actions: [], stepSeconds: 1 / 60, random: () => 0.5, ...overrides }
}

function makeSpot(centerX: number, top: number): SpotPlace {
  return {
    bounds: { x: centerX - 16, y: top, width: 32, height: 32 },
    seat: { x: centerX, y: top + 16 },
    gate: { kind: 'none' },
  }
}

/** Three levels matching `makeState`'s room (400x300): level 1 adds no spots. */
export const TEST_OFFICE_LEVELS: OfficeLevels = [
  {
    bounds: { x: 0, y: 0, width: 400, height: 300 },
    lockedRooms: [],
    entrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
    trollEntrances: [{ at: { x: 200, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
    newDesks: [],
    newSpots: [],
  },
  {
    bounds: { x: 0, y: 0, width: 400, height: 400 },
    lockedRooms: [],
    entrances: [{ at: { x: 200, y: 390 }, area: { x: 0, y: 0, width: 400, height: 400 } }],
    trollEntrances: [{ at: { x: 200, y: 390 }, area: { x: 0, y: 0, width: 400, height: 400 } }],
    newDesks: [],
    newSpots: [makeSpot(100, 200), makeSpot(200, 200)],
  },
  {
    bounds: { x: 0, y: 0, width: 500, height: 400 },
    lockedRooms: [],
    entrances: [{ at: { x: 250, y: 390 }, area: { x: 0, y: 0, width: 500, height: 400 } }],
    trollEntrances: [{ at: { x: 250, y: 390 }, area: { x: 0, y: 0, width: 500, height: 400 } }],
    newDesks: [],
    newSpots: [makeSpot(400, 200)],
  },
]

/**
 * The events without the tick events (the office's progress and each Clod's steady income), for tests
 * that check the other events. Those two are checked on their own in their rules' tests.
 */
export function withoutTickEvents(events: readonly GameEvent[]): GameEvent[] {
  return events.filter(
    (event) =>
      event.kind !== 'office-progressed' &&
      event.kind !== 'clod-income',
  )
}
