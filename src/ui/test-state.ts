import { EMPTY_SWARM_BAG, Clod, DEFAULT_WHIP_LAB, EMPTY_HOUSE, GameState, Office, Player, PortProgress, Shop, TUTORIAL_OFF } from '../core'
import type { ClodId, DeskId, DeskSpotId, GameStateData, Vec2 } from '../core'

export type Where =
  | 'clod'
  | 'empty-desk'
  | 'desk-spot'
  | 'jayson'
  | 'tv'
  | 'drum-kit'

const CENTRES: Readonly<Record<Where, Vec2>> = {
  clod: { x: 10, y: 10 },
  'empty-desk': { x: 110, y: 10 },
  'desk-spot': { x: 210, y: 10 },
  jayson: { x: 310, y: 10 },
  tv: { x: 410, y: 10 },
  'drum-kit': { x: 510, y: 10 },
}

function box(x: number) {
  return { x, y: 0, width: 20, height: 20 }
}

/** Test fixture: one object of each kind, 100 apart. The player stands on `where`. */
export function makeState(where: Where, overrides: Partial<GameStateData>): GameState {
  const deskId = (i: number): DeskId => `desk-${i}`
  const clodId: ClodId = 'clod-0'
  const spotId: DeskSpotId = 'spot-0'
  const base: GameStateData = {
    office: new Office({
      level: 1,
      bounds: { x: 0, y: 0, width: 600, height: 100 },
      lockedRooms: [],
      house: EMPTY_HOUSE,
      entrances: [{ at: { x: 0, y: 0 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      trollEntrances: [{ at: { x: 0, y: 0 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      desks: [
        { id: deskId(0), bounds: box(0), seat: { x: 0, y: 0 } },
        { id: deskId(1), bounds: box(100), seat: { x: 0, y: 0 } },
      ],
      deskSpots: [{ id: spotId, bounds: box(200), seat: { x: 0, y: 0 }, gate: { kind: 'none' } }],
      tv: { bounds: box(400) },
      jayson: { bounds: box(300) },
      drumKit: { bounds: box(500) },
    }),
    player: new Player({
      position: CENTRES[where],
      radius: 8,
      facing: 'down',
      motion: 'still',
      whip: { kind: 'ready' },
      whipLevel: 0,
      repel: { kind: 'none' },
      speedBoost: { kind: 'none' },
      repelCooldownSeconds: 0,
    }),
    clods: [
      new Clod({
        id: clodId,
        deskId: deskId(0),
        tier: 'free',
        motivation: 1,
        activity: { kind: 'working' },
        frenzy: { kind: 'calm' },
      }),
    ],
    enemies: [],
    trollSchedule: { secondsUntilNext: 10, swarm: EMPTY_SWARM_BAG },
    dmcaSchedule: { secondsUntilNext: 30 },
    subagents: [],
    officeTick: { seconds: 0, share: 0 },
    recursiveSubagents: false,
    whipLab: DEFAULT_WHIP_LAB,
    tutorial: TUTORIAL_OFF,
    tokens: 50,
    tokenRemainder: 0,
    shop: new Shop({
      clodPrice: 20,
      deskPrice: 30,
      tierUpgradePrices: { free: 20, pro: 40, max: 80, ultra: 160, mythical: 320 },
      officeUpgrade: { kind: 'locked' },
      whipUpgrade: { kind: 'available', price: 40, unlocks: 'none' },
      unlockedOfficeLevel: 1,
    }),
    progress: new PortProgress({ stage: 'it-boots', completion: 0.3, completedStages: [] }),
    nextEntityNumber: 10,
  }
  return new GameState({ ...base, ...overrides })
}
