import { ART_PALETTE } from '../assets'
import type { PixelRun } from '../assets'

/**
 * How a Claude's head is painted: orange as drawn, grey while it runs, flashing between pink
 * and blue in frenzy.
 */
export type ClaudeTone = 'regular' | 'running' | 'frenzy'

/** Replaces sprite colours. A colour that is not listed stays as drawn. */
export type ColorSwap = Readonly<Record<string, string>>

const { N, n, R, r, j } = ART_PALETTE

/** A face sprite is this many pixels high, and so is its viewbox. */
const FACE_SIZE = 16
/** The head rows inside the outline, the ones the motivation fills. */
export const FACE_FILL_ROWS = 13
/** The row of the bottom outline: the fill ends just above it. */
const BOTTOM_ROW = FACE_SIZE - 1

/** The five oranges of the head, lightest first, swapped for another ramp. */
function headRamp(top: string, lit: string, base: string, shade: string, deep: string): ColorSwap {
  return { [N]: top, [n]: lit, [R]: base, [r]: shade, [j]: deep }
}

/** Grey at under half opacity: the game view shows through, but the head keeps its shape. */
const HOLLOW = `${ART_PALETTE.C}73`

/** The part of the head above the fill level: one flat, see-through grey. */
export const UNFILLED_SWAP: ColorSwap = headRamp(HOLLOW, HOLLOW, HOLLOW, HOLLOW, HOLLOW)

/**
 * The unfilled part of a copy laid over another face: left out, so the see-through grey under it
 * is not painted twice.
 */
export const UNPAINTED_SWAP: ColorSwap = headRamp('none', 'none', 'none', 'none', 'none')

export const RUNNING_SWAP: ColorSwap = headRamp(
  ART_PALETTE.E,
  ART_PALETTE.e,
  ART_PALETTE.C,
  ART_PALETTE.c,
  ART_PALETTE.q,
)

export const FRENZY_PINK_SWAP: ColorSwap = headRamp(
  ART_PALETTE.P,
  ART_PALETTE.p,
  ART_PALETTE.M,
  ART_PALETTE.m,
  ART_PALETTE.q,
)

export const FRENZY_BLUE_SWAP: ColorSwap = headRamp(
  ART_PALETTE.F,
  ART_PALETTE.s,
  ART_PALETTE.B,
  ART_PALETTE.b,
  ART_PALETTE.q,
)

/** The red laid over an attacked Claude's head. */
export const HURT_COLOR = '#ff2828'

/** The border of the nearest Claude's head. */
export const NEAREST_BORDER = ART_PALETTE.y

/**
 * Whether a strip of pixels is part of the dark border round the head, not a feature inside it:
 * the eyes and mouth use the same ink.
 */
export function isHeadBorder({ x, y, width, color }: PixelRun): boolean {
  const onEdge = y === 1 || y === BOTTOM_ROW || x === 0 || x + width === FACE_SIZE
  return color === ART_PALETTE.O && onEdge
}

/**
 * The first sprite row painted as filled, for a motivation from 0 to 1. Any motivation above
 * zero fills at least one row.
 */
export function firstFilledRow(motivation: number): number {
  return BOTTOM_ROW - Math.ceil(motivation * FACE_FILL_ROWS)
}
