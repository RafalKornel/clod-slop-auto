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
    expect(shop.clodPrice).toBe(20)
    expect(shop.deskPrice).toBe(30)
    expect(shop.tierUpgradePrices).toEqual({ free: 40, pro: 120, max: 360 })
  })

  it.each([
    [2, 40, 60],
    [3, 80, 120],
    [4, 160, 240],
    [5, 320, 480],
  ])('sets the prices of office level %i', (level, clodPrice, deskPrice) => {
    const shop = withShopPrices(atLevel(level), tuning).shop
    expect(shop.clodPrice).toBe(clodPrice)
    expect(shop.deskPrice).toBe(deskPrice)
  })

  it('uses the last price for a level above the list', () => {
    const shop = withShopPrices(atLevel(9), tuning).shop
    expect(shop.clodPrice).toBe(320)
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
