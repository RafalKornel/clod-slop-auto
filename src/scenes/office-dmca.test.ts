import { describe, expect, it } from 'vitest'
import type { GameEvent, GameState } from '../core'
import { applyOfficeLevel } from '../game'
import { OFFICE_LEVELS } from './office-levels'
import { createOfficeScene } from './office-scene'

const STEP = 1 / 60

/** The starting office at level 2, part way through the stage, with an agent due. */
function levelTwo(initial: GameState): GameState {
  const layout = OFFICE_LEVELS[1]
  if (layout === undefined) throw new Error('no level 2')
  return applyOfficeLevel(initial, 2, layout)
    .withProgress(initial.progress.withCompletion(0.5))
    .withDmcaSchedule({ secondsUntilNext: 0 })
}

describe('DMCA agent in the office scene', () => {
  it('spawns, walks to the TV and steals progress', () => {
    const scene = createOfficeScene()
    let state = levelTwo(scene.initialState)
    const events: GameEvent[] = []
    let completionOnArrival = 1
    // 9 seconds: long enough to walk there, short enough that the Clod keeps working.
    for (let step = 0; step < 9 * 60; step += 1) {
      const result = scene.step(state, { actions: [], stepSeconds: STEP, random: () => 0.5 })
      state = result.state
      events.push(...result.events)
      if (result.events.some((event) => event.kind === 'enemy-arrived')) {
        completionOnArrival = state.progress.completion
      }
    }
    expect(state.enemies.map((enemy) => [enemy.kind, enemy.activity.kind])).toEqual([
      ['dmca-agent', 'at-tv'],
    ])
    expect(events.filter((event) => event.kind === 'enemy-arrived')).toHaveLength(1)
    expect(events.some((event) => event.kind === 'progress-stolen')).toBe(true)
    expect(state.progress.completion).toBeLessThan(completionOnArrival)
  })
})
