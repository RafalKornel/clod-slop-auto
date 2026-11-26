export type StageId = 'it-boots'

export type PortProgress = {
  readonly stage: StageId
  /** Completion of the current stage, from 0 to 1. */
  readonly completion: number
}
