import type { GameEvent, GameState, StepInput, StepResult } from '../core'

/** One rule of the game: the same shape as a `System`, with its tuning already bound. */
export type Rule = (state: GameState, input: StepInput) => StepResult

export function unchanged(state: GameState): StepResult {
  return { state, events: [] }
}

/** Runs rules in order, passing the state along and collecting events. */
export function chainRules(rules: readonly Rule[]): Rule {
  return (state, input) => {
    let current = state
    const events: GameEvent[] = []
    for (const rule of rules) {
      const result = rule(current, input)
      current = result.state
      events.push(...result.events)
    }
    return { state: current, events }
  }
}
