/**
 * A progress tick in progress: the seconds it has run and the share of the stage (0..1) over
 * them. Used by the office's progress and by a DMCA agent's stealing (see `game`).
 */
export type ProgressTick = {
  readonly seconds: number
  readonly share: number
}

export type StageId =
  | 'it-boots'
  | 'it-runs'
  | 'it-renders'
  | 'it-performs'
  | 'native-pc'
  | 'modding'

export type NextStage =
  | { readonly kind: 'next'; readonly stage: StageId }
  | { readonly kind: 'last' }

export type StageStatus = 'done' | 'current' | 'locked'

/** The data of the port progress. Build a `PortProgress` from it with `new PortProgress(data)`. */
export type PortProgressData = {
  /** The stage being worked on. After the last stage is done it stays there. */
  readonly stage: StageId
  /** Completion of the current stage, from 0 to 1. */
  readonly completion: number
  /** Stages already finished, in order. For the TV panel. */
  readonly completedStages: readonly StageId[]
}

/** How far the port has got. Immutable: every change returns a new `PortProgress`. */
export class PortProgress {
  /** The stage being worked on. After the last stage is done it stays there. */
  readonly stage: StageId
  /** Completion of the current stage, from 0 to 1. */
  readonly completion: number
  /** Stages already finished, in order. For the TV panel. */
  readonly completedStages: readonly StageId[]

  constructor(data: PortProgressData) {
    this.stage = data.stage
    this.completion = data.completion
    this.completedStages = data.completedStages
  }

  /** True once the current stage is finished. Nothing advances after that. */
  get isCurrentStageDone(): boolean {
    return this.completedStages.includes(this.stage)
  }

  /** For the TV panel: whether `stage` is done, the current one, or still locked. */
  stageStatus(stage: StageId): StageStatus {
    if (this.completedStages.includes(stage)) return 'done'
    return this.stage === stage ? 'current' : 'locked'
  }

  /** This progress with the current stage at `completion`, still unfinished. */
  withCompletion(completion: number): PortProgress {
    return this.with({ completion })
  }

  /**
   * This progress with the current stage finished. The stage `next` starts at
   * 0 completion. After the last stage, the stage stays at 1 completion.
   */
  completeStage(next: NextStage): PortProgress {
    const completedStages = [...this.completedStages, this.stage]
    if (next.kind === 'next') {
      return this.with({ stage: next.stage, completion: 0, completedStages })
    }
    return this.with({ completion: 1, completedStages })
  }

  private with(changes: Partial<PortProgressData>): PortProgress {
    return new PortProgress({
      stage: this.stage,
      completion: this.completion,
      completedStages: this.completedStages,
      ...changes,
    })
  }
}
