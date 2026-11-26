import { Enemy, type EnemyData } from './enemy'

/** Parody types of community troll, shown in the tooltip. */
export type TrollVariant = 'eta-guy' | 'old-gpu-guy' | 'fake-download-guy'

/** The data of a troll: the enemy data plus its variant. Build a `Troll` with `new Troll(data)`. */
export type TrollData = EnemyData & {
  readonly variant: TrollVariant
}

/** A community troll. An `Enemy` with a parody variant. Immutable, like every enemy. */
export class Troll extends Enemy {
  readonly kind = 'troll' as const
  readonly variant: TrollVariant

  constructor(data: TrollData) {
    super(data)
    this.variant = data.variant
  }

  protected rebuild(data: EnemyData): Troll {
    return new Troll({ ...data, variant: this.variant })
  }
}
