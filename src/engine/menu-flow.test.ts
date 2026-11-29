import { describe, expect, it } from 'vitest'
import { nextMenuScreen } from './menu-flow'

describe('nextMenuScreen', () => {
  it('opens and closes the pause menu with Escape', () => {
    expect(nextMenuScreen('playing', { kind: 'escape' })).toBe('pause')
    expect(nextMenuScreen('pause', { kind: 'escape' })).toBe('playing')
  })

  it('closes the confirmation back to the pause menu, not to the game', () => {
    expect(nextMenuScreen('confirm-new-game', { kind: 'escape' })).toBe('pause')
    expect(nextMenuScreen('confirm-new-game', { kind: 'cancel-new-game' })).toBe('pause')
  })

  it('does nothing with Escape on the title screen', () => {
    expect(nextMenuScreen('title', { kind: 'escape' })).toBe('title')
  })

  it('starts the game from the title screen only', () => {
    expect(nextMenuScreen('title', { kind: 'start' })).toBe('playing')
    expect(nextMenuScreen('pause', { kind: 'start' })).toBe('pause')
  })

  it('resumes from the pause menu and asks before a new game', () => {
    expect(nextMenuScreen('pause', { kind: 'resume' })).toBe('playing')
    expect(nextMenuScreen('pause', { kind: 'ask-new-game' })).toBe('confirm-new-game')
    expect(nextMenuScreen('playing', { kind: 'ask-new-game' })).toBe('playing')
  })

  it('plays on after a confirmed new game only', () => {
    expect(nextMenuScreen('confirm-new-game', { kind: 'new-game' })).toBe('playing')
    expect(nextMenuScreen('pause', { kind: 'new-game' })).toBe('pause')
  })

  it('confirms a new game from the title screen and goes back there', () => {
    expect(nextMenuScreen('title', { kind: 'ask-new-game' })).toBe('title-confirm-new-game')
    expect(nextMenuScreen('title-confirm-new-game', { kind: 'cancel-new-game' })).toBe('title')
    expect(nextMenuScreen('title-confirm-new-game', { kind: 'escape' })).toBe('title')
    expect(nextMenuScreen('title-confirm-new-game', { kind: 'new-game' })).toBe('playing')
  })

  it('leaves the screen alone for settings', () => {
    for (const screen of ['title', 'playing', 'pause', 'confirm-new-game'] as const) {
      expect(nextMenuScreen(screen, { kind: 'toggle-sound' })).toBe(screen)
      expect(nextMenuScreen(screen, { kind: 'toggle-tutorials' })).toBe(screen)
    }
  })
})
