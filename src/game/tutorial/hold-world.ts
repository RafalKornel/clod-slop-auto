import type { System } from '../../core'

/** Runs `system` (physics) for the player only: enemies, Clods and subagents stay as they were. */
export function holdWorld(system: System): System {
  return (state, input) => {
    const result = system(state, input)
    const held = result.state
      .withEnemies(state.enemies)
      .withClods(state.clods)
      .withSubagents(state.subagents)
    return { state: held, events: result.events }
  }
}
