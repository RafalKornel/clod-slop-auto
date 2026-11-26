import { clamp, distance } from '../core'
import type { Clod, GameEvent, GameState, Vec2 } from '../core'
import { startFleeing } from './flee'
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
          clod: { ...clod, motivation, activity: startFleeing(seat) },
          events: [{ kind: 'clod-started-fleeing', clodId: clod.id }],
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
    case 'returning': {
      const arrived = seat !== null && distance(activity.position, seat) <= tuning.motivation.returnArrivalDistance
      return { clod: arrived ? { ...clod, activity: { kind: 'working' } } : clod, events: [] }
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
      const advanced = advanceClod(clod, input.stepSeconds, tuning, seatOf(state, clod))
      events.push(...advanced.events)
      return advanced.clod
    })
    return { state: { ...state, clods }, events }
  }
}

/** The seat of a Clod's desk, or null if the desk is gone. */
export function seatOf(state: GameState, clod: Clod): Vec2 | null {
  return state.office.desks.find((desk) => desk.id === clod.deskId)?.seat ?? null
}
