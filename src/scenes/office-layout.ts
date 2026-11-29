import { EMPTY_SWARM_BAG, APARTMENT_HOUSE, Clod, DEFAULT_WHIP_LAB, GameState, Office, Player, PortProgress, Shop, TUTORIAL_OFF } from '../core'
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

/** The one desk of level 1, where the starting Clod sits. */
const FIRST_DESK: DeskPlace = { centerX: 304, top: 468 }
const PLAYER_RADIUS = 10
const STARTING_MOTIVATION = 0.6
const SECONDS_UNTIL_FIRST_TROLL = 10
const SECONDS_UNTIL_FIRST_DMCA_AGENT = 30

function makeDesk(number: number, place: DeskPlace): Desk {
  const id: DeskId = `desk-${number}`
  return { id, bounds: placeBounds(place), seat: placeSeat(place) }
}

/**
 * Level 1: one room, one desk with a Clod, no tokens, the office and whip upgrades locked. Ids
 * share one counter (`nextEntityNumber`): desk 1, next 2.
 */
export function createOfficeState(): GameState {
  const [first] = OFFICE_LEVELS
  if (first === undefined) throw new Error('no office levels')
  const base = new GameState({
    office: new Office({
      level: 1,
      bounds: first.bounds,
      lockedRooms: first.lockedRooms,
      house: APARTMENT_HOUSE,
      entrances: first.entrances,
      trollEntrances: first.trollEntrances,
      desks: [makeDesk(1, FIRST_DESK)],
      deskSpots: [],
      tv: { bounds: { x: 170, y: 244, width: 80, height: 24 } },
      // Jayson's 32x32 figure, beside the TV corner's table and sofa.
      jayson: { bounds: { x: 268, y: 308, width: 32, height: 32 } },
      drumKit: { bounds: { x: 384, y: 244, width: 64, height: 40 } },
    }),
    player: new Player({
      position: { x: 304, y: 580 },
      radius: PLAYER_RADIUS,
      facing: 'up',
      motion: 'still',
      whip: { kind: 'ready' },
      whipLevel: 0,
      repel: { kind: 'none' },
      repelCooldownSeconds: 0,
      speedBoost: { kind: 'none' },
    }),
    clods: [
      new Clod({
        id: 'clod-1',
        deskId: 'desk-1',
        tier: 'free',
        motivation: STARTING_MOTIVATION,
        activity: { kind: 'working' },
        frenzy: { kind: 'calm' },
      }),
    ],
    enemies: [],
    trollSchedule: { secondsUntilNext: SECONDS_UNTIL_FIRST_TROLL, swarm: EMPTY_SWARM_BAG },
    dmcaSchedule: { secondsUntilNext: SECONDS_UNTIL_FIRST_DMCA_AGENT },
    subagents: [],
    officeTick: { seconds: 0, share: 0 },
    recursiveSubagents: DEFAULT_GAME_TUNING.subagents.recursiveByDefault,
    whipLab: DEFAULT_WHIP_LAB,
    tokens: 0,
    tokenRemainder: 0,
    // The prices are placeholders: `withShopPrices` derives them below.
    shop: new Shop({
      clodPrice: 0,
      deskPrice: 0,
      tierUpgradePrices: { free: 0, pro: 0, max: 0, ultra: 0, mythical: 0 },
      officeUpgrade: { kind: 'locked' },
      whipUpgrade: { kind: 'locked', stage: 'it-boots' },
      unlockedOfficeLevel: 1,
    }),
    progress: new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] }),
    // Off here, so headless runs and tests have none. `engine` turns it on in the browser.
    tutorial: TUTORIAL_OFF,
    nextEntityNumber: 2,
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
