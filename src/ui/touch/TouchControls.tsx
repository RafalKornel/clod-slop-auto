import { Joystick } from './Joystick'
import { TouchButton } from './TouchButton'
import type { InteractButton } from './interact-button-model'
import type { TouchSink } from './touch-sink'
import { touchStyles } from './touch-styles'

/**
 * Joystick bottom left, Whip bottom right and, when there is something to do, Interact or Next
 * above it. They sit above the tutorial's shade.
 */
export function TouchControls({
  touch,
  button,
  onNext,
}: {
  readonly touch: TouchSink
  readonly button: InteractButton
  readonly onNext: () => void
}) {
  return (
    <>
      <Joystick touch={touch} />
      {button.kind === 'hidden' ? null : (
        <TouchButton
          label={button.kind === 'next' ? 'Next' : 'Interact'}
          style={{
            ...touchStyles.interact,
            ...(button.kind === 'interact' && !button.affordable ? touchStyles.buttonDim : {}),
          }}
          press={button.kind === 'next' ? onNext : touch.pressTouchInteract}
          release={() => {}}
        />
      )}
      <TouchButton
        label="Whip"
        style={touchStyles.whip}
        press={touch.pressTouchWhip}
        release={touch.releaseTouchWhip}
      />
    </>
  )
}
