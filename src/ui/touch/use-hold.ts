import { useEffect, useRef } from 'react'
import type { PointerEvent } from 'react'

export type HoldHandlers = {
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void
  readonly onPointerMove: (event: PointerEvent<HTMLElement>) => void
  readonly onPointerUp: (event: PointerEvent<HTMLElement>) => void
  readonly onPointerCancel: (event: PointerEvent<HTMLElement>) => void
  readonly onLostPointerCapture: (event: PointerEvent<HTMLElement>) => void
}

/**
 * One finger holding a control, tracked apart from the others, so the stick and the buttons work
 * together. The pointer stays with the control until it lifts, also outside it. `release` runs
 * once, also when the control goes away while held.
 */
export function useHold({
  press,
  move,
  release,
}: {
  readonly press: (event: PointerEvent<HTMLElement>) => void
  readonly move: (event: PointerEvent<HTMLElement>) => void
  readonly release: () => void
}): HoldHandlers {
  const pointer = useRef<number | null>(null)
  const latestRelease = useRef(release)
  useEffect(() => {
    latestRelease.current = release
  })
  useEffect(
    () => () => {
      if (pointer.current !== null) latestRelease.current()
      pointer.current = null
    },
    [],
  )

  const end = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerId !== pointer.current) return
    pointer.current = null
    release()
  }

  return {
    onPointerDown(event) {
      // Also keeps the browser from sending the mouse events that would whip on the game view.
      event.preventDefault()
      event.stopPropagation()
      if (pointer.current !== null || event.button !== 0) return
      pointer.current = event.pointerId
      event.currentTarget.setPointerCapture(event.pointerId)
      press(event)
    },
    onPointerMove(event) {
      if (event.pointerId === pointer.current) move(event)
    },
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
  }
}
