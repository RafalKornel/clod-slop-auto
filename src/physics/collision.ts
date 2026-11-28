import { add, length, pushCircleOut, scale, type Rect, type Vec2 } from '../core'

/**
 * Moves a circular body by `delta`, sliding along walls and solids.
 * The move is split into small sub-steps so fast bodies cannot skip a solid.
 */
export function moveCircle(
  position: Vec2,
  radius: number,
  delta: Vec2,
  bounds: Rect,
  solids: readonly Rect[],
  maxSubstepRadiusFraction: number,
): Vec2 {
  const maxSubstep = Math.max(radius * maxSubstepRadiusFraction, 1e-6)
  const substeps = Math.max(1, Math.ceil(length(delta) / maxSubstep))
  const part = scale(delta, 1 / substeps)
  let result = position
  for (let index = 0; index < substeps; index += 1) {
    result = pushCircleOut(add(result, part), radius, solids, bounds)
  }
  return result
}
