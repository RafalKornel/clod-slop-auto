import {
  EMPTY_SWARM_BAG,
  DEFAULT_WHIP_LAB,
  GameState,
  Office,
  Player,
  PortProgress,
  Shop,
  TUTORIAL_OFF,
  circleOverlapsRect,
} from '../core'
import type { Clod, Opening, Enemy, HouseLayout, Subagent, Vec2, WallLine } from '../core'

/** Test data only: a 400x300 office split by a wall at x 200 with an 80-wide door at y 120..200. */
export const SPLIT_BOUNDS = { x: 0, y: 0, width: 400, height: 300 }
const OPEN = { kind: 'open' } as const

export function splitWall(): WallLine {
  return { axis: 'vertical', at: 200, from: 0, to: 300, thickness: 8 }
}

export function door(from: number, to: number): Opening {
  return { axis: 'vertical', at: 200, from, to, look: OPEN }
}

export function splitHouse(openings: readonly Opening[] = [door(120, 200)]): HouseLayout {
  return { walls: [splitWall()], railings: [], openings }
}

type Bodies = {
  readonly player: Vec2
  readonly clods: readonly Clod[]
  readonly enemies: readonly Enemy[]
  readonly subagents: readonly Subagent[]
}

/** A state in a 400x300 office with `house`, one desk (seat at 300, 60) and the given bodies. */
export function houseState(house: HouseLayout, bodies: Partial<Bodies> = {}): GameState {
  return new GameState({
    office: new Office({
      level: 1,
      bounds: SPLIT_BOUNDS,
      lockedRooms: [],
      house,
      entrances: [{ at: { x: 100, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      trollEntrances: [{ at: { x: 100, y: 290 }, area: { x: 0, y: 0, width: 400, height: 300 } }],
      desks: [{ id: 'desk-1', bounds: { x: 276, y: 20, width: 48, height: 32 }, seat: { x: 300, y: 60 } }],
      deskSpots: [],
      tv: { bounds: { x: 20, y: 0, width: 40, height: 16 } },
      jayson: { bounds: { x: 340, y: 240, width: 32, height: 32 } },
      drumKit: { bounds: { x: 20, y: 200, width: 40, height: 30 } },
    }),
    player: new Player({
      position: bodies.player ?? { x: 50, y: 50 },
      radius: 10,
      facing: 'down',
      motion: 'still',
      whip: { kind: 'ready' },
      whipLevel: 0,
      repel: { kind: 'none' },
      speedBoost: { kind: 'none' },
      repelCooldownSeconds: 0,
    }),
    clods: bodies.clods ?? [],
    enemies: bodies.enemies ?? [],
    trollSchedule: { secondsUntilNext: 100, swarm: EMPTY_SWARM_BAG },
    dmcaSchedule: { secondsUntilNext: 100 },
    subagents: bodies.subagents ?? [],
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
      whipUpgrade: { kind: 'max-level' },
      unlockedOfficeLevel: 1,
    }),
    progress: new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] }),
    nextEntityNumber: 10,
  })
}

/** Whether a body of `radius` at `position` overlaps a wall of `office` by more than a rounding error. */
export function inWall(office: Office, position: Vec2, radius: number): boolean {
  return office.wallRects().some((wall) => circleOverlapsRect(position, radius - 1e-6, wall))
}
