import type { Rect, Vec2 } from '../core'
import type { SpriteId } from '../assets'

export type TooltipLines = {
  readonly title: string
  /** The lines under the title, top to bottom. Empty when there are none. */
  readonly subtitles: readonly string[]
}

/** One thing to draw, in world units. A draw list is just an ordered array of these. */
export type DrawCommand =
  | { readonly kind: 'rect'; readonly bounds: Rect; readonly color: string }
  | {
      readonly kind: 'circle'
      readonly center: Vec2
      readonly radius: number
      readonly color: string
    }
  | {
      readonly kind: 'line'
      readonly from: Vec2
      readonly to: Vec2
      /** World units. */
      readonly width: number
      readonly color: string
    }
  | {
      /** Filled pie slice. Angles in radians, 0 points right, positive turns down. */
      readonly kind: 'wedge'
      readonly center: Vec2
      readonly radius: number
      readonly startAngle: number
      readonly endAngle: number
      readonly color: string
    }
  | {
      /** Stroked arc of a circle. Angles as for `wedge`; the arc runs from `startAngle` to `endAngle` (larger). */
      readonly kind: 'ring'
      readonly center: Vec2
      readonly radius: number
      readonly startAngle: number
      readonly endAngle: number
      /** World units. */
      readonly width: number
      readonly color: string
    }
  | {
      readonly kind: 'sprite'
      readonly sprite: SpriteId
      /** Where the whole sprite is stretched to. */
      readonly bounds: Rect
      readonly flipX: boolean
      /** Opacity from 0 (invisible) to 1 (opaque). */
      readonly alpha: number
    }
  | {
      /**
       * Part of a sprite, unstretched: the `source` rectangle (in sprite pixels) is drawn into
       * `bounds`, which has the same size (one world unit per sprite pixel). Used for floor
       * tiles that a room edge cuts. Always opaque.
       */
      readonly kind: 'sprite-part'
      readonly sprite: SpriteId
      readonly source: Rect
      readonly bounds: Rect
    }
  | {
      /**
       * The sprite's silhouette (its opaque pixels) filled with one `color` and stretched to
       * `bounds`: a drop shadow drawn just before the sprite, a little offset.
       */
      readonly kind: 'sprite-shadow'
      readonly sprite: SpriteId
      readonly bounds: Rect
      readonly color: string
    }
  | {
      /**
       * The one-pixel ring just outside the sprite's opaque pixels, in `color`, for the highlight.
       * `bounds` are the sprite's own bounds: the ring is drawn a sprite pixel outside them. Drawn
       * after the sprite it belongs to, it never covers the sprite.
       */
      readonly kind: 'sprite-outline'
      readonly sprite: SpriteId
      readonly bounds: Rect
      readonly flipX: boolean
      readonly color: string
    }
  | {
      /** The sprite's silhouette in one `color` at `alpha`, laid over the sprite to tint it. */
      readonly kind: 'sprite-tint'
      readonly sprite: SpriteId
      readonly bounds: Rect
      readonly flipX: boolean
      /** An opaque colour: strength comes from `alpha`, so few silhouettes need caching. */
      readonly color: string
      /** Opacity from 0 (invisible) to 1 (opaque). */
      readonly alpha: number
    }
  | {
      /** `commands` turned as a group about `pivot`. */
      readonly kind: 'rotated'
      readonly pivot: Vec2
      /** Radians, positive turns clockwise on screen. */
      readonly angle: number
      readonly commands: readonly DrawCommand[]
    }
  | {
      readonly kind: 'text'
      readonly text: string
      /** Middle of the text. */
      readonly position: Vec2
      /** Height in world units. */
      readonly size: number
      readonly color: string
    }
  | {
      /** A label over an entity. Placed in world units, drawn at a fixed screen size. */
      readonly kind: 'tooltip'
      /** Middle of its bottom edge. */
      readonly anchor: Vec2
      readonly lines: TooltipLines
    }
