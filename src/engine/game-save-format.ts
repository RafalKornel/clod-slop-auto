import { STAGE_ORDER, TIER_ORDER } from '../core'
import type { ClodId, StageId, SubscriptionTier } from '../core'

/** Version of the saved shape. A save with any other version is ignored and the game starts fresh. */
export const SAVE_VERSION = 1

/** One Clod. Its desk is kept as an index into `office.desks`, since desk ids are not stable. */
export type SavedClod = {
  readonly id: ClodId
  readonly deskIndex: number
  readonly tier: SubscriptionTier
  readonly motivation: number
}

export type SavedProgress = {
  readonly stage: StageId
  readonly completion: number
  readonly completedStages: readonly StageId[]
}

/** The progress of the game that survives a reload. Enemies, positions and timers are not kept. */
export type SavedGame = {
  readonly version: typeof SAVE_VERSION
  readonly officeLevel: number
  readonly unlockedOfficeLevel: number
  readonly progress: SavedProgress
  readonly whipLevel: number
  readonly tokens: number
  readonly tokenRemainder: number
  readonly clods: readonly SavedClod[]
  readonly nextEntityNumber: number
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null
}

/** A whole number from 0 up. */
function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

/** A number from 0 to 1, both included. */
function isUnitInterval(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= 1
}

/** A token remainder: from 0 up to, not including, 1 (see `GameStateData.tokenRemainder`). */
function isRemainder(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value < 1
}

function isStage(value: unknown): value is StageId {
  return STAGE_ORDER.some((stage) => stage === value)
}

function isTier(value: unknown): value is SubscriptionTier {
  return TIER_ORDER.some((tier) => tier === value)
}

function isClodId(value: unknown): value is ClodId {
  return typeof value === 'string' && /^clod-\d+$/.test(value)
}

function isStageList(value: unknown): value is readonly StageId[] {
  return Array.isArray(value) && value.every(isStage)
}

function toSavedProgress(value: unknown): SavedProgress | null {
  if (!isRecord(value)) return null
  const stage = value['stage']
  const completion = value['completion']
  const completedStages = value['completedStages']
  if (!isStage(stage) || !isUnitInterval(completion) || !isStageList(completedStages)) return null
  return { stage, completion, completedStages }
}

function toSavedClod(value: unknown): SavedClod | null {
  if (!isRecord(value)) return null
  const id = value['id']
  const deskIndex = value['deskIndex']
  const tier = value['tier']
  const motivation = value['motivation']
  if (!isClodId(id) || !isCount(deskIndex) || !isTier(tier) || !isUnitInterval(motivation)) {
    return null
  }
  return { id, deskIndex, tier, motivation }
}

function toSavedClods(value: unknown): readonly SavedClod[] | null {
  if (!Array.isArray(value)) return null
  const items: readonly unknown[] = value
  const clods: SavedClod[] = []
  for (const item of items) {
    const clod = toSavedClod(item)
    if (clod === null) return null
    clods.push(clod)
  }
  return clods
}

/** Reads a parsed value as a save. Anything that does not match the shape gives null. */
export function toSavedGame(value: unknown): SavedGame | null {
  if (!isRecord(value) || value['version'] !== SAVE_VERSION) return null
  const officeLevel = value['officeLevel']
  const unlockedOfficeLevel = value['unlockedOfficeLevel']
  const whipLevel = value['whipLevel']
  const tokens = value['tokens']
  const tokenRemainder = value['tokenRemainder']
  const nextEntityNumber = value['nextEntityNumber']
  if (
    !isCount(officeLevel) ||
    officeLevel < 1 ||
    !isCount(unlockedOfficeLevel) ||
    !isCount(whipLevel) ||
    !isCount(tokens) ||
    !isRemainder(tokenRemainder) ||
    !isCount(nextEntityNumber)
  ) {
    return null
  }
  const progress = toSavedProgress(value['progress'])
  const clods = toSavedClods(value['clods'])
  if (progress === null || clods === null) return null
  return {
    version: SAVE_VERSION,
    officeLevel,
    unlockedOfficeLevel,
    progress,
    whipLevel,
    tokens,
    tokenRemainder,
    clods,
    nextEntityNumber,
  }
}

/** The save stored as `stored` (the text from storage), or null if there is none or it cannot be read. */
export function parseSavedGame(stored: string | null): SavedGame | null {
  if (stored === null) return null
  let value: unknown
  try {
    value = JSON.parse(stored)
  } catch {
    return null
  }
  return toSavedGame(value)
}
