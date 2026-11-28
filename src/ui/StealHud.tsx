import { hudStyles } from './hud-styles'

/**
 * The DMCA line, shown only while a DMCA agent steals progress at the TV: one dim line in the
 * warning colour, 2px under the progress lines. Flush right. The caller renders it only when
 * stealing. It has no box or backing of its own.
 */
export function StealHud({ label }: { readonly label: string }) {
  return (
    <div
      style={{
        ...hudStyles.alignRight,
        ...hudStyles.clipped,
        ...hudStyles.warning,
        ...hudStyles.rowEnd,
        ...hudStyles.gapAboveSteal,
      }}
    >
      {label}
    </div>
  )
}
