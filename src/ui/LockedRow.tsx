import { hudStyles } from './hud-styles'

/**
 * A locked upgrade: plain dim text, with no box, key hint or click. The first line says what is
 * locked, the second how to unlock it.
 */
export function LockedRow({
  upgrade,
  condition,
}: {
  readonly upgrade: string
  readonly condition: string
}) {
  return (
    <>
      <div style={hudStyles.lockedTitle}>{`Locked: ${upgrade}`}</div>
      <div style={{ ...hudStyles.lockedCondition, ...hudStyles.gapAboveCondition }}>
        {condition}
      </div>
    </>
  )
}
