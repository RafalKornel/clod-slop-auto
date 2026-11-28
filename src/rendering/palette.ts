import type { ModelKind, SubscriptionTier } from '../core'

/** Placeholder colors and drawing sizes (world units). Tuning for looks only. */
export const COLORS = {
  wall: '#2b2b36',
  floor: '#6e7a8a',
  floorGrid: '#657080',
  desk: '#8a5a32',
  deskEdge: '#5e3b1e',
  monitor: '#1a1f2a',
  monitorGlow: '#5ec8ff',
  shadow: 'rgba(0, 0, 0, 0.25)',
  whip: '#ffe14d',
  barBack: '#1a1a1a',
  barHigh: '#4cd964',
  barMid: '#ffcc33',
  barLow: '#ff4d4d',
  text: '#ffffff',
  enemyBarBack: '#2a0f0f',
  enemyBar: '#ff5e5e',
  /** Body of an enemy kind that has no figure of its own yet. */
  enemyPlaceholder: '#9b59b6',
  tvFrame: '#14161c',
  tvScreen: '#0e2a33',
  tvBar: '#5ec8ff',
  tvText: '#9ff0ff',
  drumRug: '#4a3542',
  drumShell: '#b8323c',
  drumHead: '#f0e9d8',
  cymbal: '#e0b83c',
  spotFill: 'rgba(255, 255, 255, 0.06)',
  spotOutline: 'rgba(255, 255, 255, 0.45)',
  lockedSpotFill: 'rgba(0, 0, 0, 0.18)',
  lockedSpotMark: 'rgba(20, 20, 30, 0.55)',
  highlight: '#fff27a',
  wallTrim: '#3d3d4d',
} as const

/**
 * Tooltips look like the plain top-right HUD: outlined text over a soft dark backing, no box or
 * edge. Colours and font mirror the `--hud-*` variables in `src/index.css`, which the canvas
 * cannot read. Sizes are CSS pixels, as in the HUD, whatever the zoom.
 */
export const TOOLTIP = {
  font: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, 'DejaVu Sans Mono', 'Liberation Mono', monospace",
  titleSize: 13,
  titleColor: '#fbf6ef',
  subtitleSize: 11,
  subtitleColor: '#e4dcea',
  outline: '#1a1023',
  backing: 'rgba(26, 16, 35, 0.75)',
  /** Line height as a multiple of the text size. */
  lineHeight: 1.25,
  paddingX: 8,
  paddingY: 4,
  radius: 14,
  /** Blur of the backing's edge. */
  blur: 6,
} as const

/** Tier badge under a Clod. Free is grey; each tier up is a different hue. */
export const TIER_COLORS: Readonly<Record<SubscriptionTier, string>> = {
  free: '#9aa3b2',
  pro: '#4da3ff',
  max: '#b36bff',
  ultra: '#ff8c1a',
  mythical: '#2ee6b8',
  agi: '#ff4d6d',
}

/**
 * The DMCA agent's amber, as rgb so its floating numbers can fade. Orange enough to differ
 * from the yellow of token numbers and the red of damage numbers.
 */
export const DMCA_AGENT_RGB = [255, 150, 30] as const

/** Drawn width and height of a subagent's sprite per model, in world units. */
export const SUBAGENT_SIZES: Readonly<Record<ModelKind, number>> = {
  haiku: 16,
  sonnet: 22,
  opus: 28,
  fable: 40,
}

export const SUBAGENT_LOOK = {
  /** A subagent fades out over this many last seconds of its life. */
  fadeSeconds: 1,
  /** Opacity it fades down to, so it stays visible until it is gone. */
  fadeAlphaLow: 0.15,
} as const

/** Sweep colour as rgb, so alpha can vary per slice. */
export const SWEEP_RGB = { r: 255, g: 225, b: 77 } as const

/** Wind swoosh lines behind a boosted, walking player, as rgb so alpha can vary per line. */
export const WIND_RGB = { r: 232, g: 247, b: 255 } as const

/**
 * Look of the wind lines. Pairs of `Weak` and `Strong` values are blended by the boost's strength:
 * its speed bonus divided by `fullBonus` (0 to 1). Lengths are in world units.
 */
export const WIND = {
  /** Speed bonus (multiplier minus 1) at which the effect is at its strongest. */
  fullBonus: 0.66,
  countWeak: 2,
  countStrong: 7,
  lengthWeak: 10,
  lengthStrong: 28,
  alphaWeak: 0.5,
  alphaStrong: 0.95,
  width: 1.5,
  /** Gap behind the player's centre where a line appears, as a multiple of the body radius. */
  startRadiusFactor: 1,
  /** How far to each side of the player the lines spread, as a multiple of the body radius. */
  spreadRadiusFactor: 1.2,
  /** How far a line travels backwards before it starts over. */
  drift: 14,
  /** Times per second each line starts over. */
  hertz: 2.5,
  /** The thinner end of a swoosh: its length as a share of the line, and how far it curls outwards. */
  tailShare: 0.4,
  tailCurl: 2.5,
  tailAlpha: 0.5,
  /** The lines fade out over this many last seconds of the boost. */
  fadeSeconds: 0.6,
} as const

/** Glow colour of a frenzied Clod (cyan-white, so it is not mistaken for the red hit flash), as rgb. */
export const FRENZY_RGB = { r: 110, g: 230, b: 255 } as const

