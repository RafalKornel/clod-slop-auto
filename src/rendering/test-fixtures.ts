import { Clod, GameState, Office, PortProgress, Player, Shop, Troll } from '../core'
import type { DrawingSurface, Viewport } from './surface'
import type { MotivationCapacity } from './render-config'

/** Motivation capacity per tier, in points, as the game tunes it. */
export const TEST_CAPACITY: MotivationCapacity = { free: 100, pro: 125, max: 150, ultra: 200 }

/** Small office with one desk, one Clod, one troll. Test data only. */
export function makeState(): GameState {
  return new GameState({
    office: new Office({
      level: 1,
      bounds: { x: 0, y: 0, width: 320, height: 192 },
      entrance: { x: 160, y: 192 },
      desks: [
        {
          id: 'desk-1',
          bounds: { x: 64, y: 32, width: 64, height: 32 },
          seat: { x: 96, y: 80 },
        },
      ],
      deskSpots: [],
      tv: { bounds: { x: 200, y: 8, width: 40, height: 20 } },
      maestroDesk: { bounds: { x: 250, y: 40, width: 48, height: 32 } },
      drumKit: { bounds: { x: 260, y: 140, width: 48, height: 32 } },
    }),
    player: new Player({
      position: { x: 100, y: 120 },
      radius: 12,
      facing: 'down',
      motion: 'still',
      whip: { kind: 'ready' },
      whipLevel: 0,
      repel: { kind: 'none' },
      speedBoost: { kind: 'none' },
    }),
    clods: [
      new Clod({
        progressTick: { seconds: 0, share: 0 },
        id: 'clod-1',
        deskId: 'desk-1',
        tier: 'free',
        motivation: 0.5,
        activity: { kind: 'working' },
        frenzy: { kind: 'calm' },
      }),
    ],
    enemies: [
      new Troll({
        id: 'enemy-1',
        variant: 'eta-guy', level: 1,
        position: { x: 200, y: 100 },
        radius: 12,
        health: 3,
        maxHealth: 3,
        secondsUntilAttack: 0,
        activity: { kind: 'walking', target: { x: 10, y: 10 }, clodId: 'clod-1' },
      }),
    ],
    trollSchedule: { secondsUntilNext: 30 },
    subagents: [],
    recursiveSubagents: false,
    tokens: 0,
    tokenRemainder: 0,
    shop: new Shop({
      clodPrice: 10,
      deskPrice: 30,
      tierUpgradePrices: { free: 20, pro: 40, max: 80 },
      officeUpgrade: { kind: 'locked' },
      whipUpgrade: { kind: 'available', price: 40 },
      unlockedOfficeLevel: 1,
    }),
    progress: new PortProgress({ stage: 'it-boots', completion: 0, completedStages: [] }),
    nextEntityNumber: 2,
  })
}

export type SurfaceCall = { readonly method: string; readonly args: readonly unknown[] }

export type RecordingSurface = DrawingSurface & { readonly calls: SurfaceCall[] }

/** A fake surface that records calls instead of drawing. */
export function makeRecordingSurface(viewport: Viewport): RecordingSurface {
  const calls: SurfaceCall[] = []
  return {
    calls,
    viewport: () => viewport,
    clear: (...args) => calls.push({ method: 'clear', args }),
    fillRect: (...args) => calls.push({ method: 'fillRect', args }),
    fillCircle: (...args) => calls.push({ method: 'fillCircle', args }),
    fillWedge: (...args) => calls.push({ method: 'fillWedge', args }),
    strokeLine: (...args) => calls.push({ method: 'strokeLine', args }),
    fillText: (...args) => calls.push({ method: 'fillText', args }),
  }
}
