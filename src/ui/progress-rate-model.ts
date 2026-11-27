/**
 * The progress rate line from a share of the stage per second: `+0.40%/s`, or `0%/s` when
 * nothing advances.
 */
export function progressRateLabel(sharePerSecond: number): string {
  if (sharePerSecond <= 0) return '0%/s'
  return `+${(sharePerSecond * 100).toFixed(2)}%/s`
}
