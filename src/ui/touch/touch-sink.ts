import type { Vec2 } from '../../core'

/** Where the on-screen controls send what the fingers do. `engine` passes `input`'s state. */
export type TouchSink = {
  /** `offset` is the stick's push in radii from its centre. */
  readonly moveStick: (offset: Vec2) => void
  readonly releaseStick: () => void
  readonly pressTouchWhip: () => void
  readonly releaseTouchWhip: () => void
  readonly pressTouchInteract: () => void
}
