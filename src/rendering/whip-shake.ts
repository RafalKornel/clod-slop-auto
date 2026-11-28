import { ZERO } from '../core'
import type { GameEvent, GameState, Vec2 } from '../core'
import { WHIP_SHAKE } from './palette'

/** One screen shake from a hit: when it started, how far it reaches at its peak, and how long it lasts. */
export type WhipKick = {
  /** Clock seconds when the kick started. */
  readonly startedAt: number
  /** Peak offset, world units. */
  readonly strength: number
  /** Seconds the kick lasts. */
  readonly seconds: number
}

/**
 * Strength of a hit's kick. A normal hit gets less as the whip levels up; a critical hit gets
 * more. Pure: same level and crit give the same strength.
 */
export function hitShakeStrength(whipLevel: number, critical: boolean): number {
  if (critical) {
    return WHIP_SHAKE.baseDistance * (1 + WHIP_SHAKE.critRisePerLevel * whipLevel) * WHIP_SHAKE.critMultiplier
  }
  return WHIP_SHAKE.baseDistance / (1 + WHIP_SHAKE.baseDropPerLevel * whipLevel)
}

/** How long a hit's kick lasts: a critical one is spread over a longer time. */
export function hitShakeSeconds(critical: boolean): number {
  return critical ? WHIP_SHAKE.seconds * WHIP_SHAKE.critSecondsMultiplier : WHIP_SHAKE.seconds
}

/** The kick a hit gives at `now`, for a whip at `whipLevel`. */
function kickFor(whipLevel: number, critical: boolean, now: number): WhipKick {
  return { startedAt: now, strength: hitShakeStrength(whipLevel, critical), seconds: hitShakeSeconds(critical) }
}

/**
 * Kicks for one step's events: one per hit on a Clod, a subagent or an enemy, and one per enemy
 * defeat (as a critical). A swing that misses does not kick.
 */
export function whipKicksForEvents(events: readonly GameEvent[], current: GameState, now: number): readonly WhipKick[] {
  const level = current.player.whipLevel
  const kicks: WhipKick[] = []
  for (const event of events) {
    switch (event.kind) {
      case 'clod-whipped':
        kicks.push(kickFor(level, event.tokensCritical || event.motivationCritical, now))
        break
      case 'subagent-whipped':
        kicks.push(kickFor(level, event.critical, now))
        break
      case 'enemy-hit':
        kicks.push(kickFor(level, event.critical, now))
        break
      case 'enemy-defeated':
        // A defeat is the biggest hit a whip lands, so it shakes like a critical one.
        kicks.push(kickFor(level, true, now))
        break
      default:
        break
    }
  }
  return kicks
}

/**
 * Screen offset from the kicks at `time`, in world units. The running kicks do not add up: the
 * screen shakes as hard as the strongest one right now, each kick dying out over its own time.
 * Jolts sideways and up and down, faster than the camera's own shake.
 */
export function whipShakeOffset(kicks: readonly WhipKick[], time: number): Vec2 {
  let offset = ZERO
  let largest = 0
  for (const kick of kicks) {
    const age = time - kick.startedAt
    if (age < 0 || age >= kick.seconds) continue
    const t = age / kick.seconds
    const amount = kick.strength * (1 - t) * (1 - t)
    const candidate = { x: Math.sin(age * 91 + kick.startedAt) * amount, y: Math.cos(age * 67 + kick.startedAt) * amount }
    const size = Math.hypot(candidate.x, candidate.y)
    if (size > largest) {
      largest = size
      offset = candidate
    }
  }
  return offset
}
