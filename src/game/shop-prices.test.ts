import { describe, expect, it } from 'vitest'
import { Office } from '../core'
import type { GameState } from '../core'
import { withShopPrices } from './shop-prices'
import { makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const tuning = DEFAULT_GAME_TUNING.shop

function atLevel(level: number): GameState {
  const state = makeState()
  return state.withOffice(new Office({ ...state.office, level }))
}

describe('withShopPrices', () => {
  it('sets the starting prices at office level 1', () => {
    const shop = withShopPrices(atLevel(1), tuning).shop
    expect(shop.clodPrice).toBe(200)
    expect(shop.deskPrice).toBe(30)
    expect(shop.tierUpgradePrices).toEqual({ free: 60e3, pro: 1.5e6, max: 50e6 })
  })

  it.each([
    [2, 40e3, 60],
    [3, 2e6, 120],
    [4, 60e6, 240],
    [5, 3e9, 480],
    [6, 80e9, 480],
  ])('sets the prices of office level %i', (level, clodPrice, deskPrice) => {
    const shop = withShopPrices(atLevel(level), tuning).shop
    expect(shop.clodPrice).toBe(clodPrice)
    expect(shop.deskPrice).toBe(deskPrice)
  })

  it('uses the last price for a level above the list', () => {
    const shop = withShopPrices(atLevel(9), tuning).shop
    expect(shop.clodPrice).toBe(80e9)
    expect(shop.deskPrice).toBe(480)
  })

  it('uses the only price of a one-entry list at every level', () => {
    const flat = { ...tuning, clodPrices: [7], deskPrices: [9] } as const
    const shop = withShopPrices(atLevel(4), flat).shop
    expect(shop.clodPrice).toBe(7)
    expect(shop.deskPrice).toBe(9)
  })

  it('keeps the rest of the shop', () => {
    const state = makeState()
    const next = withShopPrices(state, tuning)
    expect(next.shop.officeUpgrade).toEqual(state.shop.officeUpgrade)
    expect(next.shop.whipUpgrade).toEqual(state.shop.whipUpgrade)
    expect(next.shop.unlockedOfficeLevel).toBe(state.shop.unlockedOfficeLevel)
    expect(next.tokens).toBe(state.tokens)
  })
})
