import type { DmcaLevel } from '../core'

/**
 * The level of a DMCA agent spawned in an office of `officeLevel`: the first level the agent
 * can spawn at is 1, and each office level above it adds one, up to 4.
 */
export function dmcaLevelFor(officeLevel: number, minOfficeLevel: number): DmcaLevel {
  const level = officeLevel - minOfficeLevel + 1
  if (level >= 4) return 4
  if (level === 3) return 3
  if (level === 2) return 2
  return 1
}
