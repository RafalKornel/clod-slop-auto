import { DmcaAgent, Troll, rectAround } from '../core'
import type { Enemy, GameState, HitBoxSize, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { HITBOX } from './palette'
import type { HitBoxes } from './render-config'

function rectCommand(center: Vec2, size: HitBoxSize, color: string): DrawCommand {
  return { kind: 'rect', bounds: rectAround(center, size.width, size.height), color }
}

/** An enemy's hit rectangle, by kind. A kind without a hit box here draws nothing. */
function enemyCommands(enemy: Enemy, boxes: HitBoxes['enemy']): readonly DrawCommand[] {
  if (enemy instanceof Troll) {
    return [rectCommand(enemy.position, boxes.troll[enemy.level], HITBOX.enemy)]
  }
  if (enemy instanceof DmcaAgent) return [rectCommand(enemy.position, boxes.dmcaAgent[enemy.level], HITBOX.enemy)]
  return []
}

/** The sector of a swing in progress, or the full circle of a spin, from the player's body out to its reach. */
function swingCommands(state: GameState): readonly DrawCommand[] {
  const { whip, position } = state.player
  if (whip.kind === 'spinning') {
    return [{ kind: 'wedge', center: position, radius: whip.range, startAngle: 0, endAngle: Math.PI * 2, color: HITBOX.whip }]
  }
  if (whip.kind !== 'swinging') return []
  const end = whip.startAngle + whip.direction * whip.arcWidth
  return [
    {
      kind: 'wedge',
      center: position,
      radius: whip.range,
      startAngle: Math.min(whip.startAngle, end),
      endAngle: Math.max(whip.startAngle, end),
      color: HITBOX.whip,
    },
  ]
}

/**
 * The hit areas, drawn translucent: a rectangle for each Clod (on its seat), each
 * enemy and each subagent (on its body), the same rectangles `game` checks; the player's body
 * circle (physics collides with it, nothing hits it); and the sector of a swing
 * in progress. A ready whip has no sector to show.
 */
export function hitboxCommands(state: GameState, boxes: HitBoxes): readonly DrawCommand[] {
  const seats = new Map(state.office.desks.map((desk) => [desk.id, desk.seat]))
  const clods = state.clods.flatMap((clod): DrawCommand[] => {
    const seat = seats.get(clod.deskId)
    if (seat === undefined) return []
    return [rectCommand(clod.positionAt(seat), boxes.clod, HITBOX.clod)]
  })
  const enemies = state.enemies.flatMap((enemy) => enemyCommands(enemy, boxes.enemy))
  const subagents = state.subagents.map((subagent) =>
    rectCommand(subagent.position, boxes.subagent[subagent.model], HITBOX.subagent),
  )
  const player: DrawCommand = {
    kind: 'circle',
    center: state.player.position,
    radius: state.player.radius,
    color: HITBOX.player,
  }
  return [...clods, ...enemies, ...subagents, player, ...swingCommands(state)]
}
