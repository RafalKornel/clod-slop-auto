import type { Vec2 } from '../core'
import { get2dContext } from './canvas-context'
import { TOOLTIP } from './palette'
import { createPixelImageCache } from './pixel-image-cache'
import { createPixelSilhouetteCache } from './pixel-silhouette-cache'
import type { DrawingSurface, Viewport } from './surface'

/**
 * Canvas 2D adapter for `DrawingSurface`. The canvas should be sized by CSS;
 * the backing store follows its size and the device pixel ratio on each
 * `viewport()` call. Thin glue, checked by eye rather than by tests.
 */
export function createCanvasSurface(canvas: HTMLCanvasElement): DrawingSurface {
  const context = get2dContext(canvas)
  context.imageSmoothingEnabled = false
  const pixelImage = createPixelImageCache()
  const silhouette = createPixelSilhouetteCache()

  /** Draws a cached sprite canvas into the rectangle, mirrored left to right when `flipX`. */
  function drawStretched(
    source: HTMLCanvasElement,
    x: number,
    y: number,
    width: number,
    height: number,
    flipX: boolean,
  ): void {
    // Resizing the canvas resets the context, so turn smoothing off on every draw.
    context.imageSmoothingEnabled = false
    if (!flipX) {
      context.drawImage(source, x, y, width, height)
      return
    }
    context.save()
    context.translate(x + width, y)
    context.scale(-1, 1)
    context.drawImage(source, 0, 0, width, height)
    context.restore()
  }

  return {
    viewport(): Viewport {
      const ratio = window.devicePixelRatio
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const pixelWidth = Math.max(1, Math.round(width * ratio))
      const pixelHeight = Math.max(1, Math.round(height * ratio))
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth
        canvas.height = pixelHeight
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const rect = canvas.getBoundingClientRect()
      return { width, height, clientOrigin: { x: rect.left, y: rect.top } }
    },
    clear(color) {
      context.fillStyle = color
      context.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight)
    },
    fillRect(x, y, width, height, color) {
      context.fillStyle = color
      context.fillRect(x, y, width, height)
    },
    setAlpha(alpha) {
      context.globalAlpha = alpha
    },
    fillCircle(x, y, radius, color) {
      context.fillStyle = color
      context.beginPath()
      context.arc(x, y, radius, 0, Math.PI * 2)
      context.fill()
    },
    fillWedge(x, y, radius, startAngle, endAngle, color) {
      context.fillStyle = color
      context.beginPath()
      context.moveTo(x, y)
      context.arc(x, y, radius, startAngle, endAngle)
      context.closePath()
      context.fill()
    },
    strokeLine(from: Vec2, to: Vec2, lineWidth, color) {
      context.strokeStyle = color
      context.lineWidth = lineWidth
      context.lineCap = 'round'
      context.beginPath()
      context.moveTo(from.x, from.y)
      context.lineTo(to.x, to.y)
      context.stroke()
    },
    strokeArc(x, y, radius, startAngle, endAngle, lineWidth, color) {
      context.strokeStyle = color
      context.lineWidth = lineWidth
      context.lineCap = 'round'
      context.beginPath()
      context.arc(x, y, radius, startAngle, endAngle)
      context.stroke()
    },
    drawPixelImage(image, x, y, width, height, flipX) {
      drawStretched(pixelImage(image), x, y, width, height, flipX)
    },
    drawPixelImagePart(image, part, x, y, width, height) {
      context.imageSmoothingEnabled = false
      context.drawImage(pixelImage(image), part.x, part.y, part.width, part.height, x, y, width, height)
    },
    drawPixelSilhouette(image, x, y, width, height, color, flipX) {
      drawStretched(silhouette(image, color), x, y, width, height, flipX)
    },
    drawRotated(x, y, angle, draw) {
      context.save()
      context.translate(x, y)
      context.rotate(angle)
      context.translate(-x, -y)
      draw()
      context.restore()
    },
    fillText(text, x, y, sizePx, color) {
      context.fillStyle = color
      context.font = `bold ${sizePx}px monospace`
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillText(text, x, y)
    },
    fillSoftRect(bounds, radius, blur, color) {
      context.save()
      context.filter = `blur(${blur}px)`
      context.fillStyle = color
      context.beginPath()
      context.roundRect(bounds.x, bounds.y, bounds.width, bounds.height, radius)
      context.fill()
      context.restore()
    },
    fillOutlinedText(text, middle, sizePx, bold, color, outline) {
      context.save()
      context.font = `${bold ? 'bold' : 'normal'} ${sizePx}px ${TOOLTIP.font}`
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      // Half of the stroke is covered by the fill, leaving a 1px outline.
      context.lineWidth = 2
      context.lineJoin = 'round'
      context.strokeStyle = outline
      context.shadowColor = outline
      context.shadowBlur = 4
      context.shadowOffsetX = 2
      context.shadowOffsetY = 2
      context.strokeText(text, middle.x, middle.y)
      context.shadowColor = 'transparent'
      context.fillStyle = color
      context.fillText(text, middle.x, middle.y)
      context.restore()
    },
  }
}
