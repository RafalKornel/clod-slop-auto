# 31: Motivation rework and frenzy mode

Status and dependencies: [`TODO.md`](../TODO.md).

## Ticket

- **Token yield follows whip level, not motivation.** Remove the rule that tokens scale with how low motivation was. Each whip level sets the tokens per paying hit. Every paying hit still gives at least 1 token. The values per level are open.
- **Critical hits apply to the whip token yield.** They are built (`tuning.critical`); keep them on the new yield.
- **Rate limiting is unplugged from motivation.** A Clod at full motivation no longer gets "Rate limited". Keep the rate-limit code (state, cooldown, tier durations) in place, just disconnected from the trigger, because a later mechanic will use it.
- **Frenzy mode replaces that moment.** When a Clod's motivation reaches full, it enters frenzy for a set time:
  - passive token income (`tuning.tiers`, #J5) is multiplied by a static frenzy multiplier;
  - each whip hit on the Clod pays more tokens, also by a static multiplier;
  - the frenzy lasts a configurable number of seconds, then the Clod returns to normal.
- **All frenzy values live in tuning**, not in code: the multiplier(s) and the duration. Start values are a placeholder until playtested.
- **Visual (placeholder):** a frenzy Clod vibrates and glows. A simple shake plus a tint or outline is enough for now. The look is recorded in `ART_AUDIO.md` and `GAME_DESIGN.md`.
- Motivation still drains and refills as before. Only the reaction to a full bar changes.

## Module

`core` (Clod frenzy state and tuning, a contract change that needs its own step), `game` (yield rules, frenzy timer, unplugged rate-limit trigger), `rendering` (vibrate and glow), `ui` (only if the tooltip shows frenzy).

## Open

1. Values: tokens per paying hit for each whip level; the frenzy passive multiplier; the frenzy whip multiplier (one shared multiplier or two); the frenzy duration.
2. Does a full Clod that is already in frenzy refresh the timer, or ignore the trigger until it ends? Default proposal: refresh, no stacking.
3. Does motivation still drain during frenzy? Does a whip hit on a frenzied Clod still count toward the bar? Default proposal: both continue as normal.
4. Is frenzy shown in the HUD or tooltip? Is there a sound for entering or leaving frenzy?
5. Does the rate-limited state stay in the state machine (unused) or get removed from the enum? Default proposal: keep it, unused, until the new mechanic is designed.
