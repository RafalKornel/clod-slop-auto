import { Clod, GameState, Office, PortProgress, Player, Shop } from '../core'
import type { Desk, DeskId } from '../core'
import { DEFAULT_GAME_TUNING, applyOfficeLevel, withOfficeOffer, withWhipOffer } from '../game'
import { placeBounds, placeSeat } from './desk-place'
import type { DeskPlace } from './desk-place'
import { OFFICE_LEVELS } from './office-levels'

/** Level 1 desks (the first has the starting Clod). Plain data, one place per desk. */
const LEVEL_1_DESKS: readonly DeskPlace[] = [
  { centerX: 240, top: 100 },
  { centerX: 320, top: 100 },
]
const PLAYER_RADIUS = 10
const STARTING_CLOD_PRICE = 20
const STARTING_MOTIVATION = 0.6
const SECONDS_UNTIL_FIRST_TROLL = 20
/** Starting prices in tokens. Growth per purchase is in the game tuning. */
const STARTING_DESK_PRICE = 30
/** Price to upgrade out of each tier: Free to Pro 40, Pro to Max 120, Max to Ultra 360. */
const STARTING_TIER_UPGRADE_PRICES = { free: 40, pro: 120, max: 360 } as const

function makeDesk(number: number, place: DeskPlace): Desk {
  const id: DeskId = `desk-${number}`
  return { id, bounds: placeBounds(place), seat: placeSeat(place) }
}

/**
 * Level 1: one room, two desks (a Clod at the first), four empty desk spots,
 * no tokens, the office upgrade locked. Ids share one counter
 * (`nextEntityNumber`): desks 1-2, spots 3-6, next 7.
 */
export function createOfficeState(): GameState {
  const [first] = OFFICE_LEVELS
  if (first === undefined) throw new Error('no office levels')
  const base = new GameState({
    office: new Office({
      level: 1,
      bounds: first.bounds,
      entrance: first.entrance,
      desks: LEVEL_1_DESKS.map((place, index) => makeDesk(index + 1, place)),
      deskSpots: [],
      tv: { bounds: { x: 280, y: 16, width: 80, height: 24 } },
      maestroDesk: { bounds: { x: 40, y: 280, width: 64, height: 32 } },
    }),
    player: new Player({
      position: { x: first.bounds.width / 2, y: 250 },
      radius: PLAYER_RADIUS,
      facing: 'up',
      motion: 'still',
      whip: { kind: 'ready' },
      whipLevel: 0,
      repel: { kind: 'none' },
    }),
    clods: [
      new Clod({
        id: 'clod-1',
        deskId: 'desk-1',
        tier: 'free',
        motivation: STARTING_MOTIVATION,
        activity: { kind: 'working' },
      }),
    ],
    enemies: [],
    trollSchedule: { secondsUntilNext: SECONDS_UNTIL_FIRST_TROLL },
    tokens: 0,
    tokenRemainder: 0,
    shop: new Shop({
      clodPrice: STARTING_CLOD_PRICE,
      deskPrice: STARTING_DESK_PRICE,
      tierUpgradePrices: STARTING_TIER_UPGRADE_PRICES,
      officeUpgrade: { kind: 'locked' },
      whipUpgrade: { kind: 'available', price: 40 },
      unlockedOfficeLevel: 1,
    }),
    progress: new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] }),
    nextEntityNumber: LEVEL_1_DESKS.length + 1,
  })
  // The offers are derived, never hand-written: `withOfficeOffer` and `withWhipOffer` are their only writers.
  return withWhipOffer(
    withOfficeOffer(
      applyOfficeLevel(base, 1, first),
      DEFAULT_GAME_TUNING.office,
      OFFICE_LEVELS.length,
    ),
    DEFAULT_GAME_TUNING.whip,
  )
}
