import { execFileSync, spawn } from 'node:child_process'
import { createWriteStream, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import process from 'node:process'
import { createInterface } from 'node:readline'
import { KEEP_PLAYING_PROMPT, REPORT_PROMPT, SERVER_NAME, TOOLS, playerPrompt } from '../index'
import type { Options } from './options'

/** Times in a row the agent may stop without playing on before the run is given up. */
const MAX_IDLE_NUDGES = 3

const SYSTEM_PROMPT = 'You are a game playtester. You act only through the tools you are given.'

function commit(): string {
  try {
    return execFileSync('git', ['describe', '--always', '--dirty'], { encoding: 'utf8' }).trim()
  } catch {
    return 'unknown'
  }
}

function writeJson(path: string, value: object): void {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)
}

type Progress = { readonly running: boolean; readonly actions: number; readonly time: number }

/** How far the game server says the run has got. */
function progressOf(directory: string): Progress {
  const path = join(directory, 'summary.json')
  if (!existsSync(path)) return { running: true, actions: 0, time: 0 }
  const summary: unknown = JSON.parse(readFileSync(path, 'utf8'))
  if (typeof summary !== 'object' || summary === null || !('status' in summary)) {
    throw new Error('summary.json is malformed')
  }
  const final = 'final' in summary ? summary.final : null
  return {
    running: summary.status === 'running',
    actions: 'actions' in summary ? Number(summary.actions) : 0,
    time: typeof final === 'object' && final !== null && 't' in final ? Number(final.t) : 0,
  }
}

function userMessage(text: string): string {
  const message = { role: 'user', content: [{ type: 'text', text }] }
  return `${JSON.stringify({ type: 'user', message })}\n`
}

function agentArguments(options: Options, mcpConfig: string): string[] {
  return [
    '--print',
    '--model', options.model,
    '--system-prompt', SYSTEM_PROMPT,
    // No built-in tools, no project or user settings: only the game.
    '--tools', '',
    '--mcp-config', mcpConfig,
    '--strict-mcp-config',
    '--allowedTools', TOOLS.map((tool) => `mcp__${SERVER_NAME}__${tool.name}`).join(','),
    '--setting-sources', '',
    '--disable-slash-commands',
    '--no-session-persistence',
    '--input-format', 'stream-json',
    '--output-format', 'stream-json',
    '--verbose',
    ...(options.budgetUsd > 0 ? ['--max-budget-usd', String(options.budgetUsd)] : []),
  ]
}

/**
 * Starts a headless Claude session that has only the game's MCP tools, and lets it play one run.
 * Everything lands in one directory: the game's logs, the agent's feedback and its transcript.
 */
export async function runPlaytest(options: Options, entry: string): Promise<void> {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  const directory = resolve(
    options.out === '' ? join('playtests', `${stamp}-${options.model}-seed${options.seed}`) : options.out,
  )
  if (existsSync(join(directory, 'summary.json'))) throw new Error(`${directory} already holds a run`)
  mkdirSync(directory, { recursive: true })

  const prompt = playerPrompt(options.minutes * 60)
  const mcpConfig = join(directory, 'mcp.json')
  const server = {
    command: process.execPath,
    args: [
      resolve(entry),
      'mcp',
      `--seed=${options.seed}`,
      `--minutes=${options.minutes}`,
      `--out=${directory}`,
    ],
  }
  writeJson(mcpConfig, { mcpServers: { [SERVER_NAME]: server } })
  const run = {
    model: options.model,
    seed: options.seed,
    minutes: options.minutes,
    commit: commit(),
    startedAt: new Date().toISOString(),
    prompt,
  }
  writeJson(join(directory, 'run.json'), run)
  process.stderr.write(`Playtest in ${directory}\n`)

  const agent = spawn('claude', agentArguments(options, mcpConfig), {
    // An empty directory and no memory files, so the project's instructions do not reach the player.
    cwd: mkdtempSync(join(tmpdir(), 'port-studio-player-')),
    env: { ...process.env, CLAUDE_CODE_DISABLE_CLAUDE_MDS: '1', CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1' },
    stdio: ['pipe', 'pipe', 'pipe'],
  })
  const transcript = createWriteStream(join(directory, 'transcript.jsonl'))
  agent.stderr.pipe(createWriteStream(join(directory, 'stderr.log')))
  const exit = new Promise<number>((done, failed) => {
    agent.on('error', failed)
    agent.on('close', (code) => done(code ?? 1))
  })
  // A dead agent is reported by its exit code, not by a failed write to it.
  agent.stdin.on('error', () => {})
  agent.stdin.write(userMessage(prompt))

  let idleNudges = 0
  let actionsAtNudge = -1
  let askedForReport = false
  let result = ''
  for await (const line of createInterface({ input: agent.stdout, crlfDelay: Infinity })) {
    transcript.write(`${line}\n`)
    if (!line.includes('"type":"result"')) continue
    result = line
    // The agent ended its turn: nudge it on until the run is over and reported.
    const progress = progressOf(directory)
    process.stderr.write(`Agent paused at ${progress.time} s of game time, ${progress.actions} commands\n`)
    if (progress.running) {
      idleNudges = progress.actions === actionsAtNudge ? idleNudges + 1 : 0
      actionsAtNudge = progress.actions
      if (idleNudges < MAX_IDLE_NUDGES) agent.stdin.write(userMessage(KEEP_PLAYING_PROMPT))
      else agent.stdin.end()
    } else if (!existsSync(join(directory, 'feedback.md')) && !askedForReport) {
      askedForReport = true
      agent.stdin.write(userMessage(REPORT_PROMPT))
    } else {
      agent.stdin.end()
    }
  }
  const exitCode = await exit
  transcript.end()

  const progress = progressOf(directory)
  const agentResult: unknown = result === '' ? null : JSON.parse(result)
  writeJson(join(directory, 'run.json'), {
    ...run,
    endedAt: new Date().toISOString(),
    agentExitCode: exitCode,
    runFinished: !progress.running,
    gameSeconds: progress.time,
    commands: progress.actions,
    // The agent's last result line: its closing text, turns, token usage and cost.
    agentResult,
  })
  process.stderr.write(`Done: ${progress.time} s of game time, ${progress.actions} commands. Logs in ${directory}\n`)
  if (exitCode !== 0 || progress.running) {
    process.stderr.write(`The run did not finish (agent exit code ${exitCode}). See stderr.log and transcript.jsonl.\n`)
    process.exitCode = 1
  }
}
