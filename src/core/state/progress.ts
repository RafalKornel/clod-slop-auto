export type StageId =
  | 'it-boots'
  | 'it-runs'
  | 'it-renders'
  | 'it-performs'
  | 'master-race'

export type PortProgress = {
  /** The stage being worked on. After the last stage is done it stays there. */
  readonly stage: StageId
  /** Completion of the current stage, from 0 to 1. */
  readonly completion: number
  /** Stages already finished, in order. For the TV panel. */
  readonly completedStages: readonly StageId[]
}
