import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import type { Vec2 } from '../../core'
import { StickShape } from './StickShape'
import { stickOffset } from './stick-geometry'
import type { TouchSink } from './touch-sink'
import { STICK_RADIUS, touchStyles } from './touch-styles'
import { useHold } from './use-hold'

/** Where the finger came down, and the push from there. Both relative to the stick's area. */
type Held = { readonly center: Vec2; readonly offset: Vec2 }

function within(element: HTMLElement, event: PointerEvent<HTMLElement>): Vec2 {
  const box = element.getBoundingClientRect()
  return { x: event.clientX - box.left, y: event.clientY - box.top }
}

/**
 * A floating joystick over the lower left of the screen: it centres where the finger comes down.
 * While untouched, it rests faintly in the corner to show it is there.
 */
export function Joystick({ touch }: { readonly touch: TouchSink }) {
  const [held, setHeld] = useState<Held | null>(null)
  const center = useRef<Vec2>({ x: 0, y: 0 })

  const push = (offset: Vec2) => {
    setHeld({ center: center.current, offset })
    touch.moveStick(offset)
  }
  const handlers = useHold({
    press(event) {
      center.current = within(event.currentTarget, event)
      push({ x: 0, y: 0 })
    },
    move(event) {
      push(stickOffset(center.current, within(event.currentTarget, event), STICK_RADIUS))
    },
    release() {
      setHeld(null)
      touch.releaseStick()
    },
  })

  return (
    <div style={touchStyles.stickArea} {...handlers}>
      {held === null ? (
        <StickShape style={touchStyles.stickResting} offset={{ x: 0, y: 0 }} />
      ) : (
        <StickShape
          style={{ left: held.center.x - STICK_RADIUS, top: held.center.y - STICK_RADIUS }}
          offset={held.offset}
        />
      )}
    </div>
  )
}
