import { wallSegments } from '../../core'
import type { Opening, Rect, WallLine } from '../../core'
import type { SpriteId } from '../../assets'
import type { DrawCommand } from '../draw-command'
import { tileCommands } from './tiles'

/** A railing tile is 32 across; its rail runs along its first row or column, after one empty one. */
const TILE = 32
const EMPTY_EDGE = 1

/** A strip tiled with a railing sprite; the tile grid starts at the strip's top-left corner. */
export type RailingStrip = {
  readonly sprite: SpriteId
  readonly area: Rect
}

/**
 * The tiled strip that draws one railing piece: the sprite's rail lies exactly on the piece's band
 * (`at` ± thickness / 2), the band that collision uses.
 */
export function railingStrip(piece: WallLine): RailingStrip {
  const across = piece.at - piece.thickness / 2 - EMPTY_EDGE
  const length = piece.to - piece.from
  return piece.axis === 'horizontal'
    ? { sprite: 'railing-h', area: { x: piece.from, y: across, width: length, height: TILE } }
    : { sprite: 'railing-v', area: { x: across, y: piece.from, width: TILE, height: length } }
}

/** Every railing, cut at the openings (the stairs), as tiled railing sprites. */
export function railingCommands(railings: readonly WallLine[], openings: readonly Opening[]): readonly DrawCommand[] {
  return railings
    .flatMap((railing) => wallSegments(railing, openings))
    .map(railingStrip)
    .flatMap((strip) => tileCommands(strip.area, strip.sprite, strip.area))
}
