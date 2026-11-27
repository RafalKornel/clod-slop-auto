import { hudStyles } from './hud-styles'
import type { StatusView } from './status-model'

/**
 * The top-right box, always visible: tokens with the steady income per second
 * under them, then the current stage, its percent and the sub-stage. It takes no
 * pointer events (the root is `pointer-events: none` and this sets nothing), so
 * clicks pass through to the canvas.
 */
export function StatusHud({ view }: { readonly view: StatusView }) {
  return (
    <div style={hudStyles.statusHud}>
      <div style={hudStyles.tokens}>
        <div>{view.tokensLabel}</div>
        <div style={hudStyles.tokenRate}>{view.rateLabel}</div>
      </div>
      <div style={hudStyles.progressHeader}>
        <span style={hudStyles.progressStage}>{view.stageName}</span>
        <span style={hudStyles.progressPercent}>{view.percentLabel}</span>
      </div>
      <div style={hudStyles.statusSubStage}>{view.subStageLabel}</div>
    </div>
  )
}
