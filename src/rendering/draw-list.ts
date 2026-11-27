import type { SpriteId } from '../assets'
import { add, closestPointInRect, distance, rectAround } from '../core'
import type { Clod, Desk, HitBoxSize, Direction, DrumKit, GameState, Player, Vec2, WhipLook } from '../core'
import { deskSpotCommands } from './desk-spots'
import type { DrawCommand } from './draw-command'
import { drumKitCommands } from './drum-kit'
import { highlightCommands } from './highlight'
import { hitboxCommands } from './hitbox-commands'
import { frenzyGlowCommands, frenzyShake } from './frenzy-effect'
import { maestroDeskCommands } from './maestro-desk'
import { floorCommands } from './office-commands'
import { COLORS, HIT_FLASH_RGB, LOOK } from './palette'
import type { DebugView, Hover, RenderConfig } from './render-config'
import { impactCommands, knockOffset } from './impact'
import type { Impact } from './impact'
import type { WhipTimings } from './render-config'
import { whipCommands } from './whip-commands'
import { subagentFigure } from './subagent-figure'
import { subagentLine } from './subagent-line'
import { bodySize, centeredRect, labelCommands, shadow, shiftBody } from './figure'
import type { Figure } from './figure'
import { enemyFigure } from './enemy-figure'
import { flashAlpha, lungeOffset, shakeOffset } from './hit-effect'
import type { HitEffect } from './hit-effect'
import { clodTooltip, drumKitTooltip, tooltipCommands } from './tooltip'
import { tierBadgeCommands } from './tier-badge'
import { tvCommands } from './tv'
import { windLineCommands } from './wind-lines'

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

function motivationBar(center: Vec2, motivation: number, width: number): readonly DrawCommand[] {
  const fraction = Math.min(1, Math.max(0, motivation))
  const bounds = centeredRect(center, width, LOOK.barHeight)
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
    case 'rate-limited':
      return 'clod-rate-limited'
  }
}

/** Whole seconds rounded up from 1s, one decimal rounded up below 1s (0.35 -> "0.4s"). */
function secondsLabel(seconds: number): string {
  if (seconds >= 1) return `${Math.ceil(seconds)}s`
  // The epsilon stops float noise (0.1 * 3 * 10 is 3.0000000000000004) from rounding up a tenth.
  const tenths = Math.ceil(seconds * 10 - 1e-9)
  return `${tenths / 10}s`
}

function clodLabel(clod: Clod): string {
  switch (clod.activity.kind) {
    case 'working':
      return ''
    case 'fleeing':
      return '!!'
    case 'returning':
      return ''
    case 'rate-limited':
      return secondsLabel(clod.activity.remainingSeconds)
  }
}

/** Hit reaction of a Clod at this frame: sprite shake and red flash opacity. */
type ClodHitMotion = {
  readonly shake: Vec2
  readonly flash: number
}

/** The flash circle over a hit Clod. Nothing once the flash has faded out. */
function hitFlashCommands(center: Vec2, alpha: number): readonly DrawCommand[] {
  if (alpha <= 0) return []
  const { r, g, b } = HIT_FLASH_RGB
  return [
    {
      kind: 'circle',
      center,
      radius: LOOK.hitFlashRadius,
      color: `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`,
    },
  ]
}

