import { STAGE_NAMES, STAGE_ORDER, formatAmount } from '../core'
import type { ActionSink, DebugCommand, GameState, WhipLab, WhipLook } from '../core'
import { CornerPanel } from './CornerPanel'
import { HudStyleToggle } from './HudStyleToggle'
import { hudStyles } from './hud-styles'
import type { HudStyle } from './hud-styles'
import { countSubagents, subagentCountLabel } from './subagent-count-model'
import { LayoutSection } from './touch/LayoutSection'
import { touchLayoutStyles } from './touch/touch-layout-styles'
import type { LayoutControl } from './touch/use-layout'

const TOKEN_AMOUNTS: readonly number[] = [100, 1_000, 1_000_000, 1_000_000_000, 1_000_000_000_000]
const PROGRESS_PERCENTS: readonly number[] = [1, 20]
/** Whip levels to jump to. The game clamps to its highest level. */
const WHIP_LEVELS: readonly number[] = [0, 1, 2, 3, 4, 5]
const WHIP_LOOKS: readonly { readonly look: WhipLook; readonly label: string }[] = [
  { look: 'rope', label: 'Rope' },
  { look: 'sweep', label: 'Old sweep' },
  { look: 'both', label: 'Both' },
]

function onOff(value: boolean): string {
  return value ? 'on' : 'off'
}

/** A/B switches for the whip feel, and jumps between whip levels (down too). */
function WhipLabSection({ state, dispatch }: { readonly state: GameState; readonly dispatch: ActionSink }) {
  const lab = state.whipLab
  const set = (changes: Partial<WhipLab>): DebugCommand => ({ kind: 'set-whip-lab', lab: { ...lab, ...changes } })
  return (
    <>
      <div style={hudStyles.heading}>Whip lab: level</div>
      <div style={hudStyles.debugRow}>
        {WHIP_LEVELS.map((level) => (
          <DebugButton
            key={level}
            label={`${level}`}
            command={{ kind: 'set-whip-level', level }}
            dim={state.player.whipLevel === level}
            dispatch={dispatch}
          />
        ))}
      </div>
      <div style={hudStyles.heading}>Whip lab: look and feel</div>
      <div style={hudStyles.debugRow}>
        {WHIP_LOOKS.map(({ look, label }) => (
          <DebugButton key={look} label={label} command={set({ look })} dim={lab.look === look} dispatch={dispatch} />
        ))}
      </div>
      <div style={hudStyles.debugRow}>
        <DebugButton
          label={`Hit-stop: ${onOff(lab.hitStop)}`}
          command={set({ hitStop: !lab.hitStop })}
          dim={false}
          dispatch={dispatch}
        />
        <DebugButton
          label={`Shake: ${onOff(lab.shake)}`}
          command={set({ shake: !lab.shake })}
          dim={false}
          dispatch={dispatch}
        />
      </div>
      <div style={hudStyles.info}>
        Lv1 backhand: press again late in a lash. Lv2 auto attack: lashes by itself in reach. Lv3 spin:
        hold, release when the ring is full. Lv4 long charge: hold until the red ring fills. Lv5: stats.
      </div>
    </>
  )
}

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

/**
 * Cheats for testing: layout, upgrades, stage jumps, tokens, progress and subagents. All free. The HUD
 * style toggle is not a game action: it only changes the look, so it stays out of `dispatch`.
 * The menu itself is always boxed.
 */
export function DebugMenu({
  state,
  dispatch,
  hudStyle,
  onToggleHudStyle,
  layoutControl,
  onClose,
}: {
  readonly state: GameState
  readonly dispatch: ActionSink
  readonly hudStyle: HudStyle
  readonly onToggleHudStyle: () => void
  readonly layoutControl: LayoutControl
  readonly onClose: () => void
}) {
  const touch = layoutControl.layout.kind === 'touch'
  const { office, player, shop, progress } = state
  return (
    <CornerPanel
      style={{ ...hudStyles.debugMenu, ...(touch ? touchLayoutStyles.debugMenu : {}) }}
    >
      <div style={hudStyles.debugRow}>
        <div style={hudStyles.heading}>Debug (O to close)</div>
        <button type="button" tabIndex={-1} style={hudStyles.actionButton} onClick={onClose}>
          Close
        </button>
      </div>
      <LayoutSection control={layoutControl} />
      <div style={hudStyles.debugRow}>
        <DebugButton
          label={`House +1 (level ${office.level})`}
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
      <WhipLabSection state={state} dispatch={dispatch} />
      <div style={hudStyles.heading}>Tokens</div>
      <div style={hudStyles.debugRow}>
        {TOKEN_AMOUNTS.map((amount) => (
          <DebugButton
            key={amount}
            label={`+${formatAmount(amount)}`}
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
      <div style={hudStyles.heading}>Tutorial</div>
      <div style={hudStyles.debugRow}>
        <DebugButton
          label="Restart tutorial"
          command={{ kind: 'restart-tutorial' }}
          dim={false}
          dispatch={dispatch}
        />
        <DebugButton
          label="Skip tutorial"
          command={{ kind: 'skip-tutorial' }}
          dim={state.tutorial.kind === 'off'}
          dispatch={dispatch}
        />
      </div>
      <div style={hudStyles.heading}>HUD</div>
      <div style={hudStyles.debugRow}>
        <HudStyleToggle hudStyle={hudStyle} onToggle={onToggleHudStyle} />
      </div>
    </CornerPanel>
  )
}
