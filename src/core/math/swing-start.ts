/**
 * Share of the arc that lies behind the aim. A swing starts a quarter of its
 * arc before the aim and sweeps past it, so it begins in front of the Maestro
 * and carries on over his shoulder (the arc is asymmetric).
 */
const BEHIND_AIM_SHARE = 0.25

/**
 * Where a swing's arc begins (its trailing edge), in radians. Shared by the
 * game (which hits targets along the arc) and rendering (which draws it), so
 * the two always agree.
 */
export function swingStartAngle(aimAngle: number, arcWidth: number): number {
  return aimAngle - arcWidth * BEHIND_AIM_SHARE
}
