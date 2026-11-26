import { describe, expect, it } from 'vitest'
import { createShopRule } from './shop'
import { makeClod, makeInput, makeShop, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'

const rule = createShopRule(DEFAULT_GAME_TUNING)
const buy = makeInput({
  actions: [{ kind: 'buy-clod', deskId: 'desk-2' }],
})

describe('shop rule', () => {
  it('buys a Clod at the first free desk, pays and raises the price', () => {
    const state = makeState({ tokens: 25 })
    const result = rule(state, buy)
    expect(result.state.tokens).toBe(5)
    expect(result.state.shop.clodPrice).toBe(30)
    expect(result.state.nextEntityNumber).toBe(3)
    expect(result.state.clods[1]).toEqual({
      id: 'clod-2',
      deskId: 'desk-2',
      tier: 'free',
      motivation: 1,
      activity: { kind: 'working' },
    })
    expect(result.events).toEqual([{ kind: 'clod-purchased', clodId: 'clod-2' }])
  })

  it('rejects when tokens are short', () => {
    const state = makeState({ tokens: 19 })
    const result = rule(state, buy)
    expect(result.state).toEqual(state)
    expect(result.events).toEqual([
      { kind: 'purchase-rejected', reason: 'not-enough-tokens' },
    ])
  })

  it('rejects when the desk already has a Clod', () => {
    const state = makeState({
      tokens: 100,
      clods: [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })],
    })
    const result = rule(state, buy)
    expect(result.state).toEqual(state)
    expect(result.events).toEqual([{ kind: 'purchase-rejected', reason: 'desk-occupied' }])
  })

  it('ignores steps without a purchase', () => {
    const state = makeState({ tokens: 100 })
    expect(rule(state, makeInput())).toEqual({ state, events: [] })
  })

  it('raises the price without float noise and by at least one token', () => {
    const noisy = createShopRule({
      ...DEFAULT_GAME_TUNING,
      shop: { priceGrowth: 1.1 },
    })
    const result = noisy(makeState({ tokens: 20, shop: makeShop() }), buy)
    expect(result.state.shop.clodPrice).toBe(22)
    const flat = createShopRule({ ...DEFAULT_GAME_TUNING, shop: { priceGrowth: 1 } })
    expect(flat(makeState({ tokens: 20, shop: makeShop() }), buy).state.shop.clodPrice).toBe(21)
  })
})
