import { useEffect } from 'react'
import type {
  ActionSink,
  IncomeMultiplier,
  MenuControl,
  ProgressRate,
  StateReader,
  TierRates,
  WorldToScreen,
} from '../core'
import { MenuLayer, useMenuState } from './menu'
import { TutorialOverlay } from './tutorial/TutorialOverlay'
import { ActionButton } from './ActionButton'
import { ClaudePanel } from './ClaudePanel'
import { CornerPanel } from './CornerPanel'
import { DebugMenu } from './DebugMenu'
import { LockedRow } from './LockedRow'
import { PhaseNotice } from './PhaseNotice'
import { UpgradeNotices } from './UpgradeNotices'
import { phaseTitle } from './phase-title'
import { deriveUpgradeNotices } from './upgrade-notices-model'
import { usePhaseNotice } from './use-phase-notice'
import { ProgressLine } from './ProgressLine'
import { StealHud } from './StealHud'
import { TokensHud } from './TokensHud'
import { TvPanel } from './TvPanel'
import type { HitInterval } from './claude-hurt'
import { deriveClaudePanel } from './claude-panel-model'
import { HUD_LOOKS, hudStyles } from './hud-styles'
import type { HudStyle } from './hud-styles'
import { derivePrompt } from './prompt-model'
import type { OfficeRow, PromptView } from './prompt-model'
import { deriveSteal } from './steal-model'
import { deriveStatus } from './status-model'
import { deriveTv } from './tv-model'
import { useDebugMenu } from './use-debug-menu'
import { useGameState } from './use-game-state'
import { useHudStyle } from './use-hud-style'
import type { GameState } from '../core'
import { SoftBacking } from './touch/SoftBacking'
import { TouchControls } from './touch/TouchControls'
import { deriveInteractButton } from './touch/interact-button-model'
import { deriveZoom } from './touch/layout-model'
import type { HudZoom } from './touch/layout-model'
import { TOUCH_HUD_STYLE, touchLayoutStyles } from './touch/touch-layout-styles'
import { touchStyles } from './touch/touch-styles'
import type { TouchSink } from './touch/touch-sink'
import { useLayout } from './touch/use-layout'
import { useTutorialNext } from './tutorial/use-tutorial-next'

export type HudProps = {
  readonly reader: StateReader
  readonly dispatch: ActionSink
  /** The title and pause menus, and the sound setting. */
  readonly menu: MenuControl
  /** Where the on-screen controls send input. */
  readonly touch: TouchSink
  /** Called with the camera zoom the layout wants, when it changes. */
  readonly onZoomChange: (zoom: HudZoom) => void
  /** How close the player must be to use something. Same value `game` uses. */
  readonly interactionRange: number
  /** How far the whip reaches a Clod now. Same reach as the whip's auto-target in `game`. */
  readonly clodReach: (state: GameState) => number
  /** Seconds between an enemy's hits on a Clod. Same value `game` hits with. */
  readonly hitInterval: HitInterval
  /** Tokens per second of a working Clod, per tier, before multipliers. Same values `game` pays with. */
  readonly tokenRates: TierRates
  /** Multiplier on all income. Same function `game` pays with. */
  readonly incomeMultiplier: IncomeMultiplier
  /** Multiplier on a frenzied Clod's tokens per second. Same value `game` pays with. */
  readonly frenzyIncomeMultiplier: number
  /** Port progress per second. Same rate `game` advances with. */
  readonly tokenProgressRate: ProgressRate
  /** Port progress per second removed by a DMCA agent at the TV. Same rate `game` removes with. */
  readonly progressStealRate: ProgressRate
  /** World to CSS px over the canvas; for the tutorial's spotlights and arrow. */
  readonly worldToScreen: WorldToScreen
}

