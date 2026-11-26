import type { Desk, DeskId, GameState } from '../core'

const OFFICE_WIDTH = 640
const OFFICE_HEIGHT = 360
const DESK_WIDTH = 48
const DESK_HEIGHT = 32
const DESK_TOP = 100
const DESK_CENTERS_X = [120, 240, 360, 480] as const
const PLAYER_RADIUS = 10
const STARTING_CLOD_PRICE = 20
const STARTING_MOTIVATION = 0.6
const SECONDS_UNTIL_FIRST_TROLL = 20
const STARTING_DESK_PRICE = 50

function makeDesk(number: number, centerX: number): Desk {
  const id: DeskId = `desk-${number}`
  return {
    id,
    bounds: { x: centerX - DESK_WIDTH / 2, y: DESK_TOP, width: DESK_WIDTH, height: DESK_HEIGHT },
    seat: { x: centerX, y: DESK_TOP + DESK_HEIGHT / 2 },
  }
}

/** One room, four desks in a row, one Clod at the first desk, no tokens. */
export function createOfficeState(): GameState {
  return {
    office: {
      level: 1,
      bounds: { x: 0, y: 0, width: OFFICE_WIDTH, height: OFFICE_HEIGHT },
      entrance: { x: OFFICE_WIDTH / 2, y: OFFICE_HEIGHT - 16 },
      desks: DESK_CENTERS_X.map((x, index) => makeDesk(index + 1, x)),
      // D4: level layouts with desk spots, passed in as config.
      deskSpots: [],
      tv: { bounds: { x: 280, y: 16, width: 80, height: 24 } },
      maestroDesk: { bounds: { x: 40, y: 280, width: 64, height: 32 } },
    },
    player: {
      position: { x: OFFICE_WIDTH / 2, y: 250 },
      radius: PLAYER_RADIUS,
      facing: 'up',
      motion: 'still',
      whip: { kind: 'ready' },
    },
    clods: [
      {
        id: 'clod-1',
        deskId: 'desk-1',
        tier: 'free',
        motivation: STARTING_MOTIVATION,
        activity: { kind: 'working' },
      },
    ],
    trolls: [],
    trollSchedule: { secondsUntilNext: SECONDS_UNTIL_FIRST_TROLL },
    tokens: 0,
    // D3: real tier and office prices.
    shop: {
      clodPrice: STARTING_CLOD_PRICE,
      deskPrice: STARTING_DESK_PRICE,
      tierUpgradePrices: { free: 40, plus: 80, pro: 160 },
      officeUpgrade: { kind: 'locked' },
      unlockedOfficeLevel: 1,
    },
    progress: { stage: 'it-boots', completion: 0, completedStages: [] },
    nextEntityNumber: 2,
  }
}
