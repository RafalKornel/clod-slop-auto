import { clamp } from '../core'
import type { Direction, Player, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { WIND, WIND_RGB } from './palette'

/** One swoosh: a straight stroke from `head` to `bend`, then a fainter curl from `bend` to `tip`. */
export type WindLine = {
  /** The end nearest the player. */
  readonly head: Vec2
  readonly bend: Vec2
  /** The far end of the curl. */
  readonly tip: Vec2
  /** Opacity of the straight stroke, 0 to 1. */
  readonly alpha: number
}

/** Unit vector pointing behind a player with this facing. */
const BACKWARDS: Readonly<Record<Direction, Vec2>> = {
  up: { x: 0, y: 1 },
  down: { x: 0, y: -1 },
  left: { x: 1, y: 0 },
  right: { x: -1, y: 0 },
}

/** Spreads the lines' animation phases evenly, whatever their number. */
const PHASE_STEP = 0.618

function blend(weak: number, strong: number, strength: number): number {
  return weak + (strong - weak) * strength
}

/**
 * The wind lines for this frame. None unless the player is boosted and walking. They trail opposite
 * to the facing. Pure: the same player and time give the same lines.
 */
export function windLines(player: Player, timeSeconds: number): readonly WindLine[] {
  const { speedBoost, position, radius } = player
  if (speedBoost.kind !== 'boosted' || player.motion !== 'walking') return []
  const strength = clamp((speedBoost.multiplier - 1) / WIND.fullBonus, 0, 1)
  const fade = clamp(speedBoost.secondsLeft / WIND.fadeSeconds, 0, 1)
  const count = Math.round(blend(WIND.countWeak, WIND.countStrong, strength))
  const length = blend(WIND.lengthWeak, WIND.lengthStrong, strength)
  const peakAlpha = blend(WIND.alphaWeak, WIND.alphaStrong, strength) * fade
  const back = BACKWARDS[player.facing]
  const side = { x: -back.y, y: back.x }
  /** The point `along` units behind the player and `across` units to the side. */
  const at = (along: number, across: number): Vec2 => ({
    x: position.x + back.x * along + side.x * across,
    y: position.y + back.y * along + side.y * across,
  })

  return Array.from({ length: count }, (_, index) => {
    const phase = (timeSeconds * WIND.hertz + index * PHASE_STEP) % 1
    // From -1 on one side of the player to 1 on the other.
    const lane = ((index + 0.5) / count) * 2 - 1
    const across = lane * radius * WIND.spreadRadiusFactor
    const start = radius * WIND.startRadiusFactor + phase * WIND.drift
    const bend = start + length * (1 - WIND.tailShare)
    const curl = lane < 0 ? -WIND.tailCurl : WIND.tailCurl
    return {
      head: at(start, across),
      bend: at(bend, across),
      tip: at(start + length, across + curl),
      // Each line appears, brightens and vanishes once per cycle, so its restart is not seen.
      alpha: peakAlpha * Math.sin(phase * Math.PI),
    }
  })
}

function rgba(alpha: number): string {
  const { r, g, b } = WIND_RGB
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
}

/** The wind lines as draw commands, to be drawn under the player's body. */
export function windLineCommands(player: Player, timeSeconds: number): readonly DrawCommand[] {
  return windLines(player, timeSeconds).flatMap(({ head, bend, tip, alpha }) => [
    { kind: 'line', from: head, to: bend, width: WIND.width, color: rgba(alpha) },
    { kind: 'line', from: bend, to: tip, width: WIND.width, color: rgba(alpha * WIND.tailAlpha) },
  ])
}
