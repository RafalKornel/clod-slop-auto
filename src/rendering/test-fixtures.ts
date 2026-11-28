import { APARTMENT_HOUSE, Clod, DEFAULT_WHIP_LAB, DmcaAgent, GameState, Office, Player, PortProgress, Shop, Subagent, Troll } from '../core'
import type { DmcaAgentData, SubagentData } from '../core'
import type { DrawingSurface, Viewport } from './surface'
import type { MotivationCapacity, RenderConfig, SubagentLimits } from './render-config'

/** Motivation capacity per tier, in points, as the game tunes it. */
export const TEST_CAPACITY: MotivationCapacity = {
  free: 100,
  pro: 125,
  max: 150,
  ultra: 200,
  mythical: 225,
  agi: 250,
}

export const TEST_SUBAGENT_LIMITS: SubagentLimits = {
  free: { haiku: 1, sonnet: 0, opus: 0, fable: 0 },
  pro: { haiku: 3, sonnet: 1, opus: 0, fable: 0 },
  max: { haiku: 6, sonnet: 3, opus: 1, fable: 0 },
  ultra: { haiku: 12, sonnet: 6, opus: 2, fable: 1 },
  mythical: { haiku: 12, sonnet: 6, opus: 2, fable: 1 },
  agi: { haiku: 12, sonnet: 6, opus: 2, fable: 1 },
}

const TROLL_BOX = { width: 36, height: 36 }
const DMCA_BOX = { width: 38, height: 38 }

export const TEST_CONFIG: RenderConfig = {
  interactionRange: 48,
  hitBoxes: {
    clod: { width: 40, height: 40 },
    subagent: {
      haiku: { width: 12, height: 12 },
      sonnet: { width: 16, height: 16 },
      opus: { width: 20, height: 20 },
      fable: { width: 24, height: 24 },
    },
    enemy: {
      troll: { 1: TROLL_BOX, 2: TROLL_BOX, 3: TROLL_BOX, 4: TROLL_BOX },
      dmcaAgent: { 1: DMCA_BOX, 2: DMCA_BOX, 3: DMCA_BOX, 4: DMCA_BOX },
    },
  },
  motivationCapacity: TEST_CAPACITY,
  subagentLimits: TEST_SUBAGENT_LIMITS,
  subagentsLimited: true,
  whip: { snapProgress: 0.4, chargedSeconds: 0.45, overchargedSeconds: 1.3, overchargeUnlockLevel: 4 },
}

/** A Haiku of `clod-1` with some life left. */
export function makeSubagent(changes: Partial<SubagentData> = {}): Subagent {
  return new Subagent({
    id: 'subagent-1',
    ownerId: 'clod-1',
    model: 'haiku',
    position: { x: 150, y: 100 },
    target: { x: 150, y: 100 },
    remainingSeconds: 3,
    ...changes,
  })
}

/** A DMCA agent standing at the TV of `makeState`. */
export function makeDmcaAgent(changes: Partial<DmcaAgentData> = {}): DmcaAgent {
  return new DmcaAgent({
    id: 'enemy-2',
    position: { x: 260, y: 40 },
    radius: 11,
    level: 1,
    health: 3,
    maxHealth: 3,
    secondsUntilAttack: 0,
    push: { kind: 'none' },
    activity: { kind: 'at-tv' },
    stealTick: { seconds: 0, share: 0 },
    ...changes,
  })
}

/** Small office with one desk, one Clod, one troll. Test data only. */
export function makeState(): GameState {
  return new GameState({
    office: new Office({
      level: 1,
      bounds: { x: 0, y: 0, width: 320, height: 192 },
      lockedRooms: [],
      house: APARTMENT_HOUSE,
      entrances: [{ at: { x: 160, y: 192 }, area: { x: 0, y: 0, width: 320, height: 192 } }],
      desks: [
        {
          id: 'desk-1',
          bounds: { x: 64, y: 32, width: 64, height: 32 },
          seat: { x: 96, y: 80 },
        },
      ],
      deskSpots: [],
      tv: { bounds: { x: 200, y: 8, width: 40, height: 20 } },
      jayson: { bounds: { x: 250, y: 40, width: 32, height: 32 } },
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
        push: { kind: 'none' },
        activity: { kind: 'walking', target: { x: 10, y: 10 }, clodId: 'clod-1' },
      }),
    ],
    trollSchedule: { secondsUntilNext: 30 },
    dmcaSchedule: { secondsUntilNext: 30 },
    subagents: [],
    officeTick: { seconds: 0, share: 0 },
    recursiveSubagents: false,
    whipLab: DEFAULT_WHIP_LAB,
    tokens: 0,
    tokenRemainder: 0,
    shop: new Shop({
      clodPrice: 10,
      deskPrice: 30,
      tierUpgradePrices: { free: 20, pro: 40, max: 80, ultra: 160, mythical: 320 },
      officeUpgrade: { kind: 'locked' },
      whipUpgrade: { kind: 'available', price: 40, unlocks: 'none' },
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
    setAlpha: (...args) => calls.push({ method: 'setAlpha', args }),
    fillCircle: (...args) => calls.push({ method: 'fillCircle', args }),
    fillWedge: (...args) => calls.push({ method: 'fillWedge', args }),
    strokeLine: (...args) => calls.push({ method: 'strokeLine', args }),
    strokeArc: (...args) => calls.push({ method: 'strokeArc', args }),
    drawPixelImage: (...args) => calls.push({ method: 'drawPixelImage', args }),
    drawPixelImagePart: (...args) => calls.push({ method: 'drawPixelImagePart', args }),
    drawPixelSilhouette: (...args) => calls.push({ method: 'drawPixelSilhouette', args }),
    drawRotated: (x, y, angle, draw) => {
      calls.push({ method: 'drawRotated', args: [x, y, angle] })
      draw()
    },
    fillText: (...args) => calls.push({ method: 'fillText', args }),
  }
}
