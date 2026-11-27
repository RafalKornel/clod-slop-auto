import { describe, expect, it } from 'vitest'
import { Clod, GameState, Office, PortProgress, Player } from '../core'
import type { GameAction, GameStateData, StageId, Vec2 } from '../core'
import { createShopRule } from './shop'
import { makeClod, makeInput, makeShop, makeState, TEST_OFFICE_LEVELS } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const tuning = DEFAULT_GAME_TUNING
const rule = createShopRule(tuning, TEST_OFFICE_LEVELS)

const NEAR_SPOT = { id: 'spot-3', bounds: { x: 60, y: 176, width: 32, height: 32 }, seat: { x: 76, y: 192 }, gate: { kind: 'none' } } as const
const FAR_SPOT = { id: 'spot-4', bounds: { x: 300, y: 200, width: 32, height: 32 }, seat: { x: 316, y: 216 }, gate: { kind: 'none' } } as const

function act(state: GameState, ...actions: readonly GameAction[]) {
  return rule(state, makeInput({ actions }))
}

function playerAt(state: GameState, position: Vec2): GameState {
  return state.withPlayer(new Player({ ...state.player, position }))
}

/** Player at (100, 140) is near desk-1 and the near spot, far from desk-2, the far spot and the Maestro's desk. */
function stateWith(overrides: Partial<GameStateData> = {}): GameState {
  const base = makeState()
  return makeState({
    office: new Office({ ...base.office, deskSpots: [NEAR_SPOT, FAR_SPOT] }),
    // Above every id used by the fixtures, so new ids never collide.
    nextEntityNumber: 10,
    ...overrides,
  })
}

function rejection(reason: string) {
  return [{ kind: 'purchase-rejected', reason }]
}

function stageAt(stage: StageId): PortProgress {
  return new PortProgress({ stage, completion: 0, completedStages: [] })
}

describe('interact', () => {
  it('upgrades the nearest Clod', () => {
    const state = stateWith({ tokens: 100, progress: stageAt('it-runs') })
    const result = act(state, { kind: 'interact' })
    expect(result.events).toEqual([{ kind: 'clod-upgraded', clodId: 'clod-1', tier: 'pro' }])
    expect(result.state.clods[0]?.tier).toBe('pro')
  })

  it('buys a Clod at the nearest empty desk', () => {
    const state = playerAt(stateWith({ tokens: 100 }), { x: 200, y: 140 })
    const result = act(state, { kind: 'interact' })
    expect(result.events).toEqual([{ kind: 'clod-purchased', clodId: 'clod-10' }])
    expect(result.state.clods[1]?.deskId).toBe('desk-2')
  })

  it('buys a desk at the nearest desk spot', () => {
    const state = playerAt(stateWith({ tokens: 100 }), { x: 76, y: 220 })
    const result = act(state, { kind: 'interact' })
    expect(result.events).toEqual([
      { kind: 'desk-purchased', deskId: 'desk-10', spotId: 'spot-3' },
    ])
  })

  it('picks the nearer of two interactables in range', () => {
    // Both desk-1 (a Clod) and the near spot are in range from both places.
    const nearClod = playerAt(stateWith({ tokens: 100, progress: stageAt('it-runs') }), { x: 100, y: 140 })
    expect(act(nearClod, { kind: 'interact' }).events[0]?.kind).toBe('clod-upgraded')
    const nearSpot = playerAt(stateWith({ tokens: 100 }), { x: 76, y: 150 })
    expect(act(nearSpot, { kind: 'interact' }).events[0]?.kind).toBe('desk-purchased')
  })

  it('does nothing when nothing is in range', () => {
    const state = playerAt(stateWith({ tokens: 100 }), { x: 200, y: 280 })
    expect(act(state, { kind: 'interact' })).toEqual({ state, events: [] })
  })

  it('ignores the TV', () => {
    const state = playerAt(stateWith({ tokens: 100 }), { x: 320, y: 60 })
    expect(act(state, { kind: 'interact' })).toEqual({ state, events: [] })
  })

  it('reaches the range limit inclusively, not beyond', () => {
    const range = tuning.interaction.range
    // Desk-1 bottom edge is y = 112; stand `range` below it.
    const running = stageAt('it-runs')
    const atLimit = playerAt(makeState({ tokens: 100, progress: running }), { x: 100, y: 112 + range })
    expect(act(atLimit, { kind: 'interact' }).events[0]?.kind).toBe('clod-upgraded')
    const beyond = playerAt(makeState({ tokens: 100, progress: running }), { x: 100, y: 112 + range + 0.5 })
    expect(act(beyond, { kind: 'interact' }).events).toEqual([])
  })

  it('reports the rejection the offer runs into', () => {
    const state = stateWith({ tokens: 0, progress: stageAt('it-runs') })
    expect(act(state, { kind: 'interact' }).events).toEqual(rejection('not-enough-tokens'))
  })

  it('opens the office upgrade at the Maestro desk', () => {
    const state = playerAt(stateWith({ tokens: 1000 }), { x: 354, y: 140 })
    expect(act(state, { kind: 'interact' }).events).toEqual(rejection('office-upgrade-locked'))
  })

  it('ignores steps without a purchase', () => {
    const state = stateWith({ tokens: 100 })
    expect(rule(state, makeInput())).toEqual({ state, events: [] })
    expect(act(state, { kind: 'move', direction: { x: 1, y: 0 } })).toEqual({ state, events: [] })
  })
})

