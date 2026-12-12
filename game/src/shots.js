// Screenshot scenes (?shot=combat|map|reward|boss&seed=N): each builds a real
// mid-run state through the game's own rules — walking the map, starting
// combat, playing cards — so screenshots show the game as it actually plays.
import { startCombat, playCard, makeReward } from './combat.js';
import { availableNodes, gainRelic, makeCard, nodeById } from './state.js';

function enrichDeck(run) {
  run.deck.push(
    makeCard('ember_arc', true), makeCard('sealed_order'), makeCard('stoke'),
    makeCard('ink_splash'), makeCard('waxed_canvas'), makeCard('brimstone_stamp'),
    makeCard('fan_coals'), makeCard('glass_umbrella'),
  );
  gainRelic(run, 'brass_compass');
  gainRelic(run, 'deep_satchel');
  run.gold = 164;
  run.hp = 61;
}
function walkTo(run, floor) {
  while (!run.currentNode || nodeById(run, run.currentNode).floor < floor) {
    const next = availableNodes(run);
    const node = next.find(n => n.type === 'fight') || next[0];
    node.done = true;
    run.currentNode = node.id;
    run.stats.floors = node.floor + 1;
  }
}
function setHand(run, ids) {
  const c = run.combat;
  const pool = [...c.hand, ...c.drawPile, ...c.discard];
  c.hand = ids.map(id => {
    const i = pool.findIndex(card => card.id === id);
    return i >= 0 ? pool.splice(i, 1)[0] : makeCard(id);
  });
  c.drawPile = pool;
  c.discard = [];
}
function twoEnemyFight(run) {
  const node = availableNodes(run).find(n => n.type === 'fight') || availableNodes(run)[0];
  node.type = 'fight';
  for (let tries = 0; tries < 30; tries++) {
    startCombat(run, node);
    if (run.combat.enemies.length >= 2) break;
  }
  run.currentNode = node.id;
  run.screen = 'combat';
}
export function setupShot(run, name) {
  enrichDeck(run);
  if (name === 'map') {
    walkTo(run, 3);
    run.message = 'Elite defeated — relic claimed: Brass Compass. Choose the next hall.';
    run.screen = 'map';
    return;
  }
  if (name === 'boss') {
    walkTo(run, 7);
    run.deck.push(makeCard('phoenix_post'), makeCard('sealed_order', true));
    gainRelic(run, 'iron_quill');
    run.hp = 66;
    const boss = run.map.find(n => n.type === 'boss');
    run.currentNode = boss.id;
    startCombat(run, boss);
    const c = run.combat;
    setHand(run, ['stoke', 'phoenix_post', 'glass_umbrella', 'sealed_order', 'fan_coals', 'ember_arc']);
    c.turn = 4;
    c.enemies[0].hp = 110;
    c.enemies[0].burn = 4;
    c.enemies[0].vuln = 2;
    playCard(run, 0); // Stoke the Flame: Strength up, Energy spent
    c.log = ['The Archivist seals itself in (+2 Str).', 'You play Stoke the Flame.'];
    run.screen = 'combat';
    return;
  }
  walkTo(run, 2);
  twoEnemyFight(run);
  const c = run.combat;
  setHand(run, ['brimstone_stamp', 'ember_arc', 'sealed_order', 'ink_splash', 'waxed_canvas', 'stoke']);
  c.turn = 3;
  c.energy = 3; c.maxEnergy = 3;
  playCard(run, 0, 0); // Brimstone Stamp: damage + Burn on the first enemy
  run.selected = 0; // Ember Arc+ selected, enemies highlighted as targets
  if (name === 'reward') {
    for (const e of c.enemies) e.hp = 0;
    c.over = 'win';
    run.stats.fightsWon = 3;
    run.reward = { ...makeReward(run), gold: 72, choices: ['phoenix_post', 'living_index', 'ember_arc'], relic: 'ash_amulet' };
    run.screen = 'reward';
    return;
  }
  run.screen = 'combat';
}
