import type { CSSProperties, ReactNode } from 'react'
import { hudStyles } from './hud-styles'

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
 * The interaction panel, pinned to the top-right corner of the screen so it
 * never covers the Clods' tooltips and health bars. Pointer events stop here,
 * so a click never reaches the canvas (where a mousedown is a whip).
 */
export function CornerPanel({
  style,
  children,
}: {
  readonly style: CSSProperties
  readonly children: ReactNode
}) {
  return (
    <div
      style={{
        ...hudStyles.panel,
        ...hudStyles.corner,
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
