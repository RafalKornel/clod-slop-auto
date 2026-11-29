import type { CSSProperties, Ref } from 'react'
import type { TutorialCard, Vec2 } from '../../core'
import { ClaudeIcon } from '../ClaudeIcon'
import { LevelPips } from '../ClaudePanel'
import { CornerPanel } from '../CornerPanel'
import { HUD_LOOKS, hudStyles } from '../hud-styles'
import { sampleLayoutFor, samplesFor } from './tutorial-samples'
import type { Sample, SampleLayout } from './tutorial-samples'
import { tutorialStyles } from './tutorial-styles'
import { TUTORIAL_TEXT } from './tutorial-text'

type Card = Extract<TutorialCard, { kind: 'step' }>

const CARD_WIDTHS: Readonly<Record<SampleLayout, CSSProperties>> = {
  none: tutorialStyles.cardNarrow,
  beside: tutorialStyles.cardWithSide,
  row: tutorialStyles.cardWithRow,
}

function Samples({
  samples,
  style,
}: {
  readonly samples: readonly Sample[]
  readonly style: CSSProperties
}) {
  return (
    <div style={style}>
      {samples.map(({ label, slot }) => (
        <div key={label} style={hudStyles.claudeSlot}>
          <ClaudeIcon slot={slot} />
          <LevelPips level={slot.level} />
          <div style={hudStyles.info}>{label}</div>
        </div>
      ))}
    </div>
  )
}

/**
 * One tutorial card: title and text with sample faces beside them (or in a row below), then the
 * card number and what to press. A card that explains says which key moves on (on touch the Next
 * button is among the touch controls); a task card names the keys or touch control of the action
 * it waits for.
 */
export function TutorialCardView({
  card,
  position,
  cardRef,
  touch,
}: {
  readonly card: Card
  readonly position: Vec2
  readonly cardRef: Ref<HTMLDivElement>
  readonly touch: boolean
}) {
  const text = TUTORIAL_TEXT[card.id]
  const samples = samplesFor(card.id)
  const layout = sampleLayoutFor(card.id)
  const place: CSSProperties = { left: position.x, top: position.y }
  return (
    <div ref={cardRef} style={{ ...tutorialStyles.cardPlace, ...place }}>
      <CornerPanel style={{ ...tutorialStyles.card, ...CARD_WIDTHS[layout] }}>
        <div aria-hidden="true" style={{ ...hudStyles.backing, ...HUD_LOOKS.plain.backing }} />
        <div style={tutorialStyles.content}>
          <div style={tutorialStyles.text}>
            <div style={tutorialStyles.title}>{text.title}</div>
            <div style={tutorialStyles.body}>{text.body}</div>
          </div>
          {layout === 'beside' ? (
            <Samples samples={samples} style={tutorialStyles.samplesBeside} />
          ) : null}
        </div>
        {layout === 'row' ? <Samples samples={samples} style={tutorialStyles.samplesRow} /> : null}
        <div style={tutorialStyles.footer}>
          <span style={hudStyles.info}>{`${card.number} / ${card.count}`}</span>
          {card.mode !== 'explain' ? (
            <span style={hudStyles.keyHint}>{touch ? text.keys.touch : text.keys.keyboard}</span>
          ) : touch ? null : (
            <span style={tutorialStyles.prompt}>Next (E)</span>
          )}
        </div>
      </CornerPanel>
    </div>
  )
}
