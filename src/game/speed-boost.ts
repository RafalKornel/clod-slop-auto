import { clamp } from '../core'
import type { SpeedBoost } from '../core'
import type { Rule } from './step-result'
import { unchanged } from './step-result'
import { startsSwing } from './whip'
import type { GameTuning } from './tuning'

/** A boost whose time left is at or under this many seconds has run out. Absorbs float error. */
const EXPIRY_EPSILON = 1e-9

/**
 * The walking speed boost from whip swings. A swing that starts (by a press, or by the auto attack)
 * adds a stack (up to the cap) and restarts the timer for all stacks. Other steps, including those
 * with a press ignored mid-swing,
 * count the timer down, and at zero the boost ends. Runs before the whip rule (see `startsSwing`).
 * The multiplier uses the whip level at the swing, so an upgrade counts from the next swing.
 */
export function createSpeedBoostRule(tuning: GameTuning): Rule {
  const boost = tuning.whip.speedBoost
  return (state, input) => {
    const { player } = state
    if (startsSwing(state, input, tuning)) {
      const previous = player.speedBoost.kind === 'boosted' ? player.speedBoost.stacks : 0
      const stacks = Math.min(previous + 1, boost.maxStacks)
      const level = clamp(player.whipLevel, 0, tuning.whip.upgrade.maxLevel)
      const bonusPerStack = boost.bonusPerStack + boost.bonusPerStackPerLevel * level
      const next: SpeedBoost = {
        kind: 'boosted',
        stacks,
        multiplier: 1 + stacks * bonusPerStack,
        secondsLeft: boost.durationSeconds,
      }
      return { state: state.withPlayer(player.withSpeedBoost(next)), events: [] }
    }
    const current = player.speedBoost
    if (current.kind !== 'boosted') return unchanged(state)
    const secondsLeft = current.secondsLeft - input.stepSeconds
    const next: SpeedBoost =
      secondsLeft <= EXPIRY_EPSILON ? { kind: 'none' } : { ...current, secondsLeft }
    return { state: state.withPlayer(player.withSpeedBoost(next)), events: [] }
  }
}
