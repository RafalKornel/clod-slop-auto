import type { SpriteImage } from '../assets'
import type { Rect, Vec2 } from '../core'

/** Size of the drawing area in CSS pixels and where it sits in the browser window. */
export type Viewport = {
  readonly width: number
  readonly height: number
  /** Top-left corner in client coordinates (as in mouse events). */
  readonly clientOrigin: Vec2
}

/**
 * The thin port in front of Canvas 2D. All coordinates are CSS pixels with the
 * origin at the top-left of the drawing area. Tests use a recording fake.
 */
export type DrawingSurface = {
  /** Reads the current size, resizing the backing store if the element changed. */
  readonly viewport: () => Viewport
  readonly clear: (color: string) => void
  readonly fillRect: (x: number, y: number, width: number, height: number, color: string) => void
  /** Opacity, 0 to 1, of everything filled or stroked from now until it is set again. */
  readonly setAlpha: (alpha: number) => void
  readonly fillCircle: (x: number, y: number, radius: number, color: string) => void
  readonly strokeLine: (from: Vec2, to: Vec2, lineWidth: number, color: string) => void
  /** Pie slice; angles in radians, 0 points right, positive turns down. */
  readonly fillWedge: (
    x: number,
    y: number,
    radius: number,
    startAngle: number,
    endAngle: number,
    color: string,
  ) => void
  /** Stroked arc from `startAngle` to `endAngle` (clockwise on screen, as angles grow). */
  readonly strokeArc: (
    x: number,
    y: number,
    radius: number,
    startAngle: number,
    endAngle: number,
    lineWidth: number,
    color: string,
  ) => void
  /**
   * Draws a pixel-art image stretched to the rectangle, without smoothing, at the current alpha.
   * `flipX` mirrors it left to right. Implementations may cache per `SpriteImage` object, which
   * `getSpriteImage` keeps stable.
   */
  readonly drawPixelImage: (
    image: SpriteImage,
    x: number,
    y: number,
    width: number,
    height: number,
    flipX: boolean,
  ) => void
  /**
   * Draws the `source` rectangle of a pixel-art image (in image pixels) into the screen
   * rectangle, without smoothing, at the current alpha.
   */
  readonly drawPixelImagePart: (
    image: SpriteImage,
    source: Rect,
    x: number,
    y: number,
    width: number,
    height: number,
  ) => void
  /**
   * Draws the image's silhouette (every opaque pixel) in one `color`, stretched to the rectangle,
   * without smoothing, at the current alpha. `flipX` mirrors it left to right. Implementations may
   * cache per image and colour.
   */
  readonly drawPixelSilhouette: (
    image: SpriteImage,
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    flipX: boolean,
  ) => void
  /** Runs `draw` with everything it draws turned by `angle` radians (clockwise) about x, y. */
  readonly drawRotated: (x: number, y: number, angle: number, draw: () => void) => void
  /** Text centered horizontally on `x`, with `y` as the vertical middle. */
  readonly fillText: (text: string, x: number, y: number, sizePx: number, color: string) => void
  /** A rounded rectangle with a blurred edge. */
  readonly fillSoftRect: (bounds: Rect, radius: number, blur: number, color: string) => void
  /** Like `fillText`, in the HUD font, with a thin outline and a soft drop in `outline`. */
  readonly fillOutlinedText: (
    text: string,
    middle: Vec2,
    sizePx: number,
    bold: boolean,
    color: string,
    outline: string,
  ) => void
}
