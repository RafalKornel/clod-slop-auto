import {
  distance,
  normalize,
  scale,
  subtract,
  type Enemy,
  type GameState,
  type RandomSource,
  type System,
} from '../core'
import { moveCircle } from './collision'
import { moveFleeingClod, walkBackClod } from './clod-movement'
import { facingFor } from './facing'
import { moveIntent } from './move-intent'
import { repelStep } from './repel'
import { roamStep } from './roam'
import { moveSubagents } from './subagent-movement'
import type { PhysicsTuning } from './tuning'

function moveEnemy(
  enemy: Enemy,
  state: GameState,
  stepSeconds: number,
  random: RandomSource,
  tuning: PhysicsTuning,
): Enemy {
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
  const remaining = distance(target, enemy.position)
  if (remaining <= tuning.arrivalDistance) return enemy
  const speed = enemy.kind === 'dmca-agent' ? tuning.dmcaAgentSpeed : tuning.enemySpeed
  const travel = Math.min(speed * stepSeconds, remaining)
  const delta = scale(normalize(subtract(target, enemy.position)), travel)
  // No solids: enemies pass through furniture and only stay inside the office.
  const position = moveCircle(
    enemy.position,
    enemy.radius,
    delta,
    state.office.bounds,
    [],
    tuning.maxSubstepRadiusFraction,
  )
  return enemy.movedTo(position)
}

/**
 * Slides the player along any push it was given, then moves it from `move` actions (blocked by walls, the Maestro's
 * desk and the drum kit), walks enemies toward their target, roams enemies with no target, and moves fleeing and
 * returning Clods, and walks subagents around their owners' desks. Desks block nobody. Enemies,
 * Clods and subagents also ignore the other solids, but stay inside the office.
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
      state.office.solidRects(),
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
