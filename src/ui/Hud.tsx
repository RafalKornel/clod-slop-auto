import type { ActionSink, StateReader, TierRates } from '../core'
import { tokensPerSecond } from './token-counter-model'
import { ActionButton } from './ActionButton'
import { CornerPanel } from './CornerPanel'
import { DebugMenu } from './DebugMenu'
import { ProgressHud } from './ProgressHud'
import { TokenCounter } from './TokenCounter'
import { TvPanel } from './TvPanel'
import { hudStyles } from './hud-styles'
import { derivePrompt } from './prompt-model'
import type { OfficeRow, PromptView } from './prompt-model'
import { deriveTv } from './tv-model'
import { useDebugMenu } from './use-debug-menu'
import { useGameState } from './use-game-state'
import type { GameState } from '../core'

export type HudProps = {
  readonly reader: StateReader
  readonly dispatch: ActionSink
  /** How close the player must be to use something. Same value `game` uses. */
  readonly interactionRange: number
  /** Tokens per second of a working Clod, per tier. Same values `game` pays with. */
  readonly tokenRates: TierRates
}

const NO_STYLE = {} as const

function OfficeRowView({
  row,
  dispatch,
}: {
  readonly row: OfficeRow
  readonly dispatch: ActionSink
}) {
  return row.kind === 'action' ? (
    <ActionButton row={row.row} dispatch={dispatch} />
  ) : (
    <div style={hudStyles.info}>{row.text}</div>
  )
}

function PromptContent({
  prompt,
  state,
  dispatch,
}: {
  readonly prompt: PromptView
  readonly state: GameState
  readonly dispatch: ActionSink
}) {
  switch (prompt.kind) {
    case 'action':
      return <ActionButton row={prompt.row} dispatch={dispatch} />
    case 'info':
      return <div style={hudStyles.info}>{prompt.text}</div>
    case 'maestro':
      return <OfficeRowView row={prompt.office} dispatch={dispatch} />
    case 'drum-kit':
      return (
        <div>
          <div style={hudStyles.heading}>{prompt.title}</div>
          <OfficeRowView row={prompt.whip} dispatch={dispatch} />
        </div>
      )
    case 'tv':
      return <TvPanel view={deriveTv(state)} />
  }
}

/**
 * Overlay HUD. The top-left box shows port progress (always shown). A top-right
 * column holds the token counter (always shown) and, below it, the panel for
 * the nearest interactable. The panel is not drawn over the object. The O key shows
 * the debug menu bottom-left. Mount inside a `position: relative` container over
 * the canvas.
 */
export function Hud({ reader, dispatch, interactionRange, tokenRates }: HudProps) {
  const state = useGameState(reader)
  const prompt = derivePrompt(state, interactionRange)
  const debugOpen = useDebugMenu()
  return (
    <div style={hudStyles.root}>
      <ProgressHud state={state} />
      {debugOpen ? <DebugMenu state={state} dispatch={dispatch} /> : null}
      <div style={hudStyles.corner}>
        <TokenCounter tokens={state.tokens} perSecond={tokensPerSecond(state.clods, tokenRates)} />
        {prompt === null ? null : (
          <CornerPanel style={prompt.kind === 'tv' ? hudStyles.tvPanel : NO_STYLE}>
            <PromptContent prompt={prompt} state={state} dispatch={dispatch} />
          </CornerPanel>
        )}
      </div>
    </div>
  )
}
