import {
  distance,
  scale,
  type Enemy,
  type GameState,
  type RandomSource,
  type System,
} from '../core'
import { moveCircle } from './collision'
import { moveFleeingClod, walkBackClod } from './clod-movement'
import { facingFor } from './facing'
import { moveIntent } from './move-intent'
import { pushStep } from './enemy-push'
import { repelStep } from './repel'
import { roamStep } from './roam'
import { moveSubagents } from './subagent-movement'
import type { PhysicsTuning } from './tuning'
import { walkTowards } from './walk-towards'

/** Straight down towards the floor's top edge, past no wall: there is none along it. */
function walkAshore(enemy: Enemy, state: GameState, stepSeconds: number, tuning: PhysicsTuning): Enemy {
  const floorY = state.office.bounds.y + enemy.radius
  const y = Math.min(floorY, enemy.position.y + tuning.enemySpeed * stepSeconds)
  return enemy.movedTo({ x: enemy.position.x, y })
}

function moveEnemy(
  enemy: Enemy,
  state: GameState,
  stepSeconds: number,
  random: RandomSource,
  tuning: PhysicsTuning,
): Enemy {
  // A troll still on the boat walks onto the floor first; nothing pushes it around out there.
  if (state.office.isOverboard(enemy.position, enemy.radius)) {
    return walkAshore(enemy.withPush({ kind: 'none' }), state, stepSeconds, tuning)
  }
  // A whip push owns the enemy's position until it ends; its walk resumes afterwards.
  if (enemy.push.kind === 'pushed') return pushStep(enemy, state, stepSeconds, tuning)
  if (enemy.activity.kind === 'roaming') {
    const roamed = roamStep(
      { position: enemy.position, ...enemy.activity },
      enemy.radius,
      stepSeconds,
      state,
      random,
      tuning,
    )
    return enemy.roamedTo(roamed.position, roamed.heading, roamed.secondsUntilTurn)
  }
  if (enemy.activity.kind !== 'walking' && enemy.activity.kind !== 'walking-to-tv') return enemy
  const { target } = enemy.activity
  if (distance(target, enemy.position) <= tuning.arrivalDistance) return enemy
  const speed = enemy.kind === 'dmca-agent' ? tuning.dmcaAgentSpeed : tuning.enemySpeed
  // Around the walls by the shortest path; furniture does not block enemies.
  const position = walkTowards(enemy.position, target, enemy.radius, speed * stepSeconds, state.office, tuning)
  return enemy.movedTo(position)
}

/**
 * Slides the player along any push it was given, then moves it from `move` actions (blocked by
 * walls), walks enemies toward their target, roams enemies with no target, and moves fleeing and
 * returning Clods, and walks subagents around their owners' desks. Walls and railings block
 * every body; walking bodies follow a path through the openings (`walkTowards`). Desks, the drum
 * kit and other furniture block nobody.
 * Writes only the fields `System` allows. Pass `DEFAULT_PHYSICS_TUNING` for the standard feel.
 */
export function createPhysicsSystem(tuning: PhysicsTuning): System {
  return (state, input) => {
    const intent = moveIntent(input.actions)
    const { player } = state
    const delta = scale(intent, tuning.playerSpeed * player.speedMultiplier * input.stepSeconds)
    const slide = repelStep(player, state, input.stepSeconds, tuning)
    const position = moveCircle(
      slide.position,
      player.radius,
      delta,
      state.office.bounds,
      state.office.wallRects(),
      tuning.maxSubstepRadiusFraction,
    )
    const moving = intent.x !== 0 || intent.y !== 0
    const nextPlayer = player.movedTo(
      position,
      facingFor(intent, player.facing),
      moving ? 'walking' : 'still',
    ).withRepel(slide.repel)
    const enemies = state.enemies.map((enemy) =>
      moveEnemy(enemy, state, input.stepSeconds, input.random, tuning),
    )
    const moved = state.withPlayer(nextPlayer).withEnemies(enemies)
    const clods = state.clods.map((clod) => {
      const fled = moveFleeingClod(clod, moved, input.stepSeconds, input.random, tuning)
      return walkBackClod(fled, moved, input.stepSeconds, tuning)
    })
    const withClods = moved.withClods(clods)
    const subagents = moveSubagents(withClods, input.stepSeconds, input.random, tuning)
    return { state: withClods.withSubagents(subagents), events: [] }
  }
}
