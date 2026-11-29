import { describe, expect, it } from 'vitest'
import { GameState, Player, PortProgress, STAGE_ORDER } from '../core'
import type { GameStateData } from '../core'
import { createShopRule } from './shop'
import { TEST_OFFICE_LEVELS, makeInput, makeState } from './testing'
import { DEFAULT_GAME_TUNING } from './tuning'
import { whipUpgradePrice, withWhipOffer } from './whip-offer'

const tuning = DEFAULT_GAME_TUNING
const rule = createShopRule(tuning, TEST_OFFICE_LEVELS)
const upgrade = { kind: 'upgrade-whip' } as const
const FIRST_PRICE = 60_000

/** Progress with the first `count` stages finished. */
function finished(count: number): PortProgress {
  return new PortProgress({
    stage: STAGE_ORDER[count] ?? 'modding',
    completion: 0,
    completedStages: STAGE_ORDER.slice(0, count),
  })
}

/** Player just below the drum kit (330..378, 200..232), so in range. */
function atDrumKit(overrides: Partial<GameStateData> = {}): GameState {
  const base = makeState()
  return new GameState({
    ...base,
    player: new Player({ ...base.player, position: { x: 340, y: 240 } }),
    progress: finished(4),
    ...overrides,
  })
}

function withLevel(state: GameState, whipLevel: number): GameState {
  return withWhipOffer(state.withPlayer(new Player({ ...state.player, whipLevel })), tuning.whip)
}

describe('whipUpgradePrice', () => {
  it('takes the price of each level from the list', () => {
    expect([1, 2, 3, 4, 5].map((level) => whipUpgradePrice(level, tuning.whip))).toEqual([
      60_000, 3_000_000, 90_000_000, 9_000_000_000, 900_000_000_000,
    ])
  })
})

describe('withWhipOffer', () => {
  it('offers the next level at its price once its stage is finished', () => {
    expect(withWhipOffer(makeState({ progress: finished(1) }), tuning.whip).shop.whipUpgrade).toEqual({
      kind: 'available',
      price: FIRST_PRICE,
      unlocks: ['backhand', 'charge-spin'],
    })
  })

  it('locks level n until n stages are finished, naming the stage', () => {
    for (let level = 1; level <= tuning.whip.upgrade.maxLevel; level += 1) {
      const short = makeState({ progress: finished(level - 1) })
      expect(withLevel(short, level - 1).shop.whipUpgrade).toEqual({
        kind: 'locked',
        stage: STAGE_ORDER[level - 1],
      })
      const enough = makeState({ progress: finished(level) })
      expect(withLevel(enough, level - 1).shop.whipUpgrade.kind).toBe('available')
    }
  })

  it('says the whip is maxed at the highest level', () => {
    const maxed = withLevel(makeState(), tuning.whip.upgrade.maxLevel)
    expect(maxed.shop.whipUpgrade).toEqual({ kind: 'max-level' })
  })
})

describe('upgrade-whip', () => {
  it('charges the price, raises the level and refreshes the offer', () => {
    const state = atDrumKit({ tokens: FIRST_PRICE + 60 })
    const result = rule(withLevel(state, 0), makeInput({ actions: [upgrade] }))
    expect(result.state.tokens).toBe(60)
    expect(result.state.player.whipLevel).toBe(1)
    expect(result.state.shop.whipUpgrade).toEqual({ kind: 'available', price: 3_000_000, unlocks: ['long-charge'] })
    expect(result.events).toEqual([{ kind: 'whip-upgraded', level: 1 }])
  })

  it('is refused when the player is out of range', () => {
    const state = withLevel(makeState({ tokens: 100 }), 0)
    const result = rule(state, makeInput({ actions: [upgrade] }))
    expect(result.state).toEqual(state)
    expect(result.events).toEqual([{ kind: 'purchase-rejected', reason: 'out-of-range' }])
  })

  it('is bought with interact at the drum kit', () => {
    const state = withLevel(atDrumKit({ tokens: FIRST_PRICE }), 0)
    const result = rule(state, makeInput({ actions: [{ kind: 'interact' }] }))
    expect(result.state.player.whipLevel).toBe(1)
    expect(result.events).toEqual([{ kind: 'whip-upgraded', level: 1 }])
  })

  it('is refused at Jayson', () => {
    // Just below Jayson (330..362, 80..112), out of range of the drum kit.
    const base = makeState({ tokens: 100 })
    const atJayson = base.withPlayer(new Player({ ...base.player, position: { x: 340, y: 120 } }))
    const result = rule(withLevel(atJayson, 0), makeInput({ actions: [upgrade] }))
    expect(result.state.player.whipLevel).toBe(0)
    expect(result.events).toEqual([{ kind: 'purchase-rejected', reason: 'out-of-range' }])
  })

  it('is refused when the player cannot pay', () => {
    const state = withLevel(atDrumKit({ tokens: FIRST_PRICE - 1 }), 0)
    const result = rule(state, makeInput({ actions: [upgrade] }))
    expect(result.state.player.whipLevel).toBe(0)
    expect(result.events).toEqual([{ kind: 'purchase-rejected', reason: 'not-enough-tokens' }])
  })

  it('is refused while the next level is locked', () => {
    const state = withLevel(atDrumKit({ tokens: 1e12, progress: finished(1) }), 1)
    const result = rule(state, makeInput({ actions: [upgrade] }))
    expect(result.state).toEqual(state)
    expect(result.events).toEqual([{ kind: 'purchase-rejected', reason: 'whip-upgrade-locked' }])
  })

  it('is not gated for the debug menu', () => {
    const state = withLevel(makeState(), 0)
    const result = rule(state, makeInput({ actions: [{ kind: 'debug', command: { kind: 'upgrade-whip' } }] }))
    expect(result.state.player.whipLevel).toBe(1)
  })

  it('is refused at the max level', () => {
    const maxed = withLevel(atDrumKit({ tokens: 10_000 }), tuning.whip.upgrade.maxLevel)
    const result = rule(maxed, makeInput({ actions: [upgrade] }))
    expect(result.state.player.whipLevel).toBe(tuning.whip.upgrade.maxLevel)
    expect(result.state.tokens).toBe(10_000)
    expect(result.events).toEqual([{ kind: 'purchase-rejected', reason: 'whip-max-level' }])
  })
})
