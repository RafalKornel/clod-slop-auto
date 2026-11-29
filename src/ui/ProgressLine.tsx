import type { ReactNode } from 'react'
import { ProgressBar } from './ProgressBar'
import { hudStyles } from './hud-styles'

/**
 * The top-right progress group, always visible under the tokens. The progress bar comes first,
 * as wide as the column. Under it, flush right: the phase and stage name, then the current
 * sub-stage, dim and smaller. `children` sit under those, in the same group (the DMCA line). No
 * line has a box or backing of its own.
 */
export function ProgressLine({
  completion,
  pulseSpeed,
  phaseTitle,
  subStageLabel,
  children,
}: {
  readonly completion: number
  readonly pulseSpeed: number
  readonly phaseTitle: string
  readonly subStageLabel: string
  readonly children: ReactNode
}) {
  return (
    // The phase notice is placed against this box.
    <div data-tutorial="progress" style={hudStyles.progressGroup}>
      <ProgressBar completion={completion} speed={pulseSpeed} />
      <div
        style={{
          ...hudStyles.progressTitle,
          ...hudStyles.rowEnd,
          ...hudStyles.gapBelowTitle,
        }}
      >
        {phaseTitle}
      </div>
      <div style={{ ...hudStyles.subStage, ...hudStyles.alignRight, ...hudStyles.rowEnd }}>
        {subStageLabel}
      </div>
      {children}
    </div>
  )
}
