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

/**
 * Fits `area` into the viewport, centered. Scales of 1 or more are rounded
 * down to whole numbers so pixel art stays crisp.
 */
export function fitCamera(viewport: Viewport, area: Rect): Camera {
  const fit = Math.min(viewport.width / area.width, viewport.height / area.height)
  const scale = fit >= 1 ? Math.floor(fit) : Math.max(fit, 0.01)
  return {
    scale,
    offset: {
      x: (viewport.width - area.width * scale) / 2 - area.x * scale,
      y: (viewport.height - area.height * scale) / 2 - area.y * scale,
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
