import { DmcaAgent, Troll } from '../core'
import type { Enemy } from '../core'
import type { EnemyTuning, GameTuning } from './tuning'

/**
 * The body values of an enemy: a troll's come from its level, a DMCA agent's from its own level.
 * A new enemy kind fails to compile here until it has a case.
 */
export function enemyTuning(tuning: GameTuning, enemy: Enemy): EnemyTuning {
  switch (enemy.kind) {
    case 'troll':
      // `Enemy` is a class hierarchy, not a union, so the level needs `instanceof`.
      return tuning.enemies.troll[enemy instanceof Troll ? enemy.level : 1]
    case 'dmca-agent':
      return tuning.enemies.dmcaAgent[enemy instanceof DmcaAgent ? enemy.level : 1]
  }
}
