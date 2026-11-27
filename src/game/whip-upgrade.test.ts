import { describe, expect, it } from 'vitest'
import { GameState, Player } from '../core'
import type { GameStateData } from '../core'
import { createShopRule } from './shop'
import { TEST_OFFICE_LEVELS, makeInput, makeShop, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'
import { whipUpgradePrice, withWhipOffer } from './whip-offer'

const tuning = DEFAULT_GAME_TUNING
const rule = createShopRule(tuning, TEST_OFFICE_LEVELS)
const upgrade = { kind: 'upgrade-whip' } as const

/** Player just below the drum kit (330..378, 200..232), so in range. */
function atDrumKit(overrides: Partial<GameStateData> = {}): GameState {
  const base = makeState()
  return new GameState({
    ...base,
    player: new Player({ ...base.player, position: { x: 340, y: 240 } }),
    ...overrides,
  })
}

function withLevel(state: GameState, whipLevel: number): GameState {
  return withWhipOffer(state.withPlayer(new Player({ ...state.player, whipLevel })), tuning.whip)
}

describe('whipUpgradePrice', () => {
  it('starts at the first price and grows exponentially', () => {
    expect(whipUpgradePrice(1, tuning.whip)).toBe(40)
    expect(whipUpgradePrice(2, tuning.whip)).toBe(80)
    expect(whipUpgradePrice(3, tuning.whip)).toBe(160)
  })
})

describe('withWhipOffer', () => {
  it('offers the next level at its price', () => {
    expect(withWhipOffer(makeState(), tuning.whip).shop.whipUpgrade).toEqual({
      kind: 'available',
      price: 40,
      unlocks: 'backhand',
    })
  })

  it('says the whip is maxed at the highest level', () => {
    const maxed = withLevel(makeState(), tuning.whip.upgrade.maxLevel)
    expect(maxed.shop.whipUpgrade).toEqual({ kind: 'max-level' })
  })
})

describe('upgrade-whip', () => {
  it('charges the price, raises the level and refreshes the offer', () => {
    const state = atDrumKit({ tokens: 100, shop: makeShop({ whipUpgrade: { kind: 'available', price: 40, unlocks: 'none' } }) })
    const result = rule(withLevel(state, 0), makeInput({ actions: [upgrade] }))
    expect(result.state.tokens).toBe(60)
    expect(result.state.player.whipLevel).toBe(1)
    expect(result.state.shop.whipUpgrade).toEqual({ kind: 'available', price: 80, unlocks: 'charge-spin' })
    expect(result.events).toEqual([{ kind: 'whip-upgraded', level: 1 }])
  })

  it('is refused when the player is out of range', () => {
    const state = withLevel(makeState({ tokens: 100 }), 0)
    const result = rule(state, makeInput({ actions: [upgrade] }))
    expect(result.state).toEqual(state)
    expect(result.events).toEqual([{ kind: 'purchase-rejected', reason: 'out-of-range' }])
  })

  it('is bought with interact at the drum kit', () => {
    const state = withLevel(atDrumKit({ tokens: 40 }), 0)
    const result = rule(state, makeInput({ actions: [{ kind: 'interact' }] }))
    expect(result.state.player.whipLevel).toBe(1)
    expect(result.events).toEqual([{ kind: 'whip-upgraded', level: 1 }])
  })

  it("is refused at the Maestro's desk", () => {
    // Just below the desk (330..378, 80..112), out of range of the drum kit.
    const base = makeState({ tokens: 100 })
    const atDesk = base.withPlayer(new Player({ ...base.player, position: { x: 340, y: 120 } }))
    const result = rule(withLevel(atDesk, 0), makeInput({ actions: [upgrade] }))
    expect(result.state.player.whipLevel).toBe(0)
    expect(result.events).toEqual([{ kind: 'purchase-rejected', reason: 'out-of-range' }])
  })

  it('is refused when the player cannot pay', () => {
    const state = withLevel(atDrumKit({ tokens: 39 }), 0)
    const result = rule(state, makeInput({ actions: [upgrade] }))
    expect(result.state.player.whipLevel).toBe(0)
    expect(result.events).toEqual([{ kind: 'purchase-rejected', reason: 'not-enough-tokens' }])
  })

  it('is refused at the max level', () => {
    const maxed = withLevel(atDrumKit({ tokens: 10_000 }), tuning.whip.upgrade.maxLevel)
    const result = rule(maxed, makeInput({ actions: [upgrade] }))
    expect(result.state.player.whipLevel).toBe(tuning.whip.upgrade.maxLevel)
    expect(result.state.tokens).toBe(10_000)
    expect(result.events).toEqual([{ kind: 'purchase-rejected', reason: 'whip-max-level' }])
  })
})