/**
 * Look of a frenzied Clod: a small fast shake and a pulsing halo. Distances are world units. Each
 * Clod's shake and pulse start at their own phase, so a crowd does not move in step.
 */
export const FRENZY = {
  /** Largest offset of the shake on each axis. */
  shakeDistance: 1.5,
  /** Full shake cycles per second. */
  shakeHertz: 14,
  /** Radius of the halo around the sprite centre. */
  glowRadius: 24,
  /** Halo opacity at its dimmest and brightest; it pulses between them. */
  glowAlphaLow: 0.2,
  glowAlphaHigh: 0.45,
  /** Full pulses per second. */
  glowHertz: 2,
} as const

/** Flash over a Clod that an enemy just hit, as rgb so alpha can fade. */
export const HIT_FLASH_RGB = { r: 255, g: 40, b: 40 } as const

/** Translucent fills for the hitbox debug view (`window.showHitboxes`). */
export const HITBOX = {
  clod: 'rgba(0, 220, 255, 0.35)',
  enemy: 'rgba(255, 60, 60, 0.35)',
  subagent: 'rgba(80, 255, 120, 0.35)',
  whip: 'rgba(255, 0, 255, 0.3)',
  player: 'rgba(255, 255, 255, 0.35)',
} as const

export const LOOK = {
  tile: 32,
  /** Extra wall shown around the floor. */
  wallMargin: 32,
  /** Drawn side of a Clod's 32x32 sprite: one world unit per pixel, like the player and Jayson. */
  clodSize: 32,
  /** A whipped Clod shows its whipped animation for this many seconds after the hit. */
  clodWhippedSeconds: 0.3,
  /** The tier badge sits this far below a Clod's sprite, and is this big. */
  tierBadgeGap: 1,
  tierBadgeWidth: 16,
  tierBadgeHeight: 4,
  /** Sprite height as a multiple of a body radius times two. */
  bodySpriteFactor: 1.6,
  barWidth: 28,
  barHeight: 4,
  barGap: 4,
  enemyBarGap: 3,
  /** Gap from an enemy's health bar, or the label over it, to the bottom of its tooltip. */
  enemyTagGap: 1,
  labelSize: 10,
  whipWidth: 3,
  bobHeight: 1.5,
  bobHertz: 6,
  /** Tooltips show for things this close to the player. */
  tooltipRange: 80,
  /** Gap from the top edge of the drum kit or Jayson to the bottom of the name tooltip. */
  nameTagGap: 4,
  enemyBarWidth: 24,
  enemyBarHeight: 3,
  /** Floating numbers (damage, tokens, progress). Base size; scaled by the value shown. */
  floaterSize: 9,
  /** Opacity of a floating number before it starts to fade, so what is under it shows through. */
  floaterOpacity: 0.7,
  /** Gap above the anchor where a floating number starts. */
  floaterStart: 18,
  floaterShadow: 1,
  /**
   * Size of a floating number relative to its baseline (see `sizeScale`): each doubling
   * of the value adds `floaterScaleStep`, and the size stays within the min and max.
   */
  floaterScaleStep: 0.4,
  floaterScaleMin: 0.5,
  floaterScaleMax: 2.2,
  /**
   * How far each shown value moves the rolling average that sets a number's baseline
   * (see `baseline-tracker.ts`). The average never drops below the fixed baseline.
   */
  floaterBaselineWeight: 0.1,
  /** A critical floating number is this much larger again, on top of its size (see `sizeScale`). */
  floaterCriticalScale: 1.35,
  /** Random delay before a floating number appears, in seconds. */
  floaterDelayMin: 0.05,
  floaterDelayMax: 0.35,
  /** Launch angle is straight up, turned by up to this many radians either way. */
  floaterSpread: 1.1,
  /** Launch speed in world units per second. */
  floaterSpeedMin: 25,
  floaterSpeedMax: 45,
  /** Pull towards the floor, world units per second squared. Makes the path an arc. */
  floaterGravity: 40,
  /** Enemy hit effects (lunge, Clod shake and flash). Each lasts `hitEffectSeconds`. */
  hitEffectSeconds: 0.25,
  /** Peak lunge of an enemy towards its target, world units. */
  hitLungeDistance: 6,
  /** Peak sideways shake of a hit Clod, world units. */
  hitShakeDistance: 2,
  /** Full side-to-side swings of the shake within one hit effect. */
  hitShakeCycles: 3,
  /** Flash opacity at the moment of the hit; fades to 0 over the effect. */
  hitFlashAlpha: 0.6,
  /** Radius of the flash circle drawn over a hit Clod. */
  hitFlashRadius: 20,
  dashLength: 4,
  dashGap: 3,
  outlineThickness: 1,
} as const

/**
 * Screen shake of each hit on a Clod or subagent. Distances are world units.
 * - A normal hit shakes `baseDistance` at whip level 0, and less at higher levels: divided by
 *   `1 + baseDropPerLevel * level`.
 * - A critical hit shakes `baseDistance * (1 + critRisePerLevel * level) * critMultiplier`, and
 *   lasts `seconds * critSecondsMultiplier`: softer, spread over a longer time.
 */
export const WHIP_SHAKE = {
  baseDistance: 0.6,
  baseDropPerLevel: 0.2,
  critRisePerLevel: 0.05,
  /** 1.5 is 25% less than the old 2: a crit shakes 1.5 times the level-0 base. */
  critMultiplier: 1.5,
  /** Seconds one normal kick lasts. */
  seconds: 0.12,
  critSecondsMultiplier: 2,
} as const
