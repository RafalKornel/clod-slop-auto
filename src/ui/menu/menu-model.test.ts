import { describe, expect, it } from 'vitest'
import { menuItems, moveSelection } from './menu-model'

const on = { hasSave: false, soundOn: true, tutorialsOn: true }

describe('menuItems', () => {
  it('offers start, sound and tutorials on the title screen', () => {
    expect(menuItems('title', on).map((item) => item.label)).toEqual([
      'Start game',
      'Sound: on',
      'Tutorials: on',
    ])
  })

  it('offers continue and new game on the title screen when there is a save', () => {
    const items = menuItems('title', { ...on, hasSave: true })
    expect(items.map((item) => item.label)).toEqual([
      'Continue',
      'New game',
      'Sound: on',
      'Tutorials: on',
    ])
    expect(items[0]?.action).toEqual({ kind: 'start' })
    expect(items[1]?.action).toEqual({ kind: 'ask-new-game' })
  })

  it('offers resume and new game in the pause menu, and shows settings as off', () => {
    const items = menuItems('pause', { hasSave: false, soundOn: false, tutorialsOn: false })
    expect(items.map((item) => item.label)).toEqual([
      'Resume',
      'New game',
      'Sound: off',
      'Tutorials: off',
    ])
    expect(items[1]?.action).toEqual({ kind: 'ask-new-game' })
  })

  it('asks for a yes or no before a new game', () => {
    expect(menuItems('confirm-new-game', on).map((item) => item.action)).toEqual([
      { kind: 'new-game' },
      { kind: 'cancel-new-game' },
    ])
  })

  it('has no buttons while playing', () => {
    expect(menuItems('playing', on)).toEqual([])
  })
})

describe('moveSelection', () => {
  it('steps through the buttons and wraps at both ends', () => {
    expect(moveSelection(0, 3, 1)).toBe(1)
    expect(moveSelection(2, 3, 1)).toBe(0)
    expect(moveSelection(0, 3, -1)).toBe(2)
  })

  it('stays at 0 when there is nothing to choose', () => {
    expect(moveSelection(0, 0, 1)).toBe(0)
  })
})
