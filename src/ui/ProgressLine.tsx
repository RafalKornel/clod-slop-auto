import type { ReactNode } from 'react'
import { hudStyles } from './hud-styles'

/**
 * The top-right progress lines, always visible, flush right under the tokens. The first line is
 * the phase and stage name, the percent (in the number colour) and the progress rate. The second is
 * the current sub-stage, dim and smaller. `children` sit under those two lines, in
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
      <div style={{ ...hudStyles.progressLine, ...hudStyles.rowEnd, ...hudStyles.gapBelowTitle }}>
        <span style={hudStyles.progressTitle}>{phaseTitle}</span>
        <span style={hudStyles.progressDetail}>{' · '}</span>
        <span style={hudStyles.progressPercent}>{percentLabel}</span>
        <span style={hudStyles.progressDetail}>{` · ${progressRateLabel}`}</span>
      </div>
      <div style={{ ...hudStyles.subStage, ...hudStyles.alignRight, ...hudStyles.rowEnd }}>
        {subStageLabel}
      </div>
      {children}
    </>
  )
}