function clodFigure(
  state: GameState,
  clod: Clod,
  position: Vec2,
  timeSeconds: number,
  hit: ClodHitMotion,
  config: RenderConfig,
  hovered: boolean,
): Figure {
  const capacity = config.motivationCapacity[clod.tier]
  const barWidth = LOOK.barWidth * (capacity / config.motivationCapacity.free)
  const lift = clod.activity.kind === 'working' ? bob(timeSeconds, phaseOf(clod.id)) : 0
  const center = { x: position.x + hit.shake.x, y: position.y + lift + hit.shake.y }
  const top = position.y - LOOK.clodSize / 2
  const labelled = clodLabel(clod) !== ''
  const tagBottom = top - (labelled ? LOOK.clodTagGapLabelled : LOOK.clodTagGap)
  return {
    sortY: position.y + LOOK.clodSize / 2,
    body: [
      ...frenzyGlowCommands(clod, center, timeSeconds),
      {
        kind: 'sprite',
        sprite: clodSprite(clod),
        bounds: centeredRect(center, LOOK.clodSize, LOOK.clodSize),
        flipX: false,
        alpha: 1,
      },
      ...tierBadgeCommands(clod.tier, center),
    ],
    overlay: [
      ...hitFlashCommands(center, hit.flash),
      ...motivationBar({ x: position.x, y: top - LOOK.barGap }, clod.motivation, barWidth),
      ...labelCommands(clodLabel(clod), { x: position.x, y: top - LOOK.barGap - LOOK.labelSize }),
    ],
    tooltip: hovered ? clodTag(state, clod, config, { x: position.x, y: tagBottom }) : [],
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

function playerFigure(player: Player, timeSeconds: number, look: WhipLook, timings: WhipTimings): Figure {
  const size = bodySize(player.radius)
  const lift = player.motion === 'walking' ? bob(timeSeconds, 0) : 0
  const center = { x: player.position.x, y: player.position.y + lift }
  const whip = whipCommands(player, look, timings)
  return {
    sortY: player.position.y + player.radius,
    body: [
      ...windLineCommands(player, timeSeconds),
      shadow(player.position, player.radius),
      {
        kind: 'sprite',
        ...playerSprite(player.facing),
        bounds: centeredRect(center, size, size),
        alpha: 1,
      },
    ],
    overlay: whip,
    tooltip: [],
  }
}

function isNear(state: GameState, point: Vec2): boolean {
  return distance(state.player.position, point) <= LOOK.tooltipRange
}

/** Whether the mouse is inside the box of `size` around `center`. */
function isHovered(hover: Hover, center: Vec2, size: HitBoxSize): boolean {
  if (hover.kind === 'none') return false
  const box = rectAround(center, size.width, size.height)
  return distance(hover.point, closestPointInRect(box, hover.point)) === 0
}

/** A Clod's tooltip, with its alive subagents against the limits of its tier. */
function clodTag(state: GameState, clod: Clod, config: RenderConfig, anchor: Vec2): readonly DrawCommand[] {
  const subagents = subagentLine(
    state.subagentsOf(clod.id),
    config.subagentLimits[clod.tier],
    config.subagentsLimited,
  )
  return tooltipCommands(clodTooltip(clod, config.motivationCapacity[clod.tier], subagents), anchor)
}

/** The drum kit's name above it, when the player is close to any part of it. */
function drumKitTag(state: GameState, kit: DrumKit): readonly DrawCommand[] {
  const { bounds } = kit
  if (!isNear(state, closestPointInRect(bounds, state.player.position))) return []
  const anchor = { x: bounds.x + bounds.width / 2, y: bounds.y - LOOK.drumKitTagGap }
  return tooltipCommands(drumKitTooltip(), anchor)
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
  hits: readonly HitEffect[],
  hover: Hover,
  impacts: readonly Impact[],
): readonly DrawCommand[] {
  const seats = new Map(state.office.desks.map((desk) => [desk.id, desk.seat]))
  const figures: Figure[] = []
  for (const clod of state.clods) {
    const seat = seats.get(clod.deskId)
    if (seat === undefined) continue
    const position = clod.positionAt(seat)
    const knock = knockOffset(impacts, { kind: 'clod', clodId: clod.id }, timeSeconds)
    const hit = {
      shake: add(add(shakeOffset(hits, clod.id, timeSeconds), frenzyShake(clod, timeSeconds)), knock),
      flash: flashAlpha(hits, clod.id, timeSeconds),
    }
    const hovered = isHovered(hover, position, config.hitBoxes.clod)
    figures.push(clodFigure(state, clod, position, timeSeconds, hit, config, hovered))
  }
  for (const subagent of state.subagents) {
    const knock = knockOffset(impacts, { kind: 'subagent', subagentId: subagent.id }, timeSeconds)
    figures.push(shiftBody(subagentFigure(subagent, timeSeconds), knock))
  }
  for (const enemy of state.enemies) {
    const lunge = lungeOffset(hits, enemy.id, timeSeconds)
    const knock = knockOffset(impacts, { kind: 'enemy', enemyId: enemy.id }, timeSeconds)
    figures.push(shiftBody(enemyFigure(enemy, isNear(state, enemy.position), state.office.tv), add(lunge, knock)))
  }
  figures.push(playerFigure(state.player, timeSeconds, state.whipLab.look, config.whip))
  figures.sort((a, b) => a.sortY - b.sortY)

  return [
    ...floorCommands(state),
    ...state.office.deskSpots.flatMap((spot) => deskSpotCommands(spot, state.progress)),
    ...tvCommands(state.office.tv, state.progress),
    ...maestroDeskCommands(state.office.maestroDesk),
    ...drumKitCommands(state.office.drumKit),
    ...state.office.desks.flatMap(deskCommands),
    ...highlightCommands(state, config.interactionRange, timeSeconds),
    ...figures.flatMap((figure) => figure.body),
    ...figures.flatMap((figure) => figure.overlay),
    ...impactCommands(impacts, timeSeconds),
    ...(debug.showHitboxes ? hitboxCommands(state, config.hitBoxes) : []),
    ...drumKitTag(state, state.office.drumKit),
    ...figures.flatMap((figure) => figure.tooltip),
  ]
}
