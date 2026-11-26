import { describe, expect, it } from 'vitest'
import { Shop, type ShopData } from './shop'

const data: ShopData = {
  clodPrice: 20,
  deskPrice: 50,
  tierUpgradePrices: { free: 40, plus: 80, pro: 160 },
  officeUpgrade: { kind: 'locked' },
  whipUpgrade: { kind: 'available', price: 40 },
  unlockedOfficeLevel: 1,
}

describe('Shop', () => {
  it('keeps the data it is built from', () => {
    const shop = new Shop(data)
    expect(shop).toMatchObject(data)
  })

  it('sets the Clod price and keeps the rest', () => {
    const shop = new Shop(data).withClodPrice(30)
    expect(shop).toEqual({ ...data, clodPrice: 30 })
    expect(shop).toBeInstanceOf(Shop)
  })

  it('sets the desk price and keeps the rest', () => {
    expect(new Shop(data).withDeskPrice(75)).toEqual({ ...data, deskPrice: 75 })
  })

  it('sets the price of one tier and keeps the other tiers', () => {
    const shop = new Shop(data).withTierUpgradePrice('plus', 99)
    expect(shop.tierUpgradePrices).toEqual({ free: 40, plus: 99, pro: 160 })
    expect(shop.clodPrice).toBe(20)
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
    shop.withClodPrice(30).withTierUpgradePrice('free', 1).withUnlockedOfficeLevel(2)
    expect(shop).toEqual(new Shop(data))
  })
})
