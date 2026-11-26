import type { SpriteId } from '../assets'
import { clodPosition, distance } from '../core'
import type { Clod, Desk, Direction, GameState, Player, Rect, Troll, Vec2 } from '../core'
import { deskSpotCommands } from './desk-spots'
import type { DrawCommand } from './draw-command'
import { highlightCommands } from './highlight'
import { hitboxCommands } from './hitbox-commands'
import { maestroDeskCommands } from './maestro-desk'
import { floorCommands } from './office-commands'
import { COLORS, LOOK } from './palette'
import type { DebugView, RenderConfig } from './render-config'
import { sweepCommands } from './sweep'
import { clodTooltip, tooltipCommands, trollTooltip } from './tooltip'
import { trollHealthBar } from './troll-bar'
import { tvCommands } from './tv'

/** An entity drawn with a sprite, plus the overlays that must sit above every sprite. */
type Figure = {
  /** Bottom of the body in world y, used for depth order. */
  readonly sortY: number
  readonly body: readonly DrawCommand[]
  readonly overlay: readonly DrawCommand[]
  /** Name tag; drawn above everything, and only for entities near the player. */
  readonly tooltip: readonly DrawCommand[]
}

function centeredRect(center: Vec2, width: number, height: number): Rect {
  return { x: center.x - width / 2, y: center.y - height / 2, width, height }
}

function bob(timeSeconds: number, phase: number): number {
  return Math.sin((timeSeconds * LOOK.bobHertz + phase) * Math.PI) * LOOK.bobHeight
}

function phaseOf(entityKey: string): number {
  let sum = 0
  for (const char of entityKey) sum += char.charCodeAt(0)
  return sum % 7
}

function deskCommands(desk: Desk): readonly DrawCommand[] {
  const { bounds } = desk
  const monitor = centeredRect(
    { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height * 0.3 },
    bounds.width * 0.4,
    bounds.height * 0.25,
  )
  return [
    { kind: 'rect', bounds, color: COLORS.desk },
    { kind: 'rect', bounds: { ...bounds, height: 2 }, color: COLORS.deskEdge },
    { kind: 'rect', bounds: monitor, color: COLORS.monitor },
    {
      kind: 'rect',
      bounds: centeredRect(
        { x: monitor.x + monitor.width / 2, y: monitor.y + monitor.height / 2 },
        monitor.width - 4,
        monitor.height - 4,
      ),
      color: COLORS.monitorGlow,
    },
  ]
}

function motivationColor(motivation: number): string {
  if (motivation >= 0.6) return COLORS.barHigh
  if (motivation >= 0.3) return COLORS.barMid
  return COLORS.barLow
}

function motivationBar(center: Vec2, motivation: number): readonly DrawCommand[] {
  const fraction = Math.min(1, Math.max(0, motivation))
  const bounds = centeredRect(center, LOOK.barWidth, LOOK.barHeight)
  return [
    { kind: 'rect', bounds, color: COLORS.barBack },
    {
      kind: 'rect',
      bounds: { ...bounds, width: bounds.width * fraction },
      color: motivationColor(fraction),
    },
  ]
}

function clodSprite(clod: Clod): SpriteId {
  switch (clod.activity.kind) {
    case 'working':
      return 'clod-working'
    case 'fleeing':
      return 'clod-slacking'
    case 'returning':
      return 'clod-working'
    case 'distracted':
      return 'clod-distracted'
    case 'rate-limited':
      return 'clod-rate-limited'
  }
}

function clodLabel(clod: Clod): string {
  switch (clod.activity.kind) {
    case 'working':
      return ''
    case 'fleeing':
      return '!!'
    case 'returning':
      return ''
    case 'distracted':
      return '!'
    case 'rate-limited':
      return `${Math.ceil(clod.activity.remainingSeconds)}s`
  }
}

function labelCommands(text: string, above: Vec2): readonly DrawCommand[] {
  if (text === '') return []
  return [{ kind: 'text', text, position: above, size: LOOK.labelSize, color: COLORS.text }]
}

function clodFigure(clod: Clod, position: Vec2, timeSeconds: number, near: boolean): Figure {
  const lift = clod.activity.kind === 'working' ? bob(timeSeconds, phaseOf(clod.id)) : 0
  const center = { x: position.x, y: position.y + lift }
  const top = position.y - LOOK.clodSize / 2
  const labelled = clodLabel(clod) !== ''
  const tagBottom = top - (labelled ? LOOK.clodTagGapLabelled : LOOK.clodTagGap)
  return {
    sortY: position.y + LOOK.clodSize / 2,
    body: [
      {
        kind: 'sprite',
        sprite: clodSprite(clod),
        bounds: centeredRect(center, LOOK.clodSize, LOOK.clodSize),
        flipX: false,
      },
    ],
    overlay: [
      ...motivationBar({ x: position.x, y: top - LOOK.barGap }, clod.motivation),
      ...labelCommands(clodLabel(clod), { x: position.x, y: top - LOOK.barGap - LOOK.labelSize }),
    ],
    tooltip: near ? tooltipCommands(clodTooltip(clod), { x: position.x, y: tagBottom }) : [],
  }
}

