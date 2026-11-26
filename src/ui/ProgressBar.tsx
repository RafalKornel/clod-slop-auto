import type { ProgressView } from './hud-model'
import { hudStyles } from './hud-styles'

export function ProgressBar({ view }: { readonly view: ProgressView }) {
  return (
    <div>
      <div style={hudStyles.caption}>
        {view.stageLabel} - {view.percentLabel}
      </div>
      <div
        style={hudStyles.track}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={view.percent}
      >
        <div style={{ ...hudStyles.fill, width: `${view.percent}%` }} />
        {view.markerPercents.map((percent) => (
          <div
            key={percent}
            style={{ ...hudStyles.marker, left: `${percent}%` }}
          />
        ))}
      </div>
      <div style={hudStyles.caption}>Next: {view.milestoneLabel}</div>
    </div>
  )
}
