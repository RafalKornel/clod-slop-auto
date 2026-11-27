import { Enemy, type EnemyData } from './enemy'
import type { ProgressTick } from './clod'

/**
 * The data of a DMCA agent: the enemy data plus its steal tick. Build a `DmcaAgent` with
 * `new DmcaAgent(data)`.
 */
export type DmcaAgentData = EnemyData & {
  /** What the agent stole in the current pop-up tick: `seconds` into the tick, `share` of the stage taken. */
  readonly stealTick: ProgressTick
}

/** A DMCA agent. An `Enemy` that targets the TV instead of Clods. Immutable, like every enemy. */
export class DmcaAgent extends Enemy {
  readonly kind = 'dmca-agent' as const
  readonly stealTick: ProgressTick

  constructor(data: DmcaAgentData) {
    super(data)
    this.stealTick = data.stealTick
  }

  /** This agent with its steal tick set. Other fields are unchanged. */
  withStealTick(stealTick: ProgressTick): DmcaAgent {
    return new DmcaAgent({ ...this.baseData(), stealTick })
  }

  protected rebuild(data: EnemyData): DmcaAgent {
    return new DmcaAgent({ ...data, stealTick: this.stealTick })
  }
}
