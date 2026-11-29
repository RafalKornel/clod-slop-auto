import { distance, swingStartAngle } from '../core'
import type { Direction, GameState, HitBoxSize, SweepDirection, Vec2 } from '../core'
import { enemyTuning } from './enemy-tuning'
import type { GameTuning } from './tuning'
import { hasAutoAttack } from './whip-moves'
import { whipStats } from './whip-stats'

/** Radians for each facing, 0 points right (+x), growing towards down (+y). */
const FACING_ANGLES: Readonly<Record<Direction, number>> = {
  right: 0,
  down: Math.PI / 2,
  left: Math.PI,
  up: -Math.PI / 2,
}

/** Where a new swing points and where its arc starts. */
export type SwingPlan = {
  readonly aimAngle: number
  readonly startAngle: number
}

/** A target: where it is, and how far its hit box reaches from its centre. */
type Candidate = { readonly center: Vec2; readonly halfSize: number }

/** A Clod's position (its seat, or where it runs to), with the motivation that decides which Clod the whip turns to. */
type ClodCandidate = Candidate & { readonly motivation: number }

/**
 * The nearest candidate whose hit box reaches `range` from the player, or null.
 * A box is in reach when its centre is within `range` plus half its larger side,
 * the same reach the sweep uses to hit it.
 */
function nearestInReach(
  candidates: readonly Candidate[],
  origin: Vec2,
  range: number,
): Vec2 | null {
  let best: Vec2 | null = null
  let bestDistance = Infinity
  for (const { center, halfSize } of candidates) {
    const d = distance(origin, center)
    if (d - halfSize > range) continue
    if (d < bestDistance) {
      best = center
      bestDistance = d
    }
  }
  return best
}

/**
 * The whip's auto-target: the nearest enemy in reach, or if there is none, the
 * Clod in reach with the lowest motivation (the nearest among equals). Enemies
 * always come before Clods, even when a Clod is closer. Null if nothing is in reach.
 */
export function findWhipTarget(state: GameState, tuning: GameTuning, range: number): Vec2 | null {
  const origin = state.player.position
  const enemies: Candidate[] = state.enemies.map((enemy) => ({
    center: enemy.position,
    halfSize: largerSide(enemyTuning(tuning, enemy).hitBox) / 2,
  }))
  const enemy = nearestInReach(enemies, origin, range)
  if (enemy !== null) return enemy
  const clodSize = largerSide(tuning.whip.clodHitBox) / 2
  const positions: ClodCandidate[] = []
  for (const clod of state.clods) {
    const center = state.office.positionOf(clod)
    if (center !== null) {
      positions.push({
        center,
        halfSize: clodSize,
        motivation: clod.motivation,
      })
    }
  }
  return lowestMotivationInReach(positions, origin, range)
}

/**
 * What a new swing turns to: the auto-target (see `findWhipTarget`). With the auto attack, which
 * lashes at anything in reach, the nearest subagent in reach when there is no such target.
 * Null if nothing is in reach.
 */
export function findSwingTarget(state: GameState, tuning: GameTuning, range: number): Vec2 | null {
  const target = findWhipTarget(state, tuning, range)
  if (target !== null || !hasAutoAttack(state.player.whipLevel, tuning.whip)) return target
  const subagents: Candidate[] = state.subagents.map((subagent) => ({
    center: subagent.position,
    halfSize: largerSide(tuning.subagents.models[subagent.model].hitBox) / 2,
  }))
  return nearestInReach(subagents, state.player.position, range)
}

/**
 * The Clod in reach with the lowest motivation. Among equal motivation, the
 * nearest. Null if none is in reach.
 */
function lowestMotivationInReach(
  clods: readonly ClodCandidate[],
  origin: Vec2,
  range: number,
): Vec2 | null {
  let best: ClodCandidate | null = null
  let bestDistance = Infinity
  for (const clod of clods) {
    const d = distance(origin, clod.center)
    if (d - clod.halfSize > range) continue
    const lower = best === null || clod.motivation < best.motivation
    const tied = best !== null && clod.motivation === best.motivation
    if (lower || (tied && d < bestDistance)) {
      best = clod
      bestDistance = d
    }
  }
  return best?.center ?? null
}

function largerSide(size: HitBoxSize): number {
  return Math.max(size.width, size.height)
}

/**
 * Where the whip points: at the target of a swing in `range` (see `findSwingTarget`), or along the
 * player's facing when there is none. A target on the player's own centre has no direction, so it
 * takes the facing too.
 */
export function aimWhip(state: GameState, tuning: GameTuning, range: number): { readonly aimAngle: number; readonly targeted: boolean } {
  const origin = state.player.position
  const facing = FACING_ANGLES[state.player.facing]
  const target = findSwingTarget(state, tuning, range)
  if (target === null) return { aimAngle: facing, targeted: false }
  if (distance(origin, target) === 0) return { aimAngle: facing, targeted: true }
  return { aimAngle: Math.atan2(target.y - origin.y, target.x - origin.x), targeted: true }
}

/**
 * How far from the player a Clod's centre can be for the starting move of the current whip to
 * reach it: the same reach as the auto-target.
 */
export function clodWhipReach(state: GameState, tuning: GameTuning): number {
  const { range } = whipStats(tuning, state.player.whipLevel)
  return range + largerSide(tuning.whip.clodHitBox) / 2
}

/**
 * Plans a swing that sweeps in `direction`. With a target in reach, it points at the target and
 * starts behind the aim (asymmetric, as before). With no target, it swings symmetrically about the
 * player's facing.
 */
export function planSwing(
  state: GameState,
  tuning: GameTuning,
  range: number,
  arcWidth: number,
  direction: SweepDirection,
): SwingPlan {
  const { aimAngle, targeted } = aimWhip(state, tuning, range)
  if (!targeted) return { aimAngle, startAngle: aimAngle - (direction * arcWidth) / 2 }
  return { aimAngle, startAngle: swingStartAngle(aimAngle, arcWidth, direction) }
}
