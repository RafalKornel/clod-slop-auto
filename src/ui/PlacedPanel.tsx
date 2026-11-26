import { useLayoutEffect, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { Vec2 } from '../core'
import { hudStyles } from './hud-styles'
import { placeAbove } from './placement'

const GAP = 6
const MARGIN = 8

function stopPointer(event: { stopPropagation: () => void }): void {
  event.stopPropagation()
}

/** Also keeps focus off the buttons, so Space (whip) and Enter never re-click one. */
function stopMouseDown(event: {
  stopPropagation: () => void
  preventDefault: () => void
}): void {
  event.preventDefault()
  event.stopPropagation()
}

/**
 * A panel centred above a screen point (CSS px in its parent), measured and
 * kept inside the parent (position is written straight to the element after
 * each render, so there is no extra React render). Pointer events stop here, so a click never reaches
 * the canvas (where a mousedown is a whip).
 */
export function PlacedPanel({
  anchor,
  style,
  children,
}: {
  readonly anchor: Vec2
  readonly style: CSSProperties
  readonly children: ReactNode
}) {
  const ref = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    const element = ref.current
    const parent = element === null ? null : element.parentElement
    if (element === null || parent === null) return
    const next = placeAbove(
      anchor,
      { width: element.offsetWidth, height: element.offsetHeight },
      { width: parent.clientWidth, height: parent.clientHeight },
      GAP,
      MARGIN,
    )
    element.style.left = `${next.x}px`
    element.style.top = `${next.y}px`
  })

  return (
    <div
      ref={ref}
      style={{
        ...hudStyles.panel,
        ...style,
      }}
      onPointerDown={stopPointer}
      onMouseDown={stopMouseDown}
      onClick={stopPointer}
    >
      {children}
    </div>
  )
}
