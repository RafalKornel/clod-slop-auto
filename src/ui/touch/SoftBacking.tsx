import { touchStyles } from './touch-styles'

/** The soft shadow behind an on-screen button's label. Lit while the button is held. */
export function SoftBacking({ lit }: { readonly lit: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{ ...touchStyles.backing, ...(lit ? touchStyles.backingLit : {}) }}
    />
  )
}
