// Ember Vault: card, enemy, relic and potion tables. Original names and numbers.
// A card's `fx` list is read by the engine: each entry is one effect the card applies.
// `up` holds the upgraded numbers an upgraded copy uses instead of the base ones.

export const CARDS = {
  jab:      { name: 'Ember Jab',    cost: 1, type: 'attack', rarity: 'starter', art: 'flame',  hue: 18,  text: 'Deal 6 damage.', fx: [{ k: 'damage', n: 6 }], up: { text: 'Deal 9 damage.', fx: [{ k: 'damage', n: 9 }] } },
  guard:    { name: 'Lantern Guard', cost: 1, type: 'skill', rarity: 'starter', art: 'shield', hue: 210, text: 'Gain 5 Block.', fx: [{ k: 'block', n: 5 }], up: { text: 'Gain 8 Block.', fx: [{ k: 'block', n: 8 }] } },
  maul:     { name: 'Heavy Maul',   cost: 2, type: 'attack', rarity: 'common', art: 'hammer', hue: 28,  text: 'Deal 12 damage.', fx: [{ k: 'damage', n: 12 }], up: { text: 'Deal 16 damage.', fx: [{ k: 'damage', n: 16 }] } },
  fangs:    { name: 'Twin Fangs',   cost: 1, type: 'attack', rarity: 'common', art: 'fang',   hue: 350, text: 'Deal 3 damage twice.', fx: [{ k: 'damage', n: 3, times: 2 }], up: { text: 'Deal 4 damage twice.', fx: [{ k: 'damage', n: 4, times: 2 }] } },
  dart:     { name: 'Venom Dart',   cost: 1, type: 'attack', rarity: 'common', art: 'dart',   hue: 130, text: 'Deal 3 damage. Apply 3 Poison.', fx: [{ k: 'damage', n: 3 }, { k: 'poison', n: 3 }], up: { text: 'Deal 4 damage. Apply 5 Poison.', fx: [{ k: 'damage', n: 4 }, { k: 'poison', n: 5 }] } },
  dodge:    { name: 'Dodge Roll',   cost: 0, type: 'skill', rarity: 'common', art: 'wind',   hue: 190, text: 'Gain 4 Block.', fx: [{ k: 'block', n: 4 }], up: { text: 'Gain 6 Block.', fx: [{ k: 'block', n: 6 }] } },
  wind:     { name: 'Second Wind',  cost: 1, type: 'skill', rarity: 'common', art: 'wind',   hue: 170, text: 'Gain 4 Block. Draw 1 card.', fx: [{ k: 'block', n: 4 }, { k: 'draw', n: 1 }], up: { text: 'Gain 6 Block. Draw 1 card.', fx: [{ k: 'block', n: 6 }, { k: 'draw', n: 1 }] } },
  expose:   { name: 'Expose',       cost: 1, type: 'skill', rarity: 'common', art: 'eye',    hue: 280, text: 'Apply 2 Vulnerable.', fx: [{ k: 'vuln', n: 2 }], up: { text: 'Apply 3 Vulnerable.', fx: [{ k: 'vuln', n: 3 }] } },
  weaken:   { name: 'Snuff Out',    cost: 1, type: 'skill', rarity: 'common', art: 'smoke',  hue: 240, text: 'Apply 2 Weak.', fx: [{ k: 'weak', n: 2 }], up: { text: 'Apply 3 Weak.', fx: [{ k: 'weak', n: 3 }] } },
  leech:    { name: 'Leech Bite',   cost: 1, type: 'attack', rarity: 'uncommon', art: 'fang', hue: 330, text: 'Deal 5 damage. Heal 2 HP.', fx: [{ k: 'damage', n: 5 }, { k: 'heal', n: 2 }], up: { text: 'Deal 7 damage. Heal 3 HP.', fx: [{ k: 'damage', n: 7 }, { k: 'heal', n: 3 }] } },
  whirl:    { name: 'Cinder Whirl', cost: 2, type: 'attack', rarity: 'uncommon', art: 'flame', hue: 8,   text: 'Deal 5 damage to ALL enemies.', fx: [{ k: 'damageAll', n: 5 }], up: { text: 'Deal 7 damage to ALL enemies.', fx: [{ k: 'damageAll', n: 7 }] } },
  execute:  { name: 'Last Light',   cost: 2, type: 'attack', rarity: 'uncommon', art: 'blade', hue: 45,  text: 'Deal 8 damage. If the enemy is below half HP, deal 8 more.', fx: [{ k: 'damage', n: 8 }, { k: 'execute', n: 8 }], up: { text: 'Deal 10 damage. If the enemy is below half HP, deal 10 more.', fx: [{ k: 'damage', n: 10 }, { k: 'execute', n: 10 }] } },
  stance:   { name: 'Iron Stance',  cost: 1, type: 'skill', rarity: 'uncommon', art: 'shield', hue: 200, text: 'Gain 9 Block.', fx: [{ k: 'block', n: 9 }], up: { text: 'Gain 12 Block.', fx: [{ k: 'block', n: 12 }] } },
  rally:    { name: 'Rally',        cost: 1, type: 'skill', rarity: 'uncommon', art: 'banner', hue: 50, text: 'Gain 1 Strength. Draw 1 card.', fx: [{ k: 'strength', n: 1 }, { k: 'draw', n: 1 }], up: { text: 'Gain 2 Strength. Draw 1 card.', fx: [{ k: 'strength', n: 2 }, { k: 'draw', n: 1 }] } },
  focus:    { name: 'Deep Focus',   cost: 0, type: 'skill', rarity: 'uncommon', art: 'eye', hue: 265, text: 'Draw 2 cards. Exhaust.', fx: [{ k: 'draw', n: 2 }], exhaust: true, up: { text: 'Draw 3 cards. Exhaust.', fx: [{ k: 'draw', n: 3 }] } },
  surge:    { name: 'Adrenaline',   cost: 0, type: 'skill', rarity: 'uncommon', art: 'bolt', hue: 55,  text: 'Gain 1 Energy. Draw 1 card. Exhaust.', fx: [{ k: 'energy', n: 1 }, { k: 'draw', n: 1 }], exhaust: true, up: { text: 'Gain 2 Energy. Draw 1 card. Exhaust.', fx: [{ k: 'energy', n: 2 }, { k: 'draw', n: 1 }] } },
  mend:     { name: 'Field Mend',   cost: 1, type: 'skill', rarity: 'uncommon', art: 'cross', hue: 145, text: 'Heal 5 HP. Exhaust.', fx: [{ k: 'heal', n: 5 }], exhaust: true, up: { text: 'Heal 8 HP. Exhaust.', fx: [{ k: 'heal', n: 8 }] } },
  heart:    { name: 'Ember Heart',  cost: 1, type: 'power', rarity: 'rare', art: 'heart', hue: 5,   text: 'Power: gain 2 Strength.', fx: [{ k: 'strength', n: 2 }], up: { text: 'Power: gain 3 Strength.', fx: [{ k: 'strength', n: 3 }] } },
  thorncoat:{ name: 'Thorn Coat',   cost: 1, type: 'power', rarity: 'rare', art: 'thorn', hue: 120, text: 'Power: gain 3 Thorns.', fx: [{ k: 'thorns', n: 3 }], up: { text: 'Power: gain 4 Thorns.', fx: [{ k: 'thorns', n: 4 }] } },
  barricade:{ name: 'Vault Door',   cost: 2, type: 'skill', rarity: 'rare', art: 'door',  hue: 220, text: 'Gain 14 Block.', fx: [{ k: 'block', n: 14 }], up: { text: 'Gain 18 Block.', fx: [{ k: 'block', n: 18 }] } },
  nova:     { name: 'Nova Burst',   cost: 3, type: 'attack', rarity: 'rare', art: 'nova',  hue: 300, text: 'Deal 20 damage.', fx: [{ k: 'damage', n: 20 }], up: { text: 'Deal 26 damage.', fx: [{ k: 'damage', n: 26 }] } },
  flurry:   { name: 'Lantern Flurry', cost: 1, type: 'attack', rarity: 'rare', art: 'blade', hue: 35, text: 'Deal 2 damage 4 times.', fx: [{ k: 'damage', n: 2, times: 4 }], up: { text: 'Deal 3 damage 4 times.', fx: [{ k: 'damage', n: 3, times: 4 }] } },
  venomcloud:{ name: 'Venom Cloud', cost: 2, type: 'skill', rarity: 'rare', art: 'smoke', hue: 150, text: 'Apply 4 Poison to ALL enemies.', fx: [{ k: 'poisonAll', n: 4 }], up: { text: 'Apply 6 Poison to ALL enemies.', fx: [{ k: 'poisonAll', n: 6 }] } },
};

