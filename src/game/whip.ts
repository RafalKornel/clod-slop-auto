import type { ChargeBuild, GameEvent, GameState, Spin, StepInput, StepResult, Swing } from '../core'
import type { Rule } from './step-result'
import { unchanged } from './step-result'
import type { GameTuning } from './tuning'
import { findSwingTarget } from './whip-aim'
import { advanceLash, crack } from './whip-lash'
import { canCharge, chargeLevelAt, chargeRose, hasAutoAttack, hasBackhand } from './whip-moves'
import { advanceSpin, startSpin } from './whip-spin'
import { whipStats } from './whip-stats'

function pressed(input: StepInput): boolean {
  return input.actions.some((candidate) => candidate.kind === 'whip')
}

function held(input: StepInput): boolean {
  return input.actions.some((candidate) => candidate.kind === 'whip-held')
}

/** Whether `swing` is late enough for a backhand to chain off it, with the backhand unlocked. */
function isChainable(state: GameState, swing: Swing, tuning: GameTuning): boolean {
  return hasBackhand(state.player.whipLevel, tuning.whip) && swing.progress >= tuning.whip.backhand.windowStart
}

/** Whether a tutorial card that only explains is up: the whip must not hit anything by itself. */
function isExplaining({ tutorial }: GameState): boolean {
  return tutorial.kind === 'on' && tutorial.card.kind === 'step' && tutorial.card.mode === 'explain'
}

/** Whether the auto attack lashes now: unlocked, and something is in reach. */
function autoAttacks(state: GameState, tuning: GameTuning): boolean {
  if (isExplaining(state)) return false
  const { range } = whipStats(tuning, state.player.whipLevel)
  return findSwingTarget(state, tuning, range) !== null
}

/** Whether this step releases a charge far enough to spin. */
function releasesSpin(state: GameState, input: StepInput): boolean {
  const { charge } = state.player
  return charge.kind === 'building' && charge.level !== 'none' && !held(input)
}

/**
 * Whether this step starts a new lash, from ready or late in a lash once the backhand is unlocked.
 * Below the auto attack a whip press starts it; from the auto attack something in reach does, also
 * while charging, and presses do not. A step that releases a spin starts none. `state` is the state
 * before the whip rule runs.
 */
export function startsSwing(state: GameState, input: StepInput, tuning: GameTuning): boolean {
  const { whip, whipLevel } = state.player
  const auto = hasAutoAttack(whipLevel, tuning.whip)
  const free =
    whip.kind === 'ready' ||
    (whip.kind === 'swinging' && isChainable(state, whip, tuning)) ||
    (whip.kind === 'charging' && auto)
  if (!free) return false
  if (!auto) return pressed(input)
  return !releasesSpin(state, input) && autoAttacks(state, tuning)
}

/** A lash moves on; when it ends with the button still held and charging unlocked, the charge begins. */
function lashStep(state: GameState, swing: Swing, input: StepInput, tuning: GameTuning): StepResult {
  const lashed = advanceLash(state, swing, input.stepSeconds, tuning, input.random)
  const { player } = lashed.state
  const ended = player.whip.kind === 'ready'
  if (!ended || !held(input) || !canCharge(player.whipLevel, tuning.whip)) return lashed
  return { state: beginCharge(lashed.state, tuning), events: lashed.events }
}

/** Begins a charge, with nothing built up yet. */
function beginCharge(state: GameState, tuning: GameTuning): GameState {
  const charge = { seconds: 0, level: 'none' as const, walkMultiplier: tuning.whip.charge.walkMultiplier }
  return state.withPlayer(state.player.withCharge(charge))
}

/**
 * A spin moves on. A press during it queues the next charge, releasing cancels the queue, and just
 * holding through it queues nothing. If the spin ends with the queue set and the button held, the
 * charge begins at once. Presses during a spin never lash.
 */
