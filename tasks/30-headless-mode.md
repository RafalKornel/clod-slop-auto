# 30: Headless mode

Status and dependencies: [`TODO.md`](../TODO.md).

## Goal

Run the whole game in a Node process with no browser. It reads commands from stdin and writes game state and important events to stdout. An MCP server can wrap the process so agents can play long sessions and report feedback.

## Ticket

- A headless entry runs the same scene as the browser (`createOfficeScene`) through `createSimulation`. No DOM, canvas, audio or React. Rules stay in `core`, `game` and `physics`. A grep shows no DOM or browser calls there. The browser calls are only in `engine/engine.ts` (`performance.now`, `AudioContext`) and the rendering and audio layers.
- Time: the process steps the simulation at a fixed step, as fast as it can or at real time, chosen by a command. Randomness takes a seed so a run can be replayed.
- **Output (stdout):** one JSON object per line.
  - Automatic events, pushed as they happen. Important changes only, for example:
    - a Clod's status changes (working, fleeing, rate limited, and so on);
    - an enemy arrives, hits or is defeated;
    - a purchase, upgrade, stage or milestone;
    - a purchase is rejected.
  - Routine events (per-hit ticks, income ticks, progress share) are not pushed.
- **Output on request:** a full game state snapshot when asked. Nothing is sent on a timer.
- **Input (stdin):** one JSON command per line. Minimum set:
  - `snapshot`: full game state;
  - `step` with a count of steps, or `run` with a number of simulated seconds;
  - `action`: any `GameAction` from `core/contracts/actions.ts`;
  - `seed` and `reset` (start a new run);
  - `quit`.
- Every command gets exactly one reply line tagged with the command's `id`. Automatic events carry no `id`.
- Errors are reported on stdout as a line with `kind: "error"`. Nothing else goes to stdout, so logs use stderr.
- Tests: the protocol encoder and decoder, and the event filter, are pure and tested. A test runs a scripted session (fixed seed, a few actions) and checks the output lines.

## Decisions to make before starting (proposed defaults)

1. **Wire format:** JSON Lines, as above. Alternative: a fixed text format. Default: JSON Lines.
2. **"Important" events:** default is the status changes and the list above. The user confirms the list.
3. **Snapshot shape:** the full `GameState` as plain data. Classes and functions are dropped. Default: a serializer in `engine` or a new headless module, with a test that round-trips it.
4. **How to run it:** Node 24 is installed, but the source uses extensionless imports, so plain `node` cannot load it. Options:
   - bundle the headless entry with Vite (already installed) into one file, then `node` runs it;
   - `tsx` or `vite-node` (not installed; would be a dependency request).
   Default: Vite bundle, no new package. Check it works before choosing.
5. **MCP bridge:** a separate process that starts the game and turns tools into commands. Not part of this ticket unless the user says so. If it needs `@modelcontextprotocol/sdk`, that is a dependency request, and the bridge gets its own ticket.

## Rebuild scope

- `core` gets the protocol types (commands, replies, output lines). Shared contract, so it is split into its own ticket when this one starts.
- A new module `src/headless/` (one public entry). `ARCHITECTURE.md` gets the new module in the layout once the ticket starts.
- Only if needed: move any DOM-touching code out of `engine/engine.ts` into shared code, so the browser and headless paths use the same simulation wiring. Keep the browser behaviour unchanged.

## Open

- Confirm the decisions above, especially the list of important events and how to run the bundle.
- Whether the MCP bridge is in this repo, and which language it is in.
