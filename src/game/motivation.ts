import { clamp, distance } from '../core'
import type { Clod, GameEvent, Vec2 } from '../core'
import type { Rule } from './step-result'
import type { GameTuning } from './tuning'

type Advanced = { readonly clod: Clod; readonly events: readonly GameEvent[] }

function advanceClod(
  clod: Clod,
  seconds: number,
  tuning: GameTuning,
  seat: Vec2 | null,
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
      if (motivation <= 0 && seat !== null) {
        return {
          clod: clod.withMotivation(motivation).startFleeing(seat),
          events: [{ kind: 'clod-started-fleeing', clodId: clod.id }],
        }
      }
      return { clod: clod.withMotivation(motivation), events: [] }
    }
    case 'rate-limited': {
      const remainingSeconds = activity.remainingSeconds - seconds
      if (remainingSeconds <= 0) {
        return {
          clod: clod.withMotivation(tuning.motivation.recoveredMotivation).backToWork(),
          events: [],
        }
      }
      return { clod: clod.rateLimitedFor(remainingSeconds), events: [] }
    }
    case 'returning': {
      const arrived = seat !== null && distance(activity.position, seat) <= tuning.motivation.returnArrivalDistance
      return { clod: arrived ? clod.backToWork() : clod, events: [] }
    }
    case 'fleeing':
      return { clod, events: [] }
  }
}

/**
 * Drains motivation (faster while distracted, slower on better tiers), sends
 * empty Clods fleeing, ends rate-limit cooldowns and puts a returning Clod back to
 * work once it reaches its seat. A Clod at zero flees from its seat.
 */
export function createMotivationRule(tuning: GameTuning): Rule {
  return (state, input) => {
    const events: GameEvent[] = []
    const clods = state.clods.map((clod) => {
      const advanced = advanceClod(clod, input.stepSeconds, tuning, state.office.seatOf(clod))
      events.push(...advanced.events)
      return advanced.clod
    })
    return { state: state.withClods(clods), events }
  }
}
