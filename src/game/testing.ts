import type { Clod, DeskId, GameState, Shop, StepInput } from '../core'

/** Builders for tests only. */
export function makeClod(overrides: Partial<Clod> = {}): Clod {
  return {
    id: 'clod-1',
    deskId: 'desk-1',
    tier: 'free',
    motivation: 1,
    activity: { kind: 'working' },
    ...overrides,
  }
}

function makeDesk(n: number, x: number) {
  const id: DeskId = `desk-${n}`
  return {
    id,
    bounds: { x: x - 16, y: 80, width: 32, height: 32 },
    seat: { x, y: 100 },
  }
}

export function makeShop(overrides: Partial<Shop> = {}): Shop {
  return {
    clodPrice: 20,
    deskPrice: 50,
    tierUpgradePrices: { free: 40, plus: 80, pro: 160 },
    officeUpgrade: { kind: 'locked' },
    unlockedOfficeLevel: 1,
    ...overrides,
  }
}

/** Player at (100, 140) facing up, so the whip lands on desk 1's seat at (100, 100)... within reach. */
export function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    office: {
      level: 1,
      bounds: { x: 0, y: 0, width: 400, height: 300 },
      entrance: { x: 200, y: 290 },
      desks: [makeDesk(1, 100), makeDesk(2, 200)],
      deskSpots: [],
      tv: { bounds: { x: 300, y: 20, width: 40, height: 20 } },
      maestroDesk: { bounds: { x: 330, y: 80, width: 48, height: 32 } },
    },
    player: {
      position: { x: 100, y: 140 },
      radius: 10,
      facing: 'up',
      motion: 'still',
      whip: { kind: 'ready' },
    },
    clods: [makeClod()],
    trolls: [],
    trollSchedule: { secondsUntilNext: 30 },
    tokens: 0,
    shop: makeShop(),
    progress: { stage: 'it-boots', completion: 0, completedStages: [] },
    nextEntityNumber: 2,
    ...overrides,
  }
}

export function makeInput(overrides: Partial<StepInput> = {}): StepInput {
  return { actions: [], stepSeconds: 1 / 60, random: () => 0.5, ...overrides }
}
