/** Tuning for movement. World units per second. */
export type PhysicsTuning = {
  readonly playerSpeed: number
  /** Speed of a walking troll. */
  readonly enemySpeed: number
  /** Speed of a walking DMCA agent. */
  readonly dmcaAgentSpeed: number
  /** A walking enemy closer than this to its target counts as arrived and stops. */
  readonly arrivalDistance: number
  /** Largest distance a body moves in one sub-step, as a fraction of its radius. */
  readonly maxSubstepRadiusFraction: number
  /** Body radius of a Clod that is fleeing (it has no solid body while at its seat). */
  readonly clodRadius: number
  /**
   * A fleeing Clod runs from the nearest threat (the player or an enemy) within this
   * distance of its centre. Hardcoded, not linked to the whip's range.
   */
  readonly fleeRadius: number
  /** Speed of a fleeing Clod running from a threat. */
  readonly fleeSpeed: number
  /** Speed of a fleeing Clod roaming with no threat near. Slower than running. */
  readonly roamSpeed: number
  /** Speed of the player sliding out of reach after an enemy's push. High, but not instant. */
  readonly repelSpeed: number
  /** Speed of a Clod walking back to its seat after a whip hit. */
  readonly returnSpeed: number
  /** A roaming Clod picks a new heading after a time drawn from this range. */
  readonly roamMinSeconds: number
  readonly roamMaxSeconds: number
  /** A subagent picks a new target this far from its owner's seat at least (about half a desk). */
  readonly subagentWanderMinDistance: number
  /** ...and at most this far (about one and a half desks). */
  readonly subagentWanderMaxDistance: number
  /** Speed of a subagent walking while its owner Clod works. */
  readonly subagentSpeed: number
  /** Speed of a subagent walking while its owner Clod is not working. */
  readonly subagentHurrySpeed: number
  /** Body radius of a subagent. Its targets stay this far inside the office walls. */
  readonly subagentRadius: number
  /** Two subagents closer than this push each other apart. */
  readonly subagentSeparation: number
  /**
   * Extra room a path keeps around a wall corner it turns at, beyond the body's radius. Paths run
   * between such corner points (see `nav-graph.ts`), so this is the path search's only size value.
   */
  readonly pathCornerClearance: number
}

export const DEFAULT_PHYSICS_TUNING: PhysicsTuning = {
  playerSpeed: 160,
  enemySpeed: 70,
  dmcaAgentSpeed: 60,
  arrivalDistance: 2,
  maxSubstepRadiusFraction: 0.5,
  clodRadius: 8,
  fleeRadius: 112,
  fleeSpeed: 120,
  roamSpeed: 25,
  repelSpeed: 400,
  returnSpeed: 60,
  roamMinSeconds: 1,
  roamMaxSeconds: 3,
  subagentWanderMinDistance: 40,
  subagentWanderMaxDistance: 120,
  subagentSpeed: 80,
  subagentHurrySpeed: 140,
  subagentRadius: 6,
  subagentSeparation: 18,
  pathCornerClearance: 2,
}
