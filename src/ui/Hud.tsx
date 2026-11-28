import type { ActionSink, IncomeMultiplier, ProgressRate, StateReader, TierRates } from '../core'
import { ActionButton } from './ActionButton'
import { ClaudePanel } from './ClaudePanel'
import { CornerPanel } from './CornerPanel'
import { DebugMenu } from './DebugMenu'
import { ProgressHud } from './ProgressHud'
import { StatusHud } from './StatusHud'
import { TvPanel } from './TvPanel'
import { deriveClaudePanel } from './claude-panel-model'
import { hudStyles } from './hud-styles'
import { derivePrompt } from './prompt-model'
import type { OfficeRow, PromptView } from './prompt-model'
import { deriveTv } from './tv-model'
import { deriveStatus } from './status-model'
import { useDebugMenu } from './use-debug-menu'
import { useGameState } from './use-game-state'
import type { GameState } from '../core'

export type HudProps = {
  readonly reader: StateReader
  readonly dispatch: ActionSink
  /** How close the player must be to use something. Same value `game` uses. */
  readonly interactionRange: number
  /** Tokens per second of a working Clod, per tier, before multipliers. Same values `game` pays with. */
  readonly tokenRates: TierRates
  /** Multiplier on all income. Same function `game` pays with. */
  readonly incomeMultiplier: IncomeMultiplier
  /** Multiplier on a frenzied Clod's tokens per second. Same value `game` pays with. */
  readonly frenzyIncomeMultiplier: number
  /** Port progress per second. Same rate `game` advances with. */
  readonly tokenProgressRate: ProgressRate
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
    case 'jayson':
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
 * column holds the Claude face icons (always shown), below them the status box
 * (tokens and progress, always shown) and last the panel for the nearest interactable.
 * The interaction panel is not drawn over the object. The O key shows
 * the debug menu bottom-left. Mount inside a `position: relative` container over
 * the canvas.
 */
export function Hud({
  reader,
  dispatch,
  interactionRange,
  tokenRates,
  incomeMultiplier,
  frenzyIncomeMultiplier,
  tokenProgressRate,
}: HudProps) {
  const state = useGameState(reader)
  const prompt = derivePrompt(state, interactionRange)
  const debugOpen = useDebugMenu()
  return (
    <div style={hudStyles.root}>
      <ProgressHud state={state} tokenProgressRate={tokenProgressRate} />
      {debugOpen ? <DebugMenu state={state} dispatch={dispatch} /> : null}
      <div style={hudStyles.corner}>
        <ClaudePanel slots={deriveClaudePanel(state)} />
        <StatusHud
          view={deriveStatus(state, tokenRates, frenzyIncomeMultiplier, incomeMultiplier(state))}
        />
        {prompt === null ? null : (
          <CornerPanel style={prompt.kind === 'tv' ? hudStyles.tvPanel : NO_STYLE}>
            <PromptContent prompt={prompt} state={state} dispatch={dispatch} />
          </CornerPanel>
        )}
      </div>
    </div>
  )
}
