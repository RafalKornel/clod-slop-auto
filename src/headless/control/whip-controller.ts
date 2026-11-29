import { distance } from '../../core'
import type { GameAction, GameState, SpinPower, Vec2 } from '../../core'
import { whipStats } from '../../game'
import type { GameTuning } from '../../game'
import { act, done } from './controller'
import type { Controller } from './controller'
import { directionTo } from './navigate'

export type WhipStyle = 'lash' | 'spin' | 'long-spin'

export type WhipOrder = {
  /** `here` whips where the player stands; a Clod or enemy id is followed. */
  readonly target: { readonly kind: 'here' } | { readonly kind: 'id'; readonly id: string }
  readonly style: WhipStyle
  /** Stop once the targeted Clod's motivation is full. */
  readonly untilFull: boolean
}

/**
 * Seconds between the whip being ready and the next press: a person's reaction, so a headless
 * player does not whip faster than a good human.
 */
export const PRESS_DELAY_SECONDS = 0.1
/** Walk this close (as a share of the whip's range) to a target before whipping it. */
const REACH_SHARE = 0.8
const FULL_MOTIVATION = 0.999

type Aimed =
  | { readonly kind: 'found'; readonly position: Vec2; readonly full: boolean }
  | { readonly kind: 'missing' }

function locate(state: GameState, id: string): Aimed {
  const clod = state.clods.find((candidate) => candidate.id === id) ?? null
  if (clod !== null) {
    const position = state.office.positionOf(clod)
    return position === null
      ? { kind: 'missing' }
      : { kind: 'found', position, full: clod.motivation >= FULL_MOTIVATION }
  }
  const enemy = state.enemies.find((candidate) => candidate.id === id) ?? null
  return enemy === null ? { kind: 'missing' } : { kind: 'found', position: enemy.position, full: false }
}

function powerOf(style: Exclude<WhipStyle, 'lash'>): SpinPower {
  return style === 'spin' ? 'charged' : 'overcharged'
}

/**
 * Whips a target (walking into reach first) until it is gone, or until the run's duration ends.
 * `lash` presses as soon as it can, chaining the backhand once unlocked; with the auto attack it
 * only gets in reach. The spin styles hold the button until the charge is ready, then release.
 */
export function whipController(order: WhipOrder, tuning: GameTuning, stepSeconds: number): Controller {
  let readySeconds = 0
  let first = true
  return (state) => {
    const { player } = state
    const { whip, whipLevel } = player
    if (order.style !== 'lash') {
      const unlock = tuning.whip.charge[powerOf(order.style)].unlockLevel
      if (whipLevel < unlock) return done('move-locked', `needs whip level ${unlock}`)
    }

    const actions: GameAction[] = []
    let inReach = true
    if (order.target.kind === 'id') {
      const aimed = locate(state, order.target.id)
      if (aimed.kind === 'missing') return done(first ? 'unknown-target' : 'target-gone')
      if (order.untilFull && aimed.full) return done('completed', 'motivation is full')
      const reach = whipStats(tuning, whipLevel).range * REACH_SHARE
      inReach = distance(player.position, aimed.position) <= reach
      if (!inReach) actions.push({ kind: 'move', direction: directionTo(state, aimed.position) })
    }
    first = false
    // With the auto attack the whip is rarely ready, and a charge builds alongside the lashes.
    const auto = whipLevel >= tuning.whip.auto.unlockLevel
    const free = whip.kind === 'ready' || (auto && whip.kind === 'swinging')
    readySeconds = free ? readySeconds + stepSeconds : 0

    const press: GameAction = { kind: 'whip', aim: { kind: 'facing' } }
    const hold: GameAction = { kind: 'whip-held' }
    const due = inReach && readySeconds >= PRESS_DELAY_SECONDS
    if (order.style === 'lash') {
      // The auto attack lashes by itself: standing in reach is enough.
      if (auto) return act(actions)
      const chain =
        whip.kind === 'swinging' &&
        whip.direction === 1 &&
        whipLevel >= tuning.whip.backhand.unlockLevel &&
        whip.progress >= tuning.whip.backhand.windowStart
      if (due || (inReach && chain)) actions.push(press)
    } else if (player.charge.kind === 'building') {
      const { level } = player.charge
      const charged = level === powerOf(order.style) || level === 'overcharged'
      // Released (by not holding) once charged and in reach.
      if (!charged || !inReach) actions.push(hold)
    } else if (free) {
      if (due) actions.push(press, hold)
    } else if (whip.kind === 'swinging') {
      actions.push(hold)
    }
    return act(actions)
  }
}
