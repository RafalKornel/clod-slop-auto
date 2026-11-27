import type { Vec2 } from '../core'
import type { DrawingSurface, Viewport } from './surface'

function get2dContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas 2D is not available')
  return context
}

/**
 * Canvas 2D adapter for `DrawingSurface`. The canvas should be sized by CSS;
 * the backing store follows its size and the device pixel ratio on each
 * `viewport()` call. Thin glue, checked by eye rather than by tests.
 */
export function createCanvasSurface(canvas: HTMLCanvasElement): DrawingSurface {
  const context = get2dContext(canvas)
  context.imageSmoothingEnabled = false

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
    fillText(text, x, y, sizePx, color) {
      context.fillStyle = color
      context.font = `bold ${sizePx}px monospace`
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillText(text, x, y)
    },
  }
}
