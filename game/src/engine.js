// Ember Vault engine: pure run and combat rules, no DOM. The UI in main.js renders
// this state and calls these functions; test.mjs drives the same code headlessly.
import { CARDS, STARTER_DECK, ENEMIES, RELICS, POTIONS } from './data.js';

export function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pickWeighted(rng, moves) {
  const total = moves.reduce((sum, m) => sum + (m.w || 1), 0);
  let roll = rng() * total;
  for (const m of moves) { roll -= (m.w || 1); if (roll <= 0) return m; }
  return moves[moves.length - 1];
}

let uidCounter = 1;
export function makeCard(id) { return { uid: uidCounter++, id, up: false }; }
export function cardDef(card) {
  const base = CARDS[card.id];
  if (!card.up) return base;
  return { ...base, text: base.up.text, fx: base.up.fx };
}
export function cardName(card) { return CARDS[card.id].name + (card.up ? '+' : ''); }
export function cardCost(card) { return CARDS[card.id].cost; }
export function cardNeedsTarget(card) {
  return cardDef(card).fx.some((f) => ['damage', 'poison', 'vuln', 'weak', 'execute'].includes(f.k));
}

export const FLOORS = 8;

function nodeTypeFor(rng, floor, index, count) {
  if (floor === 0) return 'combat';
  if (floor === FLOORS - 1) return 'boss';
  if (floor === FLOORS - 2) return 'rest';
  const roll = rng();
  if (floor >= 2 && roll < 0.18) return 'elite';
  if (roll < 0.30) return 'shop';
  if (roll < 0.42) return 'event';
  if (roll < 0.52) return 'rest';
  return 'combat';
}

export function generateMap(rng) {
  const widths = [2, 3, 3, 2, 3, 2, 1, 1];
  const floors = widths.map((width, floor) => {
    const nodes = [];
    for (let i = 0; i < width; i += 1) {
      nodes.push({ id: `f${floor}n${i}`, floor, index: i, type: nodeTypeFor(rng, floor, i, width), next: [], done: false });
    }
    return nodes;
  });
  // Guarantee one elite and one shop somewhere in the middle floors.
  floors[2][0].type = 'elite';
  floors[4][floors[4].length - 1].type = 'shop';
  for (let f = 0; f < FLOORS - 1; f += 1) {
    const here = floors[f];
    const there = floors[f + 1];
    for (const node of here) {
      const targets = new Set();
      const nearest = Math.min(there.length - 1, Math.max(0, Math.round((node.index / Math.max(1, here.length - 1 || 1)) * (there.length - 1))));
      targets.add(nearest);
      if (rng() < 0.55) targets.add(Math.floor(rng() * there.length));
      node.next = [...targets].sort((a, b) => a - b).map((i) => there[i].id);
    }
    // Every node on the next floor must be reachable from somewhere.
    for (const target of there) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const source = here[Math.floor(rng() * here.length)];
        source.next.push(target.id);
        source.next.sort();
      }
    }
  }
  return floors;
}

