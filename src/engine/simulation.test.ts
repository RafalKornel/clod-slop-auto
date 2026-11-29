import { describe, expect, it } from 'vitest'
import { GameState } from '../core'
import type { GameAction, GameEvent, StepInput, System } from '../core'
import { createOfficeState } from '../scenes'
import { createActionQueue } from './action-queue'
import { createSimulation } from './simulation'
import { createStateStore } from './state-store'

const initial = createOfficeState()

describe('createStateStore', () => {
  it('keeps a stable reference until set, and notifies on change only', () => {
    const store = createStateStore(initial)
    let calls = 0
    const unsubscribe = store.reader.subscribe(() => {
      calls += 1
    })
    expect(store.reader.getState()).toBe(initial)
    store.set(initial)
    expect(calls).toBe(0)
    const next = new GameState({ ...initial, tokens: 5 })
    store.set(next)
    expect(calls).toBe(1)
    expect(store.reader.getState()).toBe(next)
    unsubscribe()
    store.set(new GameState({ ...initial, tokens: 6 }))
    expect(calls).toBe(1)
  })
})

describe('createActionQueue', () => {
  it('delivers each action once', () => {
    const queue = createActionQueue()
    queue.push({ kind: 'interact' })
    expect(queue.drain()).toEqual([{ kind: 'interact' }])
    expect(queue.drain()).toEqual([])
  })
})

describe('createSimulation', () => {
  const event: GameEvent = { kind: 'purchase-rejected', reason: 'desk-occupied' }

  function setup() {
    const inputs: StepInput[] = []
    const system: System = (state, input) => {
      inputs.push(input)
      return { state: state.earn(1), events: [event] }
    }
    const held: GameAction = { kind: 'move', direction: { x: 1, y: 0 } }
    const random = () => 0.25
    const simulation = createSimulation({
      initialState: initial,
      system,
      actionSource: { takeActions: () => [held] },
      random,
    })
    return { simulation, inputs, held, random }
  }

  it('starts with previous equal to current', () => {
    const { simulation } = setup()
    expect(simulation.frame()).toEqual({ previous: initial, current: initial })
  })

  it('steps with input and queued actions, stepSeconds and random', () => {
    const { simulation, inputs, held, random } = setup()
    simulation.dispatch({ kind: 'interact' })
    const events = simulation.step(1 / 60)
    simulation.step(1 / 60)
    expect(events).toEqual([event])
    expect(inputs[0]?.actions).toEqual([held, { kind: 'interact' }])
    expect(inputs[1]?.actions).toEqual([held])
    expect(inputs[0]?.stepSeconds).toBe(1 / 60)
    expect(inputs[0]?.random).toBe(random)
  })

  it('keeps previous and current for interpolation and publishes to the reader', () => {
    const { simulation } = setup()
    let notified = 0
    simulation.reader.subscribe(() => {
      notified += 1
    })
    simulation.step(1 / 60)
    simulation.step(1 / 60)
    const { previous, current } = simulation.frame()
    expect(previous.tokens).toBe(1)
    expect(current.tokens).toBe(2)
    expect(simulation.reader.getState()).toBe(current)
    expect(notified).toBe(2)
  })

  it('replaces the state at once, without a step', () => {
    const { simulation } = setup()
    const next = new GameState({ ...initial, tokens: 42 })
    simulation.replace(next)
    expect(simulation.reader.getState()).toBe(next)
    expect(simulation.frame()).toEqual({ previous: next, current: next })
  })
})
