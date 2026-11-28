# Headless mode

The game in a Node process: same scene, rules and 60 Hz step as the browser, no DOM, canvas or audio. Code: `src/headless/`.

## Playtests with an agent

```
npm run playtest -- --seed=1 --minutes=15 --model=haiku [--budget-usd=1] [--out=dir]
```

Or the `/playtest` skill. A headless `claude` session gets only the game's tools (an MCP server inside this bundle), plays until the run ends and reports feedback.

### Run directory (`playtests/<time>-<model>-seed<n>/`)

| File | Content |
|---|---|
| `run.json` | Model, seed, time limit, commit, prompt; at the end: whether the run finished, game seconds, commands, and the agent's result (turns, token usage, cost) |
| `actions.jsonl` | Every command the agent issued: game time at start and end, wall time, tokens before and after, the command and its result |
| `events.jsonl` | Every game event with game time and tokens held; purchases carry `price`. Steady income is left out (see samples) |
| `samples.jsonl` | State every 5 game seconds: tokens, stage and completion, office and whip level, desks, Clods by tier, enemies, subagents, tokens earned by source, tokens spent |
| `summary.json` | Seed, status (`running`, `time-up`, `game-won`), command count, last sample |
| `feedback.md`, `feedback.jsonl` | The agent's feedback, with the game time of each entry |
| `transcript.jsonl` | The agent session as stream JSON, including tool calls that were rejected as malformed |
| `mcp.json`, `stderr.log` | How the game server was started; the agent's errors |

`earned.income` is the exact steady income; the game pays it in whole tokens. `earned` and `spent` ignore debug cheats.

### Reading balance numbers

- Game time passes only while a command plays. The agent's thinking is free, so it reacts faster than a person between commands.
- Inside a command the player is scripted: it walks the shortest path (round the walls through the doors, and round the drum kit), and whips 0.1 s after the whip is ready (chaining the backhand once unlocked).
- A command plays at most 30 game seconds. `wait` also stops early on a fleeing Clod, a new enemy or a completed stage.
- Hit-stop is not applied: it pauses the browser loop only and takes no game time.
- The agent's choices differ between runs. The seed fixes the game's randomness, so replaying the same commands gives the same game.

## JSON Lines protocol

```
npm run -s headless -- jsonl [--seed=1] [--minutes=0] [--out=dir]
```

One JSON command per stdin line, each with an `id`. Every command gets one `{"kind":"reply","id",...}` or `{"kind":"error","id","message"}` line (`id` is null if it could not be read). Important changes are pushed as `{"kind":"event","t","event"}` lines while time passes. Logs of the build go to stderr; keep `-s`, or npm prints its own banner to stdout.

| Command | Fields | Effect |
|---|---|---|
| `snapshot` | | The whole game state |
| `observe` | | What a player sees, compact, with the income multiplier (the whip level's) |
| `step` | `count` | Advance that many steps |
| `run` | `seconds` | Advance that long |
| `action` | `action`: any `GameAction` | Applied on the next step |
| `pace` | `mode`: `fast` (default) or `realtime` | Speed of commands that take time |
| `seed` | `seed` | New run with this seed |
| `reset` | | New run, same seed |
| `wait` | `seconds`, `untilTokens`, `interrupt` | Stand still |
| `walk` | `target`: id (a Clod, enemy or desk, or `jayson`, `drum-kit`, `tv`) or `{x,y}` | Walk there |
| `whip` | `target` (id or `here`), `seconds`, `style` (`lash`, `spin`, `long-spin`), `untilFull` | Whip |
| `buy` | `item` (`clod`, `tier`, `office`, `whip`), `target` | Walk there and buy |
| `feedback` | `text` | Save feedback to the log |
| `quit` | | Exit |

`buy` also accepts `desk` with a desk spot id, kept for desk spots; no office level has any now.

Pushed events: `clod-status` and `enemy-appeared` (derived from the state), and the game events for frenzy start, purchases and rejections, enemy arrival, drain, defeat and removal, milestones and stages. Per-hit, income and progress ticks are not pushed.

## MCP server

`node dist-headless/main.js mcp [--seed] [--minutes] [--out]` serves the tools `observe`, `wait`, `walk_to`, `whip`, `buy` and `report_feedback` over stdio. It has no raw input, reseeding or debug cheats, and offers no desk buying: an office upgrade adds a desk. It is a small hand-written JSON-RPC server, so no SDK dependency.
