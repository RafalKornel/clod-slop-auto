import type { Clod, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { FRENZY } from './palette'
import { spriteTintCommands } from './sprite-tint'
import type { SpriteCommand } from './sprite-tint'

const NO_OFFSET: Vec2 = { x: 0, y: 0 }

/** A stable number in [0, 1) for a Clod id, so each Clod shakes and pulses at its own phase. */
export function phaseOfId(id: string): number {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) % 9973
  return hash / 9973
}

/** Shake angle at `timeSeconds`, in radians, for a Clod: one full turn per shake cycle. */
function shakeAngle(clod: Clod, timeSeconds: number): number {
  return 2 * Math.PI * (timeSeconds * FRENZY.shakeHertz + phaseOfId(clod.id))
}

/**
 * Small fast shake of a frenzied Clod's sprite at `timeSeconds`. Zero while calm or cooling down.
 * Pure: the same Clod and time give the same offset.
 */
export function frenzyShake(clod: Clod, timeSeconds: number): Vec2 {
  if (!clod.isFrenzied) return NO_OFFSET
  const angle = shakeAngle(clod, timeSeconds)
  return {
    x: FRENZY.shakeDistance * Math.sin(angle),
    y: FRENZY.shakeDistance * 0.5 * Math.sin(angle * 2),
  }
}

/**
 * The colours of a frenzied Clod, laid over its `sprite`: a pink tint and a blue one that cross
 * fade smoothly into each other, so the total strength stays the same. Nothing while calm or
 * cooling down.
 */
export function frenzyTintCommands(clod: Clod, sprite: SpriteCommand, timeSeconds: number): readonly DrawCommand[] {
  if (!clod.isFrenzied) return []
  const blue = (1 - Math.cos(2 * Math.PI * (timeSeconds * FRENZY.colorHertz + phaseOfId(clod.id)))) / 2
  return [
    ...spriteTintCommands(sprite, FRENZY.pink, FRENZY.tintAlpha * (1 - blue)),
    ...spriteTintCommands(sprite, FRENZY.blue, FRENZY.tintAlpha * blue),
  ]
}
