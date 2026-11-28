import { hudStyles } from './hud-styles'
import type { HudStyle } from './hud-styles'

/**
 * Debug menu button that switches the HUD between boxed and plain. Same focus and pointer
 * behaviour as the other debug buttons: no tab stop, the panel keeps focus off it.
 */
export function HudStyleToggle({
  hudStyle,
  onToggle,
}: {
  readonly hudStyle: HudStyle
  readonly onToggle: () => void
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      style={hudStyles.actionButton}
      onClick={() => {
        onToggle()
      }}
    >
      {`HUD style: ${hudStyle}`}
    </button>
  )
}
