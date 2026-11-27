import type { CSSProperties } from 'react'
import type { StageStatus } from '../core'
import { hudStyles } from './hud-styles'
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

/** Expanded progress view shown near the TV. */
export function TvPanel({ view }: { readonly view: TvView }) {
  return (
    <div>
      <div style={hudStyles.heading}>Port progress</div>
      {view.stages.map((stage) => (
        <div
          key={stage.label}
          style={{ ...hudStyles.stageRow, ...STATUS_STYLE[stage.status] }}
        >
          <span>{STATUS_MARK[stage.status]}</span>
          <span>{stage.label}</span>
        </div>
      ))}
      <div style={hudStyles.heading}>{view.currentLabel}</div>
      <div style={hudStyles.tvPercent}>{view.percentLabel}</div>
      <div style={hudStyles.tvSubStage}>{view.subStageLabel}</div>
      <div style={hudStyles.track}>
        <div style={{ ...hudStyles.fill, width: `${view.percent}%` }} />
      </div>
      {view.milestones.map((milestone) => (
        <div
          key={milestone.label}
          style={milestone.reached ? hudStyles.stageDone : hudStyles.stageLocked}
        >
          {milestone.reached ? '[x]' : '[ ]'} {milestone.label}
        </div>
      ))}
    </div>
  )
}
