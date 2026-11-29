import { describe, expect, it } from 'vitest'
import { Office } from '../core'
import type { GameState } from '../core'
import { withShopPrices } from './shop-prices'
import { makeClod, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const tuning = DEFAULT_GAME_TUNING.shop

function atLevel(level: number): GameState {
  const state = makeState()
  return state.withOffice(new Office({ ...state.office, level }))
}

function withClodCount(level: number, count: number): GameState {
  const clods = Array.from({ length: count }, (_, index) => makeClod({ id: `clod-${index + 1}` }))
  return atLevel(level).withClods(clods)
}

describe('withShopPrices', () => {
  it('sets the starting prices at office level 1', () => {
    const shop = withShopPrices(atLevel(1), tuning).shop
    expect(shop.deskPrice).toBe(30)
    expect(shop.tierUpgradePrices).toEqual({ free: 3000, pro: 1.8e6, max: 54e6, ultra: 1.8e9, mythical: 54e9 })
  })

  it.each([
    [2, 60],
    [3, 120],
    [4, 240],
    [5, 480],
    [6, 480],
  ])('sets the desk price of office level %i', (level, deskPrice) => {
    expect(withShopPrices(atLevel(level), tuning).shop.deskPrice).toBe(deskPrice)
  })

  it.each([
    [0, 400],
    [1, 30e3],
    [2, 1.5e6],
    [3, 45e6],
    [4, 4.5e9],
    [5, 240e9],
    [8, 240e9],
  ])('sets the Clod price with %i Clods owned', (owned, clodPrice) => {
    expect(withShopPrices(withClodCount(1, owned), tuning).shop.clodPrice).toBe(clodPrice)
  })

  it('sets the same Clod price at every office level', () => {
    const prices = [1, 3, 6].map((level) => withShopPrices(withClodCount(level, 1), tuning).shop.clodPrice)
    expect(prices).toEqual([30e3, 30e3, 30e3])
  })

  it('uses the last desk price for a level above the list', () => {
    expect(withShopPrices(atLevel(9), tuning).shop.deskPrice).toBe(480)
  })

  it('uses the only price of a one-entry list every time', () => {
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
