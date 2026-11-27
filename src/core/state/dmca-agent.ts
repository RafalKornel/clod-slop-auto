import { Enemy, type EnemyData } from './enemy'
import type { ProgressTick } from './progress'

/** How strong a DMCA agent is. Set at spawn from the office level and fixed after. */
export type DmcaLevel = 1 | 2 | 3 | 4

/**
 * The data of a DMCA agent: the enemy data, its level and its steal tick. Build a `DmcaAgent` with
 * `new DmcaAgent(data)`.
 */
export type DmcaAgentData = EnemyData & {
  readonly level: DmcaLevel
  /** What the agent stole in the current pop-up tick: `seconds` into the tick, `share` of the stage taken. */
  readonly stealTick: ProgressTick
}

/** A DMCA agent. An `Enemy` that targets the TV instead of Clods. Immutable, like every enemy. */
export class DmcaAgent extends Enemy {
  readonly kind = 'dmca-agent' as const
  readonly level: DmcaLevel
  readonly stealTick: ProgressTick

  constructor(data: DmcaAgentData) {
    super(data)
    this.level = data.level
    this.stealTick = data.stealTick
  }

  /** This agent with its steal tick set. Other fields are unchanged. */
  withStealTick(stealTick: ProgressTick): DmcaAgent {
    return new DmcaAgent({ ...this.baseData(), level: this.level, stealTick })
  }

  protected rebuild(data: EnemyData): DmcaAgent {
    return new DmcaAgent({ ...data, level: this.level, stealTick: this.stealTick })
  }
}
