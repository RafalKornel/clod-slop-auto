/** Tuning for movement. World units per second. */
export type PhysicsTuning = {
  readonly playerSpeed: number
  readonly trollSpeed: number
  /** A troll closer than this to its target counts as arrived and stops. */
  readonly arrivalDistance: number
  /** Largest distance a body moves in one sub-step, as a fraction of its radius. */
  readonly maxSubstepRadiusFraction: number
}

export const DEFAULT_PHYSICS_TUNING: PhysicsTuning = {
  playerSpeed: 160,
  trollSpeed: 70,
  arrivalDistance: 2,
  maxSubstepRadiusFraction: 0.5,
}
