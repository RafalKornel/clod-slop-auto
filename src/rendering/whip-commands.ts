import type { ChargeBuild, Charging, Player, Spin, Swing, Vec2, WhipLook } from '../core'
import type { DrawCommand } from './draw-command'
import type { WhipTimings } from './render-config'
import { spinSweepCommands, sweepCommands } from './sweep'
import { chargeRope, lashRope, lashTip, spinRope, spinTipAngle } from './whip-rope'
import type { Rope } from './whip-rope'
import { glowColor, whipStyle } from './whip-style'
import type { WhipStyle } from './whip-style'

/** Lash progress between two tip trail samples. */
const TRAIL_STEP = 0.035
/** The tip trail is drawn until this lash progress, then the whip is just recoiling. */
const TRAIL_UNTIL = 0.8
/** Share of a lash the crack spark lasts after the snap. */
const SPARK_SPAN = 0.22
/** Extra width of the dark edge around the rope. */
const OUTLINE = 1.4
/** Coil reach while charging, as a multiple of the player's radius. */
const COIL_REACH = 2.6
/** Charge ring radii, as multiples of the player's radius. */
const RING_INNER = 1.7
const RING_OUTER = 2.1
const TOP = -Math.PI / 2
const TURN = Math.PI * 2

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t
}

/** The rope as tapered segments: a dark edge pass first, then the fill, hand thick and tip thin. */
export function ropeCommands(rope: Rope, style: WhipStyle): readonly DrawCommand[] {
  const outline: DrawCommand[] = []
  const fill: DrawCommand[] = []
  const segments = rope.length - 1
  for (let index = 0; index < segments; index += 1) {
    const from = rope[index]
    const to = rope[index + 1]
    if (from === undefined || to === undefined) continue
    const width = lerp(style.handWidth, style.tipWidth, index / Math.max(1, segments - 1))
    outline.push({ kind: 'line', from, to, width: width + OUTLINE, color: style.outline })
    fill.push({ kind: 'line', from, to, width, color: style.rope })
  }
  return [...outline, ...fill]
}

/** A fading smear along the path the tip just travelled, brightest at the tip. */
function trailCommands(points: readonly Vec2[], style: WhipStyle, fade: number): readonly DrawCommand[] {
  const commands: DrawCommand[] = []
  for (let index = 0; index < points.length - 1; index += 1) {
    const newer = points[index]
    const older = points[index + 1]
    if (newer === undefined || older === undefined) continue
    const share = 1 - index / Math.max(1, points.length - 1)
    commands.push({
      kind: 'line',
      from: newer,
      to: older,
      width: 1 + 2.5 * share,
      color: glowColor(style, fade * 0.75 * share),
    })
  }
  return commands
}

/** The crack: a burst of rays and a white flash at the tip, `t` from 0 (the snap) to 1 (gone). */
export function sparkCommands(tip: Vec2, style: WhipStyle, t: number, size: number): readonly DrawCommand[] {
  if (t < 0 || t >= 1) return []
  const commands: DrawCommand[] = []
  const inner = size * (1 + 2 * t)
  const outer = size * (2.5 + 5 * t)
  for (let ray = 0; ray < style.sparkRays; ray += 1) {
    const angle = (TURN * ray) / style.sparkRays + t * 0.6
    const along = { x: Math.cos(angle), y: Math.sin(angle) }
    commands.push({
      kind: 'line',
      from: { x: tip.x + along.x * inner, y: tip.y + along.y * inner },
      to: { x: tip.x + along.x * outer, y: tip.y + along.y * outer },
      width: 1.2 * (1 - t) + 0.4,
      color: glowColor(style, 1 - t),
    })
  }
  commands.push({ kind: 'circle', center: tip, radius: size * 1.6 * (1 - t), color: `rgba(255, 255, 255, ${(1 - t).toFixed(3)})` })
  return commands
}

function lashCommands(origin: Vec2, swing: Swing, style: WhipStyle, timings: WhipTimings): readonly DrawCommand[] {
  const trail: Vec2[] = []
  if (swing.progress < TRAIL_UNTIL) {
    for (let sample = 0; sample <= style.trailSamples; sample += 1) {
      const at = swing.progress - sample * TRAIL_STEP
      if (at < 0) break
      trail.push(lashTip(origin, swing, at))
    }
  }
  const fade = 1 - swing.progress / TRAIL_UNTIL
  const spark = (swing.progress - timings.snapProgress) / SPARK_SPAN
  return [
    ...trailCommands(trail, style, fade),
    ...ropeCommands(lashRope(origin, swing), style),
    ...sparkCommands(lashTip(origin, swing, swing.progress), style, spark, 1.6),
  ]
}

/** Arc pieces behind a spin's tip, brightest at the tip: the circle the whip is cutting. */
function spinTrailCommands(origin: Vec2, spin: Spin, style: WhipStyle): readonly DrawCommand[] {
  const lead = spinTipAngle(spin, spin.progress)
  const fade = spin.progress < 0.75 ? 1 : Math.max(0, (1 - spin.progress) / 0.25)
  const span = spin.power === 'overcharged' ? 2.6 : 1.8
  const pieces = 8
  const commands: DrawCommand[] = []
  for (let index = 0; index < pieces; index += 1) {
    const share = (index + 1) / pieces
    commands.push({
      kind: 'ring',
      center: origin,
      radius: spin.range * 0.96,
      startAngle: lead - span + (span * index) / pieces,
      endAngle: lead - span + (span * (index + 1)) / pieces,
      width: 1 + 3 * share,
      color: glowColor(style, fade * 0.8 * share),
    })
  }
  return commands
}

