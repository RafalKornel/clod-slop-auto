import { hudStyles } from './hud-styles'

/** What the player can buy now, one line each, flush right in the top-right column. */
export function UpgradeNotices({ notices }: { readonly notices: readonly string[] }) {
  if (notices.length === 0) return null
  return (
    <div style={hudStyles.upgradeNotices}>
      {notices.map((notice) => (
        <div key={notice} style={hudStyles.upgradeNotice}>
          {notice}
        </div>
      ))}
    </div>
  )
}
