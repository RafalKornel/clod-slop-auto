import { describe, expect, it } from 'vitest'
import { LESSON_IDS, PortProgress, TUTORIAL_OFF, startTutorial } from '../../core'
import type { GameAction, GameEvent, GameState, LessonId, TutorialCard } from '../../core'
import { makeClod, makeDmcaAgent, makeInput, makeState, makeSubagent } from '../testing'
import { DEFAULT_GAME_TUNING } from '../tuning'
import { advanceTutorial, cardAt } from './advance'

const tuning = DEFAULT_GAME_TUNING

function advance(state: GameState, events: readonly GameEvent[] = [], actions: GameAction[] = []) {
  return advanceTutorial(state, state, events, makeInput({ actions }), tuning)
}

function allBut(...lessons: readonly LessonId[]): readonly LessonId[] {
  return LESSON_IDS.filter((lesson) => !lessons.includes(lesson))
}

function on(state: GameState) {
  const { tutorial } = state
  if (tutorial.kind !== 'on') throw new Error('tutorial is off')
  return tutorial
}

function startWaits(pauseSeconds: number) {
  return { dmcaReadySeconds: 0, fleeSeconds: 0, returnSeconds: 0, pauseSeconds }
}

function withCard(state: GameState, seen: readonly LessonId[], card: TutorialCard): GameState {
  const waits = startWaits(0)
  return state.withTutorial({ kind: 'on', seen, card, waits })
}

