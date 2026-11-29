import type { ArrowPlace } from './overlay-geometry'
import { tutorialStyles } from './tutorial-styles'

/** Two open chevrons pointing right, the tip at (0, 0). */
const CHEVRONS = 'M -20 -18 L 0 0 L -20 18 M -40 -18 L -20 0 L -40 18'

/**
 * A soft glowing pink arrow, outline only, pointing right with its tip at (0, 0) and nudging
 * towards it. Draw it inside an svg.
 */
export function ArrowShape() {
  return (
    <g style={tutorialStyles.arrowBob}>
      <path d={CHEVRONS} style={tutorialStyles.arrowGlow} />
      <path d={CHEVRONS} style={tutorialStyles.arrowLine} />
    </g>
  )
}

/** The arrow over the whole overlay, placed and turned towards what it points at. */
export function TutorialArrow({ place }: { readonly place: ArrowPlace }) {
  const { tip, angle } = place
  return (
    <svg aria-hidden="true" style={tutorialStyles.layer}>
      <g transform={`translate(${tip.x} ${tip.y}) rotate(${angle})`}>
        <ArrowShape />
      </g>
    </svg>
  )
}
