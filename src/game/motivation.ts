import { clamp } from '../core'
import type { Clod, GameEvent } from '../core'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

type Advanced = { readonly clod: Clod; readonly events: readonly GameEvent[] }

function advanceClod(
  clod: Clod,
  seconds: number,
  tuning: GameTuning,
): Advanced {
  const activity = clod.activity
  switch (activity.kind) {
    case 'working':
    case 'distracted': {
      const base =
        activity.kind === 'distracted'
          ? tuning.motivation.drainPerSecond *
            tuning.motivation.distractedDrainMultiplier
          : tuning.motivation.drainPerSecond
      const rate = base * tuning.tiers[clod.tier].drainMultiplier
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
            motivation: tuning.motivation.recoveredMotivation,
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

/** Drains motivation (faster while distracted, slower on better tiers), sends empty Clods slacking and ends rate-limit cooldowns. */
export function createMotivationRule(tuning: GameTuning): Rule {
  return (state, input) => {
    const events: GameEvent[] = []
    const clods = state.clods.map((clod) => {
      const advanced = advanceClod(clod, input.stepSeconds, tuning)
      events.push(...advanced.events)
      return advanced.clod
    })
    return { state: { ...state, clods }, events }
  }
}