/** An office row: an action button, a locked box with its condition, or a plain line of text. */
function OfficeRowView({
  row,
  hudStyle,
  dispatch,
  showKey,
}: {
  readonly row: OfficeRow
  readonly showKey: boolean
  readonly hudStyle: HudStyle
  readonly dispatch: ActionSink
}) {
  const look = HUD_LOOKS[hudStyle]
  switch (row.kind) {
    case 'action':
      return <ActionButton row={row.row} look={look} dispatch={dispatch} showKey={showKey} />
    case 'locked':
      return <LockedRow subject={row.subject} condition={row.condition} />
    case 'info':
      return <div style={{ ...hudStyles.info, ...hudStyles.rowEnd }}>{row.text}</div>
  }
}

function PromptContent({
  prompt,
  state,
  hudStyle,
  dispatch,
  showKey,
}: {
  readonly prompt: PromptView
  readonly showKey: boolean
  readonly state: GameState
  readonly hudStyle: HudStyle
  readonly dispatch: ActionSink
}) {
  switch (prompt.kind) {
    case 'action':
    case 'info':
    case 'locked':
      return (
        <OfficeRowView row={prompt} hudStyle={hudStyle} dispatch={dispatch} showKey={showKey} />
      )
    case 'jayson':
      return (
        <OfficeRowView
          row={prompt.office}
          hudStyle={hudStyle}
          dispatch={dispatch}
          showKey={showKey}
        />
      )
    case 'drum-kit':
      return (
        <>
          <div
            style={{ ...hudStyles.columnHeading, ...hudStyles.rowEnd, ...hudStyles.gapBelowHeading }}
          >
            {prompt.title}
          </div>
          <OfficeRowView
            row={prompt.whip}
            hudStyle={hudStyle}
            dispatch={dispatch}
            showKey={showKey}
          />
        </>
      )
    case 'tv':
      return <TvPanel view={deriveTv(state)} />
  }
}

/**
 * Overlay HUD. One box in the top-right corner (its paint depends on the style) wraps the whole
 * column, top to bottom: the Claude face icons (always shown), the tokens line (always shown),
 * the progress lines (always shown), the DMCA steal line (only while a DMCA agent steals
 * progress), a line for each purchase the player can afford now and the panel for the nearest interactable: an action button, `Locked` with its
 * condition, or the TV progress. The stat lines have no box of their own. In plain style one soft
 * backing sits behind the whole column, a single shadow with even darkness. Only the interaction
 * panel takes pointer events; the rest of the column passes clicks to the canvas. The interaction
 * panel is not drawn over the object. A finished phase is announced for a few seconds left of the
 * progress lines. The O key shows the debug menu bottom-left, with its own
 * box and the HUD style toggle. The style (boxed or plain) is chosen there and kept for the
 * session. The touch layout (`useLayout`) adds a joystick, a Whip button, an Interact button that
 * shows only when there is something to do (Next on explaining tutorial cards) and a small button
 * for the debug menu, and shrinks the faces. Mount inside a `position: relative` container over
 * the canvas.
 */
