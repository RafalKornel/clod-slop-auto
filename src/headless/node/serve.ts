import process from 'node:process'
import { createInterface } from 'node:readline'
import { setTimeout as sleep } from 'node:timers/promises'
import { decodeLine, handleLine, handleMcpMessage } from '../index'
import type { HeadlessGame } from '../index'

const STEP_MILLISECONDS = 1000 / 60

function inputLines() {
  return createInterface({ input: process.stdin, crlfDelay: Infinity })
}

function write(line: string): void {
  process.stdout.write(`${line}\n`)
}

/** Serves the JSON Lines protocol on stdin and stdout until `quit` or the end of input. */
export async function serveJsonLines(game: HeadlessGame): Promise<void> {
  let realtime = false
  for await (const line of inputLines()) {
    if (line.trim() === '') continue
    const decoded = decodeLine(line)
    if (decoded.kind === 'command' && decoded.command.kind === 'pace') {
      realtime = decoded.command.mode === 'realtime'
    }
    const outputs = handleLine(game, line)
    const started = Date.now()
    let steps = 0
    let next = outputs.next()
    while (!next.done) {
      for (const out of next.value.lines) write(out)
      if (realtime && next.value.stepped) {
        steps += 1
        const ahead = started + steps * STEP_MILLISECONDS - Date.now()
        if (ahead > 0) await sleep(ahead)
      }
      next = outputs.next()
    }
    if (next.value === 'quit') break
  }
}

/** Serves the MCP stdio transport: one JSON-RPC message per line. */
export async function serveMcp(game: HeadlessGame): Promise<void> {
  for await (const line of inputLines()) {
    if (line.trim() === '') continue
    let message: unknown
    try {
      message = JSON.parse(line)
    } catch {
      process.stderr.write('ignored a line that is not JSON\n')
      continue
    }
    const reply = handleMcpMessage(game, message)
    if (reply.kind === 'send') write(JSON.stringify(reply.message))
  }
}
