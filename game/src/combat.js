// Turn-based card combat: 3 Energy, draw 5, telegraphed enemy intents,
// Block, Weak / Vulnerable / Burn, Strength, Powers and relic hooks.
import { CARDS, ENEMIES, ENCOUNTERS, REWARD_POOL, cardCost, cardValues } from './data.js';
import { hasRelic, heal, makeCard, randomUnownedRelic } from './state.js';

export function intentLabel(intent) {
  switch (intent.kind) {
    case 'attack': return `Attack ${intent.amt}`;
    case 'multi': return `Attack ${intent.amt}×${intent.hits}`;
    case 'block': return `Block ${intent.amt}`;
    case 'buff': return `Buff +${intent.amt} Str`;
    case 'blockbuff': return `Block ${intent.amt} · +${intent.buff} Str`;
    case 'debuff': return intent.soggy > 1 ? `Weak + ${intent.soggy} Soggy` : 'Weak + Soggy';
    default: return intent.kind;
  }
}
function spawnEnemy(run, id, floor) {
  const def = ENEMIES[id];
  const hp = run.rng.int(def.hp[0], def.hp[1]) + (def.boss || def.elite ? 0 : floor * 1);
  const enemy = {
    uid: `${id}-${run.rng.int(1000, 9999)}`, id, name: def.name, art: def.art, hp, maxHp: hp, block: 0, strength: 0,
    weak: 0, vuln: 0, burn: 0, moveIndex: run.rng.int(0, def.moves.length - 1), intent: null,
  };
  chooseIntent(run, enemy);
  return enemy;
}
export function chooseIntent(run, enemy) {
  const def = ENEMIES[enemy.id];
  const move = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex++;
  enemy.intent = { ...move };
  if (enemy.intent.amt && (enemy.intent.kind === 'attack' || enemy.intent.kind === 'multi')) {
    enemy.intent.amt += enemy.strength;
  }
}
export function startCombat(run, node) {
  const tier = node.type === 'boss' ? 'boss' : node.type === 'elite' ? 'elite' : node.floor >= 4 ? 'late' : 'early';
  const encounter = run.rng.pick(ENCOUNTERS[tier]);
  const combat = {
    nodeId: node.id, isElite: node.type === 'elite', isBoss: node.type === 'boss',
    enemies: encounter.map(id => spawnEnemy(run, id, node.floor)),
    drawPile: run.rng.shuffle(run.deck), hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3, turn: 0, block: hasRelic(run, 'brass_compass') ? 8 : 0,
    strength: hasRelic(run, 'iron_quill') ? 1 : 0, weak: 0, powers: [],
    log: [], fx: [], over: null,
  };
  run.combat = combat;
  beginPlayerTurn(run, true);
  log(run, combat.isBoss ? 'The Archivist rises from the flood.' : `${combat.enemies.map(e => e.name).join(' and ')} block${combat.enemies.length > 1 ? '' : 's'} the hall.`);
  return combat;
}
export function log(run, text) {
  run.combat.log.push(text);
  if (run.combat.log.length > 4) run.combat.log.shift();
}
function addFx(run, target, text, kind) {
  run.combat.fx.push({ target, text, kind, id: Math.random() });
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      log(run, 'Discard pile shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}
export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  run.stats.turns++;
  if (!first) {
    c.block = hasRelic(run, 'lead_boots') ? Math.floor(c.block / 2) : 0;
  }
  c.maxEnergy = 3 + (c.powers.includes('lantern_oil') ? 1 : 0);
  c.energy = c.maxEnergy + (first && hasRelic(run, 'living_ember') ? 1 : 0);
  if (c.powers.includes('ash_coat')) c.block += 4;
  drawCards(run, 5 + (c.powers.includes('living_index') ? 1 : 0) + (first && hasRelic(run, 'deep_satchel') ? 1 : 0));
}
export function canPlay(run, inst) {
  const cost = cardCost(inst);
  return cost >= 0 && cost <= run.combat.energy && !run.combat.over;
}
export function damageEnemy(run, enemy, base) {
  const c = run.combat;
  let amount = base + c.strength;
  if (c.weak > 0) amount = Math.floor(amount * 0.75);
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  run.stats.damageDealt += dealt;
  addFx(run, `enemy:${enemy.uid}`, dealt > 0 ? `-${dealt}` : 'Blocked', 'dmg');
  return dealt;
}
export function damagePlayer(run, base, source) {
  const c = run.combat;
  let amount = Math.max(0, base);
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  addFx(run, 'player', dealt > 0 ? `-${dealt}` : 'Blocked', 'hurt');
  if (dealt > 0) log(run, `${source} hits you for ${dealt}.`);
  if (run.hp <= 0) { run.hp = 0; c.over = 'lose'; }
  return dealt;
}
export function playCard(run, handIndex, targetIndex = 0) {
  const c = run.combat;
  const inst = c.hand[handIndex];
  if (!inst || !canPlay(run, inst)) return false;
  const def = CARDS[inst.id];
  const v = cardValues(inst);
  c.energy -= cardCost(inst);
  c.hand.splice(handIndex, 1);
  run.stats.cardsPlayed++;
  const targets = def.target === 'all' ? c.enemies.filter(e => e.hp > 0)
    : def.target === 'enemy' ? [c.enemies[targetIndex]].filter(e => e && e.hp > 0) : [];
  if (v.block) { c.block += v.block; addFx(run, 'player', `+${v.block} Block`, 'block'); }
  if (v.strength) { c.strength += v.strength; addFx(run, 'player', `+${v.strength} Str`, 'buff'); }
  if (v.power && !c.powers.includes(v.power)) c.powers.push(v.power);
  if (v.heal) { heal(run, v.heal); addFx(run, 'player', `+${v.heal} HP`, 'heal'); }
  if (v.energy) c.energy += v.energy;
  for (const enemy of targets) {
    if (v.dmg) for (let h = 0; h < (v.hits || 1); h++) if (enemy.hp > 0) damageEnemy(run, enemy, v.dmg);
    if (v.dmgFromBlock && enemy.hp > 0) damageEnemy(run, enemy, Math.max(0, c.block - c.strength));
    if (enemy.hp > 0) {
      if (v.weak) enemy.weak += v.weak;
      if (v.vuln) enemy.vuln += v.vuln;
      if (v.burn) { enemy.burn += v.burn; addFx(run, `enemy:${enemy.uid}`, `Burn ${v.burn}`, 'burn'); }
    }
  }
  if (v.draw) drawCards(run, v.draw);
  if (v.selfDmg) { run.hp = Math.max(0, run.hp - v.selfDmg); if (run.hp <= 0) c.over = 'lose'; }
  (v.exhaust || def.type === 'Power' ? c.exhausted : c.discard).push(inst);
  log(run, `You play ${def.name}${inst.up ? '+' : ''}.`);
  if (c.enemies.every(e => e.hp <= 0) && !c.over) c.over = 'win';
  return true;
}
export function endTurn(run) {
  const c = run.combat;
  if (c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.weak > 0) c.weak--;
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0 || c.over) continue;
    if (enemy.burn > 0) {
      const burnDmg = enemy.burn + (hasRelic(run, 'ember_charm') ? 1 : 0);
      enemy.hp -= burnDmg;
      run.stats.damageDealt += burnDmg;
      addFx(run, `enemy:${enemy.uid}`, `Burn -${burnDmg}`, 'burn');
      log(run, `${enemy.name} burns for ${burnDmg}.`);
      enemy.burn--;
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    const intent = enemy.intent;
    const atk = (base) => enemy.weak > 0 ? Math.floor(base * 0.75) : base;
    if (intent.kind === 'attack') damagePlayer(run, atk(intent.amt), enemy.name);
    else if (intent.kind === 'multi') for (let h = 0; h < intent.hits && !c.over; h++) damagePlayer(run, atk(intent.amt), enemy.name);
    else if (intent.kind === 'block') { enemy.block += intent.amt; log(run, `${enemy.name} gains ${intent.amt} Block.`); }
    else if (intent.kind === 'buff') { enemy.strength += intent.amt; log(run, `${enemy.name} grows stronger (+${intent.amt} Str).`); }
    else if (intent.kind === 'blockbuff') { enemy.block += intent.amt; enemy.strength += intent.buff; log(run, `${enemy.name} seals itself in (+${intent.buff} Str).`); }
    else if (intent.kind === 'debuff') {
      c.weak += intent.weak || 0;
      for (let i = 0; i < (intent.soggy || 0); i++) c.discard.push(makeCard('soggy_page'));
      log(run, `${enemy.name} soaks your satchel: Weak and Soggy Pages.`);
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    chooseIntent(run, enemy);
  }
  if (c.enemies.every(e => e.hp <= 0) && !c.over) c.over = 'win';
  if (!c.over) beginPlayerTurn(run);
}
export function makeReward(run) {
  const c = run.combat;
  let gold = c.isElite ? run.rng.int(55, 80) : run.rng.int(18, 34);
  if (hasRelic(run, 'torn_map')) gold = Math.round(gold * 1.25);
  const choices = [];
  while (choices.length < 3) {
    const roll = run.rng.next();
    const rarity = roll < 0.58 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare';
    const pool = REWARD_POOL.filter(id => CARDS[id].rarity === rarity && !choices.includes(id));
    choices.push(run.rng.pick(pool));
  }
  return { gold, choices, relic: c.isElite ? randomUnownedRelic(run) : null };
}
export function makeShop(run) {
  const cards = run.rng.shuffle(REWARD_POOL).slice(0, 4).map(id => ({
    id, sold: false,
    price: CARDS[id].rarity === 'rare' ? run.rng.int(135, 165) : CARDS[id].rarity === 'uncommon' ? run.rng.int(70, 95) : run.rng.int(40, 60),
  }));
  const relic = randomUnownedRelic(run);
  return { cards, relic, relicPrice: 150, relicSold: false, removePrice: 75, removed: false };
}
