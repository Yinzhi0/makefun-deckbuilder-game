// All content definitions: cards, enemies, relics and events.
// A card's effects are plain data; combat.js interprets them. `up` overrides
// effect values for the upgraded (+) version of the card.
export const CARDS = {
  spark_jab:      { name: 'Spark Jab', cost: 1, type: 'Attack', rarity: 'starter', target: 'enemy', icon: 'flame', hue: 18, e: { dmg: 7 }, up: { dmg: 10 }, desc: 'Deal {dmg} damage.' },
  paper_guard:    { name: 'Paper Guard', cost: 1, type: 'Skill', rarity: 'starter', target: 'none', icon: 'shield', hue: 210, e: { block: 6 }, up: { block: 9 }, desc: 'Gain {block} Block.' },
  kindling:       { name: 'Kindling', cost: 0, type: 'Skill', rarity: 'starter', target: 'none', icon: 'leaf', hue: 95, e: { draw: 1, energy: 1, exhaust: 1 }, up: { draw: 2 }, desc: 'Gain {energy} Energy. Draw {draw}. Exhaust.' },
  ember_arc:      { name: 'Ember Arc', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', icon: 'arc', hue: 28, e: { dmg: 4, hits: 2 }, up: { dmg: 5 }, desc: 'Deal {dmg} damage {hits} times.' },
  postmark_slam:  { name: 'Postmark Slam', cost: 2, type: 'Attack', rarity: 'common', target: 'enemy', icon: 'stamp', hue: 350, e: { dmg: 14, weak: 1 }, up: { dmg: 19, weak: 2 }, desc: 'Deal {dmg} damage. Apply {weak} Weak.' },
  waxed_canvas:   { name: 'Waxed Canvas', cost: 1, type: 'Skill', rarity: 'common', target: 'none', icon: 'umbrella', hue: 190, e: { block: 8 }, up: { block: 12 }, desc: 'Gain {block} Block.' },
  quick_sort:     { name: 'Quick Sort', cost: 0, type: 'Skill', rarity: 'common', target: 'none', icon: 'cards', hue: 265, e: { draw: 2, exhaust: 1 }, up: { draw: 3 }, desc: 'Draw {draw} cards. Exhaust.' },
  ink_splash:     { name: 'Ink Splash', cost: 1, type: 'Attack', rarity: 'common', target: 'all', icon: 'drop', hue: 235, e: { dmg: 5, vuln: 1 }, up: { dmg: 7, vuln: 2 }, desc: 'Deal {dmg} damage to ALL enemies. Apply {vuln} Vulnerable.' },
  dampen:         { name: 'Dampen', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', icon: 'wave', hue: 200, e: { dmg: 3, weak: 2 }, up: { dmg: 5, weak: 3 }, desc: 'Deal {dmg} damage. Apply {weak} Weak.' },
  brimstone_stamp:{ name: 'Brimstone Stamp', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', icon: 'stamp', hue: 12, e: { dmg: 5, burn: 3 }, up: { dmg: 7, burn: 5 }, desc: 'Deal {dmg} damage. Apply {burn} Burn.' },
  marginalia:     { name: 'Marginalia', cost: 0, type: 'Skill', rarity: 'common', target: 'enemy', icon: 'quill', hue: 45, e: { weak: 1, vuln: 1, exhaust: 1 }, up: { weak: 2, vuln: 2 }, desc: 'Apply {weak} Weak and {vuln} Vulnerable. Exhaust.' },
  desperate_post: { name: 'Desperate Delivery', cost: 0, type: 'Attack', rarity: 'common', target: 'enemy', icon: 'bolt', hue: 55, e: { dmg: 8, selfDmg: 3 }, up: { dmg: 12 }, desc: 'Deal {dmg} damage. Lose {selfDmg} HP.' },
  stoke:          { name: 'Stoke the Flame', cost: 1, type: 'Power', rarity: 'uncommon', target: 'none', icon: 'flame', hue: 24, e: { strength: 2 }, up: { strength: 3 }, desc: 'Gain {strength} Strength for this fight.' },
  sealed_order:   { name: 'Sealed Order', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'enemy', icon: 'seal', hue: 330, e: { dmg: 10, draw: 2 }, up: { dmg: 15, draw: 3 }, desc: 'Deal {dmg} damage. Draw {draw} cards.' },
  paper_storm:    { name: 'Paper Storm', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'all', icon: 'storm', hue: 215, e: { dmg: 9 }, up: { dmg: 13 }, desc: 'Deal {dmg} damage to ALL enemies.' },
  return_sender:  { name: 'Return to Sender', cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', icon: 'return', hue: 160, e: { block: 6, dmgFromBlock: 1 }, up: { block: 9 }, desc: 'Gain {block} Block. Deal damage equal to your Block.' },
  cauterize:      { name: 'Cauterize', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'none', icon: 'heart', hue: 355, e: { heal: 6, exhaust: 1 }, up: { heal: 10 }, desc: 'Heal {heal} HP. Exhaust.' },
  fan_coals:      { name: 'Fan the Coals', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'all', icon: 'fan', hue: 20, e: { burn: 2, draw: 1 }, up: { burn: 3, draw: 2 }, desc: 'Apply {burn} Burn to ALL enemies. Draw {draw}.' },
  ash_coat:       { name: 'Ash Coat', cost: 1, type: 'Power', rarity: 'uncommon', target: 'none', icon: 'coat', hue: 230, e: { power: 'ash_coat' }, up: { cost: 0 }, desc: 'At the start of your turn, gain 4 Block.' },
  glass_umbrella: { name: 'Glass Umbrella', cost: 2, type: 'Skill', rarity: 'uncommon', target: 'none', icon: 'umbrella', hue: 185, e: { block: 14, draw: 1 }, up: { block: 18, draw: 2 }, desc: 'Gain {block} Block. Draw {draw}.' },
  lantern_oil:    { name: 'Lantern Oil', cost: 1, type: 'Power', rarity: 'rare', target: 'none', icon: 'lantern', hue: 40, e: { power: 'lantern_oil' }, up: { cost: 0 }, desc: 'Gain 1 extra Energy at the start of each turn.' },
  living_index:   { name: 'The Living Index', cost: 2, type: 'Power', rarity: 'rare', target: 'none', icon: 'book', hue: 275, e: { power: 'living_index' }, up: { cost: 1 }, desc: 'Draw 1 extra card at the start of each turn.' },
  phoenix_post:   { name: 'Phoenix Post', cost: 3, type: 'Attack', rarity: 'rare', target: 'all', icon: 'phoenix', hue: 8, e: { dmg: 16, heal: 4, exhaust: 1 }, up: { dmg: 22, heal: 6 }, desc: 'Deal {dmg} damage to ALL enemies. Heal {heal} HP. Exhaust.' },
  soggy_page:     { name: 'Soggy Page', cost: -1, type: 'Status', rarity: 'status', target: 'none', icon: 'drop', hue: 210, e: {}, up: {}, desc: 'Unplayable. It drips on everything.' },
};
export const REWARD_POOL = Object.keys(CARDS).filter(id => ['common', 'uncommon', 'rare'].includes(CARDS[id].rarity));
export function cardValues(inst) {
  const def = CARDS[inst.id];
  return { ...def.e, ...(inst.up ? def.up : {}) };
}
export function cardCost(inst) {
  const def = CARDS[inst.id];
  return inst.up && def.up.cost !== undefined ? def.up.cost : def.cost;
}
export function cardText(inst) {
  const v = cardValues(inst);
  return CARDS[inst.id].desc.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
}
export const RELICS = {
  living_ember:   { name: 'The Living Ember', icon: 'flame', desc: 'Gain 1 Energy on the first turn of each fight.' },
  brass_compass:  { name: 'Brass Compass', icon: 'compass', desc: 'Start each fight with 8 Block.' },
  torn_map:       { name: 'Torn Map', icon: 'map', desc: 'Earn 25% more gold from fights.' },
  wax_heart:      { name: 'Wax Heart', icon: 'heart', desc: '+10 Max HP. Heal 10 HP now.' },
  ash_amulet:     { name: 'Ash Amulet', icon: 'amulet', desc: 'Heal 3 HP after each fight.' },
  iron_quill:     { name: 'Iron Quill', icon: 'quill', desc: 'Start each fight with 1 Strength.' },
  deep_satchel:   { name: 'Deep Satchel', icon: 'bag', desc: 'Draw 1 extra card on the first turn of each fight.' },
  ember_charm:    { name: 'Ember Charm', icon: 'charm', desc: 'Your Burn deals +1 damage each turn.' },
  lead_boots:     { name: 'Lead Boots', icon: 'boot', desc: 'Keep half your Block between turns.' },
};
export const ENEMIES = {
  ink_mite:    { name: 'Ink Mite', art: 'mite', hp: [24, 29], moves: [ { kind: 'attack', amt: 5 }, { kind: 'block', amt: 7 }, { kind: 'attack', amt: 7 } ] },
  paper_crane: { name: 'Paper Crane', art: 'crane', hp: [26, 31], moves: [ { kind: 'multi', amt: 2, hits: 3 }, { kind: 'attack', amt: 7 }, { kind: 'block', amt: 6 } ] },
  shelf_wraith:{ name: 'Shelf Wraith', art: 'wraith', hp: [31, 36], moves: [ { kind: 'attack', amt: 8 }, { kind: 'debuff', weak: 1, soggy: 1 }, { kind: 'attack', amt: 6 } ] },
  drowned_clerk:{ name: 'Drowned Clerk', art: 'clerk', hp: [37, 44], moves: [ { kind: 'block', amt: 10 }, { kind: 'attack', amt: 10 }, { kind: 'buff', amt: 2 } ] },
  flood_hound: { name: 'Flood Hound', art: 'hound', hp: [41, 48], moves: [ { kind: 'attack', amt: 11 }, { kind: 'multi', amt: 4, hits: 2 }, { kind: 'buff', amt: 2 } ] },
  catalog_golem:{ name: 'Catalog Golem', art: 'golem', elite: true, hp: [74, 80], moves: [ { kind: 'attack', amt: 12 }, { kind: 'block', amt: 12 }, { kind: 'multi', amt: 5, hits: 2 }, { kind: 'buff', amt: 2 } ] },
  sub_librarian:{ name: 'The Sub-Librarian', art: 'librarian', elite: true, hp: [67, 73], moves: [ { kind: 'debuff', weak: 1, soggy: 2 }, { kind: 'attack', amt: 11 }, { kind: 'block', amt: 12 }, { kind: 'attack', amt: 14 } ] },
  archivist:   { name: 'The Drowned Archivist', art: 'archivist', boss: true, hp: [150, 150], moves: [ { kind: 'attack', amt: 14 }, { kind: 'multi', amt: 5, hits: 3 }, { kind: 'blockbuff', amt: 14, buff: 2 }, { kind: 'debuff', weak: 2, soggy: 2 }, { kind: 'attack', amt: 18 } ] },
};
export const ENCOUNTERS = {
  early: [['ink_mite', 'paper_crane'], ['shelf_wraith'], ['ink_mite', 'ink_mite'], ['paper_crane', 'ink_mite']],
  late: [['drowned_clerk', 'paper_crane'], ['flood_hound'], ['shelf_wraith', 'ink_mite'], ['drowned_clerk', 'shelf_wraith'], ['flood_hound', 'paper_crane']],
  elite: [['catalog_golem'], ['sub_librarian']],
  boss: [['archivist']],
};
export const EVENTS = [
  { id: 'shrine', title: 'A Dry Shrine', body: 'Above the waterline, someone has kept a candle shrine dry for years. The ember in your satchel leans toward it like a plant to light.',
    choices: [ { label: 'Pray — heal 14 HP', effect: 'heal14' }, { label: 'Take the offering coins — gain 55 gold', effect: 'gold55' }, { label: 'Leave it be', effect: 'nothing' } ] },
  { id: 'scribe', title: 'The Copyist', body: 'A scribe copies the same page over and over as the ink runs. "One more copy," she says, "and it will finally stay written."',
    choices: [ { label: 'Let her copy a card — duplicate a random card', effect: 'duplicate' }, { label: 'Ask her to blot one out — remove a random card', effect: 'removeRandom' }, { label: 'Walk on', effect: 'nothing' } ] },
  { id: 'floodgate', title: 'The Floodgate', body: 'A brass floodgate hums with pressure. Forcing it would drain the next hall — or burst it.',
    choices: [ { label: 'Force it — lose 8 HP, gain a relic', effect: 'relicForHp' }, { label: 'Oil the wheel — pay 40 gold, heal 10 HP', effect: 'payHeal' }, { label: 'Take the long way', effect: 'nothing' } ] },
  { id: 'marginalia', title: 'Notes in the Margin', body: 'A previous courier annotated this wall in pencil: shortcuts, warnings, and one underlined sentence — "the flame is the address."',
    choices: [ { label: 'Study the notes — upgrade a random card', effect: 'upgradeRandom' }, { label: 'Add your own note — gain 35 gold in dropped coins', effect: 'gold35' }, { label: 'Keep moving', effect: 'nothing' } ] },
];
