import type { ClodId, EnemyId, SubagentId, Vec2 } from '../core'
import type { DrawCommand } from './draw-command'
import { CLOD_HIT_SECONDS } from './hit-effect'

/** How hard a whip hit lands, for its spark, knock and screen shake. */
export type ImpactWeight = 'light' | 'heavy' | 'huge'

/** What a whip hit landed on, so its figure can be knocked back. */
export type ImpactTarget =
  | { readonly kind: 'clod'; readonly clodId: ClodId }
  | { readonly kind: 'enemy'; readonly enemyId: EnemyId }
  | { readonly kind: 'subagent'; readonly subagentId: SubagentId }
  /** A spin's release: nothing is knocked, but the screen shakes. */
  | { readonly kind: 'none' }

/** One whip hit's visual reaction. Positions are world units. */
export type Impact = {
  readonly at: Vec2
  /** Unit vector from the player towards the target: the way it is knocked. Zero if unknown. */
  readonly direction: Vec2
  readonly target: ImpactTarget
  readonly weight: ImpactWeight
  /** Clock seconds when the hit happened. */
  readonly startedAt: number
}

type WeightLook = {
  /** Seconds the spark and knock last. */
  readonly seconds: number
  /** Spark size and rays. */
  readonly size: number
  readonly rays: number
  /** Peak knock of the target's figure, world units. */
  readonly knock: number
  /** Peak screen shake, world units, and how long it lasts. */
  readonly shake: number
  readonly shakeSeconds: number
}

export const IMPACT_LOOK: Readonly<Record<ImpactWeight, WeightLook>> = {
  light: { seconds: 0.16, size: 2, rays: 4, knock: 2, shake: 0, shakeSeconds: 0 },
  heavy: { seconds: 0.22, size: 3, rays: 6, knock: 5, shake: 1.8, shakeSeconds: 0.18 },
  huge: { seconds: 0.3, size: 4.5, rays: 8, knock: 8, shake: 1.95, shakeSeconds: 0.32 },
}

/** Seconds after which an impact does nothing any more. */
export function impactLifetime(impact: Impact): number {
  const look = IMPACT_LOOK[impact.weight]
  // A Clod's whipped animation outlasts the spark and knock.
  const reaction = impact.target.kind === 'clod' ? CLOD_HIT_SECONDS : 0
  return Math.max(look.seconds, look.shakeSeconds, reaction)
}

const NO_OFFSET: Vec2 = { x: 0, y: 0 }

function sameTarget(a: ImpactTarget, b: ImpactTarget): boolean {
  switch (a.kind) {
    case 'clod':
      return b.kind === 'clod' && b.clodId === a.clodId
    case 'enemy':
      return b.kind === 'enemy' && b.enemyId === a.enemyId
    case 'subagent':
      return b.kind === 'subagent' && b.subagentId === a.subagentId
    case 'none':
      return false
  }
}

/**
 * How far a target's figure is knocked at `time`: snapped out along the hit's direction at once,
 * then eased back. The latest running impact on the target wins. Zero when none is running.
 */
export function knockOffset(impacts: readonly Impact[], target: ImpactTarget, time: number): Vec2 {
  let latest: Impact | null = null
  for (const impact of impacts) {
    if (!sameTarget(impact.target, target)) continue
    const age = time - impact.startedAt
    if (age < 0 || age >= IMPACT_LOOK[impact.weight].seconds) continue
    if (latest === null || impact.startedAt > latest.startedAt) latest = impact
  }
  if (latest === null) return NO_OFFSET
  const look = IMPACT_LOOK[latest.weight]
  const t = (time - latest.startedAt) / look.seconds
  const amount = look.knock * (1 - t) * (1 - t)
  return { x: latest.direction.x * amount, y: latest.direction.y * amount }
}

/** Seconds since the latest whip hit on `target` less than `seconds` before `time`, or null if there is none. */
export function struckAge(impacts: readonly Impact[], target: ImpactTarget, time: number, seconds: number): number | null {
  let latest: number | null = null
  for (const impact of impacts) {
    if (!sameTarget(impact.target, target)) continue
    const age = time - impact.startedAt
    if (age >= 0 && age < seconds && (latest === null || age < latest)) latest = age
  }
  return latest
}

/**
 * Camera shake at `time`, in world units: the running impacts' shakes added up, each dying out.
 * Only a spin's release shakes here; hits on Clods, subagents and enemies shake through the whip
 * kicks (`whip-shake.ts`), so every hit feels the same.
 */
export function cameraShake(impacts: readonly Impact[], time: number): Vec2 {
  let x = 0
  let y = 0
  for (const impact of impacts) {
    if (impact.target.kind !== 'none') continue
    const look = IMPACT_LOOK[impact.weight]
    const age = time - impact.startedAt
    if (look.shake <= 0 || age < 0 || age >= look.shakeSeconds) continue
    const t = age / look.shakeSeconds
    const amount = look.shake * (1 - t) * (1 - t)
    x += Math.sin(age * 71 + impact.startedAt) * amount
    y += Math.cos(age * 53 + impact.startedAt) * amount
  }
  return { x, y }
}

/** The bursts of the running impacts: white rays flying out from each hit and fading. */
export function impactCommands(impacts: readonly Impact[], time: number): readonly DrawCommand[] {
  const commands: DrawCommand[] = []
  for (const impact of impacts) {
    if (impact.target.kind === 'none') continue
    const look = IMPACT_LOOK[impact.weight]
    const t = (time - impact.startedAt) / look.seconds
    if (t < 0 || t >= 1) continue
    const alpha = (1 - t).toFixed(3)
    const base = Math.atan2(impact.direction.y, impact.direction.x)
    for (let ray = 0; ray < look.rays; ray += 1) {
      const angle = base + (Math.PI * 2 * ray) / look.rays
      const inner = look.size * (0.5 + 2 * t)
      const outer = look.size * (1.5 + 4 * t)
      commands.push({
        kind: 'line',
        from: { x: impact.at.x + Math.cos(angle) * inner, y: impact.at.y + Math.sin(angle) * inner },
        to: { x: impact.at.x + Math.cos(angle) * outer, y: impact.at.y + Math.sin(angle) * outer },
        width: 1.4 * (1 - t) + 0.3,
        color: `rgba(255, 255, 255, ${alpha})`,
      })
    }
    if (t < 0.4) {
      commands.push({
        kind: 'circle',
        center: impact.at,
        radius: look.size * 1.3 * (1 - t / 0.4),
        color: `rgba(255, 255, 230, ${(0.9 * (1 - t / 0.4)).toFixed(3)})`,
      })
    }
  }
  return commands
}
