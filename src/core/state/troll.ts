import { Enemy, type EnemyData } from './enemy'

/** Parody types of community troll. Not shown on screen; kept on the data for later use. */
export type TrollVariant = 'eta-guy' | 'old-gpu-guy' | 'fake-download-guy'

/** How strong a troll is (4 is the huge one). Set at spawn; the office level decides which levels spawn. */
export type TrollLevel = 1 | 2 | 3 | 4

/** The data of a troll: the enemy data plus its variant and level. Build a `Troll` with `new Troll(data)`. */
export type TrollData = EnemyData & {
  readonly variant: TrollVariant
  readonly level: TrollLevel
}

/** A community troll. An `Enemy` with a parody variant and a level. Immutable, like every enemy. */
export class Troll extends Enemy {
  readonly kind = 'troll' as const
  readonly variant: TrollVariant
  readonly level: TrollLevel

  constructor(data: TrollData) {
    super(data)
    this.variant = data.variant
    this.level = data.level
  }

  protected rebuild(data: EnemyData): Troll {
    return new Troll({ ...data, variant: this.variant, level: this.level })
  }
}
