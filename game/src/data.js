// Ember Vault v2 — game data: 72 cards, 14 relics, 4 potions, 16 monsters.
// Card effects are lists of {k, n, times} resolved by engine.js.
// k: damage, damageAll, damageRandom, pierce, shieldBash, soulHarvest, lastStand,
//    block, draw, energy, energyNext, strength, dex, thorns, poison, poisonAll,
//    vuln, vulnAll, weak, weakAll, heal, regen, flame, drawPerTurn, execute,
//    selfDamage, gold. `exhaust: true` removes the card for the combat.

export const CARDS = {
  // ---- starters ----
  strike:      { name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', art: 'blade', text: 'Deal 6 damage.', fx: [{ k: 'damage', n: 6 }] },
  guard:       { name: 'Guard', cost: 1, type: 'skill', rarity: 'starter', art: 'shield', text: 'Gain 5 Block.', fx: [{ k: 'block', n: 5 }] },
  spark:       { name: 'Spark', cost: 0, type: 'attack', rarity: 'starter', art: 'spark', text: 'Deal 3 damage. Draw 1 card.', fx: [{ k: 'damage', n: 3 }, { k: 'draw', n: 1 }] },
  brace:       { name: 'Brace', cost: 1, type: 'skill', rarity: 'starter', art: 'wall', text: 'Gain 4 Block. Draw 1 card.', fx: [{ k: 'block', n: 4 }, { k: 'draw', n: 1 }] },
  // ---- commons ----
  cleave:      { name: 'Cleave', cost: 1, type: 'attack', rarity: 'common', art: 'axe', text: 'Deal 8 damage.', fx: [{ k: 'damage', n: 8 }] },
  twinFangs:   { name: 'Twin Fangs', cost: 1, type: 'attack', rarity: 'common', art: 'fangs', text: 'Deal 4 damage twice.', fx: [{ k: 'damage', n: 4, times: 2 }] },
  emberToss:   { name: 'Ember Toss', cost: 0, type: 'attack', rarity: 'common', art: 'ember', text: 'Deal 4 damage.', fx: [{ k: 'damage', n: 4 }] },
  heavyBlow:   { name: 'Heavy Blow', cost: 2, type: 'attack', rarity: 'common', art: 'hammer', text: 'Deal 14 damage.', fx: [{ k: 'damage', n: 14 }] },
  sweep:       { name: 'Sweeping Flames', cost: 1, type: 'attack', rarity: 'common', art: 'wave', text: 'Deal 5 damage to ALL enemies.', fx: [{ k: 'damageAll', n: 5 }] },
  venomDart:   { name: 'Venom Dart', cost: 1, type: 'attack', rarity: 'common', art: 'dart', text: 'Apply 5 Poison.', fx: [{ k: 'poison', n: 5 }] },
  pommel:      { name: 'Pommel Strike', cost: 1, type: 'attack', rarity: 'common', art: 'pommel', text: 'Deal 7 damage. Draw 1 card.', fx: [{ k: 'damage', n: 7 }, { k: 'draw', n: 1 }] },
  lungingCut:  { name: 'Lunging Cut', cost: 1, type: 'attack', rarity: 'common', art: 'lunge', text: 'Deal 9 damage. Gain 3 Block.', fx: [{ k: 'damage', n: 9 }, { k: 'block', n: 3 }] },
  wildSwing:   { name: 'Wild Swing', cost: 1, type: 'attack', rarity: 'common', art: 'swing', text: 'Deal 11 damage. Take 2 damage.', fx: [{ k: 'damage', n: 11 }, { k: 'selfDamage', n: 2 }] },
  quickJab:    { name: 'Quick Jab', cost: 0, type: 'attack', rarity: 'common', art: 'jab', text: 'Deal 3 damage. Gain 1 Energy next turn.', fx: [{ k: 'damage', n: 3 }, { k: 'energyNext', n: 1 }] },
  firebrand:   { name: 'Firebrand', cost: 1, type: 'attack', rarity: 'common', art: 'brand', text: 'Deal 6 damage. Apply 1 Vulnerable.', fx: [{ k: 'damage', n: 6 }, { k: 'vuln', n: 1 }] },
  ashKick:     { name: 'Ash Kick', cost: 1, type: 'attack', rarity: 'common', art: 'kick', text: 'Deal 5 damage. Apply 1 Weak.', fx: [{ k: 'damage', n: 5 }, { k: 'weak', n: 1 }] },
  ignite:      { name: 'Ignite', cost: 1, type: 'attack', rarity: 'common', art: 'ignite', text: 'Deal 6 damage. Apply 2 Poison.', fx: [{ k: 'damage', n: 6 }, { k: 'poison', n: 2 }] },
  ironWall:    { name: 'Iron Wall', cost: 1, type: 'skill', rarity: 'common', art: 'wall', text: 'Gain 8 Block.', fx: [{ k: 'block', n: 8 }] },
  deepBreath:  { name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'common', art: 'breath', text: 'Draw 2 cards.', fx: [{ k: 'draw', n: 2 }] },
  secondWind:  { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', art: 'wind', text: 'Gain 5 Block. Draw 1 card.', fx: [{ k: 'block', n: 5 }, { k: 'draw', n: 1 }] },
  rally:       { name: 'Rally', cost: 0, type: 'skill', rarity: 'common', art: 'banner', text: 'Gain 1 Energy.', fx: [{ k: 'energy', n: 1 }] },
  bandage:     { name: 'Field Bandage', cost: 1, type: 'skill', rarity: 'common', art: 'bandage', text: 'Heal 4 HP.', fx: [{ k: 'heal', n: 4 }] },
  smokeVeil:   { name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'common', art: 'smoke', text: 'Gain 6 Block. Apply 1 Weak to ALL.', fx: [{ k: 'block', n: 6 }, { k: 'weakAll', n: 1 }] },
  tripwire:    { name: 'Tripwire', cost: 1, type: 'skill', rarity: 'common', art: 'wire', text: 'Apply 2 Weak. Draw 1 card.', fx: [{ k: 'weak', n: 2 }, { k: 'draw', n: 1 }] },
  expose:      { name: 'Expose', cost: 1, type: 'skill', rarity: 'common', art: 'eye', text: 'Apply 2 Vulnerable.', fx: [{ k: 'vuln', n: 2 }] },
  kindle:      { name: 'Kindle', cost: 0, type: 'skill', rarity: 'common', art: 'kindle', text: 'Gain 3 Block. Gain 1 Energy next turn.', fx: [{ k: 'block', n: 3 }, { k: 'energyNext', n: 1 }] },
  scavenge:    { name: 'Scavenge', cost: 1, type: 'skill', rarity: 'common', art: 'coins', text: 'Gain 12 Gold. Draw 1 card.', fx: [{ k: 'gold', n: 12 }, { k: 'draw', n: 1 }] },
  emberShield: { name: 'Ember Shield', cost: 1, type: 'skill', rarity: 'common', art: 'eshield', text: 'Gain 7 Block. Deal 2 damage to a random enemy.', fx: [{ k: 'block', n: 7 }, { k: 'damageRandom', n: 2 }] },
  // ---- uncommons ----
  flameArc:    { name: 'Flame Arc', cost: 2, type: 'attack', rarity: 'uncommon', art: 'arc', text: 'Deal 10 damage to ALL enemies.', fx: [{ k: 'damageAll', n: 10 }] },
  tripleCut:   { name: 'Triple Cut', cost: 2, type: 'attack', rarity: 'uncommon', art: 'triple', text: 'Deal 5 damage 3 times.', fx: [{ k: 'damage', n: 5, times: 3 }] },
  sunder:      { name: 'Sunder', cost: 2, type: 'attack', rarity: 'uncommon', art: 'sunder', text: 'Deal 12 damage. Apply 2 Vulnerable.', fx: [{ k: 'damage', n: 12 }, { k: 'vuln', n: 2 }] },
  toxinCloud:  { name: 'Toxin Cloud', cost: 2, type: 'skill', rarity: 'uncommon', art: 'cloud', text: 'Apply 4 Poison to ALL enemies.', fx: [{ k: 'poisonAll', n: 4 }] },
  venomFang:   { name: 'Venom Fang', cost: 1, type: 'attack', rarity: 'uncommon', art: 'fang', text: 'Deal 5 damage. Apply 4 Poison.', fx: [{ k: 'damage', n: 5 }, { k: 'poison', n: 4 }] },
  bulwark:     { name: 'Bulwark', cost: 2, type: 'skill', rarity: 'uncommon', art: 'bulwark', text: 'Gain 14 Block.', fx: [{ k: 'block', n: 14 }] },
  battleTrance:{ name: 'Battle Trance', cost: 1, type: 'skill', rarity: 'uncommon', art: 'trance', text: 'Draw 3 cards.', fx: [{ k: 'draw', n: 3 }] },
  warDrums:    { name: 'War Drums', cost: 1, type: 'power', rarity: 'uncommon', art: 'drums', text: 'Gain 2 Strength.', fx: [{ k: 'strength', n: 2 }] },
  thornmail:   { name: 'Thornmail', cost: 1, type: 'power', rarity: 'uncommon', art: 'thorns', text: 'Gain 3 Thorns.', fx: [{ k: 'thorns', n: 3 }] },
  footwork:    { name: 'Footwork', cost: 1, type: 'power', rarity: 'uncommon', art: 'boots', text: 'Gain 2 Dexterity.', fx: [{ k: 'dex', n: 2 }] },
  adrenaline:  { name: 'Adrenaline', cost: 0, type: 'skill', rarity: 'uncommon', art: 'bolt', text: 'Gain 2 Energy. Exhaust.', fx: [{ k: 'energy', n: 2 }], exhaust: true },
  riposte:     { name: 'Riposte', cost: 1, type: 'attack', rarity: 'uncommon', art: 'riposte', text: 'Gain 7 Block. Deal 7 damage.', fx: [{ k: 'block', n: 7 }, { k: 'damage', n: 7 }] },
  meteorShard: { name: 'Meteor Shard', cost: 2, type: 'attack', rarity: 'uncommon', art: 'meteor', text: 'Deal 16 damage. Exhaust.', fx: [{ k: 'damage', n: 16 }], exhaust: true },
  cinderStorm: { name: 'Cinder Storm', cost: 2, type: 'attack', rarity: 'uncommon', art: 'storm', text: 'Deal 4 damage to ALL enemies twice.', fx: [{ k: 'damageAll', n: 4, times: 2 }] },
  leechStrike: { name: 'Leech Strike', cost: 1, type: 'attack', rarity: 'uncommon', art: 'leech', text: 'Deal 7 damage. Heal 3 HP.', fx: [{ k: 'damage', n: 7 }, { k: 'heal', n: 3 }] },
  shieldBash:  { name: 'Shield Bash', cost: 1, type: 'attack', rarity: 'uncommon', art: 'bash', text: 'Deal damage equal to your Block.', fx: [{ k: 'shieldBash', n: 0 }] },
  piercing:    { name: 'Piercing Bolt', cost: 1, type: 'attack', rarity: 'uncommon', art: 'bolt', text: 'Deal 10 damage. Ignores Block.', fx: [{ k: 'pierce', n: 10 }] },
  regenerate:  { name: 'Regenerate', cost: 1, type: 'power', rarity: 'uncommon', art: 'leaf', text: 'Gain 2 Regen.', fx: [{ k: 'regen', n: 2 }] },
  intimidate:  { name: 'Intimidate', cost: 1, type: 'skill', rarity: 'uncommon', art: 'roar', text: 'Apply 2 Weak to ALL enemies.', fx: [{ k: 'weakAll', n: 2 }] },
  weakPoint:   { name: 'Weak Point', cost: 1, type: 'skill', rarity: 'uncommon', art: 'target', text: 'Apply 2 Vulnerable to ALL enemies.', fx: [{ k: 'vulnAll', n: 2 }] },
  doubleTap:   { name: 'Double Tap', cost: 1, type: 'skill', rarity: 'uncommon', art: 'double', text: 'Gain 2 Energy next turn. Draw 1 card.', fx: [{ k: 'energyNext', n: 2 }, { k: 'draw', n: 1 }] },
  corrosive:   { name: 'Corrosive Wave', cost: 1, type: 'skill', rarity: 'uncommon', art: 'corrode', text: 'Apply 3 Poison to ALL. Apply 1 Weak to ALL.', fx: [{ k: 'poisonAll', n: 3 }, { k: 'weakAll', n: 1 }] },
  grandSlam:   { name: 'Grand Slam', cost: 3, type: 'attack', rarity: 'uncommon', art: 'slam', text: 'Deal 22 damage.', fx: [{ k: 'damage', n: 22 }] },
  fortify:     { name: 'Fortify', cost: 2, type: 'skill', rarity: 'uncommon', art: 'fort', text: 'Gain 11 Block. Gain 1 Dexterity.', fx: [{ k: 'block', n: 11 }, { k: 'dex', n: 1 }] },
  swiftStrike: { name: 'Swift Strike', cost: 0, type: 'attack', rarity: 'uncommon', art: 'swift', text: 'Deal 5 damage. Draw 1 card.', fx: [{ k: 'damage', n: 5 }, { k: 'draw', n: 1 }] },
  warBanner:   { name: 'War Banner', cost: 2, type: 'power', rarity: 'uncommon', art: 'warbanner', text: 'Gain 1 Strength. Draw 1 extra card each turn.', fx: [{ k: 'strength', n: 1 }, { k: 'drawPerTurn', n: 1 }] },
  // ---- rares ----
  infernoBlade:{ name: 'Inferno Blade', cost: 3, type: 'attack', rarity: 'rare', art: 'inferno', text: 'Deal 24 damage.', fx: [{ k: 'damage', n: 24 }] },
  dragonBreath:{ name: "Dragon's Breath", cost: 3, type: 'attack', rarity: 'rare', art: 'dragon', text: 'Deal 18 damage to ALL enemies.', fx: [{ k: 'damageAll', n: 18 }] },
  executioner: { name: 'Executioner', cost: 2, type: 'attack', rarity: 'rare', art: 'gallows', text: 'Deal 10 damage. Execute enemies below 15 HP.', fx: [{ k: 'damage', n: 10 }, { k: 'execute', n: 15 }] },
  bladeDance:  { name: 'Blade Dance', cost: 2, type: 'attack', rarity: 'rare', art: 'dance', text: 'Deal 4 damage 5 times.', fx: [{ k: 'damage', n: 4, times: 5 }] },
  apotheosis:  { name: 'Apotheosis', cost: 2, type: 'power', rarity: 'rare', art: 'sun', text: 'Gain 3 Strength. Gain 3 Dexterity.', fx: [{ k: 'strength', n: 3 }, { k: 'dex', n: 3 }] },
  aegis:       { name: 'Aegis of Dawn', cost: 2, type: 'skill', rarity: 'rare', art: 'aegis', text: 'Gain 20 Block. Draw 2 cards.', fx: [{ k: 'block', n: 20 }, { k: 'draw', n: 2 }] },
  timeWarp:    { name: 'Time Warp', cost: 1, type: 'skill', rarity: 'rare', art: 'clock', text: 'Draw 4 cards. Gain 2 Energy. Exhaust.', fx: [{ k: 'draw', n: 4 }, { k: 'energy', n: 2 }], exhaust: true },
  plague:      { name: 'Plague', cost: 2, type: 'skill', rarity: 'rare', art: 'plague', text: 'Apply 8 Poison to ALL enemies.', fx: [{ k: 'poisonAll', n: 8 }] },
  juggernaut:  { name: 'Juggernaut', cost: 2, type: 'power', rarity: 'rare', art: 'jugger', text: 'Gain 5 Thorns. Gain 2 Strength.', fx: [{ k: 'thorns', n: 5 }, { k: 'strength', n: 2 }] },
  phoenixHeart:{ name: 'Phoenix Heart', cost: 2, type: 'skill', rarity: 'rare', art: 'phoenix', text: 'Heal 12 HP. Gain 3 Regen.', fx: [{ k: 'heal', n: 12 }, { k: 'regen', n: 3 }] },
  colossus:    { name: 'Colossus Slam', cost: 3, type: 'attack', rarity: 'rare', art: 'colossus', text: 'Deal 32 damage. Gain 8 Block.', fx: [{ k: 'damage', n: 32 }, { k: 'block', n: 8 }] },
  starfall:    { name: 'Starfall', cost: 3, type: 'attack', rarity: 'rare', art: 'star', text: 'Deal 9 damage to ALL enemies 3 times.', fx: [{ k: 'damageAll', n: 9, times: 3 }] },
  bloodPact:   { name: 'Blood Pact', cost: 1, type: 'skill', rarity: 'rare', art: 'pact', text: 'Lose 4 HP. Draw 3 cards. Gain 2 Energy.', fx: [{ k: 'selfDamage', n: 4 }, { k: 'draw', n: 3 }, { k: 'energy', n: 2 }] },
  eternalFlame:{ name: 'Eternal Flame', cost: 1, type: 'power', rarity: 'rare', art: 'flame', text: 'Gain 1 Strength each turn. Gain 2 Thorns.', fx: [{ k: 'flame', n: 1 }, { k: 'thorns', n: 2 }] },
  lastStand:   { name: 'Last Stand', cost: 2, type: 'skill', rarity: 'rare', art: 'stand', text: 'Gain Block equal to 3x your missing HP (max 30).', fx: [{ k: 'lastStand', n: 30 }] },
  soulHarvest: { name: 'Soul Harvest', cost: 2, type: 'attack', rarity: 'rare', art: 'soul', text: 'Deal 8 damage to ALL. Heal 2 HP per enemy hit.', fx: [{ k: 'soulHarvest', n: 8 }] },
  emberNova:   { name: 'Ember Nova', cost: 2, type: 'attack', rarity: 'rare', art: 'star', text: 'Deal 13 damage to ALL enemies. Gain 1 Energy.', fx: [{ k: 'damageAll', n: 13 }, { k: 'energy', n: 1 }] },
  ashGuard:    { name: 'Ash Guard', cost: 1, type: 'skill', rarity: 'common', art: 'eshield', text: 'Gain 6 Block. Apply 1 Weak.', fx: [{ k: 'block', n: 6 }, { k: 'weak', n: 1 }] },
};

export const CARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

export const RELICS = {
  emberSigil:  { name: 'Ember Sigil', icon: '🔥', text: 'Start each combat with 1 Strength.' },
  ironHeart:   { name: 'Iron Heart', icon: '🫀', text: 'Gain 12 Max HP.' },
  swiftBoots:  { name: 'Swift Boots', icon: '🥾', text: 'Draw 1 extra card on turn 1.' },
  goldPouch:   { name: 'Gold Pouch', icon: '💰', text: 'Gain 25% more Gold.' },
  thornCrown:  { name: 'Thorn Crown', icon: '👑', text: 'Start each combat with 2 Thorns.' },
  vialOfLife:  { name: 'Vial of Life', icon: '🧪', text: 'Heal 3 HP after each combat.' },
  warHorn:     { name: 'War Horn', icon: '📯', text: 'Start each combat with 1 extra Energy.' },
  stoneSkin:   { name: 'Stone Skin', icon: '🪨', text: 'Gain 6 Block at the start of each combat.' },
  luckyCoin:   { name: 'Lucky Coin', icon: '🪙', text: 'Card rewards offer a 4th choice.' },
  venomFlask:  { name: 'Venom Flask', icon: '⚗️', text: 'Poison deals +1 damage.' },
  phoenixFeather:{ name: 'Phoenix Feather', icon: '🪶', text: 'Revive once with 25% HP.' },
  merchantsSeal:{ name: "Merchant's Seal", icon: '🏷️', text: 'Shop prices are 20% lower.' },
  bloodAmulet: { name: 'Blood Amulet', icon: '🩸', text: 'Heal 1 HP whenever you play an Attack.' },
  ancientTome: { name: 'Ancient Tome', icon: '📖', text: 'Start each combat with 1 Dexterity.' },
};

export const POTIONS = {
  draught:  { name: 'Healing Draught', icon: '🧴', text: 'Heal 12 HP.' },
  elixir:   { name: 'Energy Elixir', icon: '⚡', text: 'Gain 2 Energy.' },
  venom:    { name: 'Venom Vial', icon: '☠️', text: 'Apply 8 Poison to an enemy.' },
  ironbrew: { name: 'Iron Brew', icon: '🍺', text: 'Gain 12 Block.' },
};

// Enemy moves: {type:'attack', n, times} | {type:'block', n} | {type:'buff', n} |
// {type:'debuff', kind:'weak'|'vuln', n} | {type:'summon', id}
export const ENEMIES = {
  ashImp:     { name: 'Ash Imp', hp: [24, 30], art: 'imp', tier: 1, moves: [{ type: 'attack', n: 6 }, { type: 'attack', n: 4, times: 2 }, { type: 'buff', n: 2 }] },
  cinderRat:  { name: 'Cinder Rat', hp: [20, 26], art: 'rat', tier: 1, moves: [{ type: 'attack', n: 5, times: 2 }, { type: 'attack', n: 8 }] },
  slagGolem:  { name: 'Slag Golem', hp: [44, 54], art: 'golem', tier: 1, moves: [{ type: 'attack', n: 10 }, { type: 'block', n: 10 }, { type: 'attack', n: 7, times: 2 }] },
  emberCultist:{ name: 'Ember Cultist', hp: [30, 38], art: 'cultist', tier: 1, moves: [{ type: 'buff', n: 3 }, { type: 'attack', n: 7 }, { type: 'attack', n: 9 }] },
  sootBat:    { name: 'Soot Bat', hp: [18, 24], art: 'bat', tier: 1, moves: [{ type: 'attack', n: 4, times: 3 }, { type: 'debuff', kind: 'weak', n: 1 }] },
  magmaBrute: { name: 'Magma Brute', hp: [52, 64], art: 'brute', tier: 2, moves: [{ type: 'attack', n: 11 }, { type: 'attack', n: 7, times: 2 }, { type: 'buff', n: 2 }] },
  venomWidow: { name: 'Venom Widow', hp: [42, 52], art: 'spider', tier: 2, moves: [{ type: 'attack', n: 7 }, { type: 'debuff', kind: 'vuln', n: 2 }, { type: 'attack', n: 5, times: 2 }] },
  ashKnight:  { name: 'Ash Knight', hp: [58, 70], art: 'knight', tier: 2, moves: [{ type: 'attack', n: 10 }, { type: 'block', n: 12 }, { type: 'attack', n: 5, times: 3 }] },
  pyreWitch:  { name: 'Pyre Witch', hp: [48, 58], art: 'witch', tier: 2, moves: [{ type: 'attack', n: 9 }, { type: 'debuff', kind: 'weak', n: 2 }, { type: 'attack', n: 12 }] },
  boneReaper: { name: 'Bone Reaper', hp: [54, 66], art: 'reaper', tier: 2, moves: [{ type: 'attack', n: 10 }, { type: 'attack', n: 13 }, { type: 'block', n: 8 }] },
  furnaceOgre:{ name: 'Furnace Ogre', hp: [76, 90], art: 'ogre', tier: 3, moves: [{ type: 'attack', n: 13 }, { type: 'attack', n: 8, times: 2 }, { type: 'buff', n: 3 }] },
  voidSerpent:{ name: 'Void Serpent', hp: [64, 78], art: 'serpent', tier: 3, moves: [{ type: 'attack', n: 7, times: 3 }, { type: 'debuff', kind: 'vuln', n: 2 }, { type: 'attack', n: 15 }] },
  dreadSentinel:{ name: 'Dread Sentinel', hp: [82, 96], art: 'sentinel', tier: 3, moves: [{ type: 'block', n: 16 }, { type: 'attack', n: 12 }, { type: 'attack', n: 9, times: 2 }] },
  flameDancer:{ name: 'Flame Dancer', hp: [62, 74], art: 'dancer', tier: 3, moves: [{ type: 'attack', n: 5, times: 4 }, { type: 'buff', n: 2 }, { type: 'attack', n: 11 }] },
  obsidianTitan:{ name: 'Obsidian Titan', hp: [100, 116], art: 'titan', tier: 3, elite: true, moves: [{ type: 'attack', n: 15 }, { type: 'block', n: 20 }, { type: 'attack', n: 10, times: 2 }, { type: 'buff', n: 3 }] },
  ashWyrm:    { name: 'Ash Wyrm', hp: [88, 102], art: 'wyrm', tier: 3, elite: true, moves: [{ type: 'attack', n: 9, times: 3 }, { type: 'debuff', kind: 'weak', n: 2 }, { type: 'attack', n: 17 }] },
};

export const BOSS = {
  id: 'ignivar',
  name: 'IGNIVAR, THE BURNING THRONE',
  hp: 188,
  art: 'boss',
  phases: [
    { at: 1.0, moves: [{ type: 'attack', n: 10, times: 2 }, { type: 'attack', n: 17 }, { type: 'summon', id: 'ashImp' }] },
    { at: 0.66, moves: [{ type: 'attack', n: 8, times: 3 }, { type: 'buff', n: 3 }, { type: 'attack', n: 20 }] },
    { at: 0.33, moves: [{ type: 'attack', n: 12, times: 3 }, { type: 'attack', n: 25 }, { type: 'debuff', kind: 2 }] },
  ],
};

export const ENCOUNTERS = {
  1: [['ashImp'], ['cinderRat', 'cinderRat'], ['sootBat', 'sootBat'], ['emberCultist'], ['slagGolem'], ['ashImp', 'cinderRat']],
  2: [['magmaBrute'], ['venomWidow', 'sootBat'], ['ashKnight'], ['pyreWitch'], ['boneReaper'], ['emberCultist', 'emberCultist'], ['magmaBrute', 'ashImp']],
  3: [['furnaceOgre'], ['voidSerpent'], ['dreadSentinel'], ['flameDancer', 'ashImp'], ['boneReaper', 'pyreWitch'], ['furnaceOgre', 'sootBat']],
  elite: [['obsidianTitan'], ['ashWyrm'], ['ashKnight'], ['dreadSentinel']],
};

export const EVENTS = [
  { id: 'shrine', title: 'Shrine of Embers', text: 'Ancient coals whisper promises. Offer blood, or take a blessing?', choices: [
    { label: 'Offer 8 HP: gain a random Relic', fx: 'relicForHp' },
    { label: 'Pray: heal 10 HP', fx: 'heal10' },
    { label: 'Leave', fx: 'leave' } ] },
  { id: 'forge', title: 'Abandoned Forge', text: 'The bellows still breathe. The anvil remembers every blade.', choices: [
    { label: 'Upgrade a random card', fx: 'upgradeRandom' },
    { label: 'Melt a card down: gain 60 Gold', fx: 'sellCard' },
    { label: 'Leave', fx: 'leave' } ] },
  { id: 'fountain', title: 'Fountain of Cinders', text: 'Black water, warm as skin. Something glitters below.', choices: [
    { label: 'Drink: heal 15 HP', fx: 'heal15' },
    { label: 'Reach in: 50% gain 80 Gold, 50% take 6 damage', fx: 'gamble' },
    { label: 'Leave', fx: 'leave' } ] },
  { id: 'merchantGhost', title: 'The Ghost Merchant', text: '"Everything must go," it sighs. "Even me."', choices: [
    { label: 'Buy a random Potion (20 Gold)', fx: 'buyPotion' },
    { label: 'Trade 30 Gold for a Rare card', fx: 'buyRare' },
    { label: 'Leave', fx: 'leave' } ] },
];

export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'spark', 'brace'];
export const SHOP_PRICES = { common: 45, uncommon: 70, rare: 110 };
