import type { SpriteId } from '../assets'
import type { ModelKind, Subagent, Vec2 } from '../core'
import { centeredRect } from './figure'
import type { Figure } from './figure'
import { phaseOfId } from './frenzy-effect'
import { LOOK, SUBAGENT_LOOK, SUBAGENT_SIZES } from './palette'

/** Spreads the phases of consecutive ids, which `phaseOfId` places close together. */
const PHASE_SPREAD = 997

/** Opus looks like the seated Clod (its first working frame); the other models have their own sprite. */
const SUBAGENT_SPRITES: Readonly<Record<ModelKind, SpriteId>> = {
  haiku: 'subagent-haiku',
  sonnet: 'subagent-sonnet',
  opus: 'clod-working-0',
  fable: 'subagent-fable',
}

/** Opacity of a subagent: 1 until its last second, then fading down to the lowest opacity. */
export function subagentAlpha(remainingSeconds: number): number {
  const left = Math.min(1, Math.max(0, remainingSeconds / SUBAGENT_LOOK.fadeSeconds))
  return SUBAGENT_LOOK.fadeAlphaLow + (1 - SUBAGENT_LOOK.fadeAlphaLow) * left
}

/** Vertical bob of a subagent at `timeSeconds`; each one moves at its own phase. */
function bobLift(id: string, timeSeconds: number): number {
  const phase = (phaseOfId(id) * PHASE_SPREAD) % 1
  return Math.sin((timeSeconds * LOOK.bobHertz + phase * 2) * Math.PI) * LOOK.bobHeight
}

/**
 * Placeholder figure of a subagent: its model's sprite. Kept to one draw command, as hundreds can
 * be on screen. No bar and no tooltip.
 */
export function subagentFigure(subagent: Subagent, timeSeconds: number): Figure {
  const { position, model } = subagent
  const size = SUBAGENT_SIZES[model]
  const center: Vec2 = { x: position.x, y: position.y + bobLift(subagent.id, timeSeconds) }
  return {
    sortY: position.y + size / 2,
    body: [
      {
        kind: 'sprite',
        sprite: SUBAGENT_SPRITES[model],
        bounds: centeredRect(center, size, size),
        flipX: false,
        alpha: subagentAlpha(subagent.remainingSeconds),
      },
    ],
    overlay: [],
    tooltip: [],
  }
}
