import { STAGE_NAMES, STAGE_ORDER } from '../core'
import type { ActionSink, DebugCommand, GameState } from '../core'
import { CornerPanel } from './CornerPanel'
import { hudStyles } from './hud-styles'
import { countSubagents, subagentCountLabel } from './subagent-count-model'

const TOKEN_AMOUNTS: readonly number[] = [10, 100, 500]
const PROGRESS_PERCENTS: readonly number[] = [1, 20]

function DebugButton({
  label,
  command,
  dim,
  dispatch,
}: {
  readonly label: string
  readonly command: DebugCommand
  /** Looks inactive: the command would change nothing, or is the current choice. */
  readonly dim: boolean
  readonly dispatch: ActionSink
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-disabled={dim}
      style={{ ...hudStyles.actionButton, ...(dim ? hudStyles.actionButtonDim : {}) }}
      onClick={() => {
        dispatch({ kind: 'debug', command })
      }}
    >
      {label}
    </button>
  )
}

/** Cheats for testing: upgrades, stage jumps, tokens, progress and subagents. All free. */
export function DebugMenu({
  state,
  dispatch,
}: {
  readonly state: GameState
  readonly dispatch: ActionSink
}) {
  const { office, player, shop, progress } = state
  return (
    <CornerPanel style={hudStyles.debugMenu}>
      <div style={hudStyles.heading}>Debug (O to close)</div>
      <div style={hudStyles.debugRow}>
        <DebugButton
          label={`Office +1 (level ${office.level})`}
          command={{ kind: 'upgrade-office' }}
          dim={shop.officeUpgrade.kind === 'max-level'}
          dispatch={dispatch}
        />
        <DebugButton
          label={`Whip +1 (level ${player.whipLevel})`}
          command={{ kind: 'upgrade-whip' }}
          dim={shop.whipUpgrade.kind === 'max-level'}
          dispatch={dispatch}
        />
      </div>
      <div style={hudStyles.heading}>Tokens</div>
      <div style={hudStyles.debugRow}>
        {TOKEN_AMOUNTS.map((amount) => (
          <DebugButton
            key={amount}
            label={`+${amount}`}
            command={{ kind: 'add-tokens', amount }}
            dim={false}
            dispatch={dispatch}
          />
        ))}
      </div>
      <div style={hudStyles.heading}>Progress</div>
      <div style={hudStyles.debugRow}>
        {PROGRESS_PERCENTS.map((percent) => (
          <DebugButton
            key={percent}
            label={`+${percent}%`}
            command={{ kind: 'add-progress', share: percent / 100 }}
            dim={progress.isCurrentStageDone}
            dispatch={dispatch}
          />
        ))}
      </div>
      <div style={hudStyles.debugRow}>
        <DebugButton
          label={`Driven by: ${state.progressMode === 'clods' ? 'Clods' : 'tokens'}`}
          command={{ kind: 'toggle-progress-mode' }}
          dim={false}
          dispatch={dispatch}
        />
      </div>
      <div style={hudStyles.heading}>Subagents</div>
      <div style={hudStyles.debugRow}>
        <DebugButton
          label={`Recursive spawn: ${state.recursiveSubagents ? 'on' : 'off'}`}
          command={{ kind: 'toggle-recursive-subagents' }}
          dim={false}
          dispatch={dispatch}
        />
        <div style={hudStyles.info}>{subagentCountLabel(countSubagents(state.subagents))}</div>
      </div>
      <div style={hudStyles.heading}>Jump to stage</div>
      <div style={hudStyles.debugRow}>
        {STAGE_ORDER.map((stage) => (
          <DebugButton
            key={stage}
            label={STAGE_NAMES[stage]}
            command={{ kind: 'jump-to-stage', stage }}
            dim={progress.stage === stage}
            dispatch={dispatch}
          />
        ))}
      </div>
    </CornerPanel>
  )
}
