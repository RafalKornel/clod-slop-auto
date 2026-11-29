import type { GameAction, GameEvent, GameState, StepResult } from '../core'
import { buyClod } from './buy-clod'
import { buyDesk } from './buy-desk'
import { performDebug } from './debug'
import { resolveInteract } from './interaction'
import type { OfficeLevels } from './office-levels'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'
import { upgradeClod } from './upgrade-clod'
import { upgradeOffice } from './upgrade-office'
import { upgradeWhip } from './whip-upgrade'

function perform(
  state: GameState,
  action: GameAction,
  tuning: GameTuning,
  levels: OfficeLevels,
): StepResult {
  switch (action.kind) {
    case 'interact': {
      const resolved = resolveInteract(state, tuning.interaction.range)
      // `resolveInteract` never returns `interact` itself, so this cannot loop.
      return resolved === null
        ? { state, events: [] }
        : perform(state, resolved, tuning, levels)
    }
    case 'buy-clod':
      return buyClod(state, action.deskId, tuning)
    case 'buy-desk':
      return buyDesk(state, action.spotId, tuning)
    case 'upgrade-clod':
      return upgradeClod(state, action.clodId, tuning)
    case 'upgrade-office':
      return upgradeOffice(state, tuning, levels)
    case 'upgrade-whip':
      return upgradeWhip(state, tuning)
    case 'debug':
      return performDebug(state, action.command, tuning, levels)
    case 'move':
    case 'whip':
    case 'whip-held':
    case 'tutorial':
      return { state, events: [] }
  }
}

/**
 * Handles `interact` (the nearest interactable's offer, resolved against the
 * state at that moment; the TV and empty space do nothing) and the targeted
 * purchases. Every purchase needs the player in range of its target. Debug menu
 * commands (see `debug.ts`) go through here too.
 */
export function createShopRule(tuning: GameTuning, levels: OfficeLevels): Rule {
  return (state, input) => {
    let current = state
    const events: GameEvent[] = []
    for (const action of input.actions) {
      const result = perform(current, action, tuning, levels)
      current = result.state
      events.push(...result.events)
    }
    return { state: current, events }
  }
}
