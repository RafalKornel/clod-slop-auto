/** A 0..1 motivation fraction shown as whole points out of the Clod's capacity. */
export function motivationPoints(fraction: number, capacity: number): number {
  return Math.round(fraction * capacity)
}
