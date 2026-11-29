import { describe, expect, it } from 'vitest'
import { createMenuControl } from './menu-control'
import type { MenuDeps } from './menu-control'

function fakeDeps(soundOn = true) {
  const calls: string[] = []
  const deps: MenuDeps = {
    soundOn,
    hasSave: false,
    setSoundOn: (on) => calls.push(`sound:${on}`),
    toggleTutorials: () => calls.push('tutorials'),
    newGame: () => calls.push('new-game'),
    resetInput: () => calls.push('reset-input'),
  }
  return { deps, calls }
}

describe('createMenuControl', () => {
  it('starts on the title screen with the saved sound setting', () => {
    const { deps } = fakeDeps(false)
    expect(createMenuControl(deps).getState()).toEqual({
      screen: 'title',
      soundOn: false,
      hasSave: false,
    })
  })

  it('walks title, game, pause and back, clearing input on each change', () => {
    const { deps, calls } = fakeDeps()
    const menu = createMenuControl(deps)
    menu.send({ kind: 'start' })
    expect(menu.getState().screen).toBe('playing')
    menu.send({ kind: 'escape' })
    expect(menu.getState().screen).toBe('pause')
    menu.send({ kind: 'resume' })
    expect(menu.getState().screen).toBe('playing')
    expect(calls).toEqual(['reset-input', 'reset-input', 'reset-input'])
  })

  it('starts a new game only after the confirmation', () => {
    const { deps, calls } = fakeDeps()
    const menu = createMenuControl(deps)
    menu.send({ kind: 'start' })
    menu.send({ kind: 'escape' })
    menu.send({ kind: 'ask-new-game' })
    menu.send({ kind: 'cancel-new-game' })
    expect(calls).not.toContain('new-game')
    menu.send({ kind: 'ask-new-game' })
    menu.send({ kind: 'new-game' })
    expect(calls).toContain('new-game')
    expect(menu.getState().screen).toBe('playing')
  })

  it('ignores a new game that was not confirmed', () => {
    const { deps, calls } = fakeDeps()
    const menu = createMenuControl(deps)
    menu.send({ kind: 'start' })
    menu.send({ kind: 'new-game' })
    expect(calls).not.toContain('new-game')
  })

  it('toggles sound and saves it, without changing the screen', () => {
    const { deps, calls } = fakeDeps(true)
    const menu = createMenuControl(deps)
    menu.send({ kind: 'toggle-sound' })
    expect(menu.getState()).toEqual({ screen: 'title', soundOn: false, hasSave: false })
    expect(calls).toEqual(['sound:false'])
  })

  it('hands tutorial toggles to the game and leaves the screen alone', () => {
    const { deps, calls } = fakeDeps()
    const menu = createMenuControl(deps)
    menu.send({ kind: 'toggle-tutorials' })
    expect(calls).toEqual(['tutorials'])
    expect(menu.getState().screen).toBe('title')
  })

  it('notifies listeners on change only, and stops after unsubscribe', () => {
    const { deps } = fakeDeps()
    const menu = createMenuControl(deps)
    let calls = 0
    const unsubscribe = menu.subscribe(() => {
      calls += 1
    })
    menu.send({ kind: 'escape' })
    expect(calls).toBe(0)
    menu.send({ kind: 'start' })
    expect(calls).toBe(1)
    unsubscribe()
    menu.send({ kind: 'escape' })
    expect(calls).toBe(1)
  })
})