export function Hud({
  reader,
  dispatch,
  menu,
  touch,
  onZoomChange,
  interactionRange,
  clodReach,
  hitInterval,
  tokenRates,
  incomeMultiplier,
  frenzyIncomeMultiplier,
  tokenProgressRate,
  progressStealRate,
  worldToScreen,
}: HudProps) {
  const state = useGameState(reader)
  const prompt = derivePrompt(state, interactionRange)
  const debug = useDebugMenu()
  const layoutControl = useLayout()
  const { layout, phoneZoom } = layoutControl
  const onTouch = layout.kind === 'touch'
  const touchHud = onTouch ? TOUCH_HUD_STYLE : null
  const zoom = deriveZoom(layout, phoneZoom)
  const fixedZoom = zoom.kind === 'fixed' ? zoom.zoom : null
  useEffect(() => {
    onZoomChange(fixedZoom === null ? { kind: 'auto' } : { kind: 'fixed', zoom: fixedZoom })
  }, [onZoomChange, fixedZoom])
  const { tutorial } = state
  const card = tutorial.kind === 'on' && tutorial.card.kind === 'step' ? tutorial.card : null
  const explaining = card?.mode === 'explain' ? card.id : null
  const menuState = useMenuState(menu)
  // Under a menu the card waits: a press of E there must not move the tutorial on.
  const nextCard = useTutorialNext(menuState.screen === 'playing' ? explaining : null, dispatch)
  const { style: hudStyle, toggle: toggleHudStyle } = useHudStyle()
  const status = deriveStatus(
    state,
    tokenRates,
    frenzyIncomeMultiplier,
    incomeMultiplier(state),
    tokenProgressRate(state),
  )
  const steal = deriveSteal(progressStealRate(state))
  const { completedStages } = state.progress
  const announcing = usePhaseNotice(completedStages.length)
  const finished = completedStages.at(-1)
  return (
    <div style={{ ...hudStyles.root, ...touchHud?.root }}>
      <div
        style={{
          ...hudStyles.corner,
          ...(onTouch ? touchLayoutStyles.corner : {}),
          ...HUD_LOOKS[hudStyle].block,
        }}
      >
        <div aria-hidden="true" style={{ ...hudStyles.backing, ...HUD_LOOKS[hudStyle].backing }} />
        <ClaudePanel
          slots={deriveClaudePanel(state, clodReach(state), hitInterval)}
          look={HUD_LOOKS[hudStyle]}
        />
        <TokensHud
          caption={status.tokensCaption}
          count={status.tokensCount}
          rateLabel={status.tokensRateLabel}
          hudStyle={hudStyle}
        />
        <ProgressLine
          completion={status.completion}
          pulseSpeed={status.pulseSpeed}
          phaseTitle={status.phaseTitle}
          subStageLabel={status.subStageLabel}
        >
          {steal.kind === 'stealing' ? <StealHud label={steal.label} /> : null}
          {announcing && finished !== undefined ? (
            <PhaseNotice phaseName={phaseTitle(finished)} below={onTouch} />
          ) : null}
        </ProgressLine>
        <UpgradeNotices notices={deriveUpgradeNotices(state)} />
        {prompt === null ? null : (
          <CornerPanel
            tutorialTarget="prompt"
            style={{
              ...hudStyles.alignRight,
              ...hudStyles.actions,
              ...HUD_LOOKS[hudStyle].divider,
            }}
          >
            <PromptContent
              prompt={prompt}
              state={state}
              hudStyle={hudStyle}
              dispatch={dispatch}
              showKey={!onTouch}
            />
          </CornerPanel>
        )}
      </div>
      {card === null ? null : (
        <TutorialOverlay
          card={card}
          reader={reader}
          worldToScreen={worldToScreen}
          next={nextCard}
          touch={onTouch}
          bottomInset={touchHud?.cardBottomInset ?? 0}
        />
      )}
      {onTouch ? (
        <>
          <TouchControls
            touch={touch}
            button={deriveInteractButton(prompt, explaining !== null)}
            onNext={nextCard}
          />
          {import.meta.env.DEV ? (
            <button type="button" tabIndex={-1} style={touchStyles.debugButton} onClick={debug.toggle}>
              <SoftBacking lit={false} />
              Dbg
            </button>
          ) : null}
          <button
            type="button"
            tabIndex={-1}
            style={{ ...touchStyles.debugButton, ...touchStyles.menuButton }}
            onClick={() => {
              menu.send({ kind: 'escape' })
            }}
          >
            <SoftBacking lit={false} />
            Menu
          </button>
        </>
      ) : null}
      {import.meta.env.DEV && debug.open ? (
        <DebugMenu
          state={state}
          dispatch={dispatch}
          hudStyle={hudStyle}
          onToggleHudStyle={toggleHudStyle}
          layoutControl={layoutControl}
          onClose={debug.toggle}
        />
      ) : null}
      <MenuLayer
        menu={menu}
        state={menuState}
        tutorialsOn={state.tutorial.kind === 'on'}
        touch={onTouch}
      />
    </div>
  )
}
