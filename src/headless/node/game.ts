import { createOfficeScene } from '../../scenes'
import { NO_SINK, createHeadlessGame } from '../index'
import type { HeadlessGame } from '../index'
import { createFileSink } from './file-sink'
import type { Options } from './options'

export function createNodeGame(options: Options): HeadlessGame {
  return createHeadlessGame({
    createScene: createOfficeScene,
    seed: options.seed,
    limit:
      options.minutes === 0 ? { kind: 'unlimited' } : { kind: 'limited', seconds: options.minutes * 60 },
    sink: options.out === '' ? NO_SINK : createFileSink(options.out),
    now: () => new Date().toISOString(),
  })
}
