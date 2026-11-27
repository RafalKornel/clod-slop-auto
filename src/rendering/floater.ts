import type { ClodId, EnemyId, GameEvent, GameState, RandomSource, Vec2 } from '../core'
import type { BaselineTracker } from './baseline-tracker'
import { motivationPoints } from './motivation-points'
import { LOOK } from './palette'
import type { MotivationCapacity } from './render-config'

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
  /** A critical hit or refill: drawn in its kind's colour, larger and with a trailing "!" (see `floater-commands.ts`). */
  readonly critical: boolean
  /** Simulation clock seconds when it becomes visible: the spawn time plus a random delay. */
  readonly bornAt: number
  /** Launch velocity in world units per second, before gravity. */
  readonly velocity: Vec2
}

/** A floater before the store launches it (gives it a delay and a velocity). */
export type NewFloater = Omit<Floater, 'bornAt' | 'velocity'>

/**
 * The fixed value that gets a regular size for each kind, in the units of the number shown
 * (points for motivation, tokens and damage; a fraction of a stage for progress).
 * Sizes are ratios to these, so values above the baseline grow and values below shrink.
 * The baseline in use is never below this: it is the floor under a rolling average of the
 * values recently shown (see `baseline-tracker.ts`), so numbers that grow over the game
 * do not grow on screen.
 */
export type FloaterBaselines = {
  readonly motivationGain: number
  readonly motivationLoss: number
  readonly tokens: number
  readonly damage: number
  /** Share of a stage, 0..1. */
  readonly progress: number
}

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
 * defeated this step is gone from `current`), then `current`. Motivation events are
 * fractions, shown as points out of the Clod's tier capacity. An entity that cannot
 * be found, or a change that rounds to nothing, gives no floater.
 */
export function floatersForEvents(
  events: readonly GameEvent[],
  previous: GameState,
  current: GameState,
  tracker: BaselineTracker,
  motivationCapacity: MotivationCapacity,
): readonly NewFloater[] {
  const floaters: NewFloater[] = []
  const clodOf = (clodId: ClodId) => previous.clodById(clodId) ?? current.clodById(clodId)
  const clodCentre = (clodId: ClodId): Vec2 | null => {
    const clod = clodOf(clodId)
    return clod === null ? null : current.office.positionOf(clod) ?? previous.office.positionOf(clod)
  }
  const capacityOf = (clodId: ClodId): number | null => {
    const clod = clodOf(clodId)
    return clod === null ? null : motivationCapacity[clod.tier]
  }
  const enemyCentre = (enemyId: EnemyId): Vec2 | null => {
    const enemy = previous.enemyById(enemyId) ?? current.enemyById(enemyId)
    return enemy === null ? null : enemy.position
  }
  for (const event of events) {
    switch (event.kind) {
      case 'clod-whipped': {
        const anchor = clodCentre(event.clodId)
        const capacity = capacityOf(event.clodId)
        if (anchor === null || capacity === null) break
        if (event.tokensEarned > 0) {
          floaters.push({
            kind: 'tokens',
            text: `+${event.tokensEarned} T`,
            anchor,
            scale: tracker.scale('tokens', event.tokensEarned),
            critical: event.tokensCritical,
          })
        }
        const gained = motivationPoints(event.motivationGained, capacity)
        if (gained > 0) {
          floaters.push({
            kind: 'motivation-gain',
            text: `+${gained}`,
            anchor,
            scale: tracker.scale('motivationGain', gained),
            critical: event.motivationCritical,
          })
        }
        break
      }
      case 'clod-drained': {
        const anchor = clodCentre(event.clodId)
        const capacity = capacityOf(event.clodId)
        if (anchor === null || capacity === null) break
        const lost = motivationPoints(event.motivationLost, capacity)
        if (lost <= 0) break
        floaters.push({
          kind: 'motivation-loss',
          text: `-${lost}`,
          anchor,
          scale: tracker.scale('motivationLoss', lost),
          critical: event.critical,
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
          scale: tracker.scale('damage', event.damage),
          critical: event.critical,
        })
        break
      }
      case 'enemy-defeated': {
        const anchor = enemyCentre(event.enemyId)
        if (anchor === null || event.tokensEarned <= 0) break
        floaters.push({
          kind: 'tokens',
          text: `+${event.tokensEarned} T`,
          anchor,
          scale: tracker.scale('tokens', event.tokensEarned),
          critical: false,
        })
        break
      }
      default:
        break
    }
  }
  return floaters
}

