import type { GameState } from '../../core'
import { act, done } from './controller'
import type { Controller } from './controller'

export type WaitOrder = {
  /** Stop once this many tokens are held. 0 means no token goal. */
  readonly untilTokens: number
  /** Stop early when a Clod starts fleeing, an enemy appears or a stage completes. */
  readonly interrupt: boolean
}

type Watched = { readonly fleeing: ReadonlySet<string>; readonly enemies: ReadonlySet<string> }

function watched(state: GameState): Watched {
  return {
    fleeing: new Set(state.clods.filter((clod) => clod.activity.kind === 'fleeing').map((clod) => clod.id)),
    enemies: new Set(state.enemies.map((enemy) => enemy.id)),
  }
}

function added(now: ReadonlySet<string>, before: ReadonlySet<string>): readonly string[] {
  return [...now].filter((id) => !before.has(id))
}

/** Stands still. Its duration is set by the run (see `runController`). */
export function waitController(order: WaitOrder): Controller {
  let seen: Watched | null = null
  return (state, lastEvents) => {
    if (order.untilTokens > 0 && state.tokens >= order.untilTokens) {
      return done('completed', `holding ${state.tokens} tokens`)
    }
    const now = watched(state)
    const before = seen ?? now
    seen = now
    if (order.interrupt) {
      const [fled] = added(now.fleeing, before.fleeing)
      if (fled !== undefined) return done('interrupted', `${fled} started fleeing`)
      const [enemy] = added(now.enemies, before.enemies)
      if (enemy !== undefined) return done('interrupted', `${enemy} appeared`)
      if (lastEvents.some((event) => event.kind === 'stage-completed')) {
        return done('interrupted', 'a stage completed')
      }
    }
    return act([])
  }
}