export function createRun(seed) {
  const rng = createRng(seed);
  return {
    seed,
    rng,
    hp: 60,
    maxHp: 60,
    gold: 40,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    potions: ['draught'],
    map: generateMap(rng),
    at: null, // node id the player stands on; null before the first pick
    stats: { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
    over: false,
    won: false,
  };
}

export function reachableNodes(run) {
  if (run.at === null) return run.map[0];
  const current = findNode(run, run.at);
  return current.next.map((id) => findNode(run, id));
}

export function findNode(run, id) {
  for (const floor of run.map) for (const node of floor) if (node.id === id) return node;
  return null;
}

export function hasRelic(run, id) { return run.relics.includes(id); }
export function potionSlots(run) { return hasRelic(run, 'satchel') ? 3 : 2; }

function encounterFor(run, node) {
  const rng = run.rng;
  const floor = node.floor;
  if (node.type === 'boss') return ['warden'];
  if (node.type === 'elite') return [rng() < 0.5 ? 'duelist' : 'collector'];
  const pool = floor <= 1 ? ['pup', 'imp'] : floor <= 3 ? ['imp', 'squire', 'acolyte', 'pup'] : ['squire', 'thornback', 'acolyte', 'brute', 'imp'];
  const count = floor >= 2 && rng() < 0.45 ? 2 : 1;
  const foes = [];
  for (let i = 0; i < count; i += 1) foes.push(pool[Math.floor(rng() * pool.length)]);
  return foes;
}

function rollIntent(run, enemy) {
  const def = ENEMIES[enemy.id];
  const move = pickWeighted(run.rng, def.moves);
  const intent = { type: move.t, n: move.n || 0, times: move.times || 1, s: move.s || null };
  if (intent.type === 'attack') intent.n += enemy.strength;
  if (enemy.id === 'warden' && enemy.hp <= enemy.maxHp / 2 && !enemy.enraged) {
    enemy.enraged = true;
    enemy.strength += 3;
  }
  return intent;
}

export function intentLabel(intent) {
  if (!intent) return '';
  if (intent.type === 'attack') return intent.times > 1 ? `Attack ${intent.n}×${intent.times}` : `Attack ${intent.n}`;
  if (intent.type === 'defend') return `Defend ${intent.n}`;
  if (intent.type === 'buff') return `Buff +${intent.n} Str`;
  return intent.s === 'weak' ? `Weaken ${intent.n}` : `Expose ${intent.n}`;
}

export function startCombat(run, node) {
  const foes = encounterFor(run, node).map((id, i) => {
    const def = ENEMIES[id];
    const scale = node.type === 'combat' ? Math.floor(node.floor * 1.5) : 0;
    const enemy = {
      key: `${id}-${i}`, id, name: def.name, art: def.art, hue: def.hue,
      hp: def.hp + scale, maxHp: def.hp + scale, block: 0, strength: 0,
      vuln: 0, weak: 0, poison: 0, thorns: def.thorns || 0,
      elite: !!def.elite, boss: !!def.boss, enraged: false, intent: null,
    };
    enemy.intent = rollIntent(run, enemy);
    return enemy;
  });
  const combat = {
    node,
    enemies: foes,
    drawPile: shuffle(run.rng, run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3, turn: 0,
    block: hasRelic(run, 'charm') ? 4 : 0,
    strength: hasRelic(run, 'whet') ? 1 : 0,
    thorns: hasRelic(run, 'sigil') ? 2 : 0,
    vuln: 0, weak: 0,
    target: 0,
    log: [],
    events: [],
    finished: false,
  };
  beginPlayerTurn(run, combat, true);
  return combat;
}

export function drawCards(run, combat, n) {
  for (let i = 0; i < n; i += 1) {
    if (combat.hand.length >= 10) return;
    if (combat.drawPile.length === 0) {
      if (combat.discard.length === 0) return;
      combat.drawPile = shuffle(run.rng, combat.discard);
      combat.discard = [];
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function beginPlayerTurn(run, combat, first = false) {
  combat.turn += 1;
  if (!first) combat.block = 0;
  combat.energy = combat.maxEnergy + (first && hasRelic(run, 'cell') ? 1 : 0);
  drawCards(run, combat, 5 + (first && hasRelic(run, 'boots') ? 1 : 0));
  if (combat.vuln > 0) combat.vuln -= 1;
  if (combat.weak > 0) combat.weak -= 1;
}

function livingEnemies(combat) { return combat.enemies.filter((e) => e.hp > 0); }

export function damageEnemy(run, combat, enemy, base, source = 'card') {
  let amount = base;
  if (source === 'card') {
    amount += combat.strength;
    if (combat.weak > 0) amount = Math.floor(amount * 0.75);
  }
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  run.stats.damageDealt += dealt;
  combat.events.push({ kind: 'hit', target: enemy.key, amount: dealt, blocked });
  if (enemy.thorns > 0 && source === 'card' && enemy.hp > 0) {
    damagePlayer(run, combat, enemy.thorns);
  }
  if (enemy.hp <= 0) combat.events.push({ kind: 'kill', target: enemy.key });
  return dealt;
}

export function damagePlayer(run, combat, base, piercing = false) {
  let amount = base;
  if (combat.vuln > 0 && !piercing) amount = Math.floor(amount * 1.5);
  const blocked = piercing ? 0 : Math.min(combat.block, amount);
  combat.block -= blocked;
  const dealt = amount - blocked;
  run.hp = Math.max(0, run.hp - dealt);
  combat.events.push({ kind: 'hurt', amount: dealt, blocked });
  if (run.hp <= 0) { run.over = true; run.won = false; combat.finished = true; }
  return dealt;
}

function applyFx(run, combat, fx, target) {
  for (const f of fx) {
    if (f.k === 'damage') {
      const times = f.times || 1;
      for (let i = 0; i < times && target && target.hp > 0; i += 1) damageEnemy(run, combat, target, f.n);
    } else if (f.k === 'damageAll') {
      for (const e of livingEnemies(combat)) damageEnemy(run, combat, e, f.n);
    } else if (f.k === 'execute') {
      if (target && target.hp > 0 && target.hp <= target.maxHp / 2) damageEnemy(run, combat, target, f.n);
    } else if (f.k === 'block') combat.block += f.n;
    else if (f.k === 'draw') drawCards(run, combat, f.n);
    else if (f.k === 'energy') combat.energy += f.n;
    else if (f.k === 'heal') run.hp = Math.min(run.maxHp, run.hp + f.n);
    else if (f.k === 'strength') combat.strength += f.n;
    else if (f.k === 'thorns') combat.thorns += f.n;
    else if (f.k === 'poison' && target) target.poison += f.n;
    else if (f.k === 'poisonAll') for (const e of livingEnemies(combat)) e.poison += f.n;
    else if (f.k === 'vuln' && target) target.vuln += f.n;
    else if (f.k === 'weak' && target) target.weak += f.n;
  }
}

export function canPlay(combat, handIndex) {
  const card = combat.hand[handIndex];
  return !!card && !combat.finished && cardCost(card) <= combat.energy;
}

export function playCard(run, combat, handIndex, targetIndex = combat.target) {
  if (!canPlay(combat, handIndex)) return false;
  const card = combat.hand[handIndex];
  const def = cardDef(card);
  combat.energy -= cardCost(card);
  combat.hand.splice(handIndex, 1);
  let target = combat.enemies[targetIndex];
  if (!target || target.hp <= 0) target = livingEnemies(combat)[0] || null;
  combat.events = [];
  applyFx(run, combat, def.fx, target);
  run.stats.cardsPlayed += 1;
  combat.log.push(`Played ${cardName(card)}${target && cardNeedsTarget(card) ? ` on ${target.name}` : ''}.`);
  if (def.exhaust || CARDS[card.id].exhaust) combat.exhausted.push(card);
  else combat.discard.push(card);
  const firstLiving = combat.enemies.findIndex((e) => e.hp > 0);
  if (firstLiving >= 0) combat.target = firstLiving;
  if (livingEnemies(combat).length === 0) combat.finished = true;
  return true;
}

export function usePotion(run, combat, potionIndex, targetIndex = combat.target) {
  const id = run.potions[potionIndex];
  if (!id || combat.finished) return false;
  run.potions.splice(potionIndex, 1);
  let target = combat.enemies[targetIndex];
  if (!target || target.hp <= 0) target = livingEnemies(combat)[0] || null;
  combat.events = [];
  applyFx(run, combat, POTIONS[id].fx, target);
  combat.log.push(`Used ${POTIONS[id].name}.`);
  if (livingEnemies(combat).length === 0) combat.finished = true;
  return true;
}

export function endTurn(run, combat) {
  if (combat.finished) return;
  combat.discard.push(...combat.hand);
  combat.hand = [];
  combat.events = [];
  for (const enemy of livingEnemies(combat)) {
    if (enemy.poison > 0) {
      enemy.hp = Math.max(0, enemy.hp - enemy.poison);
      combat.events.push({ kind: 'poison', target: enemy.key, amount: enemy.poison });
      enemy.poison -= 1;
      if (enemy.hp <= 0) { combat.events.push({ kind: 'kill', target: enemy.key }); continue; }
    }
    const intent = enemy.intent;
    enemy.block = 0;
    if (intent.type === 'attack') {
      for (let i = 0; i < intent.times; i += 1) {
        let n = intent.n;
        if (enemy.weak > 0) n = Math.floor(n * 0.75);
        damagePlayer(run, combat, n);
        if (combat.thorns > 0 && enemy.hp > 0) damageEnemy(run, combat, enemy, combat.thorns, 'thorns');
        if (run.over) return;
        if (enemy.hp <= 0) break;
      }
      combat.log.push(`${enemy.name} attacks for ${intent.n}${intent.times > 1 ? `×${intent.times}` : ''}.`);
    } else if (intent.type === 'defend') {
      enemy.block += intent.n;
      combat.log.push(`${enemy.name} gains ${intent.n} Block.`);
    } else if (intent.type === 'buff') {
      enemy.strength += intent.n;
      combat.log.push(`${enemy.name} gains ${intent.n} Strength.`);
    } else if (intent.type === 'debuff') {
      if (intent.s === 'weak') combat.weak += intent.n; else combat.vuln += intent.n;
      combat.log.push(`${enemy.name} applies ${intent.s === 'weak' ? 'Weak' : 'Vulnerable'} ${intent.n}.`);
    }
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    enemy.intent = rollIntent(run, enemy);
  }
  if (livingEnemies(combat).length === 0) { combat.finished = true; return; }
  beginPlayerTurn(run, combat);
}

export function combatRewards(run, node) {
  const rng = run.rng;
  const base = node.type === 'boss' ? 0 : node.type === 'elite' ? 45 + Math.floor(rng() * 20) : 18 + Math.floor(rng() * 14) + node.floor * 2;
  const gold = hasRelic(run, 'coin') ? Math.floor(base * 1.5) : base;
  return { gold, potion: rng() < 0.35 ? randomPotion(rng) : null, relic: node.type === 'elite' ? randomRelic(run) : null };
}

export function randomPotion(rng) {
  const ids = Object.keys(POTIONS);
  return ids[Math.floor(rng() * ids.length)];
}

export function randomRelic(run) {
  const ids = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  if (ids.length === 0) return null;
  return ids[Math.floor(run.rng() * ids.length)];
}

export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'ruby') { run.maxHp += 8; run.hp = Math.min(run.maxHp, run.hp + 8); }
}

export function cardChoices(run, count = 3, rareBias = 0) {
  const rng = run.rng;
  const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
  const choices = [];
  const seen = new Set();
  let guard = 0;
  while (choices.length < count && guard < 60) {
    guard += 1;
    const roll = rng();
    const rarity = roll < 0.08 + rareBias ? 'rare' : roll < 0.42 + rareBias ? 'uncommon' : 'common';
    const ofRarity = pool.filter((id) => CARDS[id].rarity === rarity && !seen.has(id));
    if (ofRarity.length === 0) continue;
    const id = ofRarity[Math.floor(rng() * ofRarity.length)];
    seen.add(id);
    choices.push(makeCard(id));
  }
  return choices;
}

export function finishNode(run, node) {
  node.done = true;
  run.at = node.id;
  if (node.type === 'boss') { run.over = true; run.won = true; }
}

export function healRun(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}
