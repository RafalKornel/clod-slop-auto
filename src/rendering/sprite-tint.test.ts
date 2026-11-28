import { describe, expect, it } from 'vitest'
import { spriteTintCommands } from './sprite-tint'
import type { SpriteCommand } from './sprite-tint'

const SPRITE: SpriteCommand = {
  kind: 'sprite',
  sprite: 'clod-working-0',
  bounds: { x: 4, y: 8, width: 32, height: 32 },
  flipX: true,
  alpha: 1,
}

describe('spriteTintCommands', () => {
  it('follows the sprite frame, place and mirroring', () => {
    expect(spriteTintCommands(SPRITE, '#f00', 0.3)).toEqual([
      {
        kind: 'sprite-tint',
        sprite: SPRITE.sprite,
        bounds: SPRITE.bounds,
        flipX: true,
        color: '#f00',
        alpha: 0.3,
      },
    ])
  })

  it('draws nothing when fully see-through', () => {
    expect(spriteTintCommands(SPRITE, '#f00', 0)).toEqual([])
  })
})
