import { ArrowShape } from './tutorial/TutorialArrow'
import { hudStyles } from './hud-styles'

/**
 * Announces a finished phase beside the progress lines, with an arrow pointing at them. It takes
 * no pointer events and the game goes on.
 */
export function PhaseNotice({ phaseName }: { readonly phaseName: string }) {
  return (
    <div role="status" style={hudStyles.phaseNotice}>
      <div>
        <div style={hudStyles.phaseNoticeTitle}>Phase complete!</div>
        <div style={hudStyles.info}>{phaseName}</div>
      </div>
      <svg aria-hidden="true" width="56" height="48" style={hudStyles.phaseNoticeArrow}>
        <g transform="translate(46 24)">
          <ArrowShape />
        </g>
      </svg>
    </div>
  )
}
