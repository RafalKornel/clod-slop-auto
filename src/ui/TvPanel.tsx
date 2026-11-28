import type { CSSProperties } from 'react'
import type { StageStatus } from '../core'
import { hudStyles } from './hud-styles'
import type { HudLook } from './hud-styles'
import type { TvView } from './tv-model'

const STATUS_MARK: Readonly<Record<StageStatus, string>> = {
  done: '[x]',
  current: '[>]',
  locked: '[ ]',
}

const STATUS_STYLE: Readonly<Record<StageStatus, CSSProperties>> = {
  done: hudStyles.stageDone,
  current: hudStyles.stageCurrent,
  locked: hudStyles.stageLocked,
}

/**
 * Expanded progress view shown near the TV. Left aligned, the percent centred. The percent takes
 * the look's number shadow, so it matches the token count in each style.
 */
export function TvPanel({ view, look }: { readonly view: TvView; readonly look: HudLook }) {
  return (
    <>
      <div style={{ ...hudStyles.columnHeading, ...hudStyles.gapBelowHeading }}>Port progress</div>
      {view.stages.map((stage) => (
        <div
          key={stage.label}
          style={{
            ...hudStyles.stageRow,
            ...STATUS_STYLE[stage.status],
            ...hudStyles.gapBelowStage,
          }}
        >
          <span>{STATUS_MARK[stage.status]}</span>
          <span>{stage.label}</span>
        </div>
      ))}
      <div style={{ ...hudStyles.columnHeading, ...hudStyles.gapBelowHeading }}>
        {view.currentLabel}
      </div>
      <div style={{ ...hudStyles.tvPercent, ...look.number }}>{view.percentLabel}</div>
      <div style={hudStyles.tvSubStage}>{view.subStageLabel}</div>
      <div style={hudStyles.track}>
        <div style={{ ...hudStyles.fill, width: `${view.percent}%` }} />
      </div>
      {view.milestones.map((milestone) => (
        <div
          key={milestone.label}
          style={milestone.reached ? hudStyles.milestoneDone : hudStyles.milestoneLocked}
        >
          {milestone.reached ? '[x]' : '[ ]'} {milestone.label}
        </div>
      ))}
    </>
  )
}
