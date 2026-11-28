import type { SpriteImage } from '../assets'
import { get2dContext } from './canvas-context'

/** Paints every run of the image in one colour into an offscreen canvas, one pixel per sprite pixel. */
function renderSilhouette(image: SpriteImage, color: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, image.size.width)
  canvas.height = Math.max(1, image.size.height)
  const context = get2dContext(canvas)
  context.fillStyle = color
  for (const run of image.runs) {
    context.fillRect(run.x, run.y, run.width, 1)
  }
  return canvas
}

/**
 * Offscreen canvases of sprite silhouettes (drop shadows), rendered on first use per image and
 * colour, and reused after that. Browser-only glue, checked by eye rather than by tests.
 */
export function createPixelSilhouetteCache(): (image: SpriteImage, color: string) => HTMLCanvasElement {
  const canvases = new WeakMap<SpriteImage, Map<string, HTMLCanvasElement>>()
  return (image, color) => {
    const byColor = canvases.get(image) ?? new Map<string, HTMLCanvasElement>()
    canvases.set(image, byColor)
    const cached = byColor.get(color)
    if (cached !== undefined) return cached
    const canvas = renderSilhouette(image, color)
    byColor.set(color, canvas)
    return canvas
  }
}