function spinStep(state: GameState, spin: Spin, input: StepInput, tuning: GameTuning): StepResult {
  const queued = held(input) && (pressed(input) || spin.chargeQueued)
  const spun = advanceSpin(state, spin, input.stepSeconds, tuning, input.random)
  const { player } = spun.state
  if (player.whip.kind === 'spinning') {
    return { state: spun.state.withPlayer(player.withSpinChargeQueued(queued)), events: spun.events }
  }
  if (!queued || !canCharge(player.whipLevel, tuning.whip)) return spun
  return { state: beginCharge(spun.state, tuning), events: spun.events }
}

/** Holding builds the charge; releasing spins if it got far enough, or just lets go. */
function chargeStep(state: GameState, charge: ChargeBuild, input: StepInput, tuning: GameTuning): StepResult {
  const { player } = state
  if (!held(input)) {
    if (charge.level === 'none') return unchanged(state.withPlayer(player.withoutCharge()))
    return startSpin(state, charge.level, tuning, input.random)
  }
  const seconds = charge.seconds + input.stepSeconds
  const level = chargeLevelAt(seconds, player.whipLevel, tuning.whip)
  const events: GameEvent[] =
    level !== 'none' && chargeRose(charge.level, level) ? [{ kind: 'whip-charged', power: level }] : []
  return { state: state.withPlayer(player.withCharge({ ...charge, seconds, level })), events }
}

/** A new lash starts, or the running one moves on. */
function swingStep(state: GameState, input: StepInput, tuning: GameTuning): StepResult {
  const { whip } = state.player
  if (startsSwing(state, input, tuning)) {
    const direction = whip.kind === 'swinging' && whip.direction === 1 ? -1 : 1
    return crack(state, direction, tuning, input.random)
  }
  return whip.kind === 'swinging' ? lashStep(state, whip, input, tuning) : unchanged(state)
}

/** The charge side of the auto attack: the button held begins and builds a charge, releasing ends it. */
function holdStep(state: GameState, input: StepInput, tuning: GameTuning): StepResult {
  const { charge, whipLevel } = state.player
  if (charge.kind === 'building') return chargeStep(state, charge, input, tuning)
  if (!held(input) || !canCharge(whipLevel, tuning.whip)) return unchanged(state)
  return unchanged(beginCharge(state, tuning))
}

/**
 * With the auto attack the charge and the lashes run side by side. Lashes are decided from the state
 * before the step, like `startsSwing` says, and a released spin replaces them.
 */
function autoStep(state: GameState, input: StepInput, tuning: GameTuning): StepResult {
  const holding = holdStep(state, input, tuning)
  if (holding.state.player.whip.kind === 'spinning') return holding
  const swung = swingStep(holding.state, input, tuning)
  return { state: swung.state, events: [...holding.events, ...swung.events] }
}

/**
 * The whip, one step at a time:
 * - ready: a lash (forehand) starts, see `startsSwing`.
 * - lashing: the lash advances. A new lash late in it chains a backhand once unlocked; other presses
 *   are ignored (not queued), so the lash is its own cooldown. Below the auto attack, still holding
 *   when it ends, with the charge unlocked, starts charging.
 * - charging: holding builds the charge, releasing spins (or lets go if not charged yet).
 * - spinning: the spin advances; presses never lash, but a press held to the end queues a charge.
 *
 * From the auto attack level, lashes start by themselves while something is in reach, and holding
 * the button charges at once, from ready or lashing. The lashes go on while the charge builds.
 */
export function createWhipRule(tuning: GameTuning): Rule {
  return (state, input) => {
    const { whip, whipLevel } = state.player
    if (whip.kind === 'spinning') return spinStep(state, whip, input, tuning)
    if (hasAutoAttack(whipLevel, tuning.whip)) return autoStep(state, input, tuning)
    if (whip.kind === 'charging') return chargeStep(state, whip, input, tuning)
    return swingStep(state, input, tuning)
  }
}
