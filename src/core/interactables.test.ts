import { describe, expect, it } from 'vitest'
import { EMPTY_HOUSE } from './house/house'
import { DEFAULT_WHIP_LAB } from './state/whip-lab'
import { TUTORIAL_OFF } from './state/tutorial'
import {
  listInteractables,
  nearestInteractable,
  offerFor,
  promptAnchor,
} from './interactables'
import { Clod, type ClodData } from './state/clod'
import { Office } from './state/office'
import { Player } from './state/player'
import { PortProgress } from './state/progress'
import { Shop } from './state/shop'
import { EMPTY_SWARM_BAG, GameState } from './state/game-state'

const RANGE = 24

function rect(x: number, y: number) {
  return { x, y, width: 32, height: 32 }
}

function makeClod(overrides: Partial<ClodData> = {}): Clod {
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

/** Desk 1 (with a Clod) at x 0..32, desk 2 (empty) at 100, spot 1 at 200, Jayson at 300, TV at 400, drum kit at 500. All at y 0..32. */
function makeState(playerX: number, clods: readonly Clod[] = [makeClod()]) {
  const state = new GameState({
    office: new Office({
      level: 1,
      bounds: { x: 0, y: -100, width: 600, height: 400 },
      lockedRooms: [],
      house: EMPTY_HOUSE,
      entrances: [{ at: { x: 300, y: 250 }, area: { x: 0, y: -100, width: 600, height: 400 } }],
      trollEntrances: [{ at: { x: 300, y: 250 }, area: { x: 0, y: -100, width: 600, height: 400 } }],
      desks: [
        { id: 'desk-1', bounds: rect(0, 0), seat: { x: 16, y: 16 } },
        { id: 'desk-2', bounds: rect(100, 0), seat: { x: 116, y: 16 } },
      ],
      deskSpots: [
        { id: 'spot-1', bounds: rect(200, 0), seat: { x: 216, y: 16 }, gate: { kind: 'none' } },
      ],
      tv: { bounds: rect(400, 0) },
      jayson: { bounds: rect(300, 0) },
      drumKit: { bounds: rect(500, 0) },
    }),
    player: new Player({
      position: { x: playerX, y: 50 },
      radius: 10,
      facing: 'up',
      motion: 'still',
      whip: { kind: 'ready' },
      whipLevel: 0,
      repel: { kind: 'none' },
      speedBoost: { kind: 'none' },
      repelCooldownSeconds: 0,
    }),
    clods,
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
    shop: new Shop({
      clodPrice: 20,
      deskPrice: 50,
      tierUpgradePrices: { free: 40, pro: 80, max: 160, ultra: 1600, mythical: 16000 },
      officeUpgrade: { kind: 'locked' },
      whipUpgrade: { kind: 'available', price: 40, unlocks: 'none' },
      unlockedOfficeLevel: 1,
    }),
    progress: new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] }),
    nextEntityNumber: 2,
  })
  return state
}

describe('listInteractables', () => {
  it('lists an occupied desk only as a clod', () => {
    const kinds = listInteractables(makeState(0)).map((i) => i.kind)
    expect(kinds).toEqual([
      'clod',
      'empty-desk',
      'desk-spot',
      'jayson',
      'drum-kit',
      'tv',
    ])
  })

  it('lists a gated desk spot only once its milestone is reached', () => {
    const base = makeState(216)
    const gated = base.withOffice(
      new Office({
        ...base.office,
        deskSpots: base.office.deskSpots.map((spot) => ({
          ...spot,
          gate: { kind: 'milestone', number: 1 },
        })),
      }),
    )
    const reached = gated.withProgress(gated.progress.withCompletion(0.25))
    expect(listInteractables(gated).map((i) => i.kind)).not.toContain('desk-spot')
    expect(nearestInteractable(gated, RANGE)).toBeNull()
    expect(nearestInteractable(reached, RANGE)).toMatchObject({
      kind: 'desk-spot',
      spotId: 'spot-1',
    })
  })
})

describe('nearestInteractable', () => {
  it('returns null when nothing is in range', () => {
    expect(nearestInteractable(makeState(60), RANGE)).toBeNull()
  })

  it('finds a Clod at its desk', () => {
    expect(nearestInteractable(makeState(16), RANGE)).toMatchObject({
      kind: 'clod',
      clodId: 'clod-1',
    })
  })

  it('finds an empty desk, a desk spot, Jayson, the drum kit and the TV', () => {
    expect(nearestInteractable(makeState(116), RANGE)).toMatchObject({
      kind: 'empty-desk',
      deskId: 'desk-2',
    })
    expect(nearestInteractable(makeState(216), RANGE)).toMatchObject({
      kind: 'desk-spot',
      spotId: 'spot-1',
    })
    expect(nearestInteractable(makeState(316), RANGE)).toMatchObject({
      kind: 'jayson',
    })
    expect(nearestInteractable(makeState(516), RANGE)).toMatchObject({
      kind: 'drum-kit',
    })
    expect(nearestInteractable(makeState(416), RANGE)).toMatchObject({
      kind: 'tv',
    })
  })

  it('picks the closer of two in range', () => {
    // Between desk 1 (right edge x=32) and desk 2 (left edge x=100).
    expect(nearestInteractable(makeState(60), 50)).toMatchObject({
      kind: 'clod',
    })
    expect(nearestInteractable(makeState(75), 50)).toMatchObject({
      kind: 'empty-desk',
    })
  })

  it('breaks ties by list order', () => {
    expect(nearestInteractable(makeState(66), 50)).toMatchObject({
      kind: 'clod',
    })
  })

  it('treats range as inclusive and measured to the desk edge', () => {
    // Player at (56, 50): 24 right of desk 1's right edge, 18 below it.
    expect(nearestInteractable(makeState(56), 30)).not.toBeNull()
    expect(nearestInteractable(makeState(56), 29)).toBeNull()
  })

  it('turns a desk into an empty desk when its Clod is gone', () => {
    expect(nearestInteractable(makeState(16, []), RANGE)).toMatchObject({
      kind: 'empty-desk',
      deskId: 'desk-1',
    })
  })
})

describe('offerFor', () => {
  it('maps each interactable to the action it offers', () => {
    const [clod, emptyDesk, spot, jayson, drumKit, tv] = listInteractables(makeState(0))
    expect(clod && offerFor(clod)).toEqual({
      kind: 'action',
      action: { kind: 'upgrade-clod', clodId: 'clod-1' },
    })
    expect(emptyDesk && offerFor(emptyDesk)).toEqual({
      kind: 'action',
      action: { kind: 'buy-clod', deskId: 'desk-2' },
    })
    expect(spot && offerFor(spot)).toEqual({
      kind: 'action',
      action: { kind: 'buy-desk', spotId: 'spot-1' },
    })
    expect(jayson && offerFor(jayson)).toEqual({
      kind: 'action',
      action: { kind: 'upgrade-office' },
    })
    expect(drumKit && offerFor(drumKit)).toEqual({
      kind: 'action',
      action: { kind: 'upgrade-whip' },
    })
    expect(tv && offerFor(tv)).toEqual({ kind: 'view', panel: 'tv' })
  })
})

describe('promptAnchor', () => {
  it('is the middle of the top edge', () => {
    const [clod] = listInteractables(makeState(0))
    expect(clod && promptAnchor(clod)).toEqual({ x: 16, y: 0 })
  })
})
