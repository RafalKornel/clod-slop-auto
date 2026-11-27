import { hudStyles } from './hud-styles'
import { tokenCounterLabel } from './token-counter-model'

/**
 * Token count in the top-right corner, always visible. It takes no pointer
 * events (the root is `pointer-events: none` and this sets nothing), so clicks
 * pass through to the canvas.
 */
export function TokenCounter({ tokens }: { readonly tokens: number }) {
  return <div style={hudStyles.tokenCounter}>{tokenCounterLabel(tokens)}</div>
}