describe('buy-clod', () => {
  const buy: GameAction = { kind: 'buy-clod', deskId: 'desk-2' }
  const near = (tokens: number) => playerAt(stateWith({ tokens }), { x: 200, y: 140 })

  it('buys a free Clod, pays and keeps the price', () => {
    const result = act(near(25), buy)
    expect(result.state.tokens).toBe(5)
    expect(result.state.shop.clodPrice).toBe(20)
    expect(result.state.nextEntityNumber).toBe(11)
    expect(result.state.clods[1]).toEqual(
      new Clod({
        id: 'clod-10',
        deskId: 'desk-2',
        tier: 'free',
        motivation: tuning.shop.newClodMotivation,
        activity: { kind: 'working' },
        frenzy: { kind: 'calm' },
      }),
    )
    expect(result.events).toEqual([{ kind: 'clod-purchased', clodId: 'clod-10' }])
  })

  it('rejects when tokens are short', () => {
    const state = near(19)
    expect(act(state, buy)).toEqual({ state, events: rejection('not-enough-tokens') })
  })

  it('rejects when the desk already has a Clod', () => {
    const state = playerAt(
      stateWith({
        tokens: 100,
        clods: [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
      }),
      { x: 200, y: 140 },
    )
    expect(act(state, buy)).toEqual({ state, events: rejection('desk-occupied') })
  })

  it('rejects an unknown desk', () => {
    const state = near(100)
    expect(act(state, { kind: 'buy-clod', deskId: 'desk-99' })).toEqual({
      state,
      events: rejection('unknown-desk'),
    })
  })

  it('rejects when out of range, before checking tokens', () => {
    const state = stateWith({ tokens: 0 })
    expect(act(state, buy)).toEqual({ state, events: rejection('out-of-range') })
  })

  it('costs the same for every Clod at the same office level', () => {
    const prices: number[] = []
    let state = stateWith({ tokens: 100000 })
    for (let desk = 2; desk <= 5; desk += 1) {
      prices.push(state.shop.clodPrice)
      const next = playerAt(state, { x: 200, y: 140 })
      state = act(next.withClods([makeClod()]), buy).state
    }
    expect(prices).toEqual([20, 20, 20, 20])
    expect(state.tokens).toBe(100000 - 80)
  })
})

describe('buy-desk', () => {
  const buy: GameAction = { kind: 'buy-desk', spotId: 'spot-3' }

  it('turns the spot into a desk with the same bounds and seat', () => {
    const state = stateWith({ tokens: 50, shop: makeShop({ deskPrice: 30 }) })
    const result = act(state, buy)
    expect(result.state.tokens).toBe(20)
    expect(result.state.shop.deskPrice).toBe(30)
    expect(result.state.office.deskSpots).toEqual([FAR_SPOT])
    expect(result.state.office.desks).toHaveLength(3)
    expect(result.state.office.desks[2]).toEqual({
      id: 'desk-10',
      bounds: NEAR_SPOT.bounds,
      seat: NEAR_SPOT.seat,
    })
    expect(result.state.nextEntityNumber).toBe(11)
    expect(result.events).toEqual([{ kind: 'desk-purchased', deskId: 'desk-10', spotId: 'spot-3' }])
  })

  it('rejects a locked spot, before range and tokens, until its milestone is reached', () => {
    const base = stateWith({ tokens: 0 })
    const gated = { ...NEAR_SPOT, gate: { kind: 'milestone', number: 2 } } as const
    const state = base.withOffice(new Office({ ...base.office, deskSpots: [gated] }))
    const locked = rejection('desk-spot-locked')
    expect(act(state, buy)).toEqual({ state, events: locked })
    expect(act(playerAt(state, { x: 300, y: 250 }), buy).events).toEqual(locked)

    const open = new GameState({ ...state, tokens: 1000 }).withProgress(
      state.progress.withCompletion(0.5),
    )
    expect(act(open, buy).events).toMatchObject([{ kind: 'desk-purchased', spotId: 'spot-3' }])
  })

  it('does nothing on interact next to a locked spot', () => {
    const base = playerAt(stateWith({ tokens: 1000 }), { x: 76, y: 220 })
    const gated = { ...NEAR_SPOT, gate: { kind: 'milestone', number: 1 } } as const
    const state = base.withOffice(new Office({ ...base.office, deskSpots: [gated] }))
    expect(act(state, { kind: 'interact' })).toEqual({ state, events: [] })
  })

  it('rejects when tokens are short', () => {
    const state = stateWith({ tokens: 49, shop: makeShop({ deskPrice: 50 }) })
    expect(act(state, buy)).toEqual({ state, events: rejection('not-enough-tokens') })
  })

  it('rejects when out of range', () => {
    const state = stateWith({ tokens: 1000 })
    expect(act(state, { kind: 'buy-desk', spotId: 'spot-4' })).toEqual({
      state,
      events: rejection('out-of-range'),
    })
  })

  it('rejects an unknown spot, including one already bought', () => {
    const state = stateWith({ tokens: 1000 })
    expect(act(state, { kind: 'buy-desk', spotId: 'spot-99' }).events).toEqual(
      rejection('unknown-desk-spot'),
    )
    const bought = act(state, buy).state
    expect(act(bought, buy).events).toEqual(rejection('unknown-desk-spot'))
  })

  it('costs the same for every desk at the same office level', () => {
    let state = stateWith({ tokens: 100000, shop: makeShop({ deskPrice: 30 }) })
    const prices: number[] = []
    const spots = [NEAR_SPOT, { ...NEAR_SPOT, id: 'spot-5' }, { ...NEAR_SPOT, id: 'spot-6' }] as const
    state = state.withOffice(new Office({ ...state.office, deskSpots: spots }))
    for (const spot of spots) {
      prices.push(state.shop.deskPrice)
      state = act(state, { kind: 'buy-desk', spotId: spot.id }).state
    }
    expect(prices).toEqual([30, 30, 30])
    expect(state.tokens).toBe(100000 - 90)
  })
})

describe('upgrade-clod', () => {
  const upgrade: GameAction = { kind: 'upgrade-clod', clodId: 'clod-1' }

  it('moves the Clod up a tier, pays and keeps the tier price', () => {
    const state = stateWith({ tokens: 50, progress: stageAt('it-runs') })
    const result = act(state, upgrade)
    expect(result.state.tokens).toBe(10)
    expect(result.state.clods[0]?.tier).toBe('pro')
    expect(result.state.shop.tierUpgradePrices).toEqual({ free: 40, pro: 80, max: 160, ultra: 320, mythical: 640 })
    expect(result.events).toEqual([{ kind: 'clod-upgraded', clodId: 'clod-1', tier: 'pro' }])
  })

  it('walks every tier with its own price, then reports tier-maxed', () => {
    let state = stateWith({ tokens: 2000, progress: stageAt('modding') })
    const tiers: string[] = []
    for (let i = 0; i < 5; i += 1) {
      const result = act(state, upgrade)
      state = result.state
      tiers.push(state.clods[0]?.tier ?? '')
    }
    expect(tiers).toEqual(['pro', 'max', 'ultra', 'mythical', 'agi'])
    expect(state.tokens).toBe(2000 - 40 - 80 - 160 - 320 - 640)
    const maxed = act(state, upgrade)
    expect(maxed).toEqual({ state, events: rejection('tier-maxed') })
  })

  it('costs the same upgrade for every Clod after repeated upgrades', () => {
    const base = stateWith({
      tokens: 1000,
      progress: stageAt('it-runs'),
      clods: [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
    })
    const near2 = { x: 150, y: 140 }
    const first = act(playerAt(base, near2), upgrade).state
    expect(first.shop.tierUpgradePrices.free).toBe(40)
    const second = act(playerAt(first, near2), { kind: 'upgrade-clod', clodId: 'clod-2' })
    expect(second.state.tokens).toBe(1000 - 40 - 40)
    expect(second.state.shop.tierUpgradePrices.free).toBe(40)
  })

  it('rejects when tokens are short', () => {
    const state = stateWith({ tokens: 39, progress: stageAt('it-runs') })
    expect(act(state, upgrade)).toEqual({ state, events: rejection('not-enough-tokens') })
  })

  it('keeps Free Clods on Free during the first stage', () => {
    const state = stateWith({ tokens: 1000 })
    expect(act(state, upgrade)).toEqual({ state, events: rejection('tier-locked') })
  })

  it('stops at the tier unlocked by the current stage', () => {
    let state = stateWith({ tokens: 1000, progress: stageAt('it-runs') })
    state = act(state, upgrade).state
    expect(state.clods[0]?.tier).toBe('pro')
    const locked = act(state, upgrade)
    expect(locked).toEqual({ state, events: rejection('tier-locked') })
  })

  it('reports tier-locked before tokens are checked', () => {
    const state = stateWith({ tokens: 0 })
    expect(act(state, upgrade).events).toEqual(rejection('tier-locked'))
  })

  it('rejects an unknown Clod', () => {
    const state = stateWith({ tokens: 100 })
    expect(act(state, { kind: 'upgrade-clod', clodId: 'clod-99' }).events).toEqual(
      rejection('unknown-clod'),
    )
  })

  it('rejects when out of range', () => {
    const state = playerAt(stateWith({ tokens: 100 }), { x: 300, y: 250 })
    expect(act(state, upgrade)).toEqual({ state, events: rejection('out-of-range') })
  })
})

describe('upgrade-office', () => {
  const upgrade: GameAction = { kind: 'upgrade-office' }
  const atMaestro = (shop = makeShop()) =>
    playerAt(stateWith({ tokens: 1000, shop }), { x: 354, y: 140 })

  it('is locked until a stage is done', () => {
    const state = atMaestro()
    expect(act(state, upgrade)).toEqual({ state, events: rejection('office-upgrade-locked') })
  })

  it('reports the max level', () => {
    const state = atMaestro(makeShop({ officeUpgrade: { kind: 'max-level' } }))
    expect(act(state, upgrade).events).toEqual(rejection('office-max-level'))
  })

  it('refreshes the Clod and desk prices for the new level only', () => {
    const state = atMaestro(available)
    const result = act(state, upgrade)
    expect(result.state.shop.clodPrice).toBe(15_000)
    expect(result.state.shop.deskPrice).toBe(60)
    expect(result.state.shop.tierUpgradePrices).toEqual(tuning.shop.tierUpgradePrices)
    expect(act(result.state, { kind: 'buy-clod', deskId: 'desk-2' }).state.shop.clodPrice).toBe(15_000)
  })

  it('keeps the prices when the upgrade is refused', () => {
    const state = atMaestro(makeShop({ officeUpgrade: { kind: 'max-level' } }))
    expect(act(state, upgrade).state.shop.clodPrice).toBe(20)
  })

  it('rejects when out of range, first', () => {
    const state = stateWith({ tokens: 1000 })
    expect(act(state, upgrade).events).toEqual(rejection('out-of-range'))
  })

  const available = makeShop({
    officeUpgrade: { kind: 'available', price: 150 },
    unlockedOfficeLevel: 2,
  })

  it('rejects when there are not enough tokens', () => {
    const state = new GameState({ ...atMaestro(available), tokens: 149 })
    expect(act(state, upgrade)).toEqual({ state, events: rejection('not-enough-tokens') })
  })

  it('gives each new spot the gate of its layout place', () => {
    const gate = { kind: 'milestone', number: 7 } as const
    const levels = TEST_OFFICE_LEVELS.map((layout) => ({
      ...layout,
      newSpots: layout.newSpots.map((place) => ({ ...place, gate })),
    }))
    const result = createShopRule(tuning, levels)(atMaestro(available), makeInput({ actions: [upgrade] }))
    expect(result.state.office.deskSpots.map((spot) => spot.gate)).toEqual([
      { kind: 'none' },
      { kind: 'none' },
      gate,
      gate,
    ])
  })

  it("adds the level's empty desks, with ids from the counter", () => {
    const desk = { bounds: { x: 60, y: 240, width: 32, height: 32 }, seat: { x: 76, y: 256 } }
    const levels = TEST_OFFICE_LEVELS.map((layout) => ({ ...layout, newDesks: [desk] }))
    const result = createShopRule(tuning, levels)(atMaestro(available), makeInput({ actions: [upgrade] }))
    expect(result.state.office.desks[2]).toEqual({ id: 'desk-10', ...desk })
    expect(result.state.office.deskSpots.map((spot) => spot.id).slice(2)).toEqual(['spot-11', 'spot-12'])
    expect(result.state.nextEntityNumber).toBe(13)
  })

  it('charges, raises the level, applies the layout and refreshes the offer', () => {
    const state = atMaestro(available)
    const result = act(state, upgrade)
    expect(result.events).toEqual([{ kind: 'office-upgraded', level: 2 }])
    expect(result.state.tokens).toBe(850)
    expect(result.state.office.level).toBe(2)
    expect(result.state.office.bounds.height).toBe(400)
    expect(result.state.office.entrance).toEqual({ x: 200, y: 390 })
    // Existing entities stay; new spots take ids from the counter.
    expect(result.state.office.desks).toEqual(state.office.desks)
    expect(result.state.office.deskSpots.map((s) => s.id)).toEqual([
      'spot-3',
      'spot-4',
      'spot-10',
      'spot-11',
    ])
    expect(result.state.nextEntityNumber).toBe(12)
    expect(result.state.clods).toEqual(state.clods)
    expect(result.state.office.tv).toEqual(state.office.tv)
    expect(result.state.office.maestroDesk).toEqual(state.office.maestroDesk)
    // Level 2 reached, level 3 not unlocked yet.
    expect(result.state.shop.officeUpgrade).toEqual({ kind: 'locked' })
  })

  it('offers the next level when it is already unlocked, then reaches max level', () => {
    const state = new GameState({
      ...atMaestro(
        makeShop({ officeUpgrade: { kind: 'available', price: 150 }, unlockedOfficeLevel: 3 }),
      ),
      tokens: 1_000_000,
    })
    const second = act(state, upgrade).state
    expect(second.shop.officeUpgrade).toEqual({ kind: 'available', price: 300_000 })
    const third = act(second, upgrade)
    expect(third.state.office.level).toBe(3)
    expect(third.state.shop.officeUpgrade).toEqual({ kind: 'max-level' })
    expect(act(third.state, upgrade).events).toEqual(rejection('office-max-level'))
  })
})

describe('determinism', () => {
  it('gives the same result for the same input', () => {
    const state = stateWith({ tokens: 100 })
    const actions: readonly GameAction[] = [
      { kind: 'interact' },
      { kind: 'buy-desk', spotId: 'spot-3' },
    ]
    expect(act(state, ...actions)).toEqual(act(state, ...actions))
  })
})
