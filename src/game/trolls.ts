import { clamp, distance } from '../core'
import type {
  Clod,
  GameEvent,
  GameState,
  StepInput,
  StepResult,
  Troll,
  TrollId,
  Vec2,
} from '../core'
import type { Rule } from './step-result'
import { pickVariant } from './troll-variants'
import type { GameTuning } from './tuning'

/** A Clod that is distracted by a troll no longer in the office goes back to work. */
function releaseOrphans(state: GameState): GameState {
  const alive = new Set<TrollId>(state.trolls.map((troll) => troll.id))
  let changed = false
  const clods = state.clods.map((clod): Clod => {
    if (clod.activity.kind !== 'distracted' || alive.has(clod.activity.trollId)) {
      return clod
    }
    changed = true
    const activity =
      clod.motivation <= 0 ? { kind: 'slacking' as const } : { kind: 'working' as const }
    return { ...clod, activity }
  })
  return changed ? { ...state, clods } : state
}

function withoutTroll(state: GameState, trollId: TrollId): GameState {
  const trolls = state.trolls.filter((troll) => troll.id !== trollId)
  return releaseOrphans({ ...state, trolls })
}

/** Removes a troll, emits `troll-removed` and frees the Clod it was spamming. */
export function removeTroll(state: GameState, trollId: TrollId): StepResult {
  return {
    state: withoutTroll(state, trollId),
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
  const troll = state.trolls.find((candidate) => candidate.id === trollId)
  if (troll === undefined) return { state, events: [] }
  const hit: GameEvent = { kind: 'troll-hit', trollId, damage }
  const health = troll.health - damage
  if (health <= 0) {
    return {
      state: withoutTroll(state, trollId),
      events: [hit, { kind: 'troll-defeated', trollId }],
    }
  }
  return {
    state: {
      ...state,
      trolls: state.trolls.map((t) => (t.id === trollId ? { ...t, health } : t)),
    },
    events: [hit],
  }
}

/** The spot just below the Clod's desk, where the player can reach it. */
function spotNextToDesk(
  state: GameState,
  clod: Clod,
  tuning: GameTuning['troll'],
): Vec2 | null {
  const desk = state.office.desks.find((d) => d.id === clod.deskId)
  if (desk === undefined) return null
  const { bounds } = state.office
  const inset = tuning.radius + 1
  return {
    x: clamp(desk.seat.x, bounds.x + inset, bounds.x + bounds.width - inset),
    y: clamp(
      desk.bounds.y + desk.bounds.height + tuning.radius + tuning.deskGap,
      bounds.y + inset,
      bounds.y + bounds.height - inset,
    ),
  }
}

/** Clods that a troll already spams or is walking towards. */
function claimedClodIds(state: GameState, tuning: GameTuning['troll']): Set<string> {
  const claimed = new Set<string>()
  for (const troll of state.trolls) {
    if (troll.activity.kind === 'spamming') {
      claimed.add(troll.activity.clodId)
      continue
    }
    const walkingTarget = troll.activity.target
    for (const clod of state.clods) {
      const spot = spotNextToDesk(state, clod, tuning)
      if (spot !== null && distance(spot, walkingTarget) < 1) claimed.add(clod.id)
    }
  }
  return claimed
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
    return { ...state, trollSchedule: { secondsUntilNext: remaining } }
  }
  const reset = { secondsUntilNext: nextInterval(input, tuning) }
  const claimed = claimedClodIds(state, tuning)
  const candidates = state.clods.filter((clod) => !claimed.has(clod.id))
  const chosen = candidates[Math.floor(input.random() * candidates.length)]
  const variantRoll = input.random()
  if (state.trolls.length >= tuning.maxSimultaneous || chosen === undefined) {
    return { ...state, trollSchedule: reset }
  }
  const target = spotNextToDesk(state, chosen, tuning)
  if (target === null) return { ...state, trollSchedule: reset }
  const troll: Troll = {
    id: `troll-${state.nextEntityNumber}`,
    variant: pickVariant(variantRoll),
    position: state.office.entrance,
    radius: tuning.radius,
    health: tuning.maxHealth,
    maxHealth: tuning.maxHealth,
    activity: { kind: 'walking', target, clodId: chosen.id },
  }
  return {
    ...state,
    trolls: [...state.trolls, troll],
    nextEntityNumber: state.nextEntityNumber + 1,
    trollSchedule: reset,
  }
}

function nearestFreeClod(
  state: GameState,
  point: Vec2,
  taken: ReadonlySet<string>,
): Clod | null {
  let best: Clod | null = null
  let bestDistance = Infinity
  for (const clod of state.clods) {
    const desk = state.office.desks.find((d) => d.id === clod.deskId)
    if (desk === undefined || taken.has(clod.id)) continue
    const gap = distance(desk.seat, point)
    if (gap < bestDistance) {
      best = clod
      bestDistance = gap
    }
  }
  return best
}

/** Walking trolls that reached their target start spamming the nearest free Clod. */
function runArrivals(state: GameState, tuning: GameTuning['troll']): StepResult {
  const events: GameEvent[] = []
  const taken = new Set<string>()
  for (const troll of state.trolls) {
    if (troll.activity.kind === 'spamming') taken.add(troll.activity.clodId)
  }
  const trolls: Troll[] = []
  for (const troll of state.trolls) {
    const { activity } = troll
    if (
      activity.kind !== 'walking' ||
      distance(troll.position, activity.target) > tuning.arrivalDistance
    ) {
      trolls.push(troll)
      continue
    }
    const victim = nearestFreeClod(state, activity.target, taken)
    if (victim === null) {
      // Nobody left to spam: the troll gives up instead of standing there forever.
      events.push({ kind: 'troll-removed', trollId: troll.id })
      continue
    }
    taken.add(victim.id)
    trolls.push({ ...troll, activity: { kind: 'spamming', clodId: victim.id } })
    events.push({ kind: 'troll-arrived', trollId: troll.id })
  }
  return { state: { ...state, trolls }, events }
}

/** Distracts the Clod of each spamming troll, and drops trolls whose Clod is gone. */
function syncVictims(state: GameState): StepResult {
  const events: GameEvent[] = []
  const clodIds = new Set<string>(state.clods.map((clod) => clod.id))
  const trolls = state.trolls.filter((troll) => {
    if (troll.activity.kind === 'walking' || clodIds.has(troll.activity.clodId)) {
      return true
    }
    events.push({ kind: 'troll-removed', trollId: troll.id })
    return false
  })
  const clods = state.clods.map((clod): Clod => {
    if (clod.activity.kind !== 'working') return clod
    const troll = trolls.find(
      (t) => t.activity.kind === 'spamming' && t.activity.clodId === clod.id,
    )
    if (troll === undefined) return clod
    return { ...clod, activity: { kind: 'distracted', trollId: troll.id } }
  })
  return { state: releaseOrphans({ ...state, trolls, clods }), events }
}

/**
 * The troll event: spawns trolls on a timer, switches arrived trolls to
 * spamming (distracting their Clod) and keeps Clods and trolls consistent.
 */
export function createTrollRule(tuning: GameTuning): Rule {
  return (state, input) => {
    const scheduled = runSchedule(state, input, tuning.troll)
    const arrived = runArrivals(scheduled, tuning.troll)
    const synced = syncVictims(arrived.state)
    return {
      state: synced.state,
      events: [...arrived.events, ...synced.events],
    }
  }
}
