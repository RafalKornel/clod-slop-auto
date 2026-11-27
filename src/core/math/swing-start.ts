/**
 * Share of the arc that lies behind the aim. A swing starts a quarter of its
 * arc before the aim and sweeps past it, so it begins in front of the Maestro
 * and carries on over his shoulder (the arc is asymmetric).
 */
const BEHIND_AIM_SHARE = 0.25

/**
 * Where a swing's arc begins (its trailing edge), in radians. Shared by the
 * game (which hits targets along the arc) and rendering (which draws it), so
 * the two always agree. A backhand (`direction` -1) mirrors the forehand: it
 * starts a quarter of the arc on the other side of the aim and sweeps back.
 */
export function swingStartAngle(aimAngle: number, arcWidth: number, direction: 1 | -1 = 1): number {
  return aimAngle - direction * arcWidth * BEHIND_AIM_SHARE
}

/** The leading edge's angle of a swing whose edge has crossed `fraction` (0..1) of its arc. */
export function sweepLeadAngle(
  startAngle: number,
  arcWidth: number,
  direction: 1 | -1,
  fraction: number,
): number {
  return startAngle + direction * arcWidth * fraction
}