function bodySize(radius: number): number {
  return radius * 2 * LOOK.bodySpriteFactor
}

function shadow(position: Vec2, radius: number): DrawCommand {
  return {
    kind: 'circle',
    center: { x: position.x, y: position.y + radius * 0.6 },
    radius: radius * 0.9,
    color: COLORS.shadow,
  }
}

function trollFigure(troll: Troll, near: boolean): Figure {
  const size = bodySize(troll.radius)
  const top = troll.position.y - size / 2
  const spamming = troll.activity.kind === 'spamming'
  return {
    sortY: troll.position.y + troll.radius,
    body: [
      shadow(troll.position, troll.radius),
      {
        kind: 'sprite',
        sprite: 'troll',
        bounds: centeredRect(troll.position, size, size),
        flipX: false,
      },
    ],
    overlay: [
      ...trollHealthBar(troll, { x: troll.position.x, y: top - LOOK.trollBarGap }),
      ...labelCommands(spamming ? '@#!?' : '', {
        x: troll.position.x,
        y: top - LOOK.trollBarGap - LOOK.labelSize,
      }),
    ],
    tooltip: near
      ? tooltipCommands(trollTooltip(troll), {
          x: troll.position.x,
          y: top - LOOK.trollBarGap - LOOK.labelSize * 2,
        })
      : [],
  }
}

function playerSprite(facing: Direction): { sprite: SpriteId; flipX: boolean } {
  switch (facing) {
    case 'up':
      return { sprite: 'player-up', flipX: false }
    case 'down':
      return { sprite: 'player-down', flipX: false }
    case 'left':
      return { sprite: 'player-side', flipX: true }
    case 'right':
      return { sprite: 'player-side', flipX: false }
  }
}

function playerFigure(player: Player, timeSeconds: number): Figure {
  const size = bodySize(player.radius)
  const lift = player.motion === 'walking' ? bob(timeSeconds, 0) : 0
  const center = { x: player.position.x, y: player.position.y + lift }
  const whip: readonly DrawCommand[] =
    player.whip.kind === 'swinging' ? sweepCommands(player.position, player.whip) : []
  return {
    sortY: player.position.y + player.radius,
    body: [
      shadow(player.position, player.radius),
      { kind: 'sprite', ...playerSprite(player.facing), bounds: centeredRect(center, size, size) },
    ],
    overlay: whip,
    tooltip: [],
  }
}

function isNear(state: GameState, point: Vec2): boolean {
  return distance(state.player.position, point) <= LOOK.tooltipRange
}

/**
 * Everything to draw for one frame, back to front. Pure: same state and time
 * give the same list. `timeSeconds` only drives cosmetic wobble and pulses.
 */
export function buildDrawList(
  state: GameState,
  timeSeconds: number,
  config: RenderConfig,
  debug: DebugView,
): readonly DrawCommand[] {
  const seats = new Map(state.office.desks.map((desk) => [desk.id, desk.seat]))
  const figures: Figure[] = []
  for (const clod of state.clods) {
    const seat = seats.get(clod.deskId)
    if (seat === undefined) continue
    const position = clodPosition(clod, seat)
    figures.push(clodFigure(clod, position, timeSeconds, isNear(state, position)))
  }
  for (const troll of state.trolls) {
    figures.push(trollFigure(troll, isNear(state, troll.position)))
  }
  figures.push(playerFigure(state.player, timeSeconds))
  figures.sort((a, b) => a.sortY - b.sortY)

  return [
    ...floorCommands(state),
    ...state.office.deskSpots.flatMap(deskSpotCommands),
    ...tvCommands(state.office.tv, state.progress),
    ...maestroDeskCommands(state.office.maestroDesk, state.tokens),
    ...state.office.desks.flatMap(deskCommands),
    ...highlightCommands(state, config.interactionRange, timeSeconds),
    ...figures.flatMap((figure) => figure.body),
    ...figures.flatMap((figure) => figure.overlay),
    ...(debug.showHitboxes ? hitboxCommands(state, config.hitBoxes) : []),
    ...figures.flatMap((figure) => figure.tooltip),
  ]
}
