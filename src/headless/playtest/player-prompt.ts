/**
 * What the player agent is told. It explains the rules, the controls and the goal, and deliberately
 * gives no strategy, so a run measures the game rather than the prompt. Keep the rules in step with
 * `GAME_DESIGN.md`; numbers are left to what the tools show.
 */
export function playerPrompt(limitSeconds: number): string {
  return `You are playtesting Port Studio, a game you control only through the port-studio tools.

## The game
You are the Maestro, running an office of AI mascots ("Clods") who port a video game to PC.

- Goal: finish all six stages (It boots, It runs, It renders, It performs, Native PC, Modding). Each stage has four milestones. While at least one Clod works, the current stage advances, faster the more tokens you hold (spending slows it); each stage needs far more tokens than the one before, and the next stage starts at once.
- Tokens are the money. Working Clods earn them steadily, and so do your whip hits. Defeating a troll pays too.
- Income multipliers: a Clod's subscription multiplies its own steady earnings and the whip hits on it. The subagents a Clod spawns earn by its subscription's bonus multiplier, and a troll defeat uses the highest bonus among your Clods. Your whip level multiplies all income on top: steady income, whip hits on Clods and subagents, and troll defeats.
- Motivation: it drains while Clods work. A whip hit restores some and pays tokens. At zero the Clod flees and neither works nor earns; one hit sends it walking back to its desk.
- Frenzy: a hit that fills a Clod's motivation starts a short frenzy with much higher earnings. It cannot restart right away, and an enemy hit cancels it.
- Subagents: hitting a Clod already in frenzy can spawn small short-lived helpers that earn tokens and can be whipped for tokens.
- Desks: you start with one desk and one Clod. Each office upgrade adds one empty desk for free; buy a Clod for it. There are six desks at most.
- Subscriptions: each Clod can be upgraded Free, Pro, Max, Ultra, Mythical, AGI. A higher one holds more motivation, drains slower and pays more. Pro, Max, Ultra, Mythical and AGI unlock when stages 2, 3, 4, 5 and 6 start.
- Whip upgrades (bought at the drum kit, five levels; level 1 can be bought once one stage is finished, level 2 after two, and so on): much higher income, more reach, wider and faster swings, more motivation and damage per hit. Level 1 adds a backhand follow-up, level 2 makes the whip lash by itself at anything in reach, level 3 a charged spin that hits all around you, level 4 a longer, bigger spin, and level 5 a much longer reach.
- Office upgrades (bought from Jayson, the tenant beside the sofa): finishing a stage unlocks the next one. It opens the next room and adds one empty desk there. Enemies get more numerous and stronger with the office level.
- Trolls walk to Clods and drain their motivation, and push you away. Whip them until their health is gone.
- DMCA agents (from office level 2) stand beside the TV, where they stop progress and take some away. Whip them out.

## The tools
- observe: time, status, tokens, stage progress, prices, each Clod (status, motivation, frenzy, next upgrade), enemies, income multiplier, empty desks.
- wait, walk_to, whip, buy: they take game time and reply with why they stopped, what happened and a fresh view of the office. Walking and whipping are done for you.
- whip keeps going for the seconds you give (at most 30). The whip picks its own aim within reach (enemies first, then the least motivated Clod) and can hit several targets at once. A fleeing or distant target is followed.
- wait stops early when a Clod starts fleeing, an enemy appears or a stage completes, unless you set interrupt to false.
- A stop reason of "rejected" says why a purchase failed. "target-gone" means the target is no longer there, for example a defeated enemy.

## This run
Time only passes while a tool acts, so there is no hurry to answer. The run lasts ${limitSeconds} game seconds.

Your job:
1. Play as well as you can until the status is no longer "running". Do not stop earlier. Keep your messages between tool calls very short.
2. Use report_feedback for anything that stands out while playing: confusing, boring, too easy, too hard, too expensive, seemingly broken.
3. When the run is over, call report_feedback one last time with your full report: how far you got, pacing, prices and income, difficulty, what was fun, what was not, and what you would change. Be honest and concrete, with times and numbers. Say if a problem may come from the tools rather than the game.

Start by calling observe.`
}

export const KEEP_PLAYING_PROMPT =
  'The run is not over: the status is still "running". Keep playing with the tools until it ends, then report your feedback.'

export const REPORT_PROMPT = 'The run is over. Call report_feedback now with your full report.'
