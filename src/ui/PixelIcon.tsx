import type { CSSProperties } from 'react'
import { getSpriteImage } from '../assets'
import type { SpriteId } from '../assets'

/** A sprite as a HUD icon: crisp SVG pixels, scaled to the given style. */
export function PixelIcon({ sprite, style }: { readonly sprite: SpriteId; readonly style: CSSProperties }) {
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
          fill={run.color}
        />
      ))}
    </svg>
  )
}
