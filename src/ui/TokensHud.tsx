import { HUD_LOOKS, hudStyles } from './hud-styles'
import type { HudStyle } from './hud-styles'

/**
 * The top-right tokens line, always visible: the caption, then the token count in the big number
 * style, then the income per second in a smaller, dim size. Flush right under the Claude faces.
 * It has no box or backing of its own; the column's box and backing are around it.
 */
export function TokensHud({
  caption,
  count,
  rateLabel,
  hudStyle,
}: {
  readonly caption: string
  readonly count: string
  readonly rateLabel: string
  readonly hudStyle: HudStyle
}) {
  const look = HUD_LOOKS[hudStyle]
  return (
    <div
      data-tutorial="tokens"
      style={{ ...hudStyles.tokens, ...hudStyles.rowEnd, ...hudStyles.gapBelowTokens }}
    >
      <span style={hudStyles.tokensCaption}>{caption}</span>
      <span style={{ ...hudStyles.tokensCount, ...look.number }}>{` ${count}`}</span>
      <span style={hudStyles.tokensRate}>{` · ${rateLabel}`}</span>
    </div>
  )
}
