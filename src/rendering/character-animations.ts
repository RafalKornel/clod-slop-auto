import type { AnimationId } from '../assets'
import type { ClodActivity, Direction, EnemyActivity, Motion, TrollLevel, Vec2 } from '../core'
import { phaseOfId } from './frenzy-effect'

/** An animation to play, and whether to mirror it. Side and running sprites face right. */
export type AnimationChoice = {
  readonly animation: AnimationId
  readonly flipX: boolean
}

/** Spreads the phases of consecutive ids, which `phaseOfId` places close together. */
const PHASE_SPREAD = 997

/**
 * A stable animation phase in seconds, in [0, 1), for an entity id, so several copies of one
 * animation do not move in step.
 */
export function animationPhase(id: string): number {
  return (phaseOfId(id) * PHASE_SPREAD) % 1
}

/**
 * The Maestro's animation: furious while an enemy pushes him back, otherwise idle or walking in
 * the direction he faces (left is the right-facing side sprite mirrored).
 */
export function maestroAnimation(facing: Direction, motion: Motion, pushed: boolean): AnimationChoice {
  if (pushed) return { animation: 'maestro-angry', flipX: false }
  const walking = motion === 'walking'
  switch (facing) {
    case 'up':
      return { animation: walking ? 'maestro-up-walk' : 'maestro-up-idle', flipX: false }
    case 'down':
      return { animation: walking ? 'maestro-down-walk' : 'maestro-down-idle', flipX: false }
    case 'left':
      return { animation: walking ? 'maestro-side-walk' : 'maestro-side-idle', flipX: true }
    case 'right':
      return { animation: walking ? 'maestro-side-walk' : 'maestro-side-idle', flipX: false }
  }
}

/**
 * A Clod's animation. `struck` (a whip or enemy hit is still showing) wins over the activity.
 * A fleeing Clod runs the way it heads; a returning one runs towards `seat`.
 */
export function clodAnimation(activity: ClodActivity, struck: boolean, seat: Vec2): AnimationChoice {
  if (struck) return { animation: 'clod-whipped', flipX: false }
  switch (activity.kind) {
    case 'working':
      return { animation: 'clod-working', flipX: false }
    case 'fleeing':
      return { animation: 'clod-fleeing', flipX: Math.cos(activity.heading) < 0 }
    case 'returning':
      return { animation: 'clod-fleeing', flipX: seat.x < activity.position.x }
    case 'rate-limited':
      return { animation: 'clod-rate-limited', flipX: false }
  }
}

/** A troll's animation: the huge troll (level 4) always walks; the others type while spamming. */
export function trollAnimation(level: TrollLevel, activity: EnemyActivity): AnimationId {
  if (level === 4) return 'troll-huge-walk'
  return activity.kind === 'spamming' ? 'troll-spam' : 'troll-walk'
}

/** The DMCA agent's animation: standing with its notice at the TV, walking otherwise. */
export function dmcaAgentAnimation(activity: EnemyActivity): AnimationId {
  return activity.kind === 'at-tv' ? 'dmca-agent-stand' : 'dmca-agent-walk'
}
