import type { Desk, DeskId, DeskSpot, DeskSpotId, GameState, Rect, Vec2 } from '../core'

const OFFICE_WIDTH = 640
const OFFICE_HEIGHT = 360
const DESK_WIDTH = 48
const DESK_HEIGHT = 32

/** Where a desk sits: the centre x and the top edge of its bounds. */
type DeskPlace = { readonly centerX: number; readonly top: number }

/** Level 1 desks (the first has the starting Clod). Plain data, one place per desk. */
const LEVEL_1_DESKS: readonly DeskPlace[] = [
  { centerX: 120, top: 100 },
  { centerX: 240, top: 100 },
]
/** Level 1 empty desk spots the player can buy. */
const LEVEL_1_DESK_SPOTS: readonly DeskPlace[] = [
  { centerX: 360, top: 100 },
  { centerX: 480, top: 100 },
  { centerX: 120, top: 190 },
  { centerX: 240, top: 190 },
]
const PLAYER_RADIUS = 10
const STARTING_CLOD_PRICE = 20
const STARTING_MOTIVATION = 0.6
const SECONDS_UNTIL_FIRST_TROLL = 20
/** Starting prices in tokens. Growth per purchase is in the game tuning. */
const STARTING_DESK_PRICE = 30
/** Price to upgrade out of each tier: Free to Plus 40, Plus to Pro 120, Pro to Ultra 360. */
const STARTING_TIER_UPGRADE_PRICES = { free: 40, plus: 120, pro: 360 } as const

function placeBounds(place: DeskPlace): Rect {
  return {
    x: place.centerX - DESK_WIDTH / 2,
    y: place.top,
    width: DESK_WIDTH,
    height: DESK_HEIGHT,
  }
}

function placeSeat(place: DeskPlace): Vec2 {
  return { x: place.centerX, y: place.top + DESK_HEIGHT / 2 }
}

function makeDesk(number: number, place: DeskPlace): Desk {
  const id: DeskId = `desk-${number}`
  return { id, bounds: placeBounds(place), seat: placeSeat(place) }
}

function makeDeskSpot(number: number, place: DeskPlace): DeskSpot {
  const id: DeskSpotId = `spot-${number}`
  return { id, bounds: placeBounds(place), seat: placeSeat(place) }
}

/**
 * One room, two desks (a Clod at the first), four empty desk spots, no tokens.
 * Ids share one counter (`nextEntityNumber`): desks 1-2, spots 3-6, next 7.
 */
export function createOfficeState(): GameState {
  return {
    office: {
      level: 1,
      bounds: { x: 0, y: 0, width: OFFICE_WIDTH, height: OFFICE_HEIGHT },
      entrance: { x: OFFICE_WIDTH / 2, y: OFFICE_HEIGHT - 16 },
      desks: LEVEL_1_DESKS.map((place, index) => makeDesk(index + 1, place)),
      // D4: level layouts as config passed to `game`.
      deskSpots: LEVEL_1_DESK_SPOTS.map((place, index) =>
        makeDeskSpot(LEVEL_1_DESKS.length + index + 1, place),
      ),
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
    shop: {
      clodPrice: STARTING_CLOD_PRICE,
      deskPrice: STARTING_DESK_PRICE,
      tierUpgradePrices: STARTING_TIER_UPGRADE_PRICES,
      officeUpgrade: { kind: 'locked' },
      unlockedOfficeLevel: 1,
    },
    progress: { stage: 'it-boots', completion: 0, completedStages: [] },
    nextEntityNumber: LEVEL_1_DESKS.length + LEVEL_1_DESK_SPOTS.length + 1,
  }
}
