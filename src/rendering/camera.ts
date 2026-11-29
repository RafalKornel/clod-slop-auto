import type { Rect, ScreenToWorld, Vec2 } from '../core'
import type { Viewport } from './surface'

/** `screen = world * scale + offset`, in CSS pixels relative to the drawing area. */
export type Camera = {
  readonly scale: number
  readonly offset: Vec2
}

export const IDENTITY_CAMERA: Camera = { scale: 1, offset: { x: 0, y: 0 } }

export function worldToScreen(camera: Camera, point: Vec2): Vec2 {
  return {
    x: point.x * camera.scale + camera.offset.x,
    y: point.y * camera.scale + camera.offset.y,
  }
}

export function screenToWorld(camera: Camera, point: Vec2): Vec2 {
  return {
    x: (point.x - camera.offset.x) / camera.scale,
    y: (point.y - camera.offset.y) / camera.scale,
  }
}

/** Viewport height in world units that one zoom step covers: 950 px tall gives 3x, 1080 px gives 3x. */
const WORLD_HEIGHT_PER_VIEW = 320

/** A narrow window never zooms in past showing this many world units across. */
const MIN_WORLD_WIDTH_IN_VIEW = 240

/** `auto` follows the window size; `fixed` uses a whole-number zoom chosen outside. */
export type ViewZoom = { readonly kind: 'auto' } | { readonly kind: 'fixed'; readonly zoom: number }

/** The zoom to draw with. */
export function viewZoom(view: ViewZoom, size: { readonly width: number; readonly height: number }): number {
  return view.kind === 'fixed' ? view.zoom : chooseZoom(size)
}

/** Whole-number zoom from the viewport height, capped so the width still shows enough world. At least 1. */
export function chooseZoom(size: { readonly width: number; readonly height: number }): number {
  const byHeight = Math.round(size.height / WORLD_HEIGHT_PER_VIEW)
  const byWidth = Math.floor(size.width / MIN_WORLD_WIDTH_IN_VIEW)
  return Math.max(1, Math.min(byHeight, byWidth))
}

/** Offset on one axis: centered when the area is smaller than the view, else follows `focus` within the area. */
function axisOffset(viewSize: number, areaStart: number, areaSize: number, focus: number, zoom: number): number {
  if (areaSize * zoom <= viewSize) return Math.round((viewSize - areaSize * zoom) / 2 - areaStart * zoom)
  const wanted = viewSize / 2 - focus * zoom
  const max = -areaStart * zoom
  const min = viewSize - (areaStart + areaSize) * zoom
  return Math.round(Math.min(max, Math.max(min, wanted)))
}

/**
 * Camera centered on `focus` at an integer `zoom`, never showing beyond `area`.
 * On an axis where the area is smaller than the view, the area is centered.
 */
export function followCamera(viewport: Viewport, area: Rect, focus: Vec2, zoom: number): Camera {
  return {
    scale: zoom,
    offset: {
      x: axisOffset(viewport.width, area.x, area.width, focus.x, zoom),
      y: axisOffset(viewport.height, area.y, area.height, focus.y, zoom),
    },
  }
}

/** Browser client position (mouse events) to world units. */
export function clientToWorld(camera: Camera, viewport: Viewport, client: Vec2): Vec2 {
  return screenToWorld(camera, {
    x: client.x - viewport.clientOrigin.x,
    y: client.y - viewport.clientOrigin.y,
  })
}

export type ScreenToWorldSources = {
  readonly camera: () => Camera
  readonly viewport: () => Viewport
}

export function createScreenToWorld(sources: ScreenToWorldSources): ScreenToWorld {
  return (client) => clientToWorld(sources.camera(), sources.viewport(), client)
}
