import { getSpriteImage } from '../assets'
import type { Rect } from '../core'
import { worldToScreen } from './camera'
import type { Camera } from './camera'
import type { DrawCommand } from './draw-command'
import { spriteOutlineImage } from './sprite-outline'
import type { DrawingSurface } from './surface'
import { drawTooltip } from './tooltip-runner'

/** The screen rectangle of a world rectangle, with edges snapped to whole pixels (no seams). */
function snapToScreen(camera: Camera, bounds: Rect): Rect {
  const topLeft = worldToScreen(camera, { x: bounds.x, y: bounds.y })
  const bottomRight = worldToScreen(camera, {
    x: bounds.x + bounds.width,
    y: bounds.y + bounds.height,
  })
  const left = Math.round(topLeft.x)
  const top = Math.round(topLeft.y)
  return {
    x: left,
    y: top,
    width: Math.max(1, Math.round(bottomRight.x) - left),
    height: Math.max(1, Math.round(bottomRight.y) - top),
  }
}

function fillWorldRect(surface: DrawingSurface, camera: Camera, bounds: Rect, color: string): void {
  const screen = snapToScreen(camera, bounds)
  surface.fillRect(screen.x, screen.y, screen.width, screen.height, color)
}

function drawSprite(
  surface: DrawingSurface,
  camera: Camera,
  command: Extract<DrawCommand, { kind: 'sprite' }>,
): void {
  const screen = snapToScreen(camera, command.bounds)
  surface.setAlpha(command.alpha)
  surface.drawPixelImage(
    getSpriteImage(command.sprite),
    screen.x,
    screen.y,
    screen.width,
    screen.height,
    command.flipX,
  )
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
      case 'sprite-part': {
        const screen = snapToScreen(camera, command.bounds)
        surface.drawPixelImagePart(
          getSpriteImage(command.sprite),
          command.source,
          screen.x,
          screen.y,
          screen.width,
          screen.height,
        )
        break
      }
      case 'sprite-shadow': {
        const screen = snapToScreen(camera, command.bounds)
        surface.drawPixelSilhouette(
          getSpriteImage(command.sprite),
          screen.x,
          screen.y,
          screen.width,
          screen.height,
          command.color,
          false,
        )
        break
      }
      case 'sprite-outline': {
        const image = getSpriteImage(command.sprite)
        // The ring is one sprite pixel wider than the sprite on each side.
        const pixelWidth = command.bounds.width / image.size.width
        const pixelHeight = command.bounds.height / image.size.height
        const screen = snapToScreen(camera, {
          x: command.bounds.x - pixelWidth,
          y: command.bounds.y - pixelHeight,
          width: command.bounds.width + pixelWidth * 2,
          height: command.bounds.height + pixelHeight * 2,
        })
        surface.drawPixelSilhouette(
          spriteOutlineImage(image),
          screen.x,
          screen.y,
          screen.width,
          screen.height,
          command.color,
          command.flipX,
        )
        break
      }
      case 'sprite-tint': {
        const screen = snapToScreen(camera, command.bounds)
        surface.setAlpha(command.alpha)
        surface.drawPixelSilhouette(
          getSpriteImage(command.sprite),
          screen.x,
          screen.y,
          screen.width,
          screen.height,
          command.color,
          command.flipX,
        )
        surface.setAlpha(1)
        break
      }
      case 'tooltip':
        drawTooltip(surface, command.lines, worldToScreen(camera, command.anchor))
        break
      case 'rotated': {
        const pivot = worldToScreen(camera, command.pivot)
        surface.drawRotated(pivot.x, pivot.y, command.angle, () => runDrawList(surface, camera, command.commands))
        break
      }
      case 'text': {
        const position = worldToScreen(camera, command.position)
        surface.fillText(command.text, position.x, position.y, command.size * camera.scale, command.color)
        break
      }
    }
  }
}
