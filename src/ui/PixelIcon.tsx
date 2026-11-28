import type { CSSProperties } from 'react'
import { getSpriteImage } from '../assets'
import type { PixelRun, SpriteId } from '../assets'

/** A sprite as a HUD icon: crisp SVG pixels, scaled to the given style. */
export function PixelIcon({
  sprite,
  style,
  colorOf = (run) => run.color,
}: {
  readonly sprite: SpriteId
  readonly style: CSSProperties
  /** Repaints a strip of pixels. By default it keeps the sprite's colour. */
  readonly colorOf?: (run: PixelRun) => string
}) {
  const { size, runs } = getSpriteImage(sprite)
  return (
    <svg viewBox={`0 0 ${size.width} ${size.height}`} shapeRendering="crispEdges" style={style}>
      {runs.map((run) => (
        <rect
          key={`${run.x}-${run.y}`}
          x={run.x}
          y={run.y}
          width={run.width}
          height={1}
          fill={colorOf(run)}
        />
      ))}
    </svg>
  )
}
