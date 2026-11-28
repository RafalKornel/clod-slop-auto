import { distance, scale, type Office, type Vec2 } from '../core'
import { moveCircle } from './collision'
import type { PhysicsTuning } from './tuning'

/**
 * Turns tried in order, in radians from straight away: straight first, then aside along a wall.
 * Never more than 90 degrees, so a fleeing Clod never runs towards its threat.
 */
const TURNS = [0, Math.PI / 4, -Math.PI / 4, Math.PI / 2, -Math.PI / 2] as const

function turned(direction: Vec2, angle: number): Vec2 {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return { x: direction.x * cos - direction.y * sin, y: direction.x * sin + direction.y * cos }
}

/**
 * One step of a fleeing Clod running `travel` in `away` (length 1). Walls and railings stop it.
 * When it would cover less than half the step (pinned against a wall or in a corner), it takes
 * the first turn aside that does, so it runs along the wall instead of standing still; with none,
 * the turn that gets furthest. No randomness.
 */
export function fleeStep(from: Vec2, away: Vec2, travel: number, office: Office, tuning: PhysicsTuning): Vec2 {
  let best = from
  let bestCovered = -1
  for (const angle of TURNS) {
    const position = moveCircle(
      from,
      tuning.clodRadius,
      scale(turned(away, angle), travel),
      office.bounds,
      office.wallRects(),
      tuning.maxSubstepRadiusFraction,
    )
    const covered = distance(from, position)
    if (covered >= travel / 2) return position
    if (covered > bestCovered) {
      best = position
      bestCovered = covered
    }
  }
  return best
}
