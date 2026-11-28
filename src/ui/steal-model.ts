export type StealView =
  | { readonly kind: 'idle' }
  | { readonly kind: 'stealing'; readonly label: string }

/**
 * The DMCA steal readout: idle when no progress is being removed, otherwise the share of the
 * current stage removed per second as a percent, e.g. 'DMCA stealing -0.40%/s'.
 */
export function deriveSteal(sharePerSecond: number): StealView {
  // Written as a negated comparison so that NaN also counts as idle.
  if (!(sharePerSecond > 0)) return { kind: 'idle' }
  return {
    kind: 'stealing',
    label: `DMCA stealing -${(sharePerSecond * 100).toFixed(2)}%/s`,
  }
}
