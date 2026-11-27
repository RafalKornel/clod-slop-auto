import type { GameState, ProgressRate } from '../core'
import { hudStyles } from './hud-styles'
import { progressRateLabel } from './progress-rate-model'
import { deriveTv } from './tv-model'

/**
 * Port progress in the top-left corner, always visible: the current stage's
 * name, a bar for that stage and the whole percent, plus the percent per second
 * in the `tokens` progress mode. Same box as the status
 * box. It takes no pointer events (the root is `pointer-events: none` and
 * this sets nothing), so clicks pass through to the canvas.
 */
export function ProgressHud({
  state,
  tokenProgressRate,
}: {
  readonly state: GameState
  readonly tokenProgressRate: ProgressRate
}) {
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
      {state.progressMode === 'tokens' ? (
        <div style={hudStyles.progressRate}>{progressRateLabel(tokenProgressRate(state))}</div>
      ) : null}
    </div>
  )
}
