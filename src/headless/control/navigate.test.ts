import { describe, expect, it } from 'vitest'
import { createOfficeState } from '../../scenes'
import { finish } from '../headless-game'
import { testGame } from '../testing'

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
