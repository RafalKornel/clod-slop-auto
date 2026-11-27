import { POINTS_PER_UNIT } from './tuning'

/**
 * How many units of 100 points a Clod's motivation capacity holds (Free is 1). A tuning
 * value in units is divided by this to give a 0..1 motivation fraction of that Clod.
 */
export function capacityUnits(motivationCapacity: number): number {
  return motivationCapacity / POINTS_PER_UNIT
}
