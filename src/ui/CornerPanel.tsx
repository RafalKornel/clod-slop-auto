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
 * A panel that takes pointer events. Hud puts the interaction panel in the top-right column,
 * inside the column box, so it never covers the Clods' tooltips and health bars. The debug menu
 * uses it too, with its own box. It takes pointer events and stops them here, so a click never
 * reaches the canvas (where a mousedown is a whip).
 */
export function CornerPanel({
  style,
  tutorialTarget,
  children,
}: {
  readonly style: CSSProperties
  /** The name the tutorial finds this panel by. */
  readonly tutorialTarget?: 'prompt'
  readonly children: ReactNode
}) {
  return (
    <div
      data-tutorial={tutorialTarget}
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