describe('advanceTutorial', () => {
  it('leaves a game without a tutorial alone', () => {
    const state = makeState({ tutorial: TUTORIAL_OFF })
    expect(advance(state)).toBe(state)
  })

  it('starts the welcome lesson about the first Clod', () => {
    const state = makeState({ tutorial: startTutorial([]) })
    expect(on(advance(state)).card).toMatchObject({
      lesson: 'welcome',
      id: 'welcome-you',
      mode: 'explain',
      number: 1,
      subject: { kind: 'clod', clodId: 'clod-1' },
    })
  })

  it('moves on only when the card on screen is clicked', () => {
    const state = advance(makeState({ tutorial: startTutorial([]) }))
    const stale = advance(state, [], [{ kind: 'tutorial', command: { kind: 'next', step: 'welcome-walk' } }])
    expect(on(stale).card).toMatchObject({ id: 'welcome-you' })
    const next = advance(state, [], [{ kind: 'tutorial', command: { kind: 'next', step: 'welcome-you' } }])
    expect(on(next).card).toMatchObject({ id: 'welcome-walk', mode: 'task' })
  })

  it('marks a lesson seen after its last card', () => {
    const card = cardAt('repel', 1, { kind: 'none' })
    const state = withCard(makeState(), allBut('repel'), card)
    const result = advance(state, [], [{ kind: 'tutorial', command: { kind: 'next', step: 'repel-pushed' } }])
    expect(on(result).card).toEqual({ kind: 'none' })
    expect(on(result).seen).toContain('repel')
  })

  it('leaves a pause of play between one lesson and the next', () => {
    const card = cardAt('repel', 1, { kind: 'none' })
    const state = withCard(makeState(), allBut('repel', 'welcome'), card)
    const closed = advance(state, [], [{ kind: 'tutorial', command: { kind: 'next', step: 'repel-pushed' } }])
    expect(on(closed).waits.pauseSeconds).toBe(tuning.tutorial.lessonPauseSeconds)

    const play = (from: GameState, stepSeconds: number) =>
      advanceTutorial(from, from, [], makeInput({ stepSeconds }), tuning)
    const early = play(closed, tuning.tutorial.lessonPauseSeconds - 1)
    expect(on(early).card).toEqual({ kind: 'none' })
    expect(on(play(early, 1)).card).toMatchObject({ lesson: 'welcome' })
  })

  it('drops a lesson whose subject is gone', () => {
    const card = cardAt('flee', 1, { kind: 'clod', clodId: 'clod-9' })
    const result = advance(withCard(makeState(), [], card))
    expect(on(result).card).toEqual({ kind: 'none' })
    expect(on(result).seen).toContain('flee')
  })

  it('also teaches Jayson with the office upgrade', () => {
    const card = cardAt('office-upgrade', 4, { kind: 'none' })
    const state = withCard(makeState(), allBut('office-upgrade', 'jayson'), card)
    const result = advance(state, [], [{ kind: 'tutorial', command: { kind: 'next', step: 'office-new-desk' } }])
    expect(on(result).seen).toEqual(expect.arrayContaining(['office-upgrade', 'jayson']))
  })

  it('closes a purchase the player can no longer afford, to teach it later', () => {
    const subject = { kind: 'desk', deskId: 'desk-2' } as const
    const state = withCard(makeState({ tokens: 0 }), allBut('buy-clod'), cardAt('buy-clod', 2, subject))
    const result = advance(state)
    expect(on(result).card).toEqual({ kind: 'none' })
    expect(on(result).seen).not.toContain('buy-clod')
  })

  it('starts the frenzy lesson during the pause after another one', () => {
    const clod = makeClod({ frenzy: { kind: 'frenzied', remainingSeconds: 5 } })
    const waits = startWaits(8)
    const state = makeState({
      clods: [clod],
      enemies: [],
      tutorial: { kind: 'on', seen: ['welcome'], card: { kind: 'none' }, waits },
    })
    expect(on(advance(state)).card).toMatchObject({ lesson: 'frenzy' })
  })

  it('holds back the TV, frenzy and subagent lessons while an enemy is in the office', () => {
    const clod = makeClod({ frenzy: { kind: 'frenzied', remainingSeconds: 5 } })
    const subagent = makeSubagent()
    const progress = new PortProgress({ stage: 'it-boots', completion: 0.5, completedStages: [] })
    for (const lesson of ['tv', 'frenzy', 'subagent'] as const) {
      const card = (enemies: readonly ReturnType<typeof makeDmcaAgent>[]) => {
        const tutorial = startTutorial(allBut(lesson))
        const state = makeState({
          tutorial,
          progress,
          enemies,
          clods: [clod],
          subagents: [subagent],
        })
        return on(advance(state)).card
      }
      expect(card([makeDmcaAgent()])).toEqual({ kind: 'none' })
      expect(card([])).toMatchObject({ lesson })
    }
  })

  it('shows the tokens of a defeated enemy where it stood', () => {
    const agent = makeDmcaAgent()
    const tutorial = startTutorial(allBut('enemy-down'))
    const before = makeState({ enemies: [agent], tutorial })
    const after = makeState({ tutorial })
    const kill = (tokensEarned: number) =>
      advanceTutorial(
        after,
        before,
        [{ kind: 'enemy-defeated', enemyId: agent.id, enemyKind: 'troll', tokensEarned }],
        makeInput(),
        tuning,
      )
    expect(on(kill(0)).card).toEqual({ kind: 'none' })
    expect(on(kill(5)).card).toMatchObject({
      lesson: 'enemy-down',
      subject: { kind: 'number', at: agent.position, text: '+5 T' },
    })
  })

  it('walks through the Clod upgrade only once the second phase is under way', () => {
    const tutorial = startTutorial(allBut('upgrade-clod'))
    const at = (completion: number, completedStages: readonly 'it-boots'[]) => {
      const stage = completedStages.length === 0 ? 'it-boots' : 'it-runs'
      const progress = new PortProgress({ stage, completion, completedStages })
      return advance(makeState({ tutorial, progress, tokens: 1_000_000 }))
    }
    expect(on(at(0.5, [])).card).toEqual({ kind: 'none' })
    expect(on(at(0, ['it-boots'])).card).toEqual({ kind: 'none' })
    expect(on(at(0.01, ['it-boots'])).card).toMatchObject({ lesson: 'upgrade-clod' })
  })

  it('holds back the upgrade lessons while an enemy is in the office', () => {
    const progress = new PortProgress({
      stage: 'it-runs',
      completion: 0.5,
      completedStages: ['it-boots'],
    })
    for (const lesson of ['upgrade-clod', 'buy-clod'] as const) {
      const card = (enemies: readonly ReturnType<typeof makeDmcaAgent>[]) => {
        const tutorial = startTutorial(allBut(lesson))
        const state = makeState({ tutorial, progress, tokens: 1_000_000, enemies })
        return on(advance(state)).card
      }
      expect(card([makeDmcaAgent()])).toEqual({ kind: 'none' })
      expect(card([])).toMatchObject({ lesson })
    }
  })

  it('starts the TV lesson at its share of the first stage', () => {
    const at = (completion: number) => {
      const progress = new PortProgress({ stage: 'it-boots', completion, completedStages: [] })
      return on(advance(makeState({ tutorial: startTutorial(allBut('tv')), progress }))).card
    }
    expect(at(0.04)).toEqual({ kind: 'none' })
    expect(at(0.05)).toMatchObject({ id: 'tv-visit' })
  })

  it('explains the first critical hit after its share of the first stage', () => {
    const agent = makeDmcaAgent()
    const hit = (completion: number, critical: boolean) => {
      const progress = new PortProgress({ stage: 'it-boots', completion, completedStages: [] })
      const tutorial = startTutorial(allBut('critical'))
      const state = makeState({ tutorial, progress, enemies: [agent] })
      return on(
        advance(state, [
          { kind: 'enemy-hit', enemyId: agent.id, enemyKind: 'dmca-agent', damage: 20, critical },
        ]),
      ).card
    }
    expect(hit(0.11, true)).toEqual({ kind: 'none' })
    expect(hit(0.12, false)).toEqual({ kind: 'none' })
    expect(hit(0.12, true)).toMatchObject({
      id: 'critical-hits',
      subject: { kind: 'number', at: agent.position, text: '-20!', tone: 'damage' },
    })
  })

  it('starts the troll lesson as soon as a troll is in the office', () => {
    const waits = startWaits(8)
    const state = makeState({
      progress: new PortProgress({ stage: 'it-boots', completion: 0.2, completedStages: [] }),
      tutorial: { kind: 'on', seen: allBut('troll'), card: { kind: 'none' }, waits },
    })
    expect(on(advance(state)).card).toMatchObject({ id: 'troll-arrived' })
  })

  it('starts the DMCA lesson once an agent drains at the TV', () => {
    const tutorial = startTutorial(allBut('dmca'))
    const state = makeState({ tutorial, enemies: [makeDmcaAgent()] })
    expect(on(advance(state)).card).toMatchObject({ id: 'dmca-arrived' })
  })

  it('suggests taking turns once there are two Clods', () => {
    const tutorial = startTutorial(allBut('rotate'))
    const clods = [makeClod(), makeClod({ id: 'clod-2', deskId: 'desk-2' })]
    expect(on(advance(makeState({ tutorial, clods: [makeClod()] }))).card).toEqual({ kind: 'none' })
    expect(on(advance(makeState({ tutorial, clods }))).card).toMatchObject({
      id: 'rotate-clods',
      subject: { kind: 'clod', clodId: 'clod-2' },
    })
  })

  it('lets a Clod run for a while before the lesson on it', () => {
    const position = { x: 150, y: 60 }
    const fleeing = makeClod({
      activity: { kind: 'fleeing', position, heading: 0, secondsUntilTurn: 1 },
    })
    const after = (fleeSeconds: number) => {
      const waits = { ...startWaits(0), fleeSeconds }
      const tutorial = { kind: 'on', seen: allBut('flee'), card: { kind: 'none' }, waits } as const
      return on(advance(makeState({ clods: [fleeing], tutorial }))).card
    }
    expect(after(tuning.tutorial.fleeLessonSeconds - 1)).toEqual({ kind: 'none' })
    expect(after(tuning.tutorial.fleeLessonSeconds)).toMatchObject({ id: 'flee-ran' })
  })

  it('shows the way back once the caught Clod has walked a bit', () => {
    const returning = makeClod({ activity: { kind: 'returning', position: { x: 150, y: 60 } } })
    const after = (returnSeconds: number, seen: readonly LessonId[]) => {
      const waits = { ...startWaits(8), returnSeconds }
      const tutorial = { kind: 'on', seen, card: { kind: 'none' }, waits } as const
      return on(advance(makeState({ clods: [returning], tutorial }))).card
    }
    const due = tuning.tutorial.returnLessonSeconds
    expect(after(0, allBut('flee-return'))).toEqual({ kind: 'none' })
    expect(after(due, allBut('flee-return', 'flee'))).toEqual({ kind: 'none' })
    expect(after(due, allBut('flee-return'))).toMatchObject({ id: 'flee-returning' })
  })

  it('counts a troll defeated before its lesson as learned', () => {
    const state = makeState({ tutorial: startTutorial(['welcome']), clods: [makeClod()] })
    const result = advance(state, [
      { kind: 'enemy-defeated', enemyId: 'enemy-1', enemyKind: 'troll', tokensEarned: 5 },
    ])
    expect(on(result).seen).toContain('troll')
  })
})
