import { hudStyles } from './hud-styles'
import { tokenCounterLabel, tokenRateLabel } from './token-counter-model'

/**
 * Token count in the top-right corner, always visible, with the steady income per
 * second under it. It takes no pointer events (the root is `pointer-events: none` and
 * this sets nothing), so clicks pass through to the canvas.
 */
export function TokenCounter({
  tokens,
  perSecond,
}: {
  readonly tokens: number
  readonly perSecond: number
}) {
  return (
    <div style={hudStyles.tokenCounter}>
      <div>{tokenCounterLabel(tokens)}</div>
      <div style={hudStyles.tokenRate}>{tokenRateLabel(perSecond)}</div>
    </div>
  )
}

