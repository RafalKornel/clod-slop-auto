import type { TutorialSubject, Vec2 } from '../../core'
import { tutorialStyles } from './tutorial-styles'

type NumberSubject = Extract<TutorialSubject, { kind: 'number' }>

/** The number a card is about, large and glowing, centred on `at` (CSS px). */
export function NumberBadge({
  at,
  subject,
}: {
  readonly at: Vec2
  readonly subject: NumberSubject
}) {
  const tone = subject.tone === 'damage' ? tutorialStyles.damageNumber : {}
  return (
    <div style={{ ...tutorialStyles.number, ...tone, left: at.x, top: at.y }}>{subject.text}</div>
  )
}
