import { describe, expect, it } from 'vitest'
import { DEFAULT_GAME_TUNING } from './tuning'

describe('DEFAULT_GAME_TUNING', () => {
  it('gives every tier a positive whole-number steady token rate', () => {
    for (const [tier, effects] of Object.entries(DEFAULT_GAME_TUNING.tiers)) {
      expect(Number.isInteger(effects.tokensPerSecond), `${tier} is a whole number`).toBe(true)
      expect(effects.tokensPerSecond, `${tier} is positive`).toBeGreaterThan(0)
    }
  })
})