export const STARTER_DECK = ['jab', 'jab', 'jab', 'jab', 'jab', 'guard', 'guard', 'guard', 'guard', 'wind'];

// Intent kinds: attack (n, maybe times), defend (gain Block), buff (gain Strength), debuff (status on the player).
export const ENEMIES = {
  pup:      { name: 'Gloam Pup',     hp: 20, art: 'pup',      hue: 260, moves: [{ t: 'attack', n: 6, w: 3 }, { t: 'attack', n: 4, times: 2, w: 1 }, { t: 'defend', n: 5, w: 1 }] },
  imp:      { name: 'Cinder Imp',    hp: 24, art: 'imp',      hue: 15,  moves: [{ t: 'attack', n: 7, w: 3 }, { t: 'buff', n: 2, w: 1 }, { t: 'attack', n: 5, w: 2 }] },
  squire:   { name: 'Rust Squire',   hp: 32, art: 'squire',   hue: 30,  moves: [{ t: 'attack', n: 8, w: 3 }, { t: 'defend', n: 8, w: 2 }, { t: 'attack', n: 6, w: 2 }] },
  acolyte:  { name: 'Hex Acolyte',   hp: 28, art: 'acolyte',  hue: 285, moves: [{ t: 'debuff', s: 'weak', n: 2, w: 2 }, { t: 'attack', n: 6, w: 2 }, { t: 'debuff', s: 'vuln', n: 1, w: 1 }] },
  thornback:{ name: 'Thornback',     hp: 38, art: 'thornback', hue: 110, thorns: 2, moves: [{ t: 'attack', n: 7, w: 3 }, { t: 'defend', n: 6, w: 2 }, { t: 'buff', n: 1, w: 1 }] },
  brute:    { name: 'Vault Brute',   hp: 48, art: 'brute',    hue: 0,   moves: [{ t: 'attack', n: 11, w: 3 }, { t: 'attack', n: 5, times: 2, w: 2 }, { t: 'defend', n: 7, w: 1 }] },
  duelist:  { name: 'Ashen Duelist', hp: 58, art: 'duelist',  hue: 200, elite: true, moves: [{ t: 'attack', n: 9, w: 3 }, { t: 'attack', n: 4, times: 3, w: 2 }, { t: 'buff', n: 2, w: 1 }, { t: 'defend', n: 9, w: 1 }] },
  collector:{ name: 'Bone Collector', hp: 64, art: 'collector', hue: 45, elite: true, moves: [{ t: 'attack', n: 12, w: 3 }, { t: 'debuff', s: 'vuln', n: 2, w: 1 }, { t: 'defend', n: 10, w: 2 }, { t: 'attack', n: 7, w: 2 }] },
  warden:   { name: 'The Vault Warden', hp: 125, art: 'warden', hue: 278, boss: true, moves: [{ t: 'attack', n: 12, w: 3 }, { t: 'attack', n: 6, times: 2, w: 2 }, { t: 'defend', n: 12, w: 1 }, { t: 'buff', n: 2, w: 1 }, { t: 'debuff', s: 'weak', n: 1, w: 1 }] },
};

