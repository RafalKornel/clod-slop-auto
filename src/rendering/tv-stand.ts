import { getSpriteImage } from '../assets'
import type { Rect, Tv } from '../core'
import type { DrawCommand } from './draw-command'

/** The stand reaches this far above the TV, so the TV sits on its top. */
const RISE = 4

/** Where the TV stand goes: centred under the TV, at the stand sprite's own size. */
export function tvStandBounds(tv: Tv): Rect {
  const { width, height } = getSpriteImage('tv-stand').size
  return {
    x: tv.bounds.x + tv.bounds.width / 2 - width / 2,
    y: tv.bounds.y - RISE,
    width,
    height,
  }
}

/** The low wooden stand under the code-drawn TV. */
export function tvStandCommands(tv: Tv): readonly DrawCommand[] {
  return [{ kind: 'sprite', sprite: 'tv-stand', bounds: tvStandBounds(tv), flipX: false, alpha: 1 }]
}
