/** Unit suffixes after the thousands: K, M, B, T. The last one has no bigger unit, so it just grows. */
const UNITS = ['', 'K', 'M', 'B', 'T'] as const
const LAST_UNIT = UNITS.length - 1

/** Decimals that keep three significant digits for a number of 1 to 1000 (1.25, 12.4, 124). */
function decimalsFor(scaled: number): number {
  if (scaled < 10) return 2
  if (scaled < 100) return 1
  return 0
}

/** Drops zeros after the decimal point and then the point itself ("1.00" becomes "1", "1.20" becomes "1.2"). */
function trimZeros(text: string): string {
  if (!text.includes('.')) return text
  return text.replace(/\.?0+$/, '')
}

/**
 * A big amount for the player: whole numbers below 1000 (`999`), then three significant digits
 * with K, M, B or T (`1.25K`, `12.4K`, `124K`, `1M`, `3.1B`, `1.2T`). Fractions are floored.
 * Rounding that reaches 1000 moves to the next unit (999,999 gives `1M`). Above 999T the T unit keeps
 * growing (`1000T`).
 */
export function formatAmount(value: number): string {
  const sign = value < 0 ? '-' : ''
  const whole = Math.floor(Math.abs(value))
  if (whole < 1000) return `${sign}${whole}`
  let unit = 1
  let scaled = whole / 1000
  while (unit < LAST_UNIT && Number(scaled.toFixed(decimalsFor(scaled))) >= 1000) {
    scaled /= 1000
    unit += 1
  }
  return `${sign}${trimZeros(scaled.toFixed(decimalsFor(scaled)))}${UNITS[unit] ?? ''}`
}
