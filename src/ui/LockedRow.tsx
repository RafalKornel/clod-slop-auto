import { hudStyles } from './hud-styles'

/**
 * A locked upgrade: plain dim text, with no box, key hint or click. The first line says what is
 * locked, the second how to unlock it.
 */
export function LockedRow({
  subject,
  condition,
}: {
  readonly subject: string
  readonly condition: string
}) {
  return (
    <>
      <div style={hudStyles.lockedTitle}>{`${subject} upgrade locked`}</div>
      <div style={{ ...hudStyles.lockedCondition, ...hudStyles.gapAboveCondition }}>
        {condition}
      </div>
    </>
  )
}