/** The long charge's release: a ring of force that shoots out past the spin's reach and fades. */
function shockwaveCommands(origin: Vec2, spin: Spin, style: WhipStyle): readonly DrawCommand[] {
  const span = 0.35
  if (spin.power !== 'overcharged' || spin.progress >= span) return []
  const t = spin.progress / span
  return [
    {
      kind: 'ring',
      center: origin,
      radius: spin.range * (0.3 + 0.9 * t),
      startAngle: 0,
      endAngle: TURN,
      width: 4 * (1 - t) + 0.5,
      color: glowColor(style, 1 - t),
    },
  ]
}

function spinCommands(origin: Vec2, spin: Spin, style: WhipStyle): readonly DrawCommand[] {
  return [
    ...shockwaveCommands(origin, spin, style),
    ...spinTrailCommands(origin, spin, style),
    ...ropeCommands(spinRope(origin, spin), style),
  ]
}

/** A ring that fills clockwise from the top as `share` goes from 0 to 1, over a faint full ring. */
function meter(center: Vec2, radius: number, share: number, color: string, back: string): readonly DrawCommand[] {
  const full = Math.min(Math.max(share, 0), 1)
  const commands: DrawCommand[] = [
    { kind: 'ring', center, radius, startAngle: 0, endAngle: TURN, width: 1.2, color: back },
  ]
  if (full > 0) {
    commands.push({ kind: 'ring', center, radius, startAngle: TOP, endAngle: TOP + TURN * full, width: 1.6, color })
  }
  return commands
}

/** The hold-time share at whip `level`, clamped to the table. A missing row counts as no change. */
function holdScaleAt(level: number, timings: WhipTimings): number {
  const last = timings.holdScaleByLevel.length - 1
  return timings.holdScaleByLevel[Math.min(Math.max(level, 0), last)] ?? 1
}

/**
 * The charge's meter: a ring around the Maestro that fills up to the spin. Once the spin is ready the ring pulses; with the long charge unlocked a second, hotter ring fills
 * on the outside.
 */
function chargeRingCommands(
  player: Player,
  charge: ChargeBuild,
  style: WhipStyle,
  timings: WhipTimings,
): readonly DrawCommand[] {
  const origin = player.position
  const radius = player.radius
  const pulse = 0.65 + 0.35 * Math.sin(charge.seconds * 22)
  const scale = holdScaleAt(player.whipLevel, timings)
  const chargedSeconds = timings.chargedSeconds * scale
  const overchargedSeconds = timings.overchargedSeconds * scale
  const inner = charge.level === 'none' ? charge.seconds / chargedSeconds : 1
  const commands: DrawCommand[] = [
    ...meter(
      origin,
      radius * RING_INNER,
      inner,
      glowColor(style, charge.level === 'none' ? 0.85 : pulse),
      glowColor(style, 0.2),
    ),
  ]
  if (player.whipLevel >= timings.overchargeUnlockLevel && charge.level !== 'none') {
    const outer = (charge.seconds - chargedSeconds) / (overchargedSeconds - chargedSeconds)
    const hot = charge.level === 'overcharged' ? pulse : 0.9
    commands.push(
      ...meter(origin, radius * RING_OUTER, outer, `rgba(255, 70, 40, ${hot.toFixed(3)})`, 'rgba(255, 70, 40, 0.2)'),
    )
  }
  return commands
}

/** A charge with no lash running: the meter, and the whip twirling overhead. */
export function chargeCommands(
  player: Player,
  charge: Charging,
  style: WhipStyle,
  timings: WhipTimings,
): readonly DrawCommand[] {
  const rope = chargeRope(player.position, charge, player.radius * COIL_REACH)
  return [...chargeRingCommands(player, charge, style, timings), ...ropeCommands(rope, style)]
}

/**
 * Everything drawn for the whip right now, in the look picked in the whip lab: the rope (#17), the
 * old sweep wedge, or both. The charge is drawn the same in every look; during a lash only its meter
 * is, as the rope is busy.
 */
export function whipCommands(player: Player, look: WhipLook, timings: WhipTimings): readonly DrawCommand[] {
  const { whip, position } = player
  const style = whipStyle(player.whipLevel)
  const rope = look !== 'sweep'
  const sweep = look !== 'rope'
  switch (whip.kind) {
    case 'ready':
      return []
    case 'swinging':
      return [
        ...(sweep ? sweepCommands(position, whip) : []),
        ...(rope ? lashCommands(position, whip, style, timings) : []),
        ...(whip.charge.kind === 'building' ? chargeRingCommands(player, whip.charge, style, timings) : []),
      ]
    case 'charging':
      return chargeCommands(player, whip, style, timings)
    case 'spinning':
      return [
        ...(sweep ? spinSweepCommands(position, whip, spinTipAngle(whip, whip.progress)) : []),
        ...(rope ? spinCommands(position, whip, style) : []),
      ]
  }
}
