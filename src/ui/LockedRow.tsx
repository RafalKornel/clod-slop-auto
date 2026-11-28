import { hudStyles } from './hud-styles'
import type { HudLook } from './hud-styles'

/**
 * A locked item: a dimmed box reading `Locked`, with no key hint and no click. The unlock
 * condition sits under the box, dim, and in the tooltip. The panel takes pointer events, so the
 * tooltip shows.
 */
export function LockedRow({
  condition,
  look,
}: {
  readonly condition: string
  readonly look: HudLook
}) {
  return (
    <>
      <div
        title={condition}
        style={{
          ...hudStyles.actionButton,
          ...hudStyles.actionFill,
          ...look.button,
          ...look.buttonDim,
          ...hudStyles.locked,
          ...hudStyles.dimText,
        }}
      >
        Locked
      </div>
      <div
        style={{
          ...hudStyles.lockedCondition,
          ...hudStyles.rowEnd,
          ...hudStyles.gapAboveCondition,
        }}
      >
        {condition}
      </div>
    </>
  )
}
