import { ProgressBar } from './ProgressBar'
import { hudStyles } from './hud-styles'
import type { TvView } from './tv-model'

/**
 * Expanded progress view shown near the TV, in the look of the progress lines above it: the
 * progress bar, the phase name, the percent, then the phase's milestones, all flush right.
 */
export function TvPanel({
  view,
  pulseSpeed,
}: {
  readonly view: TvView
  readonly pulseSpeed: number
}) {
  return (
    <>
      <ProgressBar completion={view.completion} speed={pulseSpeed} />
      <div style={{ ...hudStyles.progressTitle, ...hudStyles.rowEnd, ...hudStyles.gapBelowTitle }}>
        {view.currentLabel}
      </div>
      <div style={{ ...hudStyles.subStage, ...hudStyles.rowEnd, ...hudStyles.gapBelowHeading }}>
        {view.percentLabel}
      </div>
      {view.milestones.map((milestone) => (
        <div
          key={milestone.label}
          style={milestone.reached ? hudStyles.milestoneDone : hudStyles.milestoneLocked}
        >
          {milestone.label} {milestone.reached ? '[x]' : '[ ]'}
        </div>
      ))}
    </>
  )
}
