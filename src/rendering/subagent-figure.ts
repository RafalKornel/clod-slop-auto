import type { Subagent, Vec2 } from '../core'
import type { Figure } from './figure'
import { phaseOfId } from './frenzy-effect'
import { modelLetter } from './names'
import { LOOK, SUBAGENT_LABEL_RGB, SUBAGENT_LOOK, SUBAGENT_RGB, SUBAGENT_SIZES } from './palette'

/** Spreads the phases of consecutive ids, which `phaseOfId` places close together. */
const PHASE_SPREAD = 997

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

function rgba(rgb: { readonly r: number; readonly g: number; readonly b: number }, alpha: number): string {
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha.toFixed(3)})`
}

/**
 * Placeholder figure of a subagent: a coloured blob with its model's letter. Kept to two draw
 * commands, as hundreds can be on screen. No bar and no tooltip.
 */
export function subagentFigure(subagent: Subagent, timeSeconds: number): Figure {
  const { position, model } = subagent
  const size = SUBAGENT_SIZES[model]
  const center: Vec2 = { x: position.x, y: position.y + bobLift(subagent.id, timeSeconds) }
  const alpha = subagentAlpha(subagent.remainingSeconds)
  return {
    sortY: position.y + size / 2,
    body: [
      { kind: 'circle', center, radius: size / 2, color: rgba(SUBAGENT_RGB[model], alpha) },
      {
        kind: 'text',
        text: modelLetter(model),
        position: center,
        size: size * SUBAGENT_LOOK.labelShare,
        color: rgba(SUBAGENT_LABEL_RGB, alpha),
      },
    ],
    overlay: [],
    tooltip: [],
  }
}
