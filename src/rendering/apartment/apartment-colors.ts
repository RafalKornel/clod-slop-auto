import { ART_PALETTE } from '../../assets'

/** Colours of the code-drawn parts of the apartment, from the art palette (docs/art/STYLE_GUIDE.md). */
export const APARTMENT_COLORS = {
  /** Dark core of a wall. */
  wallCore: ART_PALETTE.o,
  /** Light trim along both faces of a wall. */
  wallTrim: ART_PALETTE.E,
  /** Square post cap at wall ends and doorway jambs (face, lit top-left edge, shaded bottom-right edge), and its outline. */
  post: ART_PALETTE.E,
  postLight: ART_PALETTE.F,
  postShade: ART_PALETTE.C,
  outline: ART_PALETTE.O,
  /** Stair steps. */
  wood: ART_PALETTE.h,
  woodLight: ART_PALETTE.k,
  /** Windows: light frame, aqua glass with a pale shine. */
  windowFrame: ART_PALETTE.F,
  windowGlass: ART_PALETTE.a,
  windowShine: ART_PALETTE.A,
  /** Ink (`O`, #1a1023) at 60 %, over every room's floor tiles so characters stand out. */
  floorShade: 'rgba(26, 16, 35, 0.6)',
  /** Ink (`O`, #1a1023) at 40 %, over walls, furniture and rugs so the interactable things stand out. Tune here. */
  sceneryShade: 'rgba(26, 16, 35, 0.4)',
  /** Warm sunset light (peach `N`, #ffcf9e, at 20 %) cast on the floor by the windows. */
  sunlight: 'rgba(255, 207, 158, 0.2)',
  /** Dusk purple (`O`, #1a1023) at 70 %, over rooms the office has not reached yet. */
  locked: 'rgba(26, 16, 35, 0.7)',
} as const
