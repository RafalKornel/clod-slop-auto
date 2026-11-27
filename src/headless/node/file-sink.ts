import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { RunSink } from '../index'

function feedbackEntry(record: object): string {
  const time = 't' in record ? String(record.t) : '?'
  const text = 'text' in record ? String(record.text) : ''
  return `## At ${time} s of game time\n\n${text}\n\n`
}

/** A run's logs as files in `directory`: one `.jsonl` per stream, `summary.json` and `feedback.md`. */
export function createFileSink(directory: string): RunSink {
  mkdirSync(directory, { recursive: true })
  return {
    append(stream, records) {
      if (records.length === 0) return
      const lines = records.map((record) => `${JSON.stringify(record)}\n`).join('')
      appendFileSync(join(directory, `${stream}.jsonl`), lines)
      if (stream !== 'feedback') return
      appendFileSync(join(directory, 'feedback.md'), records.map(feedbackEntry).join(''))
    },
    summary(record) {
      writeFileSync(join(directory, 'summary.json'), `${JSON.stringify(record, null, 2)}\n`)
    },
  }
}
