import { useMemo, useState } from 'react'
import type { MenuControl, MenuScreen, MenuState } from '../../core'
import { menuItems } from './menu-model'
import { menuStyles } from './menu-styles'
import { useMenuKeys } from './use-menu-keys'

const AUTHOR_URL = 'https://github.com/RafalKornel/clod-slop-auto'

function heading(screen: Exclude<MenuScreen, 'playing'>): string {
  switch (screen) {
    case 'title':
      return ''
    case 'pause':
      return 'Paused'
    case 'title-confirm-new-game':
    case 'confirm-new-game':
      return 'New game?'
  }
}

/**
 * The title and pause menus: a shade over the game with a panel of buttons. Shows nothing while
 * the game runs. `touch` turns off the keyboard hint.
 */
export function MenuLayer({
  menu,
  state,
  tutorialsOn,
  touch,
}: {
  readonly menu: MenuControl
  readonly state: MenuState
  readonly tutorialsOn: boolean
  readonly touch: boolean
}) {
  const { screen } = state
  const items = useMemo(
    () => menuItems(screen, { hasSave: state.hasSave, soundOn: state.soundOn, tutorialsOn }),
    [screen, state.hasSave, state.soundOn, tutorialsOn],
  )
  // The selection belongs to one screen: a different screen starts again at its first button.
  const [chosen, setChosen] = useState({ screen, index: 0 })
  const index = chosen.screen === screen ? Math.min(chosen.index, Math.max(items.length - 1, 0)) : 0
  const select = (next: number) => {
    setChosen({ screen, index: next })
  }
  useMenuKeys(screen, items, index, select, menu.send)

  if (screen === 'playing') return null
  const send = menu.send
  const title = screen === 'title'
  const confirming = screen === 'confirm-new-game' || screen === 'title-confirm-new-game'
  return (
    <div style={menuStyles.overlay}>
      <div role="dialog" aria-modal="true" style={menuStyles.panel}>
        {title || screen === 'pause' ? (
          <img src="/logo.png" alt="Clod Slop Auto: PC Port" style={menuStyles.logo} />
        ) : null}
        {title ? (
          <>
            <div style={menuStyles.title}>Clod Slop Auto: PC Port</div>
            <div style={menuStyles.credit}>
              by{' '}
              <a
                href={AUTHOR_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={menuStyles.link}
              >
                RafalKornel
              </a>
            </div>
          </>
        ) : (
          <div style={menuStyles.heading}>{heading(screen)}</div>
        )}
        {confirming ? (
          <div style={menuStyles.text}>
            Start a new game? Your saved progress will be lost.
          </div>
        ) : null}
        <div style={menuStyles.buttons}>
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              tabIndex={-1}
              style={{
                ...menuStyles.button,
                ...(i === index ? menuStyles.buttonSelected : {}),
              }}
              onMouseEnter={() => {
                select(i)
              }}
              onClick={() => {
                send(item.action)
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        {touch ? null : (
          <div style={menuStyles.hint}>
            {title
              ? 'W/S or arrows to choose, E or Space to confirm'
              : 'W/S or arrows to choose, E or Space to confirm, Esc to close'}
          </div>
        )}
      </div>
    </div>
  )
}
