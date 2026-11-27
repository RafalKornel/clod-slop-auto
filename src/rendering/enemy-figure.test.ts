import { describe, expect, it } from 'vitest'
import { Enemy, Troll, type EnemyData } from '../core'
import { enemyFigure } from './enemy-figure'

/** A stand-in enemy without its own visuals (see `enemy.test.ts`). */
class Gremlin extends Enemy {
  readonly kind = 'troll' as const

  protected rebuild(data: EnemyData): Gremlin {
    return new Gremlin(data)
  }
}

const data: EnemyData = {
  id: 'enemy-1',
  position: { x: 100, y: 100 },
  radius: 10,
  health: 3,
  maxHealth: 3,
  secondsUntilAttack: 0,
  activity: { kind: 'walking', target: { x: 100, y: 120 }, clodId: 'clod-1' },
}

describe('enemyFigure', () => {
  it('draws a troll with its own sprite', () => {
    const figure = enemyFigure(new Troll({ ...data, variant: 'eta-guy', level: 1 }), false)
    expect(figure.body).toContainEqual(expect.objectContaining({ kind: 'sprite', sprite: 'troll' }))
  })

  it('draws an enemy without visuals of its own as a placeholder circle', () => {
    const figure = enemyFigure(new Gremlin(data), false)
    expect(figure.body).toContainEqual(expect.objectContaining({ kind: 'circle', radius: 10 }))
    expect(figure.body.some((command) => command.kind === 'sprite')).toBe(false)
  })

  it('shows the health bar of any enemy', () => {
    const figure = enemyFigure(new Gremlin({ ...data, health: 1.5 }), false)
    expect(figure.overlay).toContainEqual(
      expect.objectContaining({ kind: 'rect', bounds: expect.objectContaining({ width: 12 }) }),
    )
  })
})
