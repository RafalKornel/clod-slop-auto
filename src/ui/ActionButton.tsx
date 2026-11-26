import type { ActionSink } from '../core'
import { hudStyles } from './hud-styles'
import type { ActionRow } from './prompt-model'

/**
 * Stays clickable when unaffordable, so the game answers with its own
 * `purchase-rejected` event. It only looks dimmed.
 */
export function ActionButton({
  row,
  dispatch,
}: {
  readonly row: ActionRow
  readonly dispatch: ActionSink
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-disabled={!row.affordable}
      style={{
        ...hudStyles.actionButton,
        ...(row.affordable ? {} : hudStyles.actionButtonDim),
      }}
      onClick={() => {
        dispatch(row.action)
      }}
    >
      <span style={hudStyles.keyHint}>E</span>
      <span>{row.label}</span>
    </button>
  )
}
