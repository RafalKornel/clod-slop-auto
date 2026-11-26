import type { GameState } from '../core'
import type { DrawingSurface, Viewport } from './surface'

/** Small office with one desk, one Clod, one troll. Test data only. */
export function makeState(): GameState {
  return {
    office: {
      bounds: { x: 0, y: 0, width: 320, height: 192 },
      entrance: { x: 160, y: 192 },
      desks: [
        {
          id: 'desk-1',
          bounds: { x: 64, y: 32, width: 64, height: 32 },
          seat: { x: 96, y: 80 },
        },
      ],
    },
    player: {
      position: { x: 100, y: 120 },
      radius: 12,
      facing: 'down',
      motion: 'still',
      whip: { kind: 'ready' },
    },
    clods: [
      {
        id: 'clod-1',
        deskId: 'desk-1',
        motivation: 0.5,
        activity: { kind: 'working' },
      },
    ],
    trolls: [
      {
        id: 'troll-1',
        position: { x: 200, y: 100 },
        radius: 12,
        activity: { kind: 'walking', target: { x: 10, y: 10 } },
      },
    ],
    trollSchedule: { secondsUntilNext: 30 },
    tokens: 0,
    shop: { clodPrice: 10 },
    progress: { stage: 'it-boots', completion: 0 },
    nextEntityNumber: 2,
  }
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
    strokeLine: (...args) => calls.push({ method: 'strokeLine', args }),
    fillText: (...args) => calls.push({ method: 'fillText', args }),
  }
}