export const RELICS = {
  charm:   { name: 'Ember Charm',  art: 'flame',  text: 'Start each combat with 4 Block.' },
  whet:    { name: 'Whetstone',    art: 'blade',  text: 'Start each combat with 1 Strength.' },
  coin:    { name: 'Lucky Coin',   art: 'coin',   text: 'Gain 50% more gold from fights.' },
  flask:   { name: 'Vital Flask',  art: 'cross',  text: 'Heal 3 HP after each combat.' },
  sigil:   { name: 'Thorn Sigil',  art: 'thorn',  text: 'Start each combat with 2 Thorns.' },
  boots:   { name: 'Swift Boots',  art: 'wind',   text: 'Draw 1 extra card on turn 1.' },
  ruby:    { name: 'Blood Ruby',   art: 'heart',  text: 'Raise max HP by 8 and heal 8.' },
  cell:    { name: 'Energy Cell',  art: 'bolt',   text: 'Gain 1 extra Energy on turn 1.' },
  satchel: { name: 'Deep Satchel', art: 'bag',    text: 'Hold up to 3 potions.' },
};

export const POTIONS = {
  draught: { name: 'Healing Draught', art: 'cross', hue: 140, text: 'Heal 10 HP.', fx: [{ k: 'heal', n: 10 }] },
  fire:    { name: 'Fire Flask',      art: 'flame', hue: 10,  text: 'Deal 10 damage to ALL enemies.', fx: [{ k: 'damageAll', n: 10 }] },
  tonic:   { name: 'Iron Tonic',      art: 'shield', hue: 210, text: 'Gain 9 Block.', fx: [{ k: 'block', n: 9 }] },
  elixir:  { name: 'Swift Elixir',    art: 'bolt',  hue: 55,  text: 'Draw 2 cards. Gain 1 Energy.', fx: [{ k: 'draw', n: 2 }, { k: 'energy', n: 1 }] },
};

export const EVENTS = [
  {
    id: 'shrine', title: 'The Ember Shrine',
    text: 'A shrine of banked coals hums in the dark. Its warmth could mend you — or feed your lantern.',
    choices: [
      { label: 'Rest by the coals', detail: 'Heal 12 HP.', apply: 'heal12' },
      { label: 'Feed the lantern', detail: 'Gain a random relic. Lose 6 HP.', apply: 'relicHp' },
    ],
  },
  {
    id: 'gamble', title: 'The Tolling Bell',
    text: 'A bell tolls once. A slot beneath it accepts gold and sometimes pays back double.',
    choices: [
      { label: 'Pay 30 gold', detail: '50% chance to gain 75 gold.', apply: 'gamble' },
      { label: 'Walk away', detail: 'Nothing happens.', apply: 'none' },
    ],
  },
  {
    id: 'chest', title: 'A Sealed Coffer',
    text: 'A coffer bound in thorn wire. Something valuable rattles inside; the wire bites.',
    choices: [
      { label: 'Force it open', detail: 'Gain 60 gold. Take 7 damage.', apply: 'chest' },
      { label: 'Leave it sealed', detail: 'Nothing happens.', apply: 'none' },
    ],
  },
];

export const SHOP_PRICES = { common: 45, uncommon: 70, rare: 110, relic: 150, potion: 35, remove: 50 };
