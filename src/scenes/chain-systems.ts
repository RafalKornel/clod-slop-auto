import type { GameEvent, System } from '../core'

/** Runs systems in order, passing the state along and collecting events. */
export function chainSystems(systems: readonly System[]): System {
  return (state, input) => {
    let current = state
    const events: GameEvent[] = []
    for (const system of systems) {
      const result = system(current, input)
      current = result.state
      events.push(...result.events)
    }
    return { state: current, events }
  }
}
