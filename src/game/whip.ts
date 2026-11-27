import type { Charging, GameEvent, GameState, Spin, StepInput, StepResult, Swing } from '../core'
import type { Rule } from './step-result'
import { unchanged } from './step-result'
import type { GameTuning } from './tuning'
import { advanceLash, crack } from './whip-lash'
import { canCharge, chargeLevelAt, chargeRose, hasBackhand } from './whip-moves'
import { advanceSpin, startSpin } from './whip-spin'

function pressed(input: StepInput): boolean {
  return input.actions.some((candidate) => candidate.kind === 'whip')
}

function held(input: StepInput): boolean {
  return input.actions.some((candidate) => candidate.kind === 'whip-held')
}

/** Whether a press now, during `swing`, chains a backhand: unlocked, and late enough in the lash. */
function chainsBackhand(state: GameState, swing: Swing, tuning: GameTuning): boolean {
  return hasBackhand(state.player.whipLevel, tuning.whip) && swing.progress >= tuning.whip.backhand.windowStart
}

/**
 * Whether this step's input starts a new lash: a whip press while the whip is ready, or a press
 * late in a lash once the backhand is unlocked. `state` is the state before the whip rule runs.
 */
export function startsSwing(state: GameState, input: StepInput, tuning: GameTuning): boolean {
  if (!pressed(input)) return false
  const { whip } = state.player
  if (whip.kind === 'ready') return true
  return whip.kind === 'swinging' && chainsBackhand(state, whip, tuning)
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
function chargeStep(state: GameState, charge: Charging, input: StepInput, tuning: GameTuning): StepResult {
  const { player } = state
  if (!held(input)) {
    if (charge.level === 'none') return unchanged(state.withPlayer(player.withWhipReady()))
    return startSpin(state, charge.level, tuning, input.random)
  }
  const seconds = charge.seconds + input.stepSeconds
  const level = chargeLevelAt(seconds, player.whipLevel, tuning.whip)
  const events: GameEvent[] =
    level !== 'none' && chargeRose(charge.level, level) ? [{ kind: 'whip-charged', power: level }] : []
  return { state: state.withPlayer(player.withCharge({ ...charge, seconds, level })), events }
}

/**
 * The whip, one step at a time:
 * - ready: a press lashes (forehand).
 * - lashing: the lash advances. A press late in it chains a backhand once unlocked; other presses
 *   are ignored (not queued), so the lash is its own cooldown. Still holding when it ends, with the
 *   charge unlocked, starts charging.
 * - charging: holding builds the charge, releasing spins (or lets go if not charged yet).
 * - spinning: the spin advances; presses never lash, but a press held to the end queues a charge.
 */
export function createWhipRule(tuning: GameTuning): Rule {
  return (state, input) => {
    const { whip } = state.player
    switch (whip.kind) {
      case 'ready':
        return pressed(input) ? crack(state, 1, tuning, input.random) : unchanged(state)
      case 'swinging':
        if (pressed(input) && chainsBackhand(state, whip, tuning)) {
          return crack(state, whip.direction === 1 ? -1 : 1, tuning, input.random)
        }
        return lashStep(state, whip, input, tuning)
      case 'charging':
        return chargeStep(state, whip, input, tuning)
      case 'spinning':
        return spinStep(state, whip, input, tuning)
    }
  }
}
