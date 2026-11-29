import type { TutorialStepId } from '../../core'

export type CardText = {
  readonly title: string
  readonly body: string
  /** The action the card asks for or names, '' for none. */
  readonly keys: CardKeys
}

/** What to press, as keys and as the on-screen control. */
export type CardKeys = { readonly keyboard: string; readonly touch: string }

const NO_KEYS: CardKeys = { keyboard: '', touch: '' }
const WALK_KEYS: CardKeys = { keyboard: 'W A S D or arrows', touch: 'Joystick' }
const WHIP_KEYS: CardKeys = { keyboard: 'Space', touch: 'Whip' }
const WHIP_TWICE_KEYS: CardKeys = { keyboard: 'Space, twice', touch: 'Whip, twice' }
const WHIP_HOLD_KEYS: CardKeys = { keyboard: 'Hold Space', touch: 'Hold Whip' }
const USE_KEY: CardKeys = { keyboard: 'E', touch: 'Interact' }

function info(title: string, body: string): CardText {
  return { title, body, keys: NO_KEYS }
}

function action(title: string, body: string, keys: CardKeys): CardText {
  return { title, body, keys }
}

/** What each tutorial card says. */
export const TUTORIAL_TEXT: Readonly<Record<TutorialStepId, CardText>> = {
  'welcome-you': info(
    'You are the Maestro',
    'Your studio is porting a huge console game to PC. Your Clods do the typing. You keep them going.',
  ),
  'welcome-walk': action('Walk to your Clod', 'Follow the arrow to the desk.', WALK_KEYS),
  'welcome-clod': info(
    'This is a Clod',
    'It sits at its desk and works. The port only moves while at least one Clod works.',
  ),
  'welcome-whip': action(
    'Whip it',
    'A hit motivates the Clod and pays tokens. The whip turns to the target by itself.',
    WHIP_KEYS,
  ),
  'welcome-tokens': info(
    'Tokens',
    'Your money. The +N T at the Clod is what your hit paid, and it is added here. Tokens buy upgrades.',
  ),
  'welcome-income': info(
    'Tokens per second',
    'A working Clod also earns on its own. The +N/s next to the count is what your Clods earn each second.',
  ),
  'welcome-faces': info(
    'Your Clods at a glance',
    'One face per Clod, filled from the right. Dim slots are Clods you do not have yet. The face shows what the Clod is doing.',
  ),
  'welcome-motivation': info(
    'Motivation',
    'The orange fill of the head is motivation. It drains while the Clod works. Whip it before it runs out.',
  ),
  'welcome-nearest': info(
    'Yellow border',
    'It marks the closest Clod within reach of your whip.',
  ),
  'welcome-tier': info(
    'Pips',
    'The pips under a face show the plan of the Clod. First pip is Free plan. Each upgrade adds a pip: Pro, Max, Ultra, Mythical, AGI. A better plan earns far more and tires slower.',
  ),
  'welcome-progress': info(
    'Port progress',
    'This bar is the current phase. The more tokens you hold, the faster it fills, so spending slows it for a while. The light running along it shows the speed.',
  ),
  'welcome-stage': info(
    'Phase and step',
    'The phase you are on, and under it the step being worked on.',
  ),
  'critical-hits': info(
    'Critical hits',
    'The highlighted number was one. A number with a ! is a critical: more tokens or motivation from a hit, more damage to an enemy, or extra progress. It happens by chance. A better whip makes it more likely and stronger.',
  ),
  'tv-visit': action(
    'The TV',
    'The TV shows the progress too. Walk up to it to see the steps of the phase.',
    WALK_KEYS,
  ),
  'rotate-clods': info(
    'Take turns',
    'Move between your Clods and keep their frenzies coming to earn the most tokens. After a frenzy, a Clod needs a cooldown before the next one, so whip another meanwhile.',
  ),
  'flee-ran': info(
    'A Clod ran away',
    'Its motivation ran out. While it runs it earns nothing and does not work on the port.',
  ),
  'flee-face': info('Grey face', 'The head of a running Clod is all grey.'),
  'flee-whip': action('Catch it', 'Walk up to it and whip it to send it back.', WHIP_KEYS),
  'flee-returning': info(
    'Heading back',
    'It walks to its desk and starts working once it sits down.',
  ),
  'troll-arrived': info('A troll!', 'It came to spam your Clods and shove you around.'),
  'troll-attack': info(
    'Spam drains motivation',
    'Each troll hit takes motivation off the Clod, and its face turns red. A Clod at zero runs away.',
  ),
  'troll-health': info(
    'Troll health',
    'The bar above a troll is its health. Empty it to get rid of the troll and get paid in tokens.',
  ),
  'troll-whip': action(
    'Whip the troll',
    'Enemies are whipped before Clods. A hit also pushes the troll back.',
    WHIP_KEYS,
  ),
  'dmca-arrived': info(
    'A DMCA agent',
    'The publisher sent it. It ignores your Clods and goes for the TV.',
  ),
  'dmca-steal': info(
    'Progress is draining',
    'While it stands by the TV, the port gains nothing and loses progress. The pink line shows how fast.',
  ),
  'dmca-whip': action(
    'Whip it out',
    'Keep whipping until it is gone. It pays no tokens, but the draining stops.',
    WHIP_KEYS,
  ),
  'frenzy-start': info(
    'Frenzy!',
    'Your hit filled its motivation. For a few seconds it earns three times as much, on its own and per hit.',
  ),
  'frenzy-face': info(
    'Pink and blue',
    'The face glows while the frenzy lasts. A troll hit ends it early. After it, the Clod has a cooldown before the next one.',
  ),
  'subagent-spawned': info(
    'A subagent',
    'Whipping a frenzied Clod can spawn little helpers. They earn tokens for a few seconds.',
  ),
  'subagent-whip': action('Whip it too', 'A hit on a subagent pays tokens.', WHIP_KEYS),
  'enemy-down-paid': info(
    'Tokens for the kill',
    'The highlighted number is what the defeated enemy paid you. It is already added to your tokens.',
  ),
  'repel-pushed': info(
    'Shoved',
    'Enemies push you away. After a push, nobody can push you again for 2 seconds.',
  ),
  'backhand-try': action(
    'New move: backhand',
    'Press again late in a swing to lash straight back.',
    WHIP_TWICE_KEYS,
  ),
  'charge-intro': info(
    'Charge attack',
    'Your whip can now charge. A charged spin hits everything around you at once: Clods, subagents and enemies.',
  ),
  'charge-try': action(
    'Try the spin',
    'Hold until the ring is full, then let go.',
    WHIP_HOLD_KEYS,
  ),
  'overcharge-try': action(
    'New move: long charge',
    'Keep holding until the second, red ring is full, then let go.',
    WHIP_HOLD_KEYS,
  ),
  'auto-attack-intro': info(
    'New move: auto attack',
    'The whip now lashes by itself while an enemy, a Clod or a subagent is in reach. Pressing Space over and over is not needed. Charged attacks still work.',
  ),
  'office-afford': info(
    'You can upgrade the house',
    'You hold enough tokens for a house upgrade.',
  ),
  'office-jayson': info(
    'Jayson',
    'The house is his. He rents you one more room at a time.',
  ),
  'office-buy': action('Upgrade the house', 'Walk up to Jayson and buy the upgrade.', USE_KEY),
  'office-new-desk': info(
    'A new room and desk',
    'Each house upgrade opens a room and adds an empty desk. A bigger house also draws more and tougher enemies.',
  ),
  'upgrade-clod-afford': info('A better plan', 'You can afford to upgrade this Clod.'),
  'upgrade-clod-buy': action('Upgrade the Clod', 'Walk up to its desk and buy the upgrade.', USE_KEY),
  'upgrade-clod-done': info(
    'Upgraded',
    'A better plan earns far more, holds more motivation and drains it slower. It also spawns more capable subagents. Its face gained a pip.',
  ),
  'buy-clod-desk': info('An empty desk', 'You can afford another Clod.'),
  'buy-clod-buy': action('Buy a Clod', 'Walk up to the empty desk and buy one.', USE_KEY),
  'buy-clod-done': info(
    'A new colleague',
    'More Clods earn more tokens, and each one needs motivating.',
  ),
  'whip-upgrade-afford': info('A better whip', 'You can upgrade your whip at the drum kit.'),
  'whip-upgrade-buy': action(
    'Upgrade the whip',
    'Walk up to the drum kit and buy it. Each level raises all income and hits harder.',
    USE_KEY,
  ),
  'tv-stages': info(
    'Phase',
    'The panel shows the phase of the port you are on and how far along it is.',
  ),
  'tv-milestones': info(
    'Steps',
    'Below are the steps of the current phase, ticked off as the bar fills.',
  ),
  'jayson-sells': info(
    'Jayson',
    'House upgrades are bought from him. A locked one says what to finish first.',
  ),
  'drum-kit-sells': info(
    'Drum kit',
    'Whip upgrades are bought here. A locked one says what to finish first.',
  ),
}
