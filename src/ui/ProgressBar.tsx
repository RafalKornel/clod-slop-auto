import { useEffect, useRef } from 'react'
import { hudStyles } from './hud-styles'
import { FULL_SPEED_PULSE_SECONDS } from './progress-pulse-model'

/** The pulse enters from the left of the bar and leaves on the right. */
const PULSE_KEYFRAMES = [{ transform: 'translateX(-100%)' }, { transform: 'translateX(100%)' }]

/**
 * The port progress bar: `completion` of the stage (0..1) as a fill that uncovers a gradient laid
 * over the whole bar, with a light pulse crossing the filled part left to right. `speed` (0..1)
 * is a part of the pulse's full speed. The pulse is hidden at 0. A speed change keeps the pulse
 * where it is, so a drifting rate never makes it jump.
 */
export function ProgressBar({
  completion,
  speed,
}: {
  readonly completion: number
  readonly speed: number
}) {
  const pulseRef = useRef<HTMLDivElement | null>(null)
  const animationRef = useRef<Animation | null>(null)

  useEffect(() => {
    const pulse = pulseRef.current
    if (pulse === null) return
    const animation = pulse.animate(PULSE_KEYFRAMES, {
      duration: FULL_SPEED_PULSE_SECONDS * 1000,
      iterations: Infinity,
    })
    animationRef.current = animation
    return () => {
      animation.cancel()
      animationRef.current = null
    }
  }, [])

  useEffect(() => {
    animationRef.current?.updatePlaybackRate(speed)
  }, [speed])

  return (
    <div
      role="progressbar"
      aria-label="Port progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(completion * 100)}
      style={{ ...hudStyles.progressBar, ...hudStyles.gapBelowBar }}
    >
      <div
        style={{
          ...hudStyles.progressBarFill,
          clipPath: `inset(0 ${(1 - completion) * 100}% 0 0)`,
        }}
      />
      <div style={{ ...hudStyles.progressBarPulseArea, width: `${completion * 100}%` }}>
        <div
          ref={pulseRef}
          style={{ ...hudStyles.progressBarPulse, visibility: speed > 0 ? 'visible' : 'hidden' }}
        />
      </div>
    </div>
  )
}
