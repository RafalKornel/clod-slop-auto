/**
 * The price after one more purchase: multiplied by `growth`, rounded (not
 * ceiled, to avoid float noise like 22.000000000000004) and always at least
 * one token higher.
 */
export function grownPrice(price: number, growth: number): number {
  return Math.max(price + 1, Math.round(price * growth))
}
