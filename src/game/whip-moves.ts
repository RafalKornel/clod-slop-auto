import { clamp } from '../core'
import type { ChargeLevel, SpinPower, WhipMove } from '../core'
import type { GameTuning, SpinTuning } from './tuning'

/** Whether the backhand combo is unlocked at whip `level`. */
export function hasBackhand(level: number, tuning: GameTuning['whip']): boolean {
  return level >= tuning.backhand.unlockLevel
}

/** Whether the whip lashes by itself at whip `level`. */
export function hasAutoAttack(level: number, tuning: GameTuning['whip']): boolean {
  return level >= tuning.auto.unlockLevel
}

/** The reach of a spin of `power` at whip `level`, in world units. Levels are clamped to 0..max. */
export function spinRange(power: SpinPower, level: number, tuning: GameTuning['whip']): number {
  const steps = clamp(level, 0, tuning.upgrade.maxLevel)
  const { range, rangeStep } = tuning.charge
  return (range + steps * rangeStep) * tuning.charge[power].rangeMultiplier
}

/** Whether holding the whip charges a spin at whip `level`. */
export function canCharge(level: number, tuning: GameTuning['whip']): boolean {
  return level >= tuning.charge.charged.unlockLevel
}

/** The tuning of one spin power. */
export function spinTuning(power: SpinPower, tuning: GameTuning['whip']): SpinTuning {
  return tuning.charge[power]
}

/**
 * How far a charge held for `seconds` has got at whip `level`: `overcharged` once the long charge
 * is unlocked and held long enough, `charged` once the spin is, otherwise `none`.
 */
export function chargeLevelAt(seconds: number, level: number, tuning: GameTuning['whip']): ChargeLevel {
  const { charged, overcharged } = tuning.charge
  if (level >= overcharged.unlockLevel && seconds >= overcharged.holdSeconds) return 'overcharged'
  if (level >= charged.unlockLevel && seconds >= charged.holdSeconds) return 'charged'
  return 'none'
}

const CHARGE_RANK: Readonly<Record<ChargeLevel, number>> = { none: 0, charged: 1, overcharged: 2 }

/** Whether `next` is a higher charge than `previous`. */
export function chargeRose(previous: ChargeLevel, next: ChargeLevel): boolean {
  return CHARGE_RANK[next] > CHARGE_RANK[previous]
}

/** The move whip `level` unlocks, or `none` if it only improves the stats. */
export function moveUnlockedAt(level: number, tuning: GameTuning['whip']): WhipMove {
  if (level === tuning.charge.overcharged.unlockLevel) return 'long-charge'
  if (level === tuning.charge.charged.unlockLevel) return 'charge-spin'
  if (level === tuning.auto.unlockLevel) return 'auto-attack'
  if (level === tuning.backhand.unlockLevel) return 'backhand'
  return 'none'
}
