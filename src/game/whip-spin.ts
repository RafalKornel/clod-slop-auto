import { rectAround, sweepFraction } from '../core'
import type { GameEvent, GameState, RandomSource, Spin, SpinPower, StepResult } from '../core'
import { spinEntryForRect } from './arc'
import type { GameTuning } from './tuning'
import { aimWhip } from './whip-aim'
import { hitWhipTargets } from './whip-hits'
import type { Reach } from './whip-hits'
import { spinTuning } from './whip-moves'
import { whipStats } from './whip-stats'

/** Before the spin: a turn count just below 0, so a target right at the start angle is hit at once. */
const BEFORE_START = -1e-9

/** Turns the leading edge has made at `progress`: fast at first, slowing to a stop at the end. */
export function spinTurns(spin: Pick<Spin, 'turns'>, progress: number): number {
  return spin.turns * sweepFraction(progress)
}

/** Just short of a whole turn, so the edge's last instant never counts as passing the start again. */
const END_EPSILON = 1e-9

/**
 * Reach of a spin whose edge moved from `from` to `to` turns this step: a target is hit each time
 * the edge passes it, once per turn. The spin's very end is left out, so a 2-turn spin hits a
 * target at its start angle twice, not three times.
 */
function reachBetween(
  state: GameState,
  spin: Pick<Spin, 'startAngle' | 'range' | 'turns'>,
  from: number,
  to: number,
): Reach {
  const circle = { origin: state.player.position, startAngle: spin.startAngle, range: spin.range }
  const until = Math.min(to, spin.turns - END_EPSILON)
  return (center, size) => {
    const entry = spinEntryForRect(circle, rectAround(center, size.width, size.height))
    if (entry === null) return false
    return Math.floor(until - entry) > Math.floor(from - entry)
  }
}

function sweepTurns(
  state: GameState,
  spin: Pick<Spin, 'startAngle' | 'range' | 'power' | 'turns'>,
  from: number,
  to: number,
  tuning: GameTuning,
  random: RandomSource,
): StepResult {
  const stats = whipStats(tuning, state.player.whipLevel)
  const power = spinTuning(spin.power, tuning.whip)
  const reach = reachBetween(state, spin, from, to)
  const hits = hitWhipTargets(state, reach, [], stats, power, tuning, random)
  return { state: hits.state, events: hits.events }
}

/**
 * Releases a charge: starts a spin of `power`, aimed so its first instant passes the auto-target
 * (or the facing). Its reach, turns and length come from the whip level and the spin's tuning.
 */
export function startSpin(
  state: GameState,
  power: SpinPower,
  tuning: GameTuning,
  random: RandomSource,
): StepResult {
  const level = state.player.whipLevel
  const stats = whipStats(tuning, level)
  const spin = spinTuning(power, tuning.whip)
  const range = stats.range * spin.rangeMultiplier
  const turns = spin.turns + Math.max(0, level - spin.unlockLevel) * spin.turnsPerLevel
  const { aimAngle } = aimWhip(state, tuning, range)
  const start = { power, startAngle: aimAngle, turns, range, seconds: turns * spin.secondsPerTurn }
  const started = state.withPlayer(state.player.startSpin(start))
  const hits = sweepTurns(started, start, BEFORE_START, spinTurns(start, 0), tuning, random)
  return { state: hits.state, events: [{ kind: 'whip-spun', power }, ...hits.events] }
}

/** Moves a spin on by one step. Each full turn the edge completes snaps the tip. */
export function advanceSpin(
  state: GameState,
  spin: Spin,
  stepSeconds: number,
  tuning: GameTuning,
  random: RandomSource,
): StepResult {
  const progress = spin.progress + stepSeconds / spin.seconds
  const from = spinTurns(spin, spin.progress)
  const to = spinTurns(spin, progress)
  const hits = sweepTurns(state, spin, from, to, tuning, random)
  const snaps: GameEvent[] = []
  for (let turn = Math.floor(from) + 1; turn <= Math.floor(to); turn += 1) {
    snaps.push({ kind: 'whip-snapped', level: state.player.whipLevel })
  }
  return {
    state: hits.state.withPlayer(hits.state.player.advanceSpin(progress)),
    events: [...snaps, ...hits.events],
  }
}
