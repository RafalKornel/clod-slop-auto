import type { Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { FLOATER_LIFETIME_SECONDS } from './floater-store'
import type { Floater, FloaterKind } from './floater'
import { DMCA_AGENT_RGB, LOOK } from './palette'

/**
 * Colours per kind, as rgb so alpha can fade. Yellow, red and blue as the playtest asked;
 * stolen progress is in the DMCA agent's amber.
 */
const FLOATER_RGB: Readonly<Record<FloaterKind, readonly [number, number, number]>> = {
  damage: [255, 77, 77],
  tokens: [255, 225, 77],
  progress: [94, 200, 255],
  stolen: DMCA_AGENT_RGB,
}

/** Draw order, bottom to top: progress, then stolen progress, then tokens, then damage. Damage covers tokens where they overlap. */
const DRAW_ORDER: Readonly<Record<FloaterKind, number>> = {
  progress: 0,
  stolen: 1,
  tokens: 2,
  damage: 3,
}

/** Share of the lifetime during which a floater is fully opaque. */
const HOLD_FRACTION = 0.6

/**
 * Offset from the anchor after `ageSeconds` of flight: straight along the launch
 * velocity, bent down by gravity. Starts `floaterStart` above the anchor.
 */
export function floaterOffset(velocity: Vec2, ageSeconds: number): Vec2 {
  return {
    x: velocity.x * ageSeconds,
    y: -LOOK.floaterStart + velocity.y * ageSeconds + LOOK.floaterGravity * ageSeconds * ageSeconds,
  }
}

/** Share of full opacity, from 1 down to 0: full until `HOLD_FRACTION` of the lifetime, then fades out. */
export function floaterAlpha(progress: number): number {
  if (progress <= HOLD_FRACTION) return 1
  return Math.max(0, 1 - (progress - HOLD_FRACTION) / (1 - HOLD_FRACTION))
}

function rgba(rgb: readonly [number, number, number], alpha: number): string {
  const [r, g, b] = rgb
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
}

/**
 * Text commands for the floating numbers at `timeSeconds`. Each number gets a dark
 * shadow under it so it reads on the floor and on the walls. A number still waiting
 * out its delay, or past its lifetime, draws nothing. Numbers are drawn in `DRAW_ORDER`
 * (a stable sort, so creation order holds within a kind).
 */
export function floaterCommands(
  floaters: readonly Floater[],
  timeSeconds: number,
): readonly DrawCommand[] {
  const commands: DrawCommand[] = []
  const ordered = [...floaters].sort((a, b) => DRAW_ORDER[a.kind] - DRAW_ORDER[b.kind])
  for (const floater of ordered) {
    const age = timeSeconds - floater.bornAt
    if (age < 0 || age >= FLOATER_LIFETIME_SECONDS) continue
    const offset = floaterOffset(floater.velocity, age)
    const position = { x: floater.anchor.x + offset.x, y: floater.anchor.y + offset.y }
    const opacity = floater.critical ? LOOK.floaterCriticalOpacity : LOOK.floaterOpacity
    const alpha = opacity * floaterAlpha(age / FLOATER_LIFETIME_SECONDS)
    const text = floater.critical ? `${floater.text}!` : floater.text
    const size = LOOK.floaterSize * floater.scale * (floater.critical ? LOOK.floaterCriticalScale : 1)
    const rgb = FLOATER_RGB[floater.kind]
    commands.push(
      {
        kind: 'text',
        text,
        position: { x: position.x + LOOK.floaterShadow, y: position.y + LOOK.floaterShadow },
        size,
        color: `rgba(0, 0, 0, ${(0.7 * alpha).toFixed(3)})`,
      },
      { kind: 'text', text, position, size, color: rgba(rgb, alpha) },
    )
  }
  return commands
}
