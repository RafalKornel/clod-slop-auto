import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import type { Rect, StateReader, TutorialStepId, WorldToScreen } from '../../core'
import type { Size } from './overlay-geometry'
import { TUTORIAL_TARGETS, isHudTarget } from './tutorial-targets'
import type { Target } from './tutorial-targets'
import { playerRect, worldRects } from './world-rects'

/** A lit part of the screen, in CSS px relative to the overlay. */
export type Spot = { readonly rect: Rect; readonly isHud: boolean }

export type OverlayLayout = {
  readonly viewport: Size
  readonly card: Size
  readonly player: readonly Rect[]
  /** The card's targets that are there now, in the order the card lists them. */
  readonly targets: readonly Spot[]
}

const EMPTY: OverlayLayout = {
  viewport: { width: 0, height: 0 },
  card: { width: 0, height: 0 },
  player: [],
  targets: [],
}

const HUD_PADDING = 6

function onScreen(rect: Rect, worldToScreen: WorldToScreen): Rect {
  const from = worldToScreen({ x: rect.x, y: rect.y })
  const to = worldToScreen({ x: rect.x + rect.width, y: rect.y + rect.height })
  return { x: from.x, y: from.y, width: to.x - from.x, height: to.y - from.y }
}

function hudRects(root: HTMLElement, name: string, origin: DOMRect): readonly Rect[] {
  const element = root.parentElement?.querySelector(`[data-tutorial="${name}"]`)
  if (!element) return []
  const box = element.getBoundingClientRect()
  return [
    {
      x: box.left - origin.left - HUD_PADDING,
      y: box.top - origin.top - HUD_PADDING,
      width: box.width + HUD_PADDING * 2,
      height: box.height + HUD_PADDING * 2,
    },
  ]
}

/** Whole pixels, so a still screen does not redraw the overlay. */
function rounded({ x, y, width, height }: Rect): Rect {
  return { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) }
}

/**
 * Measures, every frame, where the card's targets and the player are on screen: world things
 * follow the camera, HUD parts follow the page.
 */
export function useOverlayLayout(
  rootRef: RefObject<HTMLDivElement | null>,
  cardRef: RefObject<HTMLDivElement | null>,
  step: TutorialStepId,
  reader: StateReader,
  worldToScreen: WorldToScreen,
): OverlayLayout {
  const [layout, setLayout] = useState(EMPTY)

  useEffect(() => {
    let frame = 0
    let last = ''
    const measure = () => {
      frame = window.requestAnimationFrame(measure)
      const root = rootRef.current
      const card = cardRef.current
      const state = reader.getState()
      const { tutorial } = state
      if (root === null || card === null) return
      if (tutorial.kind === 'off' || tutorial.card.kind === 'none') return
      const { subject } = tutorial.card
      const origin = root.getBoundingClientRect()
      const spots = (target: Target): readonly Spot[] =>
        isHudTarget(target)
          ? hudRects(root, target, origin).map((rect) => ({ rect: rounded(rect), isHud: true }))
          : worldRects(state, target, subject).map((rect) => ({
              rect: rounded(onScreen(rect, worldToScreen)),
              isHud: false,
            }))
      const next: OverlayLayout = {
        viewport: { width: Math.round(origin.width), height: Math.round(origin.height) },
        card: { width: card.offsetWidth, height: card.offsetHeight },
        player: [rounded(onScreen(playerRect(state), worldToScreen))],
        targets: TUTORIAL_TARGETS[step].flatMap(spots),
      }
      const key = JSON.stringify(next)
      if (key === last) return
      last = key
      setLayout(next)
    }
    frame = window.requestAnimationFrame(measure)
    return () => {
      window.cancelAnimationFrame(frame)
    }
  }, [rootRef, cardRef, step, reader, worldToScreen])

  return layout
}
