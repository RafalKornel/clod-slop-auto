import type { HeadlessGame } from '../headless-game'
import type { Command } from './command'
import { decodeCommand } from './decode-command'
import { DecodeError, isObject } from './fields'

export type LineOutput = {
  readonly lines: readonly string[]
  /** Whether a simulated step passed, so a real-time runner can wait it out. */
  readonly stepped: boolean
}

type Decoded =
  | { readonly kind: 'command'; readonly id: string | number; readonly command: Command }
  | { readonly kind: 'invalid'; readonly id: string | number | null; readonly message: string }

/** One input line: a JSON object with an `id` and a command. */
export function decodeLine(line: string): Decoded {
  let id: string | number | null = null
  try {
    const parsed: unknown = JSON.parse(line)
    if (!isObject(parsed)) throw new DecodeError('a command must be a JSON object')
    const given = parsed['id']
    if (typeof given !== 'string' && typeof given !== 'number') {
      throw new DecodeError('"id" must be a string or a number')
    }
    id = given
    return { kind: 'command', id: given, command: decodeCommand(parsed) }
  } catch (error) {
    if (!(error instanceof DecodeError) && !(error instanceof SyntaxError)) throw error
    return { kind: 'invalid', id, message: error.message }
  }
}

/** The JSON Lines protocol: one command in, its events and exactly one reply (or error) out. */
export function* handleLine(game: HeadlessGame, line: string): Generator<LineOutput, 'continue' | 'quit'> {
  const decoded = decodeLine(line)
  if (decoded.kind === 'invalid') {
    const { id, message } = decoded
    yield { lines: [JSON.stringify({ kind: 'error', id, message })], stepped: false }
    return 'continue'
  }
  const steps = game.execute(decoded.command)
  let next = steps.next()
  while (!next.done) {
    const { time, notices } = next.value
    const t = Math.round(time * 1000) / 1000
    yield { lines: notices.map((event) => JSON.stringify({ kind: 'event', t, event })), stepped: true }
    next = steps.next()
  }
  yield { lines: [JSON.stringify({ kind: 'reply', id: decoded.id, data: next.value })], stepped: false }
  return decoded.command.kind === 'quit' ? 'quit' : 'continue'
}
