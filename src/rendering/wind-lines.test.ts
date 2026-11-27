import { describe, expect, it } from 'vitest'
import type { Direction, Player, SpeedBoost } from '../core'
import { WIND } from './palette'
import { makeState } from './test-fixtures'
import { windLineCommands, windLines } from './wind-lines'
import type { WindLine } from './wind-lines'

function boost(multiplier: number, secondsLeft = 1.5): SpeedBoost {
  return { kind: 'boosted', stacks: 1, multiplier, secondsLeft }
}

function walker(speedBoost: SpeedBoost, facing: Direction = 'right'): Player {
  const { player } = makeState()
  return player.movedTo({ x: 100, y: 100 }, facing, 'walking').withSpeedBoost(speedBoost)
}

const total = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0)
const lengthOf = (line: WindLine): number =>
  Math.hypot(line.tip.x - line.head.x, line.tip.y - line.head.y)
const alphaOf = (lines: readonly WindLine[]): number => total(lines.map((line) => line.alpha))

describe('wind lines', () => {
  it('draws nothing without a boost', () => {
    expect(windLines(walker({ kind: 'none' }), 0.1)).toEqual([])
  })

  it('draws nothing while standing still', () => {
    const player = walker(boost(1.5))
    const still = player.movedTo(player.position, player.facing, 'still')
    expect(windLines(still, 0.1)).toEqual([])
  })

  it.each([
    ['right', -1, 0],
    ['left', 1, 0],
    ['down', 0, -1],
    ['up', 0, 1],
  ] as const)('trails behind a player facing %s', (facing, x, y) => {
    const lines = windLines(walker(boost(1.5), facing), 0.1)
    expect(lines.length).toBeGreaterThan(0)
    for (const { head, bend, tip } of lines) {
      const behind = [head, bend, tip].map((point) => (point.x - 100) * x + (point.y - 100) * y)
      expect(behind[0]).toBeGreaterThan(0)
      expect(behind[1]).toBeGreaterThan(behind[0] ?? Infinity)
      expect(behind[2]).toBeGreaterThan(behind[1] ?? Infinity)
    }
  })

  it('draws more, longer and more opaque lines for a stronger boost', () => {
    const weak = windLines(walker(boost(1.1)), 0.1)
    const strong = windLines(walker(boost(1.66)), 0.1)
    expect(strong.length).toBeGreaterThan(weak.length)
    expect(Math.min(...strong.map(lengthOf))).toBeGreaterThan(Math.max(...weak.map(lengthOf)))
    expect(alphaOf(strong) / strong.length).toBeGreaterThan(alphaOf(weak) / weak.length)
  })

  it('stops growing past the full bonus', () => {
    expect(windLines(walker(boost(3)), 0.1)).toEqual(
      windLines(walker(boost(1 + WIND.fullBonus)), 0.1),
    )
  })

  it('fades out as the boost expires', () => {
    const alphaAt = (secondsLeft: number): number =>
      alphaOf(windLines(walker(boost(1.5, secondsLeft)), 0.1))
    expect(alphaAt(1.5)).toBeCloseTo(alphaAt(WIND.fadeSeconds))
    expect(alphaAt(WIND.fadeSeconds / 2)).toBeCloseTo(alphaAt(WIND.fadeSeconds) / 2)
    expect(alphaAt(0)).toBe(0)
  })

  it('animates with time and repeats for the same time', () => {
    const player = walker(boost(1.5))
    expect(windLines(player, 0.2)).toEqual(windLines(player, 0.2))
    expect(windLines(player, 0.3)).not.toEqual(windLines(player, 0.2))
  })

  it('keeps opacity between 0 and 1', () => {
    for (let time = 0; time < 2; time += 0.07) {
      for (const { alpha } of windLines(walker(boost(1.66)), time)) {
        expect(alpha).toBeGreaterThanOrEqual(0)
        expect(alpha).toBeLessThanOrEqual(1)
      }
    }
  })

  it('draws two strokes per line', () => {
    const player = walker(boost(1.5))
    const commands = windLineCommands(player, 0.1)
    expect(commands).toHaveLength(windLines(player, 0.1).length * 2)
    expect(commands.every((command) => command.kind === 'line')).toBe(true)
  })
})
