// Run state: the courier, the deck, the branching map of the flooded archive.
import { Rng } from './random.js';
import { CARDS, RELICS, EVENTS } from './data.js';

let uidCounter = 1;
export function makeCard(id, up = false) { return { uid: uidCounter++, id, up }; }
export function starterDeck() {
  return [
    ...Array.from({ length: 5 }, () => makeCard('spark_jab')),
    ...Array.from({ length: 4 }, () => makeCard('paper_guard')),
    makeCard('kindling'),
  ];
}
export const NODE_LABELS = { fight: 'Fight', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Event', boss: 'The Archivist' };
// Type pools per floor (0 = entrance hall, 8 = the boss). Shuffled by seed,
// so each run offers different routes: safety, greed, or the elite's relic.
const FLOOR_POOLS = [
  ['fight'],
  ['fight', 'event', 'fight'],
  ['fight', 'shop', 'fight', 'event'],
  ['elite', 'fight', 'rest', 'fight'],
  ['fight', 'event', 'shop', 'fight'],
  ['elite', 'rest', 'fight', 'event'],
  ['fight', 'shop', 'elite', 'fight'],
  ['rest', 'rest', 'shop'],
  ['boss'],
];
export function generateMap(rng) {
  const floors = FLOOR_POOLS.map((pool, floor) => {
    const count = floor === 0 || floor === 8 ? 1 : rng.int(3, Math.min(4, pool.length));
    const types = rng.shuffle(pool).slice(0, count);
    if (floor === 7 && !types.includes('rest')) types[0] = 'rest';
    return types.map((type, slot) => ({
      id: `f${floor}s${slot}`, floor, slot, type, edges: [], done: false,
      x: 76 + floor * 138,
      y: count === 1 ? 410 : 212 + slot * (396 / (count - 1)),
    }));
  });
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const next = floors[f + 1];
      const sorted = [...next].sort((a, b) => Math.abs(a.y - node.y) - Math.abs(b.y - node.y));
      node.edges = sorted.slice(0, next.length === 1 ? 1 : rng.int(1, 2)).map(n => n.id);
    }
    // Guarantee every room ahead is reachable from somewhere.
    for (const target of floors[f + 1]) {
      if (!floors[f].some(n => n.edges.includes(target.id))) {
        const nearest = [...floors[f]].sort((a, b) => Math.abs(a.y - target.y) - Math.abs(b.y - target.y))[0];
        nearest.edges.push(target.id);
      }
    }
  }
  return floors.flat();
}
export function createRun(seed) {
  const rng = new Rng(seed);
  return {
    seed, rng, screen: 'title', overlay: null, selected: -1, message: '',
    hp: 74, maxHp: 74, gold: 99, deck: starterDeck(), relics: ['living_ember'],
    map: generateMap(rng), currentNode: null, combat: null, reward: null,
    shop: null, event: null, pendingNode: null,
    stats: { floors: 0, fightsWon: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 },
  };
}
export function nodeById(run, id) { return run.map.find(n => n.id === id); }
export function availableNodes(run) {
  if (!run.currentNode) return run.map.filter(n => n.floor === 0);
  return nodeById(run, run.currentNode).edges.map(id => nodeById(run, id)).filter(n => !n.done);
}
export function hasRelic(run, id) { return run.relics.includes(id); }
export function gainRelic(run, id) {
  if (hasRelic(run, id)) return false;
  run.relics.push(id);
  if (id === 'wax_heart') { run.maxHp += 10; run.hp = Math.min(run.maxHp, run.hp + 10); }
  return true;
}
export function randomUnownedRelic(run) {
  const pool = Object.keys(RELICS).filter(id => !hasRelic(run, id));
  return pool.length ? run.rng.pick(pool) : null;
}
export function heal(run, amount) { run.hp = Math.min(run.maxHp, run.hp + amount); }
export function applyEventChoice(run, effect) {
  const rng = run.rng;
  switch (effect) {
    case 'heal14': heal(run, 14); return 'The candlelight steadies. You heal 14 HP.';
    case 'gold55': run.gold += 55; run.stats.goldEarned += 55; return 'You pocket 55 gold. The candle gutters, but stays lit.';
    case 'gold35': run.gold += 35; run.stats.goldEarned += 35; return 'Beneath the notes: 35 gold in old courier coins.';
    case 'duplicate': {
      const src = rng.pick(run.deck.filter(c => CARDS[c.id].rarity !== 'status'));
      run.deck.push(makeCard(src.id, src.up));
      return `She copies your ${CARDS[src.id].name} perfectly. It joins your deck.`;
    }
    case 'removeRandom': {
      const i = rng.int(0, run.deck.length - 1);
      const [gone] = run.deck.splice(i, 1);
      return `The ${CARDS[gone.id].name} blots away to nothing.`;
    }
    case 'upgradeRandom': {
      const pool = run.deck.filter(c => !c.up && CARDS[c.id].rarity !== 'status');
      if (!pool.length) return 'Every card is already annotated.';
      const c = rng.pick(pool); c.up = true;
      return `Your ${CARDS[c.id].name} is upgraded.`;
    }
    case 'relicForHp': {
      run.hp = Math.max(1, run.hp - 8);
      const relic = randomUnownedRelic(run);
      if (relic) { gainRelic(run, relic); return `The gate bursts — you lose 8 HP but salvage the ${RELICS[relic].name}.`; }
      return 'The gate bursts. You lose 8 HP and find only wet brass.';
    }
    case 'payHeal':
      if (run.gold < 40) return 'You cannot afford the oil.';
      run.gold -= 40; heal(run, 10); return 'The wheel turns smoothly. You rest and heal 10 HP.';
    default: return 'You keep walking. The water keeps rising.';
  }
}
export function pickEvent(run) { return run.rng.pick(EVENTS); }
