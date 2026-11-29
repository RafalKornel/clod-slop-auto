import { hudStyles } from './hud-styles'
import type { TvView } from './tv-model'

/**
 * Expanded milestone list shown near the TV, in the look of the progress lines above it, flush
 * right. The bar, phase name and percent are already in the progress lines, so they are not
 * repeated here.
 */
export function TvPanel({ view }: { readonly view: TvView }) {
  return (
    <>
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
