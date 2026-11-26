import { Troll, distance, normalize, subtract } from '../core'
import type {
  Clod,
  GameEvent,
  GameState,
  StepInput,
  StepResult,
  TrollId,
  Vec2,
} from '../core'
import type { Rule } from './step-result'
import { pickVariant } from './troll-variants'
import type { GameTuning } from './tuning'

/** A Clod that is distracted by a troll no longer in the office goes back to work (or flees at zero). */
function releaseOrphans(state: GameState): GameState {
  const alive = new Set<TrollId>(state.trolls.map((troll) => troll.id))
  let changed = false
  const clods = state.clods.map((clod): Clod => {
    if (clod.activity.kind !== 'distracted' || alive.has(clod.activity.trollId)) {
      return clod
    }
    changed = true
    if (clod.motivation > 0) return clod.backToWork()
    const seat = state.office.seatOf(clod)
    return seat === null ? clod : clod.startFleeing(seat)
  })
  return changed ? state.withClods(clods) : state
}

/** Removes a troll, emits `troll-removed` and frees the Clod it was spamming. */
export function removeTroll(state: GameState, trollId: TrollId): StepResult {
  return {
    state: releaseOrphans(state.withoutTroll(trollId)),
    events: [{ kind: 'troll-removed', trollId }],
  }
}

/**
 * Deals `damage` to a troll and emits `troll-hit`. At 0 health or below the
 * troll is removed, `troll-defeated` follows and its Clod is freed.
 */
export function damageTroll(
  state: GameState,
  trollId: TrollId,
  damage: number,
): StepResult {
  const troll = state.trollById(trollId)
  if (troll === null) return { state, events: [] }
  const hit: GameEvent = { kind: 'troll-hit', trollId, damage }
  const hurt = troll.damaged(damage)
  if (hurt.isDefeated) {
    return {
      state: releaseOrphans(state.withoutTroll(trollId)),
      events: [hit, { kind: 'troll-defeated', trollId }],
    }
  }
  return {
    state: state.withTroll(hurt),
    events: [hit],
  }
}

/**
 * The spot a troll walks to in order to spam a Clod: `spamDistance` from the
 * Clod's centre, on the side the troll comes from (straight below it when the
 * troll is on top of the Clod).
 */
export function contactPoint(clodAt: Vec2, trollAt: Vec2, spamDistance: number): Vec2 {
  const offset = subtract(trollAt, clodAt)
  const direction = distance(trollAt, clodAt) === 0 ? { x: 0, y: 1 } : normalize(offset)
  return { x: clodAt.x + direction.x * spamDistance, y: clodAt.y + direction.y * spamDistance }
}

function nextInterval(input: StepInput, tuning: GameTuning['troll']): number {
  const span = tuning.maxIntervalSeconds - tuning.minIntervalSeconds
  return tuning.minIntervalSeconds + input.random() * span
}

/**
 * Counts the schedule down and sends a troll towards a random unclaimed Clod.
 * When the timer fires it always draws `random` exactly three times, in this
 * order: next interval, Clod choice, troll variant (even if no troll spawns).
 */
function runSchedule(
  state: GameState,
  input: StepInput,
  tuning: GameTuning['troll'],
): GameState {
  const remaining = state.trollSchedule.secondsUntilNext - input.stepSeconds
  if (remaining > 0) {
    return state.withTrollSchedule({ secondsUntilNext: remaining })
  }
  const reset = { secondsUntilNext: nextInterval(input, tuning) }
  const claimed = state.claimedClodIds()
  const candidates = state.clods.filter((clod) => !claimed.has(clod.id))
  const chosen = candidates[Math.floor(input.random() * candidates.length)]
  const variantRoll = input.random()
  const at = chosen === undefined ? null : state.office.positionOf(chosen)
  if (state.trolls.length >= tuning.maxSimultaneous || chosen === undefined || at === null) {
    return state.withTrollSchedule(reset)
  }
  const troll = new Troll({
    id: `troll-${state.nextEntityNumber}`,
    variant: pickVariant(variantRoll),
    position: state.office.entrance,
    radius: tuning.radius,
    health: tuning.maxHealth,
    maxHealth: tuning.maxHealth,
    activity: {
      kind: 'walking',
      target: contactPoint(at, state.office.entrance, tuning.spamDistance),
      clodId: chosen.id,
    },
  })
  return state.addTroll(troll).withTrollSchedule(reset)
}

/**
 * Every troll follows its Clod. A troll walks to the spot beside the Clod's
 * current position, and starts spamming on arrival, unless the Clod is fleeing or
 * walking back: then it keeps chasing and does not spam. A troll whose Clod is
 * gone is removed.
 */
function runPursuit(state: GameState, tuning: GameTuning['troll']): StepResult {
  const events: GameEvent[] = []
  const trolls: Troll[] = []
  for (const troll of state.trolls) {
    const clod = state.clodById(troll.clodId)
    const at = clod === null ? null : state.office.positionOf(clod)
    if (clod === null || at === null) {
      events.push({ kind: 'troll-removed', trollId: troll.id })
      continue
    }
    const catchable = !clod.isOffSeat
    if (troll.activity.kind === 'spamming' && catchable) {
      trolls.push(troll)
      continue
    }
    const target = contactPoint(at, troll.position, tuning.spamDistance)
    if (catchable && distance(troll.position, target) <= tuning.arrivalDistance) {
      trolls.push(troll.startSpamming(clod.id))
      events.push({ kind: 'troll-arrived', trollId: troll.id })
      continue
    }
    trolls.push(troll.walkTo(target, clod.id))
  }
  return { state: state.withTrolls(trolls), events }
}

/** Distracts the Clod of each spamming troll that is at work. */
function distractVictims(state: GameState): GameState {
  const clods = state.clods.map((clod): Clod => {
    if (!clod.isWorking) return clod
    const troll = state.trolls.find(
      (t) => t.activity.kind === 'spamming' && t.activity.clodId === clod.id,
    )
    if (troll === undefined) return clod
    return clod.distractedBy(troll.id)
  })
  return releaseOrphans(state.withClods(clods))
}

/**
 * The troll event: spawns trolls on a timer, has every troll follow its Clod and
 * spam it on arrival (distracting it), and keeps Clods and trolls consistent.
 */
export function createTrollRule(tuning: GameTuning): Rule {
  return (state, input) => {
    const scheduled = runSchedule(state, input, tuning.troll)
    const pursued = runPursuit(scheduled, tuning.troll)
    return {
      state: distractVictims(pursued.state),
      events: pursued.events,
    }
  }
}
