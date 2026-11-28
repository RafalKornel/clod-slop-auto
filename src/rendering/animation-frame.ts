import type { SpriteAnimation, SpriteId } from '../assets'

/**
 * The frame of a looping animation to show at `timeSeconds`. `phaseSeconds` shifts the loop so
 * that several copies of one animation (two Clods, two fans) do not move in step.
 */
export function animationFrame(
  animation: SpriteAnimation,
  timeSeconds: number,
  phaseSeconds: number,
): SpriteId {
  const { frames, fps } = animation
  const time = timeSeconds + phaseSeconds
  if (fps <= 0 || !Number.isFinite(fps * time)) return frames[0]
  const step = Math.floor(time * fps)
  const index = ((step % frames.length) + frames.length) % frames.length
  return frames[index] ?? frames[0]
}
