import type { CSSProperties } from 'react'
import type { Vec2 } from '../../core'
import { SoftBacking } from './SoftBacking'
import { STICK_RADIUS, touchStyles } from './touch-styles'

/** The joystick as drawn: its shadow, and the knob pushed `offset` radii from the centre. */
export function StickShape({
  style,
  offset,
}: {
  readonly style: CSSProperties
  readonly offset: Vec2
}) {
  return (
    <div style={{ ...touchStyles.stick, ...style }}>
      <SoftBacking lit={false} />
      <div
        style={{
          ...touchStyles.stickKnob,
          transform: `translate(${offset.x * STICK_RADIUS}px, ${offset.y * STICK_RADIUS}px)`,
        }}
      />
    </div>
  )
}
