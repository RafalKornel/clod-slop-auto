import type { GameState } from '../core'
import { hudStyles } from './hud-styles'
import { deriveTv } from './tv-model'

/**
 * Port progress in the top-left corner, always visible: the current stage's
 * name, a bar for that stage and the whole percent. Same box as the token
 * counter. It takes no pointer events (the root is `pointer-events: none` and
 * this sets nothing), so clicks pass through to the canvas.
 */
export function ProgressHud({ state }: { readonly state: GameState }) {
  const view = deriveTv(state)
  return (
    <div style={hudStyles.progressHud}>
      <div style={hudStyles.progressHeader}>
        <span style={hudStyles.progressStage}>{view.currentLabel}</span>
        <span style={hudStyles.progressPercent}>{view.percentLabel}</span>
      </div>
      <div style={hudStyles.track}>
        <div style={{ ...hudStyles.fill, width: `${view.percent}%` }} />
      </div>
    </div>
  )
}
