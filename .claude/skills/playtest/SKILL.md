---
name: playtest
description: Spawn a Haiku agent that plays Port Studio in headless mode and leaves feedback and a log of every action. Use when asked to playtest, benchmark balance, or have an agent play the game. Arguments - [runs] [minutes=N] [seed=N] [model=name] [budget=USD]
---

# Playtest

## How it works

- `src/headless/` runs the same scene and rules as the browser, in Node, at 60 Hz.
- `node dist-headless/main.js playtest` starts a separate headless `claude` session (Haiku by default). That session has no files, no shell and no project instructions: only the game's tools, served over MCP by the same bundle. Do not play the game yourself or use the Agent tool for this.
- The player agent learns the rules and tools from `src/headless/playtest/player-prompt.ts`. It gets no strategy, on purpose. Do not add hints to a benchmark run.
- Player tools: `observe`, `wait`, `walk_to`, `whip`, `buy`, `report_feedback`. No debug cheats.
- Game time passes only while a tool acts. The script behind the tools does the walking and whipping.
- Details and log formats: `docs/HEADLESS.md`.

## Steps

1. Read the arguments: number of runs (default 1), `minutes` of game time (default 15), first `seed` (default 1), `model` (default `haiku`), `budget` per run in US dollars (default none). Each run spends API usage; for more than 5 runs, confirm first.
2. Work from the root of a checkout that has the `playtest` script in `package.json`. Build once: `npm run build:headless`.
3. Start each run with its own seed (seed, seed+1, ...), in the background, at most 4 at a time:

   ```
   node dist-headless/main.js playtest --seed=<seed> --minutes=<minutes> --model=<model>
   ```

   Add `--budget-usd=<budget>` if given. The session needs network access to the API.
4. Wait for the runs to finish. Each prints its log directory under `playtests/`.
5. For each run report the directory, then `runFinished`, `gameSeconds`, `commands` and `agentResult.total_cost_usd` from `run.json`, the final state from `summary.json`, and the key points of `feedback.md`. Mark the feedback as the agent's opinion; check any number you repeat against the logs.

## Artifacts per run

| File | Content |
|---|---|
| `actions.jsonl` | Every command: game time, tokens before and after, result |
| `events.jsonl` | Every game event except steady income, with purchase prices |
| `samples.jsonl` | State every 5 game seconds: tokens, earnings by source, spending, stage, levels, Clods |
| `summary.json` | Seed, status, command count, final state |
| `feedback.md` | The agent's report |
| `run.json`, `transcript.jsonl`, `stderr.log` | Settings and cost, the full agent session, its errors |

## Problems

- A run did not finish: show the end of `stderr.log` and `transcript.jsonl`. A reached budget ends a run early. Do not retry without saying so.
- "already holds a run": pick another `--out` directory.

Do not write analysis code or compute statistics unless the user asks.
