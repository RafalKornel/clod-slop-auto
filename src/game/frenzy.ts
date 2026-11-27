import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

/**
 * Runs every Clod's frenzy timer, whatever the Clod is doing: frenzy, then cooldown, then
 * calm. A whip hit starts a frenzy (see `clod-hit.ts`) and an enemy hit ends it early
 * (see `enemies.ts`).
 */
export function createFrenzyRule(tuning: GameTuning): Rule {
  return (state, input) => {
    const clods = state.clods.map((clod) =>
      clod.advanceFrenzy(input.stepSeconds, tuning.frenzy.cooldownSeconds),
    )
    return { state: state.withClods(clods), events: [] }
  }
}
