import { clamp } from '../../core'
import type { Rect, Vec2 } from '../../core'

/** Sizes in CSS px, relative to the overlay's top-left corner. */
export type Size = { readonly width: number; readonly height: number }

export type ArrowPlace = {
  /** Where the tip points from. */
  readonly tip: Vec2
  /** Degrees clockwise from pointing right. */
  readonly angle: number
}

const EDGE_INSET = 56
const TARGET_GAP = 10
const CARD_MARGIN = 16
/** Space between a HUD part and its card, wide enough for the arrow. */
const HUD_ARROW_SPACE = 80
/** A target closer than this to the top has no room for an arrow above it. */
const ARROW_ROOM = 80

function centerOf(rect: Rect): Vec2 {
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
}

export function overlaps(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
  )
}

function isOnScreen(point: Vec2, viewport: Size): boolean {
  return point.x >= 0 && point.y >= 0 && point.x <= viewport.width && point.y <= viewport.height
}

/**
 * The arrow for a target. Off screen: at the edge, turned from the screen's middle towards it. A
 * HUD part: beside it on the left, or below one with no room there. Else above it, or below one
 * that is near the top.
 */
export function placeArrow(target: Rect, isHud: boolean, viewport: Size): ArrowPlace {
  const center = centerOf(target)
  if (!isOnScreen(center, viewport)) {
    const tip = {
      x: clamp(center.x, EDGE_INSET, viewport.width - EDGE_INSET),
      y: clamp(center.y, EDGE_INSET, viewport.height - EDGE_INSET),
    }
    const middle = { x: viewport.width / 2, y: viewport.height / 2 }
    const angle = (Math.atan2(center.y - middle.y, center.x - middle.x) * 180) / Math.PI
    return { tip, angle }
  }
  if (isHud && target.x >= ARROW_ROOM) {
    return { tip: { x: target.x - TARGET_GAP, y: center.y }, angle: 0 }
  }
  if (!isHud && target.y >= ARROW_ROOM) return { tip: { x: center.x, y: target.y - TARGET_GAP }, angle: 90 }
  return { tip: { x: center.x, y: target.y + target.height + TARGET_GAP }, angle: -90 }
}

export type CardPlaceInput = {
  readonly viewport: Size
  readonly card: Size
  /** The HUD part the card is about, as a list of none or one. */
  readonly hudTarget: readonly Rect[]
  /** What the card should not cover. */
  readonly lit: readonly Rect[]
}

/**
 * The card's top-left corner. Left of the HUD part it is about, where that fits. Else bottom
 * middle, or top middle when only the bottom would cover something lit.
 */
export function placeCard({ viewport, card, hudTarget, lit }: CardPlaceInput): Vec2 {
  const maxY = Math.max(CARD_MARGIN, viewport.height - card.height - CARD_MARGIN)
  const [hud] = hudTarget
  if (hud !== undefined) {
    const x = hud.x - HUD_ARROW_SPACE - card.width
    if (x >= CARD_MARGIN) return { x, y: clamp(hud.y, CARD_MARGIN, maxY) }
  }
  const x = Math.max(CARD_MARGIN, (viewport.width - card.width) / 2)
  const bottom = { x, y: maxY }
  const top = { x, y: CARD_MARGIN }
  const covers = (at: Vec2) => lit.some((rect) => overlaps({ ...at, ...card }, rect))
  return covers(bottom) && !covers(top) ? top : bottom
}
