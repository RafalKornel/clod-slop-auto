import { clamp, distance } from '../core'
import type { Clod, GameEvent, Vec2 } from '../core'
import type { Rule } from './step-result'
import { capacityUnits } from './capacity'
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
    case 'working': {
      const tier = tuning.tiers[clod.tier]
      const rate = (tuning.motivation.drainPerSecond * tier.drainMultiplier) / capacityUnits(tier.motivationCapacity)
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
          clod: clod.withMotivation(tuning.motivation.recoveredMotivation).endRateLimit(),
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
 * Drains motivation (slower on better tiers, as a fraction of each tier's capacity), sends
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
