import { ANIMATIONS } from '../assets'
import type { AnimationId } from '../assets'
import type { ModelKind, Subagent, Vec2 } from '../core'
import { animationFrame } from './animation-frame'
import { centeredRect } from './figure'
import type { Figure } from './figure'
import { phaseOfId } from './frenzy-effect'
import { LOOK, SUBAGENT_LOOK, SUBAGENT_SIZES } from './palette'

/** Spreads the phases of consecutive ids, which `phaseOfId` places close together. */
const PHASE_SPREAD = 997

const SUBAGENT_ANIMATIONS: Readonly<Record<ModelKind, AnimationId>> = {
  haiku: 'subagent-haiku',
  sonnet: 'subagent-sonnet',
  opus: 'subagent-opus',
  fable: 'subagent-fable',
}

/** Opacity of a subagent: 1 until its last second, then fading down to the lowest opacity. */
export function subagentAlpha(remainingSeconds: number): number {
  const left = Math.min(1, Math.max(0, remainingSeconds / SUBAGENT_LOOK.fadeSeconds))
  return SUBAGENT_LOOK.fadeAlphaLow + (1 - SUBAGENT_LOOK.fadeAlphaLow) * left
}

/** A subagent's own place in the bob and walk cycles, 0 to 1. */
function subagentPhase(id: string): number {
  return (phaseOfId(id) * PHASE_SPREAD) % 1
}

/** Vertical bob of a subagent at `timeSeconds`; each one moves at its own phase. */
function bobLift(id: string, timeSeconds: number): number {
  const phase = subagentPhase(id)
  return Math.sin((timeSeconds * LOOK.bobHertz + phase * 2) * Math.PI) * LOOK.bobHeight
}

/**
 * Placeholder figure of a subagent: a frame of its model's walk. Kept to one draw command, as
 * hundreds can be on screen. No bar and no tooltip.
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
        sprite: animationFrame(
          ANIMATIONS[SUBAGENT_ANIMATIONS[model]],
          timeSeconds,
          subagentPhase(subagent.id),
        ),
        bounds: centeredRect(center, size, size),
        flipX: false,
        alpha: subagentAlpha(subagent.remainingSeconds),
      },
    ],
    overlay: [],
    tooltip: [],
  }
}
