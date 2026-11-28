/** How the moored boat moves with the waves. Lengths are world units (one per pixel), times are seconds. */
export type FloatMotionConfig = {
  /** How far the boat rises and falls from rest, up and down. */
  readonly bobAmplitude: number
  /** Seconds for one full rise and fall. */
  readonly bobPeriodSeconds: number
  /** Largest tilt, in degrees, from the bow's side to the stern's, at the top of a wave. */
  readonly tiltDegrees: number
}

/**
 * The boat's motion in the game. Change a value here to change how the boat moves. The period
 * matches one loop of the water animation (`floor-water` in `assets/animations.ts`).
 */
export const BOAT_MOTION: FloatMotionConfig = {
  bobAmplitude: 1,
  bobPeriodSeconds: 4,
  tiltDegrees: 1,
}

/** Where the boat is at one moment: `bob` moves it up (negative) or down, `angle` tilts it. */
export type FloatMotion = {
  /** Vertical offset of the whole boat, in world units. */
  readonly bob: number
  /** Tilt in radians, positive turns clockwise on screen (the right end goes down). */
  readonly angle: number
}

const REST: FloatMotion = { bob: 0, angle: 0 }

/**
 * The boat's motion at `timeSeconds`, a pure function of time. The tilt follows the bob, so
 * the boat leans in step with the wave it rides. Returns rest for a broken config.
 */
export function boatMotion(timeSeconds: number, config: FloatMotionConfig = BOAT_MOTION): FloatMotion {
  if (config.bobPeriodSeconds <= 0 || !Number.isFinite(timeSeconds)) return REST
  const wave = Math.sin((2 * Math.PI * timeSeconds) / config.bobPeriodSeconds)
  const tiltRadians = (config.tiltDegrees * Math.PI) / 180
  return {
    bob: config.bobAmplitude * wave,
    angle: tiltRadians * wave,
  }
}
