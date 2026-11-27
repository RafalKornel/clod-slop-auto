import { describe, expect, it } from 'vitest'
import { Enemy, Troll, type EnemyData } from '../core'
import { enemyFigure } from './enemy-figure'
import { makeDmcaAgent, makeState } from './test-fixtures'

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

const { tv } = makeState().office

describe('enemyFigure', () => {
  it('draws a troll with its own sprite', () => {
    const figure = enemyFigure(new Troll({ ...data, variant: 'eta-guy', level: 1 }), false, tv)
    expect(figure.body).toContainEqual(expect.objectContaining({ kind: 'sprite', sprite: 'troll' }))
  })

  it('draws an enemy without visuals of its own as a placeholder circle', () => {
    const figure = enemyFigure(new Gremlin(data), false, tv)
    expect(figure.body).toContainEqual(expect.objectContaining({ kind: 'circle', radius: 10 }))
    expect(figure.body.some((command) => command.kind === 'sprite')).toBe(false)
  })

  it('shows the health bar of any enemy', () => {
    const figure = enemyFigure(new Gremlin({ ...data, health: 1.5 }), false, tv)
    expect(figure.overlay).toContainEqual(
      expect.objectContaining({ kind: 'rect', bounds: expect.objectContaining({ width: 12 }) }),
    )
  })

  it('draws a DMCA agent with its own sprite', () => {
    const figure = enemyFigure(makeDmcaAgent(), false, tv)
    expect(figure.body).toContainEqual(expect.objectContaining({ kind: 'sprite', sprite: 'dmca-agent' }))
  })

  it('turns a DMCA agent towards the TV', () => {
    const rightOfTv = enemyFigure(makeDmcaAgent({ position: { x: 260, y: 40 } }), false, tv)
    const leftOfTv = enemyFigure(makeDmcaAgent({ position: { x: 180, y: 40 } }), false, tv)
    expect(rightOfTv.body).toContainEqual(expect.objectContaining({ kind: 'sprite', flipX: true }))
    expect(leftOfTv.body).toContainEqual(expect.objectContaining({ kind: 'sprite', flipX: false }))
  })

  it('labels a DMCA agent only while it is at the TV', () => {
    const takedown = expect.objectContaining({ kind: 'text', text: 'TAKEDOWN' })
    const walking = makeDmcaAgent({ activity: { kind: 'walking-to-tv', target: { x: 220, y: 40 } } })
    expect(enemyFigure(makeDmcaAgent(), false, tv).overlay).toContainEqual(takedown)
    expect(enemyFigure(walking, false, tv).overlay).not.toContainEqual(takedown)
  })

  it('shows the health bar of a DMCA agent', () => {
    const figure = enemyFigure(makeDmcaAgent({ health: 1.5 }), false, tv)
    expect(figure.overlay).toContainEqual(
      expect.objectContaining({ kind: 'rect', bounds: expect.objectContaining({ width: 12 }) }),
    )
  })

  it('shows the DMCA agent tooltip only when near', () => {
    const title = expect.objectContaining({ kind: 'text', text: 'DMCA agent' })
    expect(enemyFigure(makeDmcaAgent(), true, tv).tooltip).toContainEqual(title)
    expect(enemyFigure(makeDmcaAgent(), false, tv).tooltip).toEqual([])
  })
})
