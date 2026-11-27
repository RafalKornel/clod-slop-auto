import { Clod, DEFAULT_WHIP_LAB, GameState, Office, Player, PortProgress, Shop } from '../core'
import type { Desk, DeskId } from '../core'
import {
  DEFAULT_GAME_TUNING,
  applyOfficeLevel,
  withOfficeOffer,
  withShopPrices,
  withWhipOffer,
} from '../game'
import { placeBounds, placeSeat } from './desk-place'
import type { DeskPlace } from './desk-place'
import { OFFICE_LEVELS } from './office-levels'

/** Level 1 desks (the first has the starting Clod). Plain data, one place per desk. */
const LEVEL_1_DESKS: readonly DeskPlace[] = [
  { centerX: 240, top: 100 },
  { centerX: 320, top: 100 },
]
const PLAYER_RADIUS = 10
const STARTING_MOTIVATION = 0.6
const SECONDS_UNTIL_FIRST_TROLL = 20
const SECONDS_UNTIL_FIRST_DMCA_AGENT = 30

function makeDesk(number: number, place: DeskPlace): Desk {
  const id: DeskId = `desk-${number}`
  return { id, bounds: placeBounds(place), seat: placeSeat(place) }
}

/**
 * Level 1: one room, two desks (a Clod at the first), four locked desk spots,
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
      drumKit: { bounds: { x: 40, y: 128, width: 64, height: 40 } },
    }),
    player: new Player({
      position: { x: first.bounds.width / 2, y: 250 },
      radius: PLAYER_RADIUS,
      facing: 'up',
      motion: 'still',
      whip: { kind: 'ready' },
      whipLevel: 0,
      repel: { kind: 'none' },
      speedBoost: { kind: 'none' },
    }),
    clods: [
      new Clod({
        progressTick: { seconds: 0, share: 0 },
        id: 'clod-1',
        deskId: 'desk-1',
        tier: 'free',
        motivation: STARTING_MOTIVATION,
        activity: { kind: 'working' },
        frenzy: { kind: 'calm' },
      }),
    ],
    enemies: [],
    trollSchedule: { secondsUntilNext: SECONDS_UNTIL_FIRST_TROLL },
    dmcaSchedule: { secondsUntilNext: SECONDS_UNTIL_FIRST_DMCA_AGENT },
    subagents: [],
    progressMode: 'clods',
    officeTick: { seconds: 0, share: 0 },
    recursiveSubagents: DEFAULT_GAME_TUNING.subagents.recursiveByDefault,
    whipLab: DEFAULT_WHIP_LAB,
    tokens: 0,
    tokenRemainder: 0,
    // The prices are placeholders: `withShopPrices` derives them below.
    shop: new Shop({
      clodPrice: 0,
      deskPrice: 0,
      tierUpgradePrices: { free: 0, pro: 0, max: 0 },
      officeUpgrade: { kind: 'locked' },
      whipUpgrade: { kind: 'available', price: 40, unlocks: 'backhand' },
      unlockedOfficeLevel: 1,
    }),
    progress: new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] }),
    nextEntityNumber: LEVEL_1_DESKS.length + 1,
  })
  // The prices and offers are derived, never hand-written: `withShopPrices`, `withOfficeOffer`
  // and `withWhipOffer` are their only writers.
  return withWhipOffer(
    withOfficeOffer(
      withShopPrices(applyOfficeLevel(base, 1, first), DEFAULT_GAME_TUNING.shop),
      DEFAULT_GAME_TUNING.office,
      OFFICE_LEVELS.length,
    ),
    DEFAULT_GAME_TUNING.whip,
  )
}
