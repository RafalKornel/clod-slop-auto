import { getSpriteImage } from '../assets'
import type { Rect } from '../core'
import { worldToScreen } from './camera'
import type { Camera } from './camera'
import type { DrawCommand } from './draw-command'
import type { DrawingSurface } from './surface'

/** Fills a world rectangle with edges snapped to whole screen pixels (no seams). */
function fillWorldRect(surface: DrawingSurface, camera: Camera, bounds: Rect, color: string): void {
  const topLeft = worldToScreen(camera, { x: bounds.x, y: bounds.y })
  const bottomRight = worldToScreen(camera, {
    x: bounds.x + bounds.width,
    y: bounds.y + bounds.height,
  })
  const left = Math.round(topLeft.x)
  const top = Math.round(topLeft.y)
  surface.fillRect(
    left,
    top,
    Math.max(1, Math.round(bottomRight.x) - left),
    Math.max(1, Math.round(bottomRight.y) - top),
    color,
  )
}

function drawSprite(
  surface: DrawingSurface,
  camera: Camera,
  command: Extract<DrawCommand, { kind: 'sprite' }>,
): void {
  const image = getSpriteImage(command.sprite)
  const pixelWidth = command.bounds.width / image.size.width
  const pixelHeight = command.bounds.height / image.size.height
  surface.setAlpha(command.alpha)
  for (const run of image.runs) {
    const column = command.flipX ? image.size.width - run.x - run.width : run.x
    fillWorldRect(
      surface,
      camera,
      {
        x: command.bounds.x + column * pixelWidth,
        y: command.bounds.y + run.y * pixelHeight,
        width: run.width * pixelWidth,
        height: pixelHeight,
      },
      run.color,
    )
  }
  surface.setAlpha(1)
}

/** Draws the commands in order, converting world units to screen pixels. */
export function runDrawList(
  surface: DrawingSurface,
  camera: Camera,
  commands: readonly DrawCommand[],
): void {
  for (const command of commands) {
    switch (command.kind) {
      case 'rect':
        fillWorldRect(surface, camera, command.bounds, command.color)
        break
      case 'circle': {
        const center = worldToScreen(camera, command.center)
        surface.fillCircle(center.x, center.y, command.radius * camera.scale, command.color)
        break
      }
      case 'line':
        surface.strokeLine(
          worldToScreen(camera, command.from),
          worldToScreen(camera, command.to),
          command.width * camera.scale,
          command.color,
        )
        break
      case 'wedge': {
        const center = worldToScreen(camera, command.center)
        surface.fillWedge(
          center.x,
          center.y,
          command.radius * camera.scale,
          command.startAngle,
          command.endAngle,
          command.color,
        )
        break
      }
      case 'ring': {
        const center = worldToScreen(camera, command.center)
        surface.strokeArc(
          center.x,
          center.y,
          command.radius * camera.scale,
          command.startAngle,
          command.endAngle,
          command.width * camera.scale,
          command.color,
        )
        break
      }
      case 'sprite':
        drawSprite(surface, camera, command)
        break
      case 'text': {
        const position = worldToScreen(camera, command.position)
        surface.fillText(command.text, position.x, position.y, command.size * camera.scale, command.color)
        break
      }
    }
  }
}
