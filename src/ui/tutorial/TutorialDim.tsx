import { useId } from 'react'
import type { Rect } from '../../core'
import { tutorialStyles } from './tutorial-styles'

/** Corner radius of a lit spot. SVG caps it at half a side, so small spots become round. */
const CORNER_RADIUS = 32

/** The shade over everything but the lit rects, round-cornered with soft edges. */
export function TutorialDim({ lit }: { readonly lit: readonly Rect[] }) {
  const id = useId()
  const maskId = `${id}mask`
  const blurId = `${id}blur`
  return (
    <svg aria-hidden="true" style={tutorialStyles.layer}>
      <defs>
        <filter id={blurId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <mask id={maskId}>
          <rect width="100%" height="100%" fill="white" />
          {lit.map((rect, index) => (
            <rect key={index} {...rect} rx={CORNER_RADIUS} fill="black" filter={`url(#${blurId})`} />
          ))}
        </mask>
      </defs>
      <rect width="100%" height="100%" style={tutorialStyles.shade} mask={`url(#${maskId})`} />
    </svg>
  )
}
