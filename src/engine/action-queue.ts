import type { ActionSink, GameAction } from '../core'

export type ActionQueue = {
  /** For `ui`: the action is delivered to the next step. */
  readonly push: ActionSink
  /** Returns the queued actions and empties the queue. */
  readonly drain: () => readonly GameAction[]
}

export function createActionQueue(): ActionQueue {
  let queued: GameAction[] = []
  return {
    push(action) {
      queued.push(action)
    },
    drain() {
      const actions = queued
      queued = []
      return actions
    },
  }
}
