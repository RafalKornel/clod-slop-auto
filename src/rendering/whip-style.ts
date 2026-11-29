/** How the whip looks at one upgrade level. Placeholder look, tuned by eye. */
export type WhipStyle = {
  /** Name shown nowhere yet; helps when tuning. */
  readonly name: string
  /** The rope's fill. */
  readonly rope: string
  /** Dark edge around the rope so it reads on any floor. */
  readonly outline: string
  /** Rope width at the hand and at the tip, in world units. */
  readonly handWidth: number
  readonly tipWidth: number
  /** Tip trail, crack spark and charge ring colour, as rgb so alpha can vary. */
  readonly glow: { readonly r: number; readonly g: number; readonly b: number }
  /** Trail samples behind the tip: a longer trail reads as a faster, meaner whip. */
  readonly trailSamples: number
  /** Rays in the crack spark. */
  readonly sparkRays: number
}

/**
 * One style per whip level, index 0 is the starting whip. Each level is heavier and brighter, so an
 * upgrade is visible on the very next swing: plain leather, oiled leather, braided red, hot orange,
 * glowing amber and a pink last whip.
 */
export const WHIP_STYLES: readonly [WhipStyle, ...WhipStyle[]] = [
  {
    name: 'practice strap',
    rope: '#8a5a2b',
    outline: '#2b1a0e',
    handWidth: 2.4,
    tipWidth: 0.8,
    glow: { r: 255, g: 236, b: 170 },
    trailSamples: 4,
    sparkRays: 4,
  },
  {
    name: 'leather whip',
    rope: '#a0522d',
    outline: '#2b140a',
    handWidth: 2.6,
    tipWidth: 0.9,
    glow: { r: 255, g: 225, b: 120 },
    trailSamples: 5,
    sparkRays: 5,
  },
  {
    name: 'braided whip',
    rope: '#b8323c',
    outline: '#2a0a0e',
    handWidth: 2.8,
    tipWidth: 1,
    glow: { r: 255, g: 200, b: 90 },
    trailSamples: 6,
    sparkRays: 6,
  },
  {
    name: 'bullwhip',
    rope: '#e0662a',
    outline: '#2e0f05',
    handWidth: 3,
    tipWidth: 1.1,
    glow: { r: 255, g: 170, b: 60 },
    trailSamples: 7,
    sparkRays: 7,
  },
  {
    name: "Maestro's whip",
    rope: '#ffb347',
    outline: '#3a1200',
    handWidth: 3.2,
    tipWidth: 1.3,
    glow: { r: 255, g: 120, b: 40 },
    trailSamples: 9,
    sparkRays: 8,
  },
  {
    name: 'encore whip',
    rope: '#ff77c8',
    outline: '#3a0026',
    handWidth: 3.4,
    tipWidth: 1.5,
    glow: { r: 255, g: 90, b: 190 },
    trailSamples: 11,
    sparkRays: 10,
  },
]

/** The style of whip `level`; levels past the list use the last style. */
export function whipStyle(level: number): WhipStyle {
  const index = Math.min(Math.max(Math.round(level), 0), WHIP_STYLES.length - 1)
  return WHIP_STYLES[index] ?? WHIP_STYLES[0]
}

/** `glow` as a CSS colour at `alpha`. */
export function glowColor(style: WhipStyle, alpha: number): string {
  const { r, g, b } = style.glow
  return `rgba(${r}, ${g}, ${b}, ${Math.min(Math.max(alpha, 0), 1).toFixed(3)})`
}
