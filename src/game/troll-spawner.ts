import { Troll } from '../core'
import type { Clod, GameState, StepInput, TrollSchedule, Vec2 } from '../core'
import { engageSpot } from './engage-spot'
import { entranceSpot } from './entrance-spot'
import { pickEntrance } from './pick-entrance'
import type { Rule } from './step-result'
import { pickVariant } from './troll-variants'
import { nextTroll } from './troll-wave'
import type { GameTuning, TrollSpawn } from './tuning'

/**
 * The spawn rule for the office's level: index 0 is level 1, and a level above
 * the list uses the last entry.
 */
export function spawnForOfficeLevel(
  byOfficeLevel: readonly [TrollSpawn, ...TrollSpawn[]],
  officeLevel: number,
): TrollSpawn {
  const index = Math.max(0, Math.min(byOfficeLevel.length, officeLevel) - 1)
  return byOfficeLevel[index] ?? byOfficeLevel[0]
}

/** A Clod that is free to take, with its seat's position in the office. */
type FreeClod = {
  readonly clod: Clod
  readonly at: Vec2
}

function freeClods(state: GameState): readonly FreeClod[] {
  const claimed = state.claimedClodIds()
  return state.clods.flatMap((clod) => {
    const at = claimed.has(clod.id) ? null : state.office.positionOf(clod)
    return at === null ? [] : [{ clod, at }]
  })
}

/**
 * Counts the schedule down and, when the timer fires, sends one troll to one of the office's troll
 * spots. The spawn entry is the one for the office's level.
 *
 * Draws `random` in this order: the delay to the next troll (always), then, if a troll comes: its
 * level (see `nextTroll`), Clod choice, variant, and its spot (see `pickEntrance`).
 *
 * No troll comes while `maxSimultaneous` are in the office: that one is skipped. A troll of a
 * `random` wave also needs an unclaimed Clod; a swarm's troll comes without one and roams (see
 * `enemies.ts`, it picks up a free Clod later). A spot on the floor is moved off any wall.
 */
function runSchedule(state: GameState, input: StepInput, tuning: GameTuning): GameState {
  const { trollSchedule } = state
  const remaining = trollSchedule.secondsUntilNext - input.stepSeconds
  if (remaining > 0) {
    return state.withTrollSchedule({ ...trollSchedule, secondsUntilNext: remaining })
  }
  const spawn = spawnForOfficeLevel(tuning.troll.byOfficeLevel, state.office.level)
  const delay = spawn.baseDelaySeconds + input.random() * spawn.randomDelaySeconds
  const reset: TrollSchedule = { ...trollSchedule, secondsUntilNext: delay }
  const trollCount = state.enemies.filter((enemy) => enemy.kind === 'troll').length
  const free = freeClods(state)
  const canRoam = spawn.wave.kind === 'swarm'
  if (trollCount >= spawn.maxSimultaneous || (free.length === 0 && !canRoam)) {
    return state.withTrollSchedule(reset)
  }
  const { level, swarm } = nextTroll(spawn.wave, trollSchedule.swarm, state.office.level, input.random)
  const clodRoll = input.random()
  const variant = pickVariant(input.random())
  const entrance = pickEntrance(state.office.trollEntrances, input.random)
  const body = tuning.enemies.troll[level]
  const spot = entranceSpot(entrance, body.radius)
  // Same as `Enemy.startRoaming`: heading 0, turn due at once.
  const fresh = new Troll({
    id: `enemy-${state.nextEntityNumber}`,
    variant,
    level,
    // A spot off the floor (the boat) stays as it is; on the floor, no troll starts inside a wall.
    position: state.office.isOverboard(spot, body.radius)
      ? spot
      : state.office.clearSpotNear(spot, body.radius),
    radius: body.radius,
    health: body.maxHealth,
    maxHealth: body.maxHealth,
    push: { kind: 'none' },
    activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 0 },
  })
  const index = Math.max(0, Math.min(free.length - 1, Math.floor(clodRoll * free.length)))
  const taken = free[index]
  const troll =
    taken === undefined
      ? fresh
      : fresh.walkTo(engageSpot(fresh, taken.at, body.spamDistance, state.office), taken.clod.id)
  return state.addEnemy(troll).withTrollSchedule({ ...reset, swarm })
}

/** The spawn rule for trolls: one at a time on a timer, at a troll spot, walking to a Clod. */
export function createTrollSpawnRule(tuning: GameTuning): Rule {
  return (state, input) => ({
    state: runSchedule(state, input, tuning),
    events: [],
  })
}
