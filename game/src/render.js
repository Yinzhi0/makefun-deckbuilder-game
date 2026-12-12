// Rendering: every screen is DOM built from run state. Buttons carry
// data-action attributes; main.js owns the rules for what they do.
import { CARDS, RELICS, cardCost, cardText } from './data.js';
import { NODE_LABELS, availableNodes, nodeById } from './state.js';
import { intentLabel, canPlay } from './combat.js';
import { icon, courierSvg, creatureSvg, cardArt } from './art.js';

const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function cardHtml(inst, opts = {}) {
  const def = CARDS[inst.id];
  const cost = cardCost(inst);
  const cls = ['card', `rarity-${def.rarity}`, `type-${def.type.toLowerCase()}`,
    opts.selected ? 'selected' : '', opts.disabled ? 'disabled' : '', opts.small ? 'small' : '', opts.big ? 'big' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-index="${opts.index ?? ''}"` : '';
  return `<button class="${cls}"${style}${action} ${opts.disabled ? 'aria-disabled="true"' : ''} title="${esc(def.name)} — ${esc(cardText(inst))}">
    <span class="card-cost ${cost < 0 ? 'unplayable' : ''}">${cost < 0 ? '—' : cost}</span>
    <span class="card-name">${esc(def.name)}${inst.up ? '<span class="plus">+</span>' : ''}</span>
    ${cardArt(def)}
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${esc(cardText(inst))}</span>
    ${opts.keyHint ? `<span class="card-key">${opts.keyHint}</span>` : ''}
    ${opts.price !== undefined ? `<span class="card-price">${icon('coin', 16)} ${opts.price}</span>` : ''}
  </button>`;
}
function relicChips(run) {
  return run.relics.map(id => `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].desc)}">${icon(RELICS[id].icon, 18)}</span>`).join('');
}
export function topBar(run) {
  const floor = run.currentNode ? nodeById(run, run.currentNode).floor + 1 : 0;
  return `<header class="topbar">
    <div class="brand">${icon('flame', 22)} EMBERBOUND POST</div>
    <div class="stat hp-stat">${icon('heart', 20)} <b>${run.hp}</b>/${run.maxHp}</div>
    <div class="stat gold-stat">${icon('coin', 20)} <b>${run.gold}</b> gold</div>
    <div class="stat">${icon('map', 20)} Hall ${floor}/9</div>
    <div class="relics">${relicChips(run)}</div>
    <button class="top-btn" data-action="toggle-deck">${icon('deck', 19)} Deck ${run.deck.length} <kbd>D</kbd></button>
    <div class="seed">seed ${run.seed}</div>
  </header>`;
}
function backdrop() {
  let shelves = '';
  for (let i = 0; i < 7; i++) {
    const x = 30 + i * 185;
    shelves += `<g opacity="${0.16 + (i % 3) * 0.05}"><path d="M${x} 640 V180 Q${x + 70} 110 ${x + 140} 180 V640" fill="none" stroke="#9fd8e8" stroke-width="10"/>
      ${[250, 350, 450, 550].map(y => `<line x1="${x + 8}" y1="${y}" x2="${x + 132}" y2="${y}" stroke="#9fd8e8" stroke-width="6"/>`).join('')}</g>`;
  }
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="none" aria-hidden="true">${shelves}
    <path d="M0 692 Q160 678 320 692 T640 692 T960 692 T1280 692 V800 H0Z" fill="#0a2e3d" opacity=".85"/>
    <path d="M0 692 Q160 678 320 692 T640 692 T960 692 T1280 692" fill="none" stroke="#57b6c9" stroke-width="3" opacity=".55"/>
    ${[720, 748, 774].map((y, i) => `<path d="M${80 + i * 130} ${y} h180 M${560 + i * 90} ${y + 6} h240 M${980 - i * 60} ${y} h170" stroke="#ffb347" stroke-width="3" opacity=".22" stroke-linecap="round"/>`).join('')}
  </svg>`;
}
function statusChips(list) {
  return list.filter(([, v]) => v > 0).map(([label, v, cls]) =>
    `<span class="chip ${cls}">${label} ${v}</span>`).join('');
}
function hpBar(hp, max, block) {
  const pct = Math.max(0, Math.min(100, hp / max * 100));
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">${hp}/${max}</span></div>`;
}
function fxHtml(run, target) {
  return run.combat.fx.filter(f => f.target === target)
    .map((f, i) => `<span class="fx fx-${f.kind}" style="left:${38 + i * 16}%">${esc(f.text)}</span>`).join('');
}
const INTENT_ICONS = { attack: 'sword', multi: 'sword', block: 'shield', buff: 'up', blockbuff: 'shield', debuff: 'hex' };
function combatScreen(run) {
  const c = run.combat;
  const selected = c.hand[run.selected];
  const targeting = selected && CARDS[selected.id].target === 'enemy';
  const enemies = c.enemies.map((e, i) => `
    <div class="enemy ${e.hp <= 0 ? 'dead' : ''} ${targeting && e.hp > 0 ? 'targetable' : ''}" data-action="target" data-index="${i}" role="button" aria-label="Target ${esc(e.name)}">
      <div class="intent intent-${e.intent.kind}">${icon(INTENT_ICONS[e.intent.kind], 20)} ${esc(intentLabel(e.intent))}</div>
      <div class="figure-wrap">${creatureSvg(e.art, e.name)}${fxHtml(run, `enemy:${e.uid}`)}</div>
      <div class="unit-name">${esc(e.name)}</div>
      ${hpBar(Math.max(0, e.hp), e.maxHp, e.block)}
      <div class="chips">${statusChips([['Block', e.block, 'block'], ['Weak', e.weak, 'weak'], ['Vulnerable', e.vuln, 'vuln'], ['Burn', e.burn, 'burn'], ['Strength', e.strength, 'str']])}</div>
    </div>`).join('');
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => {
    const mid = (n - 1) / 2;
    const rot = (i - mid) * 3.5;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(inst, {
      action: 'card', index: i, selected: i === run.selected,
      disabled: !canPlay(run, inst), keyHint: i + 1,
      style: `transform: rotate(${rot}deg) translateY(${lift}px); z-index:${i === run.selected ? 30 : i + 1}`,
    });
  }).join('');
  return `${topBar(run)}
  <main class="combat">
    <section class="arena">
      <div class="player">
        <div class="figure-wrap">${courierSvg()}${fxHtml(run, 'player')}</div>
        <div class="unit-name">The Courier</div>
        ${hpBar(run.hp, run.maxHp, c.block)}
        <div class="chips">${statusChips([['Block', c.block, 'block'], ['Strength', c.strength, 'str'], ['Weak', c.weak, 'weak']])}
          ${c.powers.map(p => `<span class="chip power">${esc(CARDS[p].name)}</span>`).join('')}</div>
      </div>
      <div class="versus">${c.isBoss ? 'THE LAST DELIVERY' : c.isElite ? 'ELITE' : `TURN ${c.turn}`}</div>
      <div class="enemies">${enemies}</div>
    </section>
    <section class="combat-bottom">
      <div class="pile draw-pile" title="Draw pile">${icon('deck', 30)}<b>${c.drawPile.length}</b><span>DECK</span></div>
      <div class="energy" title="Energy: spend it to play cards">
        <div class="energy-orb">${icon('flame', 30)}<b>${c.energy}/${c.maxEnergy}</b></div><span>ENERGY</span>
      </div>
      <div class="hand">${hand || '<div class="empty-hand">Hand empty — end the turn.</div>'}</div>
      <div class="turn-box">
        <div class="log">${c.log.map(l => `<div>${esc(l)}</div>`).join('')}</div>
        <button class="end-turn" data-action="end-turn">End Turn <kbd>E</kbd></button>
        <div class="hint">${targeting ? 'Choose a target ↑' : 'Click a card · keys 1–9'}</div>
      </div>
      <div class="pile discard-pile" title="Discard pile">${icon('cards', 30)}<b>${c.discard.length}</b><span>DISCARD</span></div>
    </section>
  </main>`;
}
const NODE_ICONS = { fight: 'sword', elite: 'skull', rest: 'moon', shop: 'shop', event: 'question', boss: 'key' };
function mapScreen(run) {
  const avail = new Set(availableNodes(run).map(n => n.id));
  const edges = run.map.flatMap(node => node.edges.map(id => {
    const t = nodeById(run, id);
    const live = run.currentNode === node.id && avail.has(id);
    const walked = node.done && (t.done || run.currentNode === id);
    return `<line x1="${node.x}" y1="${node.y}" x2="${t.x}" y2="${t.y}" class="edge ${live ? 'live' : ''} ${walked ? 'walked' : ''}"/>`;
  })).join('');
  const nodes = run.map.map(node => `
    <button class="node node-${node.type} ${avail.has(node.id) ? 'available' : ''} ${node.done ? 'done' : ''} ${run.currentNode === node.id ? 'current' : ''}"
      style="left:${node.x}px; top:${node.y}px" ${avail.has(node.id) ? `data-action="node" data-index="${node.id}"` : 'disabled'}
      title="${NODE_LABELS[node.type]} — hall ${node.floor + 1}">
      ${icon(node.done ? 'check' : NODE_ICONS[node.type], node.type === 'boss' ? 34 : 26)}
      <span>${NODE_LABELS[node.type]}</span>
    </button>`).join('');
  const legend = Object.keys(NODE_LABELS).map(t =>
    `<span class="legend-item legend-${t}">${icon(NODE_ICONS[t], 17)} ${NODE_LABELS[t]}</span>`).join('');
  return `${topBar(run)}
  <main class="map-screen">
    <div class="map-head">
      <h1>The Flooded Archive</h1>
      <p>Choose your route to the Archivist. Elites guard relics; rests mend or sharpen; the water does not wait.</p>
      <div class="legend">${legend}</div>
    </div>
    <div class="map-board">
      <svg class="map-edges" viewBox="0 0 1280 800" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
      <div class="map-start">ENTRANCE</div><div class="map-end">DELIVERY</div>
    </div>
    ${run.message ? `<div class="toast">${esc(run.message)}</div>` : ''}
  </main>`;
}
function rewardScreen(run) {
  const r = run.reward;
  return `${topBar(run)}<main class="panel-screen">
    <h1 class="panel-title">The hall is quiet. The ember breathes.</h1>
    <div class="reward-banner">${icon('coin', 22)} +${r.gold} gold
      ${r.relic ? `<span class="reward-relic">${icon(RELICS[r.relic].icon, 22)} Relic: <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].desc)}</span>` : ''}</div>
    <p class="panel-sub">Add one card to your deck — or travel light.</p>
    <div class="card-row">${r.choices.map((id, i) => cardHtml({ id, up: false }, { action: 'reward-card', index: i, big: true, keyHint: i + 1 })).join('')}</div>
    <button class="big-btn ghost" data-action="reward-skip">Skip — keep the deck lean</button>
  </main>`;
}
function shopScreen(run) {
  const s = run.shop;
  return `${topBar(run)}<main class="panel-screen">
    <h1 class="panel-title">The Dry Goods Counter</h1>
    <p class="panel-sub">"Everything's damp except the prices." You have <b>${run.gold} gold</b>.</p>
    <div class="card-row shop-row">${s.cards.map((item, i) => item.sold
      ? `<div class="sold-slot">SOLD</div>`
      : cardHtml({ id: item.id, up: false }, { action: 'shop-card', index: i, price: item.price, disabled: run.gold < item.price })).join('')}
    </div>
    <div class="shop-extras">
      ${s.relic && !s.relicSold ? `<button class="big-btn" data-action="shop-relic" ${run.gold < s.relicPrice ? 'disabled' : ''}>${icon(RELICS[s.relic].icon, 20)} ${esc(RELICS[s.relic].name)} — ${esc(RELICS[s.relic].desc)} · ${s.relicPrice} gold</button>` : ''}
      ${!s.removed ? `<button class="big-btn" data-action="shop-remove" ${run.gold < s.removePrice ? 'disabled' : ''}>${icon('hex', 20)} Blot out a card from your deck · ${s.removePrice} gold</button>` : ''}
      <button class="big-btn primary" data-action="leave-room">Leave the shop →</button>
    </div>
    ${run.message ? `<div class="toast">${esc(run.message)}</div>` : ''}
  </main>`;
}
function restScreen(run) {
  const healAmt = Math.floor(run.maxHp * 0.3);
  return `${topBar(run)}<main class="panel-screen">
    <h1 class="panel-title">A Dry Landing</h1>
    <p class="panel-sub">Above the waterline, the ember dries your coat and waits for instructions.</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal">${icon('moon', 44)}<b>Rest</b><span>Heal ${healAmt} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + healAmt)})</span></button>
      <button class="choice-card" data-action="rest-upgrade">${icon('quill', 44)}<b>Annotate</b><span>Upgrade one card in your deck, permanently</span></button>
    </div>
  </main>`;
}
function deckPickScreen(run, title, sub, action, filter) {
  const cards = run.deck.map((inst, i) => ({ inst, i })).filter(({ inst }) => filter(inst));
  return `${topBar(run)}<main class="panel-screen">
    <h1 class="panel-title">${title}</h1><p class="panel-sub">${sub}</p>
    <div class="deck-grid">${cards.map(({ inst, i }) => cardHtml(inst, { action, index: i, small: true })).join('') || '<p>No eligible cards.</p>'}</div>
    <button class="big-btn ghost" data-action="back-to-room">Back</button>
  </main>`;
}
function eventScreen(run) {
  const e = run.event;
  return `${topBar(run)}<main class="panel-screen event-screen">
    <div class="event-art">${icon('question', 54)}</div>
    <h1 class="panel-title">${esc(e.title)}</h1>
    <p class="event-body">${esc(e.body)}</p>
    ${run.message
      ? `<div class="toast big-toast">${esc(run.message)}</div><button class="big-btn primary" data-action="leave-room">Continue →</button>`
      : `<div class="choice-col">${e.choices.map((ch, i) =>
          `<button class="choice-btn" data-action="event-choice" data-index="${i}"><kbd>${i + 1}</kbd> ${esc(ch.label)}</button>`).join('')}</div>`}
  </main>`;
}
function titleScreen(run) {
  return `<main class="title-screen">
    <div class="title-left">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER</div>
      <h1>EMBERBOUND<br>POST</h1>
      <p class="title-story">You are the last courier of a flooded archive, carrying a living ember
      that must reach the Drowned Archivist before the water takes the last dry page.
      Build your deck hall by hall. Every route ends at the same door.</p>
      <button class="big-btn primary start-btn" data-action="start">Begin the delivery →</button>
      <div class="title-seed">run seed ${run.seed} · replay any run with ?seed=</div>
    </div>
    <div class="title-right">
      <div class="title-courier">${courierSvg()}</div>
      <div class="howto">
        <div>${icon('map', 22)}<span><b>Choose a route</b> across 9 halls — fights, elites, rests, shops, events, then the boss.</span></div>
        <div>${icon('flame', 22)}<span><b>3 Energy, draw 5.</b> Play attacks, Block, Burn, Weak and Powers. Enemies telegraph their intent.</span></div>
        <div>${icon('cards', 22)}<span><b>Draft as you go:</b> win a card after every fight, buy relics, upgrade at rests, blot out the dead weight.</span></div>
        <div>${icon('sword', 22)}<span><b>Mouse or keyboard:</b> click cards and targets, or keys 1–9, E to end turn, D for your deck.</span></div>
      </div>
    </div>
  </main>`;
}
function endScreen(run, won) {
  const s = run.stats;
  const deckCounts = {};
  for (const c of run.deck) deckCounts[CARDS[c.id].name + (c.up ? '+' : '')] = (deckCounts[CARDS[c.id].name + (c.up ? '+' : '')] || 0) + 1;
  return `${topBar(run)}<main class="panel-screen end-screen">
    <div class="end-art">${won ? courierSvg() : icon('drop', 90)}</div>
    <h1 class="panel-title">${won ? 'Delivered. The archive lights up.' : 'The ember goes out.'}</h1>
    <p class="panel-sub">${won
      ? 'The Archivist takes the flame with both hands, and shelf by shelf, the flooded halls begin to glow.'
      : 'Somewhere above the waterline, another courier is already lacing their boots.'}</p>
    <div class="stats-grid">
      <div><b>${s.floors}</b><span>halls crossed</span></div>
      <div><b>${s.fightsWon}</b><span>fights won</span></div>
      <div><b>${s.cardsPlayed}</b><span>cards played</span></div>
      <div><b>${s.damageDealt}</b><span>damage dealt</span></div>
      <div><b>${s.turns}</b><span>turns taken</span></div>
      <div><b>${run.deck.length}</b><span>cards in final deck</span></div>
    </div>
    <div class="final-deck">${Object.entries(deckCounts).map(([name, n]) => `<span>${esc(name)} ×${n}</span>`).join('')}</div>
    <button class="big-btn primary" data-action="restart">New run (new seed) →</button>
  </main>`;
}
function deckOverlay(run) {
  const sorted = [...run.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="overlay" data-action="toggle-deck"><div class="overlay-box" >
    <h2>Your deck — ${run.deck.length} cards</h2>
    <div class="deck-grid">${sorted.map(inst => cardHtml(inst, { small: true })).join('')}</div>
    <p class="panel-sub">Click anywhere or press D / Esc to close.</p>
  </div></div>`;
}
export function render(run) {
  let body;
  switch (run.screen) {
    case 'title': body = titleScreen(run); break;
    case 'map': body = mapScreen(run); break;
    case 'combat': body = combatScreen(run); break;
    case 'reward': body = rewardScreen(run); break;
    case 'shop': body = shopScreen(run); break;
    case 'rest': body = restScreen(run); break;
    case 'upgrade': body = deckPickScreen(run, 'Annotate a card', 'The ember underlines it. Upgraded cards keep their + for the whole run.', 'upgrade-card', c => !c.up && CARDS[c.id].rarity !== 'status'); break;
    case 'remove': body = deckPickScreen(run, 'Blot out a card', 'It dissolves into the floodwater, and your deck is leaner for it.', 'remove-card', () => true); break;
    case 'event': body = eventScreen(run); break;
    case 'victory': body = endScreen(run, true); break;
    case 'defeat': body = endScreen(run, false); break;
    default: body = mapScreen(run);
  }
  return `${backdrop()}<div class="screen">${body}</div>${run.overlay === 'deck' ? deckOverlay(run) : ''}`;
}
