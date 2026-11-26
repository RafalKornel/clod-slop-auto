import { clamp } from '../core'
import type { Clod, GameEvent } from '../core'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

type Advanced = { readonly clod: Clod; readonly events: readonly GameEvent[] }

function advanceClod(
  clod: Clod,
  seconds: number,
  tuning: GameTuning['motivation'],
): Advanced {
  const activity = clod.activity
  switch (activity.kind) {
    case 'working':
    case 'distracted': {
      const rate =
        activity.kind === 'distracted'
          ? tuning.drainPerSecond * tuning.distractedDrainMultiplier
          : tuning.drainPerSecond
      const motivation = clamp(clod.motivation - rate * seconds, 0, 1)
      if (motivation <= 0) {
        return {
          clod: { ...clod, motivation, activity: { kind: 'slacking' } },
          events: [{ kind: 'clod-started-slacking', clodId: clod.id }],
        }
      }
      return { clod: { ...clod, motivation }, events: [] }
    }
    case 'rate-limited': {
      const remainingSeconds = activity.remainingSeconds - seconds
      if (remainingSeconds <= 0) {
        return {
          clod: {
            ...clod,
            motivation: tuning.recoveredMotivation,
            activity: { kind: 'working' },
          },
          events: [],
        }
      }
      return {
        clod: { ...clod, activity: { kind: 'rate-limited', remainingSeconds } },
        events: [],
      }
    }
    case 'slacking':
      return { clod, events: [] }
  }
}

/** Drains motivation (faster while distracted), sends empty Clods slacking and ends rate-limit cooldowns. */
export function createMotivationRule(tuning: GameTuning): Rule {
  return (state, input) => {
    const events: GameEvent[] = []
    const clods = state.clods.map((clod) => {
      const advanced = advanceClod(clod, input.stepSeconds, tuning.motivation)
      events.push(...advanced.events)
      return advanced.clod
    })
    return { state: { ...state, clods }, events }
  }
}
