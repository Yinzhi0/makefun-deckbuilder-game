// Emberbound Post — bootstrap and input. Mouse: click cards, targets, rooms.
// Keyboard: 1-9 play/choose, E end turn, D deck, Esc deselect/close.
import { CARDS, RELICS } from './data.js';
import { createRun, nodeById, gainRelic, heal, pickEvent, applyEventChoice, hasRelic, makeCard } from './state.js';
import { startCombat, playCard, endTurn, makeReward, makeShop, canPlay } from './combat.js';
import { render } from './render.js';
import { setupShot } from './shots.js';
import { seedFromUrl } from './random.js';
import { blip } from './audio.js';

const stage = document.getElementById('stage');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let run = createRun(seedFromUrl());
if (shot) setupShot(run, shot);
let fxTimer = null;

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function draw() {
  stage.innerHTML = render(run);
  status.textContent = run.screen === 'combat' && run.combat
    ? `Turn ${run.combat.turn}. Energy ${run.combat.energy}. Your HP ${run.hp}. Enemies: ${run.combat.enemies.map(e => `${e.name} ${Math.max(0, e.hp)} HP, intent ${e.intent.kind}`).join('; ')}.`
    : `Emberbound Post. Screen: ${run.screen}. HP ${run.hp} of ${run.maxHp}, ${run.gold} gold, deck of ${run.deck.length}.`;
  if (!shot && run.combat && run.combat.fx.length) {
    clearTimeout(fxTimer);
    fxTimer = setTimeout(() => { if (run.combat) { run.combat.fx = []; draw(); } }, 1100);
  }
}
function toMap(message = '') {
  run.screen = 'map';
  run.message = message;
  run.selected = -1;
}
function finishNode() {
  const node = nodeById(run, run.currentNode);
  if (node) node.done = true;
}
function enterNode(id) {
  const node = nodeById(run, id);
  run.currentNode = id;
  run.message = '';
  run.stats.floors = Math.max(run.stats.floors, node.floor + 1);
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node);
    run.screen = 'combat';
  } else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'shop') { run.shop = makeShop(run); run.screen = 'shop'; }
  else if (node.type === 'event') { run.event = pickEvent(run); run.screen = 'event'; }
  blip('click');
}
function afterCombatAction() {
  const c = run.combat;
  if (!c.over) return;
  finishNode();
  if (c.over === 'lose') { run.screen = 'defeat'; blip('hurt'); return; }
  run.stats.fightsWon++;
  if (hasRelic(run, 'ash_amulet')) heal(run, 3);
  if (c.isBoss) { run.screen = 'victory'; blip('win'); return; }
  run.reward = makeReward(run);
  run.gold += run.reward.gold;
  run.stats.goldEarned += run.reward.gold;
  if (run.reward.relic) gainRelic(run, run.reward.relic);
  run.screen = 'reward';
  blip('win');
}
function tryPlayCard(index) {
  const c = run.combat;
  const inst = c.hand[index];
  if (!inst || !canPlay(run, inst)) { blip('hurt'); return; }
  const alive = c.enemies.map((e, i) => ({ e, i })).filter(({ e }) => e.hp > 0);
  if (CARDS[inst.id].target === 'enemy' && alive.length > 1 && run.selected !== index) {
    run.selected = index;
    blip('click');
    return;
  }
  run.selected = -1;
  if (playCard(run, index, alive[0]?.i ?? 0)) blip(CARDS[inst.id].type === 'Attack' ? 'hit' : 'card');
  afterCombatAction();
}
const actions = {
  'start': () => { run.screen = 'map'; blip('click'); },
  'restart': () => { run = createRun(Math.floor(Math.random() * 900000) + 100000); run.screen = 'map'; },
  'node': (el) => enterNode(el.dataset.index),
  'card': (el) => tryPlayCard(Number(el.dataset.index)),
  'target': (el) => {
    if (run.selected >= 0) {
      const index = run.selected;
      run.selected = -1;
      if (playCard(run, index, Number(el.dataset.index))) blip('hit');
      afterCombatAction();
    }
  },
  'end-turn': () => { run.selected = -1; endTurn(run); blip('click'); afterCombatAction(); },
  'toggle-deck': () => { run.overlay = run.overlay === 'deck' ? null : 'deck'; },
  'reward-card': (el) => {
    const id = run.reward.choices[Number(el.dataset.index)];
    run.deck.push(makeCard(id));
    toMap(`${CARDS[id].name} added to your deck (${run.deck.length} cards). Choose the next hall.`);
    blip('gold');
  },
  'reward-skip': () => toMap('You travel light. Choose the next hall.'),
  'shop-card': (el) => {
    const item = run.shop.cards[Number(el.dataset.index)];
    if (item.sold || run.gold < item.price) return;
    run.gold -= item.price; item.sold = true;
    run.deck.push(makeCard(item.id));
    run.message = `${CARDS[item.id].name} added to your deck.`;
    blip('gold');
  },
  'shop-relic': () => {
    if (run.gold < run.shop.relicPrice) return;
    run.gold -= run.shop.relicPrice;
    gainRelic(run, run.shop.relic);
    run.message = `Relic claimed: ${RELICS[run.shop.relic].name}.`;
    run.shop.relicSold = true;
    blip('gold');
  },
  'shop-remove': () => { run.pickContext = 'shop'; run.screen = 'remove'; },
  'remove-card': (el) => {
    const [gone] = run.deck.splice(Number(el.dataset.index), 1);
    run.gold -= run.shop.removePrice;
    run.shop.removed = true;
    run.screen = 'shop';
    run.message = `${CARDS[gone.id].name} blotted out of your deck.`;
  },
  'rest-heal': () => {
    const amount = Math.floor(run.maxHp * 0.3);
    heal(run, amount);
    finishNode();
    toMap(`You rest by the ember and heal ${amount} HP. Choose the next hall.`);
  },
  'rest-upgrade': () => { run.pickContext = 'rest'; run.screen = 'upgrade'; },
  'upgrade-card': (el) => {
    const card = run.deck[Number(el.dataset.index)];
    card.up = true;
    finishNode();
    toMap(`${CARDS[card.id].name}+ — annotated in emberlight. Choose the next hall.`);
    blip('gold');
  },
  'back-to-room': () => { run.screen = run.pickContext === 'shop' ? 'shop' : 'rest'; },
  'event-choice': (el) => {
    const choice = run.event.choices[Number(el.dataset.index)];
    run.message = applyEventChoice(run, choice.effect);
    blip('click');
  },
  'leave-room': () => { finishNode(); toMap('Choose the next hall.'); },
};
stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) { handler(el); draw(); }
});
addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'd') { actions['toggle-deck'](); draw(); return; }
  if (key === 'escape') { run.overlay = null; run.selected = -1; draw(); return; }
  if (run.overlay) return;
  if (key === 'e' && run.screen === 'combat') { actions['end-turn'](); draw(); return; }
  if (key === 'enter' && run.screen === 'title') { actions.start(); draw(); return; }
  const n = Number(key);
  if (n >= 1 && n <= 9) {
    if (run.screen === 'combat') tryPlayCard(n - 1);
    else if (run.screen === 'reward' && n <= 3) actions['reward-card']({ dataset: { index: n - 1 } });
    else if (run.screen === 'event' && !run.message && n <= run.event.choices.length) actions['event-choice']({ dataset: { index: n - 1 } });
    else return;
    draw();
  }
});
draw();
