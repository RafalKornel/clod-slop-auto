import { rectAround, sweepFraction } from '../core'
import type { GameEvent, GameState, RandomSource, StepResult, SweepDirection, Swing } from '../core'
import { sweepEntryForRect } from './arc'
import type { Sector } from './arc'
import type { GameTuning } from './tuning'
import { planSwing } from './whip-aim'
import { LASH_POWER, hitWhipTargets } from './whip-hits'
import type { Reach } from './whip-hits'
import { whipStats } from './whip-stats'

/**
 * The part of a swing's arc the leading edge crossed in one step, as fractions
 * of the arc (0 at the trailing start, 1 at the far end). A target is hit when
 * its entry fraction is in `(from, to]`.
 */
type SweptRange = { readonly from: number; readonly to: number }

/** Before any swing: a window that includes the very start of the arc. */
const BEFORE_START = -1

function sectorOf(state: GameState, swing: Omit<Swing, 'kind' | 'progress' | 'hitIds' | 'aimAngle'>): Sector {
  return {
    origin: state.player.position,
    startAngle: swing.startAngle,
    arcWidth: swing.arcWidth,
    direction: swing.direction,
    range: swing.range,
  }
}

function reachWithin(sector: Sector, swept: SweptRange): Reach {
  return (center, size) => {
    const entry = sweepEntryForRect(sector, rectAround(center, size.width, size.height))
    return entry !== null && entry > swept.from && entry <= swept.to
  }
}

/**
 * Hits what the leading edge reaches within `swept`, skipping targets the swing already hit and
 * recording the new ones on it: targets and the player move, so one can enter a later part of the
 * arc again. Subagents spawned by the hits are recorded too, so the swing that made them never
 * hits them.
 */
function sweep(state: GameState, sector: Sector, swept: SweptRange, tuning: GameTuning, random: RandomSource): StepResult {
  const stats = whipStats(tuning, state.player.whipLevel)
  const { whip } = state.player
  const skip = whip.kind === 'swinging' ? whip.hitIds : []
  const hits = hitWhipTargets(state, reachWithin(sector, swept), skip, stats, LASH_POWER, tuning, random)
  return {
    state: hits.state.withPlayer(hits.state.player.recordSwingHits(hits.hitIds)),
    events: hits.events,
  }
}

/** Starts a new lash sweeping in `direction`. Hits what the edge reaches at its start. */
export function crack(
  state: GameState,
  direction: SweepDirection,
  tuning: GameTuning,
  random: RandomSource,
): StepResult {
  const stats = whipStats(tuning, state.player.whipLevel)
  const plan = planSwing(state, tuning, stats.range, stats.arcWidth, direction)
  const swing = {
    aimAngle: plan.aimAngle,
    startAngle: plan.startAngle,
    arcWidth: stats.arcWidth,
    direction,
    range: stats.range,
  }
  const started = state.withPlayer(state.player.startSwing(swing))
  const swept = { from: BEFORE_START, to: sweepFraction(0) }
  const hits = sweep(started, sectorOf(state, swing), swept, tuning, random)
  return {
    state: hits.state,
    events: [{ kind: 'whip-cracked', aimAngle: plan.aimAngle, direction }, ...hits.events],
  }
}

/**
 * Moves a lash on by one step, hitting what the leading edge passes on the way. The tip snaps
 * (a `whip-snapped` event) in the step that crosses the snap point.
 */
export function advanceLash(
  state: GameState,
  swing: Swing,
  stepSeconds: number,
  tuning: GameTuning,
  random: RandomSource,
): StepResult {
  const stats = whipStats(tuning, state.player.whipLevel)
  const progress = swing.progress + stepSeconds / stats.swingSeconds
  const swept = { from: sweepFraction(swing.progress), to: sweepFraction(progress) }
  const hits = sweep(state, sectorOf(state, swing), swept, tuning, random)
  const snap = tuning.whip.snapProgress
  const snapped: GameEvent[] =
    swing.progress < snap && progress >= snap ? [{ kind: 'whip-snapped', level: state.player.whipLevel }] : []
  return {
    state: hits.state.withPlayer(hits.state.player.advanceSwing(progress)),
    events: [...snapped, ...hits.events],
  }
}
