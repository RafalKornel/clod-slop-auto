import { getSpriteImage } from '../../assets'
import type { SpriteId } from '../../assets'
import type { Rect, Vec2 } from '../../core'
import type { DrawCommand } from '../draw-command'

/**
 * Covers `area` with copies of `sprite` at its own size, on a grid that has a tile corner at
 * `origin`. Tiles that stick out of the area are cut to it (never stretched), so neighbouring
 * areas on the same grid meet without a seam.
 */
export function tileCommands(area: Rect, sprite: SpriteId, origin: Vec2): readonly DrawCommand[] {
  const { width: tileWidth, height: tileHeight } = getSpriteImage(sprite).size
  if (tileWidth <= 0 || tileHeight <= 0) return []
  const areaRight = area.x + area.width
  const areaBottom = area.y + area.height
  const firstX = origin.x + Math.floor((area.x - origin.x) / tileWidth) * tileWidth
  const firstY = origin.y + Math.floor((area.y - origin.y) / tileHeight) * tileHeight
  const commands: DrawCommand[] = []
  for (let tileY = firstY; tileY < areaBottom; tileY += tileHeight) {
    for (let tileX = firstX; tileX < areaRight; tileX += tileWidth) {
      const left = Math.max(tileX, area.x)
      const top = Math.max(tileY, area.y)
      const width = Math.min(tileX + tileWidth, areaRight) - left
      const height = Math.min(tileY + tileHeight, areaBottom) - top
      if (width <= 0 || height <= 0) continue
      commands.push({
        kind: 'sprite-part',
        sprite,
        source: { x: left - tileX, y: top - tileY, width, height },
        bounds: { x: left, y: top, width, height },
      })
    }
  }
  return commands
}
