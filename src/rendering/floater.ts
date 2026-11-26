import type { ClodId, EnemyId, GameEvent, GameState, RandomSource, Vec2 } from '../core'
import { LOOK } from './palette'

/** What a floating number reports. Each kind has its own colour. */
export type FloaterKind = 'damage' | 'motivation-gain' | 'motivation-loss' | 'tokens' | 'progress'

/** A floating number that flies off and fades. Positions are world units. */
export type Floater = {
  readonly kind: FloaterKind
  readonly text: string
  /** Where it starts: the centre of the Clod, enemy or TV it belongs to. */
  readonly anchor: Vec2
  /** Size multiplier against the kind's baseline (see `sizeScale`). 1 is a regular size. */
  readonly scale: number
  /** Simulation clock seconds when it becomes visible: the spawn time plus a random delay. */
  readonly bornAt: number
  /** Launch velocity in world units per second, before gravity. */
  readonly velocity: Vec2
}

/** A floater before the store launches it (gives it a delay and a velocity). */
export type NewFloater = Omit<Floater, 'bornAt' | 'velocity'>

/**
 * The value that gets a regular size for each kind, in the same units as the value
 * the event carries (fractions for motivation and progress, points for tokens and damage).
 * Sizes are ratios to these, so values above the baseline grow and values below shrink.
 */
export type FloaterBaselines = {
  readonly motivationGain: number
  readonly motivationLoss: number
  readonly tokens: number
  readonly damage: number
  /** Share of a stage, 0..1. */
  readonly progress: number
}

/** Motivation is a 0..1 fraction; it is shown as points out of 100. */
const POINTS_PER_UNIT = 100

/** Progress is a 0..1 fraction; the TV shows whole percent steps. */
const PERCENT_PER_FRACTION = 100

/**
 * Size multiplier for `value` against `baseline` (both in the same units). The value
 * equal to the baseline gives 1. Each doubling adds `floaterScaleStep`, so large values
 * grow more slowly than small ones shrink, and the result stays within the min and max.
 */
export function sizeScale(value: number, baseline: number): number {
  if (!(value > 0) || !(baseline > 0)) return LOOK.floaterScaleMin
  const scale = 1 + LOOK.floaterScaleStep * Math.log2(value / baseline)
  return Math.min(LOOK.floaterScaleMax, Math.max(LOOK.floaterScaleMin, scale))
}

/**
 * Gives a new floater its random delay and launch velocity. The launch points up,
 * turned by up to `floaterSpread` either way, so numbers fan out instead of rising in a line.
 */
export function launchFloater(
  floater: NewFloater,
  nowSeconds: number,
  random: RandomSource,
): Floater {
  const delay = lerp(LOOK.floaterDelayMin, LOOK.floaterDelayMax, random())
  const angle = -Math.PI / 2 + (random() * 2 - 1) * LOOK.floaterSpread
  const speed = lerp(LOOK.floaterSpeedMin, LOOK.floaterSpeedMax, random())
  return {
    ...floater,
    bornAt: nowSeconds + delay,
    velocity: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
  }
}

function lerp(from: number, to: number, fraction: number): number {
  return from + (to - from) * fraction
}

/**
 * Floaters for one step's events. Positions come from `previous` first (an enemy
 * defeated this step is gone from `current`), then `current`. An entity that cannot
 * be found, or a change that rounds to nothing, gives no floater.
 */
export function floatersForEvents(
  events: readonly GameEvent[],
  previous: GameState,
  current: GameState,
  baselines: FloaterBaselines,
): readonly NewFloater[] {
  const floaters: NewFloater[] = []
  const clodCentre = (clodId: ClodId): Vec2 | null => {
    const clod = previous.clodById(clodId) ?? current.clodById(clodId)
    return clod === null ? null : current.office.positionOf(clod) ?? previous.office.positionOf(clod)
  }
  const enemyCentre = (enemyId: EnemyId): Vec2 | null => {
    const enemy = previous.enemyById(enemyId) ?? current.enemyById(enemyId)
    return enemy === null ? null : enemy.position
  }
  for (const event of events) {
    switch (event.kind) {
      case 'clod-whipped': {
        const anchor = clodCentre(event.clodId)
        if (anchor === null) break
        if (event.tokensEarned > 0) {
          floaters.push({
            kind: 'tokens',
            text: `+${event.tokensEarned} T`,
            anchor,
            scale: sizeScale(event.tokensEarned, baselines.tokens),
          })
        }
        const gained = Math.round(event.motivationGained * POINTS_PER_UNIT)
        if (gained > 0) {
          floaters.push({
            kind: 'motivation-gain',
            text: `+${gained}`,
            anchor,
            scale: sizeScale(event.motivationGained, baselines.motivationGain),
          })
        }
        break
      }
      case 'clod-drained': {
        const anchor = clodCentre(event.clodId)
        const lost = Math.round(event.motivationLost * POINTS_PER_UNIT)
        if (anchor === null || lost <= 0) break
        floaters.push({
          kind: 'motivation-loss',
          text: `-${lost}`,
          anchor,
          scale: sizeScale(event.motivationLost, baselines.motivationLoss),
        })
        break
      }
      case 'enemy-hit': {
        const anchor = enemyCentre(event.enemyId)
        if (anchor === null) break
        floaters.push({
          kind: 'damage',
          text: `-${event.damage}`,
          anchor,
          scale: sizeScale(event.damage, baselines.damage),
        })
        break
      }
      default:
        break
    }
  }
  return floaters
}

/**
 * Progress pop-up for one step: the progress gained since `previous`, as a whole
 * number of percent. Fractions below one percent are kept by the caller in
 * `pendingPercent` and added up over the following steps. A stage change (the
 * completion drops to 0) gains nothing.
 */
export function progressFloater(
  previous: GameState,
  current: GameState,
  pendingPercent: number,
  baseline: number,
): { readonly floater: NewFloater | null; readonly pendingPercent: number } {
  const gained = current.progress.completion - previous.progress.completion
  const total = pendingPercent + Math.max(0, gained) * PERCENT_PER_FRACTION
  const whole = Math.floor(total)
  const rest = total - whole
  if (whole < 1) return { floater: null, pendingPercent: rest }
  const { bounds } = current.office.tv
  const anchor = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
  return {
    floater: {
      kind: 'progress',
      text: `+${whole}%`,
      anchor,
      scale: sizeScale(whole / PERCENT_PER_FRACTION, baseline),
    },
    pendingPercent: rest,
  }
}
