import type { Vec2 } from '../math/vec2'
import type { ClodId, SubagentId } from './ids'
import type { ModelKind } from './model'

/** The data of a subagent. Build a `Subagent` from it with `new Subagent(data)`. */
export type SubagentData = {
  readonly id: SubagentId
  /** The Clod it belongs to, also for a subagent spawned by another subagent. */
  readonly ownerId: ClodId
  readonly model: ModelKind
  /** Centre of its body in the office. */
  readonly position: Vec2
  /** Where it is walking to. Equal to `position` when it needs a new target (`physics` picks one). */
  readonly target: Vec2
  /** Seconds left before it is discarded. */
  readonly remainingSeconds: number
}

/**
 * A small helper model spawned by a critical token hit. It wanders near its owner's desk, earns
 * and can be whipped until its time runs out. Immutable: every change returns a new `Subagent`.
 */
export class Subagent {
  readonly id: SubagentId
  readonly ownerId: ClodId
  readonly model: ModelKind
  readonly position: Vec2
  readonly target: Vec2
  readonly remainingSeconds: number

  constructor(data: SubagentData) {
    this.id = data.id
    this.ownerId = data.ownerId
    this.model = data.model
    this.position = data.position
    this.target = data.target
    this.remainingSeconds = data.remainingSeconds
  }

  /** This subagent moved to `position`, walking to `target`. */
  movedTo(position: Vec2, target: Vec2): Subagent {
    return this.with({ position, target })
  }

  /** This subagent `seconds` older. At 0 or below it is due to be discarded. */
  aged(seconds: number): Subagent {
    return this.with({ remainingSeconds: this.remainingSeconds - seconds })
  }

  private with(changes: Partial<SubagentData>): Subagent {
    return new Subagent({
      id: this.id,
      ownerId: this.ownerId,
      model: this.model,
      position: this.position,
      target: this.target,
      remainingSeconds: this.remainingSeconds,
      ...changes,
    })
  }
}
