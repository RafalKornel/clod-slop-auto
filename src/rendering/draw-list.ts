import { ANIMATIONS } from '../assets'
import { add, canUpgradeClod, closestPointInRect, distance, isUntaught, pulseSpeed } from '../core'
import type { Clod, DrumKit, GameState, Player, Rect, Vec2, WhipLook } from '../core'
import { animationFrame } from './animation-frame'
import {
  apartmentFloorCommands,
  apartmentFurnitureCommands,
  apartmentStructureCommands,
  jaysonFigure,
  lockedOverlayCommands,
} from './apartment'
import { animationPhase, clodAnimation, maestroAnimation } from './character-animations'
import { deskSpotCommands } from './desk-spots'
import type { DrawCommand } from './draw-command'
import { drumKitCommands } from './drum-kit'
import { boxHighlightCommands, glowCommands, highlightColor, highlightedInteractable } from './highlight'
import { hitboxCommands } from './hitbox-commands'
import { frenzyShake, frenzyTintCommands } from './frenzy-effect'
import { HIT_TINT_COLOR, LOOK } from './palette'
import { spriteTintCommands } from './sprite-tint'
import type { SpriteCommand } from './sprite-tint'
import type { DebugView, RenderConfig } from './render-config'
import { impactCommands, knockOffset, struckAge } from './impact'
import type { Impact } from './impact'
import type { WhipTimings } from './render-config'
import { whipCommands } from './whip-commands'
import { subagentFigure } from './subagent-figure'
import { bodySize, centeredRect, labelCommands, shadow, shiftBody } from './figure'
import type { Figure } from './figure'
import { enemyFigure } from './enemy-figure'
import { CLOD_HIT_SECONDS, clodHitAge, flashAlpha, lungeOffset, shakeOffset } from './hit-effect'
import type { HitEffect } from './hit-effect'
import { drumKitTooltip, tooltipCommands } from './tooltip'
import { tvCommands } from './tv'
import { tvStandCommands } from './tv-stand'
import { upgradeArrowCommands } from './upgrade-arrow'
import { windLineCommands } from './wind-lines'
import { workDeskCommands } from './work-desk'

function bob(timeSeconds: number, phase: number): number {
  return Math.sin((timeSeconds * LOOK.bobHertz + phase) * Math.PI) * LOOK.bobHeight
}

