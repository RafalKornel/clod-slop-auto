import type { ActionSink, StateReader } from '../core'
import { BuyClodButton } from './BuyClodButton'
import { ProgressBar } from './ProgressBar'
import { deriveHud } from './hud-model'
import { hudStyles } from './hud-styles'
import { useGameState } from './use-game-state'

export type HudProps = {
  readonly reader: StateReader
  readonly dispatch: ActionSink
}

/**
 * Overlay HUD: port progress, token counter and the buy-a-Clod button.
 * Mount it inside a `position: relative` container that sits over the canvas.
 */
export function Hud({ reader, dispatch }: HudProps) {
  const hud = deriveHud(useGameState(reader))
  return (
    <div style={hudStyles.root}>
      <div style={{ ...hudStyles.panel, ...hudStyles.progressPanel }}>
        <ProgressBar view={hud.progress} />
      </div>
      <div style={{ ...hudStyles.panel, ...hudStyles.shopPanel }}>
        <div style={hudStyles.tokens}>{hud.tokensLabel}</div>
        <BuyClodButton shop={hud.shop} dispatch={dispatch} />
      </div>
    </div>
  )
}
