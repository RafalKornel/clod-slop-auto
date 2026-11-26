import type { ActionSink, StateReader, Vec2, WorldToScreen } from '../core'
import { ActionButton } from './ActionButton'
import { PlacedPanel } from './PlacedPanel'
import { TvPanel } from './TvPanel'
import { hudStyles } from './hud-styles'
import { derivePrompt } from './prompt-model'
import type { PromptView } from './prompt-model'
import { deriveTv } from './tv-model'
import { useGameState } from './use-game-state'
import type { GameState } from '../core'

export type HudProps = {
  readonly reader: StateReader
  readonly dispatch: ActionSink
  /** World to CSS px over the canvas, through the live camera. */
  readonly worldToScreen: WorldToScreen
  /** How close the player must be to use something. Same value `game` uses. */
  readonly interactionRange: number
}

const NO_STYLE = {} as const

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
      return (
        <div>
          <div style={hudStyles.tokens}>{prompt.tokensLabel}</div>
          {prompt.office.kind === 'action' ? (
            <ActionButton row={prompt.office.row} dispatch={dispatch} />
          ) : (
            <div style={hudStyles.info}>{prompt.office.text}</div>
          )}
        </div>
      )
    case 'tv':
      return <TvPanel view={deriveTv(state)} />
  }
}

function anchorScreen(
  prompt: PromptView,
  worldToScreen: WorldToScreen,
): Vec2 {
  return worldToScreen(prompt.anchor)
}

/**
 * Overlay HUD with no fixed controls: prompts and panels appear over the
 * nearest interactable. Mount inside a `position: relative` container over
 * the canvas.
 */
export function Hud({
  reader,
  dispatch,
  worldToScreen,
  interactionRange,
}: HudProps) {
  const state = useGameState(reader)
  const prompt = derivePrompt(state, interactionRange)
  return (
    <div style={hudStyles.root}>
      {prompt === null ? null : (
        <PlacedPanel
          anchor={anchorScreen(prompt, worldToScreen)}
          style={prompt.kind === 'tv' ? hudStyles.tvPanel : NO_STYLE}
        >
          <PromptContent prompt={prompt} state={state} dispatch={dispatch} />
        </PlacedPanel>
      )}
    </div>
  )
}