function phaseOf(entityKey: string): number {
  let sum = 0
  for (const char of entityKey) sum += char.charCodeAt(0)
  return sum % 7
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

/**
 * Hit reaction of a Clod at this frame: sprite shake, red tint opacity, and the seconds since a
 * whip or enemy hit that still shows (null when none does), which drives the whipped animation.
 */
type ClodHitMotion = {
  readonly shake: Vec2
  readonly flash: number
  readonly age: number | null
}

/** The age of the more recent of two hits, either of which may be absent (null). */
function latestAge(a: number | null, b: number | null): number | null {
  if (a === null) return b
  return b === null ? a : Math.min(a, b)
}

function clodFigure(
  clod: Clod,
  position: Vec2,
  seat: Vec2,
  timeSeconds: number,
  hit: ClodHitMotion,
  upgradable: boolean,
  glow: string | null,
): Figure {
  const look = clodAnimation(clod.activity, hit.age !== null, seat)
  const animation = ANIMATIONS[look.animation]
  const frame =
    hit.age === null
      ? animationFrame(animation, timeSeconds, animationPhase(clod.id))
      : animationFrame(animation, hit.age, 0)
  const lift = clod.activity.kind === 'working' ? bob(timeSeconds, phaseOf(clod.id)) : 0
  const center = { x: position.x + hit.shake.x, y: position.y + lift + hit.shake.y }
  const top = position.y - LOOK.clodSize / 2
  const sprite: SpriteCommand = {
    kind: 'sprite',
    sprite: frame,
    bounds: centeredRect(center, LOOK.clodSize, LOOK.clodSize),
    flipX: look.flipX,
    alpha: 1,
  }
  return {
    sortY: position.y + LOOK.clodSize / 2,
    body: [
      sprite,
      ...glowCommands(sprite, glow),
      ...frenzyTintCommands(clod, sprite, timeSeconds),
      // Over the frenzy colours, so a hit still reads on a frenzied Clod.
      ...spriteTintCommands(sprite, HIT_TINT_COLOR, hit.flash),
    ],
    overlay: [
      ...labelCommands(clodLabel(clod), { x: position.x, y: top - LOOK.clodLabelGap }),
      // Above the head's top right corner, beside the label.
      ...(upgradable
        ? upgradeArrowCommands({ x: center.x + LOOK.clodSize / 2, y: top + lift - LOOK.clodLabelGap })
        : []),
    ],
    tooltip: [],
  }
}

/** The Maestro. His walk cycle bobs on its own, so the sprite stays centred on his body. */
function playerFigure(player: Player, timeSeconds: number, look: WhipLook, timings: WhipTimings): Figure {
  const size = bodySize(player.radius)
  const animation = maestroAnimation(player.facing, player.motion, player.repel.kind === 'pushed')
  const whip = whipCommands(player, look, timings)
  return {
    sortY: player.position.y + player.radius,
    body: [
      ...windLineCommands(player, timeSeconds),
      shadow(player.position, player.radius),
      {
        kind: 'sprite',
        sprite: animationFrame(ANIMATIONS[animation.animation], timeSeconds, 0),
        bounds: centeredRect(player.position, size, size),
        flipX: animation.flipX,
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

/** Whether the player is close to any part of `bounds`, so its name shows. */
function isNearRect(state: GameState, bounds: Rect): boolean {
  return isNear(state, closestPointInRect(bounds, state.player.position))
}

/** The drum kit's name above it, when the player is close to any part of it. */
function drumKitTag(state: GameState, kit: DrumKit): readonly DrawCommand[] {
  const { bounds } = kit
  if (!isNearRect(state, bounds)) return []
  const anchor = { x: bounds.x + bounds.width / 2, y: bounds.y - LOOK.nameTagGap }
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
  impacts: readonly Impact[],
  /** Where the pulse of the TV's progress bar is in its crossing (see `tv-pulse.ts`). */
  tvPulsePhase = 0,
): readonly DrawCommand[] {
  const seats = new Map(state.office.desks.map((desk) => [desk.id, desk.seat]))
  // The highlighted interactable gets its ring from its own sprite, so only the glow colour is needed here.
  const highlighted = highlightedInteractable(state, config.interactionRange)
  const glow = highlighted === null ? null : highlightColor(timeSeconds)
  const glowIf = (matches: boolean): string | null => (matches ? glow : null)
  const figures: Figure[] = []
  for (const clod of state.clods) {
    const seat = seats.get(clod.deskId)
    if (seat === undefined) continue
    const position = clod.positionAt(seat)
    const knock = knockOffset(impacts, { kind: 'clod', clodId: clod.id }, timeSeconds)
    const whipped = struckAge(impacts, { kind: 'clod', clodId: clod.id }, timeSeconds, CLOD_HIT_SECONDS)
    const drained = clodHitAge(hits, clod.id, timeSeconds)
    const hit = {
      shake: add(add(shakeOffset(hits, clod.id, timeSeconds), frenzyShake(clod, timeSeconds)), knock),
      flash: flashAlpha(hits, clod.id, timeSeconds),
      age: latestAge(whipped, drained),
    }
    // Like the HUD's notice, the arrow waits until the upgrade has been taught.
    const upgradable =
      !isUntaught(state.tutorial, 'upgrade-clod') && canUpgradeClod(state, clod)
    figures.push(clodFigure(clod, position, seat, timeSeconds, hit, upgradable, glowIf(highlighted?.kind === 'clod' && highlighted.clodId === clod.id)))
  }
  for (const subagent of state.subagents) {
    const knock = knockOffset(impacts, { kind: 'subagent', subagentId: subagent.id }, timeSeconds)
    figures.push(shiftBody(subagentFigure(subagent, timeSeconds), knock))
  }
  for (const enemy of state.enemies) {
    const lunge = lungeOffset(hits, enemy.id, timeSeconds)
    const knock = knockOffset(impacts, { kind: 'enemy', enemyId: enemy.id }, timeSeconds)
    const figure = enemyFigure(enemy, isNear(state, enemy.position), state.office.tv, timeSeconds)
    figures.push(shiftBody(figure, add(lunge, knock)))
  }
  const { jayson } = state.office
  figures.push(jaysonFigure(jayson, isNearRect(state, jayson.bounds), timeSeconds, glowIf(highlighted?.kind === 'jayson')))
  figures.sort((a, b) => a.sortY - b.sortY)
  // The Maestro and his whip go over every other entity, so they are drawn after the sorted figures.
  const player = playerFigure(state.player, timeSeconds, state.whipLab.look, config.whip)

  return [
    ...apartmentFloorCommands(timeSeconds),
    ...apartmentFurnitureCommands(timeSeconds),
    ...apartmentStructureCommands(state.office.house),
    ...lockedOverlayCommands(state.office.lockedRooms),
    ...state.office.deskSpots.flatMap((spot) => deskSpotCommands(spot, state.progress)),
    ...tvStandCommands(state.office.tv),
    ...tvCommands(state.office.tv, state.progress, {
      phase: tvPulsePhase,
      speed: pulseSpeed(config.progressPerSecond(state)),
    }),
    ...drumKitCommands(state.office.drumKit, glowIf(highlighted?.kind === 'drum-kit')),
    ...state.office.desks.flatMap((desk) =>
      workDeskCommands(desk, timeSeconds, glowIf(highlighted?.kind === 'empty-desk' && highlighted.deskId === desk.id)),
    ),
    ...boxHighlightCommands(highlighted, timeSeconds),
    ...figures.flatMap((figure) => figure.body),
    ...figures.flatMap((figure) => figure.overlay),
    ...player.body,
    ...player.overlay,
    ...impactCommands(impacts, timeSeconds),
    ...(debug.showHitboxes ? hitboxCommands(state, config.hitBoxes) : []),
    ...drumKitTag(state, state.office.drumKit),
    ...figures.flatMap((figure) => figure.tooltip),
  ]
}
