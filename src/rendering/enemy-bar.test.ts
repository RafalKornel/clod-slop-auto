import { describe, expect, it } from 'vitest'
import { enemyTagAnchor } from './enemy-bar'
import { makeDmcaAgent } from './test-fixtures'

describe('enemyTagAnchor', () => {
  const agent = makeDmcaAgent()

  it('sits just over the health bar, centred on the enemy', () => {
    expect(enemyTagAnchor(agent, 100, false)).toEqual({ x: agent.position.x, y: 94.5 })
  })

  it('moves up to clear a label over the bar', () => {
    expect(enemyTagAnchor(agent, 100, true).y).toBe(81)
  })
})
