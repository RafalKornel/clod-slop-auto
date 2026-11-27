import { Troll } from '../core'
import type { Clod, GameState, RandomSource, StepInput, Vec2 } from '../core'
import { pickGroupSize } from './group-size'
import type { Rule } from './step-result'
import { pickTrollLevel } from './troll-level'
import { groupPosition } from './troll-group'
import { pickVariant } from './troll-variants'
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

function nextInterval(input: StepInput, spawn: TrollSpawn): number {
  const span = spawn.maxIntervalSeconds - spawn.minIntervalSeconds
  return spawn.minIntervalSeconds + input.random() * span
}

/** The three rolls of one troll in a group: which Clod it takes, its variant and its level. */
type TrollRolls = {
  readonly clod: number
  readonly variant: number
  readonly level: number
}

/** A Clod that is free to take, with its seat's position in the office. */
type FreeClod = {
  readonly clod: Clod
  readonly at: Vec2
}

/** Draws the three rolls of each of `count` trolls, in order: Clod, variant, level. */
function drawRolls(count: number, random: RandomSource): readonly TrollRolls[] {
  const rolls: TrollRolls[] = []
  for (let index = 0; index < count; index++) {
    const clod = random()
    const variant = random()
    const level = random()
    rolls.push({ clod, variant, level })
  }
  return rolls
}

/**
 * Takes the Clod for a roll out of `free` (the list is changed: a taken Clod is
 * removed). Null if no Clod is free.
 */
function takeFreeClod(roll: number, free: FreeClod[]): FreeClod | null {
  if (free.length === 0) return null
  const index = Math.max(0, Math.min(free.length - 1, Math.floor(roll * free.length)))
  const [taken] = free.splice(index, 1)
  return taken ?? null
}

/**
 * Counts the schedule down and, when the timer fires, sends a group of trolls
 * from the entrance. The spawn entry is the one for the office's level.
 *
 * When the timer fires it always draws `random` in this order, even if fewer trolls
 * spawn or none does: next interval, group size, then for each troll of the rolled
 * group size (3 draws each) Clod choice, variant, level. That is 2 + 3 * group size draws.
 *
 * The number that spawns is the group size, clipped to `maxSimultaneous` minus the
 * trolls already in the office (never below 0). Nothing spawns when no Clod is
 * unclaimed. Each spawned troll takes a different unclaimed Clod; a troll left over
 * roams (see `enemies.ts`, it picks up a free Clod later). Trolls of the group stand
 * side by side at the entrance (see `groupPosition`).
 */
function runSchedule(state: GameState, input: StepInput, tuning: GameTuning): GameState {
  const remaining = state.trollSchedule.secondsUntilNext - input.stepSeconds
  if (remaining > 0) {
    return state.withTrollSchedule({ secondsUntilNext: remaining })
  }
  const spawn = spawnForOfficeLevel(tuning.troll.byOfficeLevel, state.office.level)
  const reset = { secondsUntilNext: nextInterval(input, spawn) }
  const groupSize = pickGroupSize(input.random(), spawn.groupSizeWeights)
  const rolls = drawRolls(groupSize, input.random)
  const trollCount = state.enemies.filter((enemy) => enemy.kind === 'troll').length
  const count = Math.max(0, Math.min(groupSize, spawn.maxSimultaneous - trollCount))
  const claimed = state.claimedClodIds()
  const free: FreeClod[] = []
  for (const clod of state.clods) {
    if (claimed.has(clod.id)) continue
    const at = state.office.positionOf(clod)
    if (at !== null) free.push({ clod, at })
  }
  if (count === 0 || free.length === 0) {
    return state.withTrollSchedule(reset)
  }
  let next = state
  for (const [index, roll] of rolls.slice(0, count).entries()) {
    const level = pickTrollLevel(roll.level, spawn.levelWeights)
    const body = tuning.enemies.troll[level]
    const position = groupPosition(
      state.office.entrance,
      index,
      count,
      tuning.troll.groupSpacing,
      body.radius,
      state.office.bounds,
    )
    // Same as `Enemy.startRoaming`: heading 0, turn due at once.
    const fresh = new Troll({
      id: `enemy-${next.nextEntityNumber}`,
      variant: pickVariant(roll.variant),
      level,
      position,
      radius: body.radius,
      health: body.maxHealth,
      maxHealth: body.maxHealth,
      secondsUntilAttack: 0,
      activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 0 },
    })
    const taken = takeFreeClod(roll.clod, free)
    const troll =
      taken === null
        ? fresh
        : fresh.walkTo(fresh.engagePoint(taken.at, body.spamDistance), taken.clod.id)
    next = next.addEnemy(troll)
  }
  return next.withTrollSchedule(reset)
}

/** The spawn rule for trolls: spawns a group on a timer, at the entrance, each walking to a Clod. */
export function createTrollSpawnRule(tuning: GameTuning): Rule {
  return (state, input) => ({
    state: runSchedule(state, input, tuning),
    events: [],
  })
}
