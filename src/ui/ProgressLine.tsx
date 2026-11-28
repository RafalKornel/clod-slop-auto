import type { ReactNode } from 'react'
import { hudStyles } from './hud-styles'

/**
 * The top-right progress lines, always visible, flush right under the tokens. The first line is
 * the phase and stage name. The second is the percent (in the number colour), then the progress
 * rate and the current sub-stage, both dim and smaller. `children` sit under those two lines, in
 * the same group (the DMCA line). No line has a box or backing of its own.
 */
export function ProgressLine({
  phaseTitle,
  percentLabel,
  progressRateLabel,
  subStageLabel,
  children,
}: {
  readonly phaseTitle: string
  readonly percentLabel: string
  readonly progressRateLabel: string
  readonly subStageLabel: string
  readonly children: ReactNode
}) {
  return (
    <>
      <div
        style={{
          ...hudStyles.alignRight,
          ...hudStyles.clipped,
          ...hudStyles.progressTitle,
          ...hudStyles.rowEnd,
          ...hudStyles.gapBelowTitle,
        }}
      >
        {phaseTitle}
      </div>
      <div style={{ ...hudStyles.progressLine, ...hudStyles.rowEnd }}>
        <span style={hudStyles.progressPercent}>{percentLabel}</span>
        <span style={hudStyles.progressDetail}>{` · ${progressRateLabel} · `}</span>
        <span style={hudStyles.subStage}>{subStageLabel}</span>
      </div>
      {children}
    </>
  )
}
