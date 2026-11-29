import type { ActionSink } from '../core'
import { hudStyles } from './hud-styles'
import type { HudLook } from './hud-styles'
import type { ActionRow } from './prompt-model'

/**
 * Shows the E key hint (unless `showKey` is false), the label and the price, and the detail on a second line when there is
 * one. Stays clickable when unaffordable, so the game answers with its own
 * `purchase-rejected` event. It only looks dimmed: the price turns pink and the detail dim.
 */
export function ActionButton({
  row,
  dispatch,
  look,
  showKey,
}: {
  readonly row: ActionRow
  readonly dispatch: ActionSink
  readonly look: HudLook
  /** False on touch, where there is no E key. */
  readonly showKey: boolean
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-disabled={!row.affordable}
      style={{
        ...hudStyles.actionButton,
        ...hudStyles.actionFill,
        ...look.button,
        ...(row.affordable ? {} : look.buttonDim),
      }}
      onClick={() => {
        dispatch(row.action)
      }}
    >
      {showKey ? (
        <span style={{ ...hudStyles.keyHint, ...(row.affordable ? {} : hudStyles.keyHintDim) }}>
          E
        </span>
      ) : null}
      <span style={hudStyles.buttonText}>
        <span style={hudStyles.buttonLine}>
          <span style={hudStyles.buttonLabel}>{row.label}</span>
          <span
            style={{
              ...hudStyles.buttonPrice,
              ...(row.affordable ? {} : hudStyles.buttonPriceDim),
            }}
          >
            {row.price}
          </span>
        </span>
        {row.detail === '' ? null : (
          <span
            style={{
              ...hudStyles.buttonDetail,
              ...(row.affordable ? {} : hudStyles.dimText),
            }}
          >
            {row.detail}
          </span>
        )}
      </span>
    </button>
  )
}
