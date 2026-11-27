import process from 'node:process'
import { createNodeGame } from './game'
import { parseOptions } from './options'
import { runPlaytest } from './playtest'
import { serveJsonLines, serveMcp } from './serve'

/** The Node entry: `jsonl` (default), `mcp` or `playtest`. Only protocol lines go to stdout. */
async function main(argv: readonly string[]): Promise<void> {
  const options = parseOptions(argv.slice(2))
  if (options.mode === 'playtest') {
    await runPlaytest(options, argv[1] ?? '')
    return
  }
  const game = createNodeGame(options)
  await (options.mode === 'mcp' ? serveMcp(game) : serveJsonLines(game))
}

main(process.argv).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error)
  process.stdout.write(`${JSON.stringify({ kind: 'error', id: null, message })}\n`)
  process.exitCode = 1
})
