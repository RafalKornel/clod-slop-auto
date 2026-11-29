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
  maxHealth: 3,  push: { kind: 'none' },
  activity: { kind: 'walking', target: { x: 100, y: 120 }, clodId: 'clod-1' },
}

const { tv } = makeState().office

/** A sprite command whose id matches `pattern`. */
const spriteMatching = (pattern: RegExp) => expect.objectContaining({ kind: 'sprite', sprite: expect.stringMatching(pattern) })

describe('enemyFigure', () => {
  it('draws a troll with its own walk animation, and the huge one with its own', () => {
    const figure = enemyFigure(new Troll({ ...data, variant: 'eta-guy', level: 1 }), false, tv, 0)
    expect(figure.body).toContainEqual(spriteMatching(/^troll-walk-\d$/))
    const huge = enemyFigure(new Troll({ ...data, variant: 'eta-guy', level: 4 }), false, tv, 0)
    expect(huge.body).toContainEqual(spriteMatching(/^troll-huge-walk-\d$/))
  })

  it('animates a spamming troll typing', () => {
    const troll = new Troll({ ...data, variant: 'eta-guy', level: 1 }).startSpamming('clod-1')
    expect(enemyFigure(troll, false, tv, 0).body).toContainEqual(spriteMatching(/^troll-spam-\d$/))
  })

  it('shows every troll its line in a tooltip-style bubble, from any distance and whatever it does', () => {
    const bubble = expect.objectContaining({
      kind: 'tooltip',
      lines: { title: expect.stringMatching(/\S/), subtitles: [] },
    })
    const spamming = new Troll({ ...data, variant: 'eta-guy', level: 1 }).startSpamming('clod-1')
    expect(enemyFigure(spamming, false, tv, 0).tooltip).toContainEqual(bubble)
    expect(enemyFigure(new Troll({ ...data, variant: 'eta-guy', level: 1 }), false, tv, 0).tooltip).toContainEqual(bubble)
  })

  it('draws an enemy without visuals of its own as a placeholder circle', () => {
    const figure = enemyFigure(new Gremlin(data), false, tv, 0)
    expect(figure.body).toContainEqual(expect.objectContaining({ kind: 'circle', radius: 10 }))
    expect(figure.body.some((command) => command.kind === 'sprite')).toBe(false)
  })

  it('shows the health bar of any enemy', () => {
    const figure = enemyFigure(new Gremlin({ ...data, health: 1.5 }), false, tv, 0)
    expect(figure.overlay).toContainEqual(
      expect.objectContaining({ kind: 'rect', bounds: expect.objectContaining({ width: 12 }) }),
    )
  })

  it('draws a DMCA agent standing at the TV and walking elsewhere', () => {
    expect(enemyFigure(makeDmcaAgent(), false, tv, 0).body).toContainEqual(spriteMatching(/^dmca-agent-stand-\d$/))
    const walking = makeDmcaAgent({ activity: { kind: 'walking-to-tv', target: { x: 220, y: 40 } } })
    expect(enemyFigure(walking, false, tv, 0).body).toContainEqual(spriteMatching(/^dmca-agent-walk-\d$/))
  })

  it('turns a walking DMCA agent towards the TV', () => {
    const activity = { kind: 'walking-to-tv', target: { x: 220, y: 40 } } as const
    const rightOfTv = enemyFigure(makeDmcaAgent({ position: { x: 260, y: 40 }, activity }), false, tv, 0)
    const leftOfTv = enemyFigure(makeDmcaAgent({ position: { x: 180, y: 40 }, activity }), false, tv, 0)
    expect(rightOfTv.body).toContainEqual(expect.objectContaining({ kind: 'sprite', flipX: true }))
    expect(leftOfTv.body).toContainEqual(expect.objectContaining({ kind: 'sprite', flipX: false }))
  })

  it('does not mirror a DMCA agent standing at the TV', () => {
    const rightOfTv = enemyFigure(makeDmcaAgent({ position: { x: 260, y: 40 } }), false, tv, 0)
    expect(rightOfTv.body).toContainEqual(expect.objectContaining({ kind: 'sprite', flipX: false }))
  })

  it('labels a DMCA agent only while it is at the TV', () => {
    const takedown = expect.objectContaining({ kind: 'text', text: 'TAKEDOWN' })
    const walking = makeDmcaAgent({ activity: { kind: 'walking-to-tv', target: { x: 220, y: 40 } } })
    expect(enemyFigure(makeDmcaAgent(), false, tv, 0).overlay).toContainEqual(takedown)
    expect(enemyFigure(walking, false, tv, 0).overlay).not.toContainEqual(takedown)
  })

  it('shows the health bar of a DMCA agent', () => {
    const figure = enemyFigure(makeDmcaAgent({ health: 1.5 }), false, tv, 0)
    expect(figure.overlay).toContainEqual(
      expect.objectContaining({ kind: 'rect', bounds: expect.objectContaining({ width: 12 }) }),
    )
  })

  it('shows the DMCA agent tooltip only when near', () => {
    const title = expect.objectContaining({
      kind: 'tooltip',
      lines: expect.objectContaining({ title: 'DMCA agent' }),
    })
    expect(enemyFigure(makeDmcaAgent(), true, tv, 0).tooltip).toContainEqual(title)
    expect(enemyFigure(makeDmcaAgent(), false, tv, 0).tooltip).toEqual([])
  })
})
