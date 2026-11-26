import { distance, sweepFraction } from '../core'
import type {
  Direction,
  GameAction,
  GameEvent,
  GameState,
  StepResult,
  Vec2,
  WhipAim,
} from '../core'
import { circleInSector, sweepEntryFraction } from './arc'
import type { Sector } from './arc'
import { hitClod } from './clod-hit'
import type { Rule } from './step-result'
import { unchanged } from './step-result'
import { damageTroll } from './trolls'
import type { GameTuning } from './tuning'

const FACING_ANGLES: Readonly<Record<Direction, number>> = {
  right: 0,
  down: Math.PI / 2,
  left: Math.PI,
  up: -Math.PI / 2,
}

type WhipAction = Extract<GameAction, { readonly kind: 'whip' }>

/**
 * The part of a swing's arc the leading edge crossed in one step, as fractions
 * of the arc (0 at the trailing start, 1 at the far end). A target is hit when
 * its entry fraction is in `(from, to]`, so each target is hit at most once per swing.
 */
type SweptRange = { readonly from: number; readonly to: number }

/** Before any swing: a window that includes the very start of the arc. */
const BEFORE_START = -1

/** The swing direction: the facing, or towards the point (the facing if it is on the player). */
export function aimAngle(state: GameState, aim: WhipAim): number {
  const origin = state.player.position
  const fallback = FACING_ANGLES[state.player.facing]
  if (aim.kind === 'facing') return fallback
  const toTarget: Vec2 = {
    x: aim.target.x - origin.x,
    y: aim.target.y - origin.y,
  }
  if (distance(aim.target, origin) === 0) return fallback
  return Math.atan2(toTarget.y, toTarget.x)
}

/**
 * Hits every Clod and troll in the sector that the leading edge reaches within
 * `swept`: Clods first, then trolls, in state order.
 */
function sweep(
  state: GameState,
  sector: Sector,
  swept: SweptRange,
  fullTuning: GameTuning,
): StepResult {
  const tuning = fullTuning.whip
  const reached = (center: Vec2, radius: number): boolean => {
    if (!circleInSector(sector, center, radius)) return false
    const entry = sweepEntryFraction(sector, center, radius)
    return entry > swept.from && entry <= swept.to
  }
  let current = state
  const events: GameEvent[] = []
  let tokens = 0
  const clods = state.clods.map((clod) => {
    const desk = state.office.desks.find((d) => d.id === clod.deskId)
    if (desk === undefined) return clod
    if (!reached(desk.seat, tuning.clodHitRadius)) return clod
    const hit = hitClod(clod, tuning, fullTuning.tiers[clod.tier])
    events.push(...hit.events)
    tokens += hit.tokens
    return hit.clod
  })
  current = { ...current, clods, tokens: current.tokens + tokens }
  for (const troll of state.trolls) {
    if (!reached(troll.position, troll.radius)) continue
    const damaged = damageTroll(current, troll.id, tuning.trollDamage)
    current = damaged.state
    events.push(...damaged.events)
  }
  return { state: current, events }
}

function sectorOf(origin: Vec2, angle: number, tuning: GameTuning['whip']): Sector {
  return { origin, aimAngle: angle, arcWidth: tuning.arcWidth, range: tuning.range }
}

/** Starts a new swing, cancelling any swing in progress. Hits what the edge reaches at its start. */
function crack(
  state: GameState,
  action: WhipAction,
  fullTuning: GameTuning,
): StepResult {
  const tuning = fullTuning.whip
  const angle = aimAngle(state, action.aim)
  const started = {
    ...state,
    player: {
      ...state.player,
      whip: {
        kind: 'swinging' as const,
        aimAngle: angle,
        arcWidth: tuning.arcWidth,
        range: tuning.range,
        progress: 0,
      },
    },
  }
  const sector = sectorOf(state.player.position, angle, tuning)
  const hits = sweep(
    started,
    sector,
    { from: BEFORE_START, to: sweepFraction(0) },
    fullTuning,
  )
  return {
    state: hits.state,
    events: [{ kind: 'whip-cracked', aimAngle: angle }, ...hits.events],
  }
}

/** Moves the swing on by one step, hitting what the leading edge passes on the way. */
function advance(
  state: GameState,
  swing: Extract<GameState['player']['whip'], { readonly kind: 'swinging' }>,
  stepSeconds: number,
  fullTuning: GameTuning,
): StepResult {
  const tuning = fullTuning.whip
  const progress = swing.progress + stepSeconds / tuning.swingSeconds
  const next = progress >= 1 ? { kind: 'ready' as const } : { ...swing, progress }
  const swept: SweptRange = {
    from: sweepFraction(swing.progress),
    to: sweepFraction(progress),
  }
  const sector = sectorOf(state.player.position, swing.aimAngle, tuning)
  const hits = sweep(state, sector, swept, fullTuning)
  return {
    state: { ...hits.state, player: { ...hits.state.player, whip: next } },
    events: hits.events,
  }
}

/**
 * Whip input starts a new swing at once, even mid-swing: the old swing stops,
 * and targets it had not yet reached are not hit. Without input, a swing in
 * progress advances; otherwise nothing happens.
 */
export function createWhipRule(tuning: GameTuning): Rule {
  return (state, input) => {
    const action = input.actions.find(
      (candidate): candidate is WhipAction => candidate.kind === 'whip',
    )
    if (action !== undefined) return crack(state, action, tuning)
    const whip = state.player.whip
    if (whip.kind === 'swinging') {
      return advance(state, whip, input.stepSeconds, tuning)
    }
    return unchanged(state)
  }
}
