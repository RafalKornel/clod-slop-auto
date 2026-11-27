import { describe, expect, it } from 'vitest'
import { Shop, type ShopData } from './shop'

const data: ShopData = {
  clodPrice: 20,
  deskPrice: 50,
  tierUpgradePrices: { free: 40, pro: 80, max: 160, ultra: 1600, mythical: 16000 },
  officeUpgrade: { kind: 'locked' },
  whipUpgrade: { kind: 'available', price: 40, unlocks: 'none' },
  unlockedOfficeLevel: 1,
}

describe('Shop', () => {
  it('keeps the data it is built from', () => {
    const shop = new Shop(data)
    expect(shop).toMatchObject(data)
  })

  it('sets the Clod, desk and tier upgrade prices and keeps the rest', () => {
    const prices = { clodPrice: 30, deskPrice: 75, tierUpgradePrices: { free: 1, pro: 99, max: 160, ultra: 1600, mythical: 16000 } }
    const shop = new Shop(data).withPrices(prices)
    expect(shop).toEqual({ ...data, ...prices })
    expect(shop).toBeInstanceOf(Shop)
  })

  it('sets the office upgrade offer', () => {
    const offer = { kind: 'available', price: 150 } as const
    expect(new Shop(data).withOfficeUpgrade(offer).officeUpgrade).toEqual(offer)
    expect(new Shop(data).withOfficeUpgrade({ kind: 'max-level' }).officeUpgrade).toEqual({
      kind: 'max-level',
    })
  })

  it('sets the whip upgrade offer', () => {
    expect(new Shop(data).withWhipUpgrade({ kind: 'max-level' }).whipUpgrade).toEqual({
      kind: 'max-level',
    })
  })

  it('sets the highest unlocked office level', () => {
    expect(new Shop(data).withUnlockedOfficeLevel(3).unlockedOfficeLevel).toBe(3)
  })

  it('does not change the shop it is called on', () => {
    const shop = new Shop(data)
    shop.withPrices({ clodPrice: 30, deskPrice: 75, tierUpgradePrices: { free: 1, pro: 2, max: 3, ultra: 30, mythical: 300 } })
    shop.withUnlockedOfficeLevel(2)
    expect(shop).toEqual(new Shop(data))
  })
})
