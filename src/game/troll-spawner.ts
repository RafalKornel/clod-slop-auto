import { Troll } from '../core'
import type { Clod, GameState, StepInput, Vec2 } from '../core'
import { engageSpot } from './engage-spot'
import type { Rule } from './step-result'
import { groupPosition } from './troll-group'
import { pickEntrance } from './pick-entrance'
import { pickVariant } from './troll-variants'
import { planWave } from './troll-wave'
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

/** A Clod that is free to take, with its seat's position in the office. */
type FreeClod = {
  readonly clod: Clod
  readonly at: Vec2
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
 * from one of the entrances. The spawn entry is the one for the office's level.
 *
 * When the timer fires it always draws `random` in this order, even if fewer trolls
 * spawn or none does: next interval, then the draws of the entry's wave (see `planWave`).
 *
 * The number that spawns is the wave's size, clipped to `maxSimultaneous` minus the
 * trolls already in the office (never below 0): the first of the wave come. Nothing spawns
 * when no Clod is unclaimed. Each spawned troll takes a different unclaimed Clod; a troll
 * left over roams (see `enemies.ts`, it picks up a free Clod later). A group that spawns draws
 * its entrance last (see `pickEntrance`). Trolls of the group
 * stand side by side at that entrance (see `groupPosition`), closer together when its area is
 * too narrow for them, and moved off any wall there.
 */
function runSchedule(state: GameState, input: StepInput, tuning: GameTuning): GameState {
  const remaining = state.trollSchedule.secondsUntilNext - input.stepSeconds
  if (remaining > 0) {
    return state.withTrollSchedule({ secondsUntilNext: remaining })
  }
  const spawn = spawnForOfficeLevel(tuning.troll.byOfficeLevel, state.office.level)
  const reset = { secondsUntilNext: nextInterval(input, spawn) }
  const wave = planWave(spawn.wave, input.random)
  const trollCount = state.enemies.filter((enemy) => enemy.kind === 'troll').length
  const count = Math.max(0, Math.min(wave.length, spawn.maxSimultaneous - trollCount))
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
  const entrance = pickEntrance(state.office.entrances, input.random)
  for (const [index, { level, clodRoll, variantRoll }] of wave.slice(0, count).entries()) {
    const body = tuning.enemies.troll[level]
    const room = entrance.area.width - body.radius * 2
    const spacing = Math.min(tuning.troll.groupSpacing, room / Math.max(1, count - 1))
    // Off any wall next to the entrance, so no troll starts inside one.
    const position = state.office.clearSpotNear(
      groupPosition(entrance.at, index, count, spacing, body.radius, entrance.area),
      body.radius,
    )
    // Same as `Enemy.startRoaming`: heading 0, turn due at once.
    const fresh = new Troll({
      id: `enemy-${next.nextEntityNumber}`,
      variant: pickVariant(variantRoll),
      level,
      position,
      radius: body.radius,
      health: body.maxHealth,
      maxHealth: body.maxHealth,
      secondsUntilAttack: 0,
      push: { kind: 'none' },
      activity: { kind: 'roaming', heading: 0, secondsUntilTurn: 0 },
    })
    const taken = takeFreeClod(clodRoll, free)
    const troll =
      taken === null
        ? fresh
        : fresh.walkTo(engageSpot(fresh, taken.at, body.spamDistance, state.office), taken.clod.id)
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
