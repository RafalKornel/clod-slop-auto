import { describe, expect, it } from 'vitest'
import { createOfficeState } from '../../scenes'
import { crossesRect } from './navigate'
import { finish } from '../headless-game'
import { testGame } from '../testing'

describe('crossesRect', () => {
  const rect = { x: 10, y: 10, width: 10, height: 10 }

  it('sees a segment through the inside, not one along the edge or short of it', () => {
    expect(crossesRect({ x: 0, y: 15 }, { x: 30, y: 15 }, rect)).toBe(true)
    expect(crossesRect({ x: 0, y: 10 }, { x: 30, y: 10 }, rect)).toBe(false)
    expect(crossesRect({ x: 0, y: 15 }, { x: 5, y: 15 }, rect)).toBe(false)
  })
})

describe('walking', () => {
  it('goes around the drum kit', () => {
    const { bounds } = createOfficeState().office.drumKit
    const game = testGame()
    const centerX = bounds.x + bounds.width / 2
    const above = { x: centerX, y: bounds.y - 30 }
    const below = { x: centerX, y: bounds.y + bounds.height + 30 }
    for (const point of [above, below]) {
      const reply = finish(game.execute({ kind: 'walk', target: { kind: 'point', point } }))
      expect(reply).toMatchObject({ stop: { reason: 'completed' } })
    }
  })
})
