import type { SpriteImage } from '../assets'
import { get2dContext } from './canvas-context'

/** Paints the runs once into an offscreen canvas at one canvas pixel per sprite pixel. */
function renderPixelImage(image: SpriteImage): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, image.size.width)
  canvas.height = Math.max(1, image.size.height)
  const context = get2dContext(canvas)
  for (const run of image.runs) {
    context.fillStyle = run.color
    context.fillRect(run.x, run.y, run.width, 1)
  }
  return canvas
}

/**
 * Offscreen canvases for sprite images, rendered on first use and reused after that, keyed by
 * the `SpriteImage` object. Browser-only glue, checked by eye rather than by tests.
 */
export function createPixelImageCache(): (image: SpriteImage) => HTMLCanvasElement {
  const canvases = new WeakMap<SpriteImage, HTMLCanvasElement>()
  return (image) => {
    const cached = canvases.get(image)
    if (cached !== undefined) return cached
    const canvas = renderPixelImage(image)
    canvases.set(image, canvas)
    return canvas
  }
}
