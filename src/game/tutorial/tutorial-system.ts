import type { GameAction, System, TutorialStepMode } from '../../core'
import type { GameTuning } from '../tuning'
import { advanceTutorial } from './advance'
import { holdSpawns } from './scripted-spawns'

/** While a card explains, the player can only walk: nothing is whipped or bought by accident. */
function allowed(mode: TutorialStepMode, actions: readonly GameAction[]): readonly GameAction[] {
  if (mode === 'task') return actions
  return actions.filter(
    (action) => action.kind === 'move' || action.kind === 'debug' || action.kind === 'tutorial',
  )
}

/**
 * The game under the tutorial. With no card on screen it runs `running`; with one it runs `frozen`,
 * where only the player acts (see `holdWorld`). Then the tutorial moves on. With the tutorial off
 * this is `running`.
 */
export function createTutorialSystem(running: System, frozen: System, tuning: GameTuning): System {
  return (state, input) => {
    const { tutorial } = state
    const result =
      tutorial.kind === 'off'
        ? running(state, input)
        : tutorial.card.kind === 'none'
          ? running(holdSpawns(state, tutorial.seen, tuning), input)
          : frozen(state, { ...input, actions: allowed(tutorial.card.mode, input.actions) })
    // The tutorial sees every action, also the ones the frozen world ignores.
    return {
      state: advanceTutorial(result.state, state, result.events, input, tuning),
      events: result.events,
    }
  }
}
