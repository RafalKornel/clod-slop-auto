import { useState } from 'react'
import type { CSSProperties } from 'react'
import { SoftBacking } from './SoftBacking'
import { touchStyles } from './touch-styles'
import { useHold } from './use-hold'

/** A round button that acts as soon as the finger comes down, and lights while held. */
export function TouchButton({
  label,
  style,
  press,
  release,
}: {
  readonly label: string
  readonly style: CSSProperties
  readonly press: () => void
  readonly release: () => void
}) {
  const [held, setHeld] = useState(false)
  const handlers = useHold({
    press() {
      setHeld(true)
      press()
    },
    move() {},
    release() {
      setHeld(false)
      release()
    },
  })
  return (
    <button
      type="button"
      tabIndex={-1}
      style={{ ...touchStyles.button, ...style }}
      {...handlers}
    >
      <SoftBacking lit={held} />
      {label}
    </button>
  )
}
