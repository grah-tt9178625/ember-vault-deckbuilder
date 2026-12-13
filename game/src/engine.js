// Ember Vault v2 engine: pure run and combat rules, no DOM. The UI in main.js
// renders this state and calls these functions; test.mjs drives the same code.
import { CARDS, CARD_POOL, STARTER_DECK, ENEMIES, ENCOUNTERS, BOSS, RELICS, POTIONS } from './data.js';

export function createRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ri = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- cards ----------
export function cardDef(card) {
  const base = CARDS[card.id];
  if (!card.up) return base;
  const fx = base.fx.map((f) => {
    const g = { ...f };
    if (['damage', 'damageAll', 'damageRandom', 'pierce', 'soulHarvest'].includes(g.k)) g.n += 3;
    else if (g.k === 'block') g.n += 3;
    else if (g.k === 'poison' || g.k === 'poisonAll') g.n += 2;
    else if (g.k === 'heal') g.n += 3;
    else if (['strength', 'dex', 'thorns', 'regen', 'vuln', 'vulnAll', 'weak', 'weakAll', 'execute'].includes(g.k)) g.n += 1;
    return g;
  });
  return { ...base, fx, cost: base.cost === 3 ? 2 : base.cost };
}
export function cardName(card) { return CARDS[card.id].name + (card.up ? '+' : ''); }
export function cardCost(card) { return cardDef(card).cost; }
export function cardText(card) {
  const def = cardDef(card);
  if (!card.up) return def.text;
  const parts = def.fx.map((f) => fxText(f));
  return parts.join(' ') + (def.exhaust ? ' Exhaust.' : '');
}
function fxText(f) {
  const t = f.times && f.times > 1 ? ` ${f.times} times` : '';
  switch (f.k) {
    case 'damage': return `Deal ${f.n} damage${t}.`;
    case 'damageAll': return `Deal ${f.n} damage to ALL enemies${t}.`;
    case 'damageRandom': return `Deal ${f.n} damage to a random enemy.`;
    case 'pierce': return `Deal ${f.n} damage. Ignores Block.`;
    case 'shieldBash': return 'Deal damage equal to your Block.';
    case 'soulHarvest': return `Deal ${f.n} damage to ALL. Heal 2 HP per enemy hit.`;
    case 'lastStand': return `Gain Block equal to 3x your missing HP (max ${f.n}).`;
    case 'block': return `Gain ${f.n} Block.`;
    case 'draw': return `Draw ${f.n} card${f.n > 1 ? 's' : ''}.`;
    case 'energy': return `Gain ${f.n} Energy.`;
    case 'energyNext': return `Gain ${f.n} Energy next turn.`;
    case 'strength': return `Gain ${f.n} Strength.`;
    case 'dex': return `Gain ${f.n} Dexterity.`;
    case 'thorns': return `Gain ${f.n} Thorns.`;
    case 'poison': return `Apply ${f.n} Poison.`;
    case 'poisonAll': return `Apply ${f.n} Poison to ALL enemies.`;
    case 'vuln': return `Apply ${f.n} Vulnerable.`;
    case 'vulnAll': return `Apply ${f.n} Vulnerable to ALL enemies.`;
    case 'weak': return `Apply ${f.n} Weak.`;
    case 'weakAll': return `Apply ${f.n} Weak to ALL enemies.`;
    case 'heal': return `Heal ${f.n} HP.`;
    case 'regen': return `Gain ${f.n} Regen.`;
    case 'flame': return 'Gain 1 Strength each turn.';
    case 'drawPerTurn': return `Draw ${f.n} extra card each turn.`;
    case 'execute': return `Execute enemies below ${f.n} HP.`;
    case 'selfDamage': return `Take ${f.n} damage.`;
    case 'gold': return `Gain ${f.n} Gold.`;
    default: return '';
  }
}

// ---------- run & map ----------
const ROWS = 12;
function nodeType(rng, row) {
  if (row === 0) return 'combat';
  if (row === ROWS - 2) return rng() < 0.5 ? 'rest' : 'shop';
  const r = rng();
  if (r < 0.48) return 'combat';
  if (r < 0.62) return row >= 3 ? 'elite' : 'combat';
  if (r < 0.77) return 'event';
  if (r < 0.89) return 'rest';
  return 'shop';
}

export function createRun(seed = 1) {
  const rng = createRng(seed * 2654435761);
  const map = [];
  let id = 0;
  for (let row = 0; row < ROWS; row += 1) {
    if (row === ROWS - 1) {
      map.push([{ id: id++, row, col: 0, type: 'boss', next: [], done: false, x: 0.5, y: row / (ROWS - 1) }]);
      continue;
    }
    const count = row === 0 ? 3 : ri(rng, 3, 4);
    const nodes = [];
    for (let col = 0; col < count; col += 1) {
      nodes.push({
        id: id++, row, col, type: nodeType(rng, row), next: [], done: false,
        x: count === 1 ? 0.5 : 0.12 + (0.76 * col) / (count - 1) + (rng() - 0.5) * 0.05,
        y: row / (ROWS - 1),
      });
    }
    map.push(nodes);
  }
  for (let row = 0; row < ROWS - 1; row += 1) {
    const cur = map[row]; const nxt = map[row + 1];
    for (const n of cur) {
      const sorted = [...nxt].sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x));
      n.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.45) n.next.push(sorted[1].id);
    }
    for (const m of nxt) {
      if (!cur.some((n) => n.next.includes(m.id))) {
        const nearest = [...cur].sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
        nearest.next.push(m.id);
      }
    }
  }
  return {
    seed, rng, hp: 88, maxHp: 88, gold: 99,
    deck: STARTER_DECK.map((cid) => ({ id: cid, up: false })),
    relics: ['emberSigil'], potions: ['draught', 'elixir'],
    map, current: null, floor: 0,
    over: false, won: false, phoenixUsed: false,
    stats: { fights: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0, elitesSlain: 0 },
  };
}

export function nodeById(run, id) {
  for (const row of run.map) for (const n of row) if (n.id === id) return n;
  return null;
}
export function reachableNodes(run) {
  if (!run.current) return run.map[0];
  return run.current.next.map((id) => nodeById(run, id)).filter((n) => n && !n.done);
}
export function finishNode(run, node) {
  node.done = true;
  run.current = node;
  run.floor = node.row + 1;
}
export function healRun(run, n) { run.hp = Math.min(run.maxHp, run.hp + n); }
export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'ironHeart') { run.maxHp += 12; run.hp += 12; }
}
export function randomRelic(run) {
  const left = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return left.length ? pick(run.rng, left) : null;
}
export function randomPotion(run) { return pick(run.rng, Object.keys(POTIONS)); }
export function upgradeRandomCard(run) {
  const c = run.deck.find((x) => !x.up);
  if (c) c.up = true;
  return c || null;
}
export function removeRandomCard(run) {
  if (run.deck.length <= 5) return null;
  const i = ri(run.rng, 0, run.deck.length - 1);
  return run.deck.splice(i, 1)[0];
}

export function cardChoices(run, n = 3, rareBoost = 0) {
  const out = [];
  const used = new Set();
  let guard = 0;
  while (out.length < n && guard < 100) {
    guard += 1;
    const r = run.rng();
    const rarity = r < 0.06 + rareBoost ? 'rare' : r < 0.45 + rareBoost ? 'uncommon' : 'common';
    const pool = CARD_POOL.filter((id) => CARDS[id].rarity === rarity && !used.has(id));
    if (!pool.length) continue;
    const id = pick(run.rng, pool);
    used.add(id);
    out.push({ id, up: false });
  }
  return out;
}

export function combatRewards(run, node) {
  const rng = run.rng;
  let gold = node.type === 'boss' ? 100 : node.type === 'elite' ? ri(rng, 35, 55) : ri(rng, 12, 25);
  if (run.relics.includes('goldPouch')) gold = Math.floor(gold * 1.25);
  const relic = (node.type === 'elite' || node.type === 'boss') ? randomRelic(run) : (rng() < 0.12 ? randomRelic(run) : null);
  const potion = rng() < 0.35 ? randomPotion(run) : null;
  return { gold, relic, potion };
}

// ---------- combat ----------
function bossPhase(e) {
  const frac = e.hp / e.maxHp;
  return frac > 0.66 ? 0 : frac > 0.33 ? 1 : 2;
}
function makeEnemy(run, id) {
  const rng = run.rng;
  if (id === BOSS.id) {
    const e = { id, name: BOSS.name, art: BOSS.art, hp: BOSS.hp, maxHp: BOSS.hp, block: 0, strength: 0, poison: 0, vuln: 0, weak: 0, boss: true, elite: true, moves: BOSS.phases[0].moves, intent: null };
    chooseIntent(run, e);
    return e;
  }
  const def = ENEMIES[id];
  const hp = ri(rng, def.hp[0], def.hp[1]);
  const e = { id, name: def.name, art: def.art, hp, maxHp: hp, block: 0, strength: 0, poison: 0, vuln: 0, weak: 0, boss: false, elite: !!def.elite, moves: def.moves, intent: null };
  chooseIntent(run, e);
  return e;
}
function chooseIntent(run, e) {
  const moves = e.boss ? BOSS.phases[bossPhase(e)].moves : e.moves;
  let m = pick(run.rng, moves);
  if (m.type === 'buff' && e.strength >= 6) m = moves.find((x) => x.type === 'attack') || m;
  e.intent = { ...m };
  if (e.intent.type === 'attack') {
    e.intent.shown = Math.max(1, Math.floor((e.intent.n + e.strength) * (e.weak > 0 ? 0.75 : 1)));
  }
}
export function intentText(e) {
  const i = e.intent;
  if (!i) return '';
  if (i.type === 'attack') return `⚔ ${i.shown ?? i.n}${i.times > 1 ? `×${i.times}` : ''}`;
  if (i.type === 'block') return `🛡 ${i.n}`;
  if (i.type === 'buff') return `💪 +${i.n}`;
  if (i.type === 'debuff') return i.kind === 'weak' ? `⬇ Weak ${i.n}` : `🎯 Vuln ${i.n}`;
  if (i.type === 'summon') return '✦ Summon';
  return '';
}

export function startCombat(run, node) {
  const rng = run.rng;
  let ids;
  if (node.type === 'boss') ids = [BOSS.id];
  else if (node.type === 'elite') ids = pick(rng, ENCOUNTERS.elite);
  else {
    const tier = node.row < 4 ? 1 : node.row < 8 ? 2 : 3;
    ids = pick(rng, ENCOUNTERS[tier]);
  }
  const combat = {
    node, enemies: ids.map((id) => makeEnemy(run, id)),
    hand: [], drawPile: shuffle(rng, run.deck.map((c) => ({ ...c }))),
    discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, block: 0,
    strength: 0, dex: 0, thorns: 0, regen: 0, flame: 0, drawPerTurn: 0, energyNext: 0,
    pWeak: 0, pVuln: 0, turn: 1, finished: false, victory: false,
    log: [], events: [],
  };
  if (run.relics.includes('emberSigil')) combat.strength += 1;
  if (run.relics.includes('ancientTome')) combat.dex += 1;
  if (run.relics.includes('thornCrown')) combat.thorns += 2;
  if (run.relics.includes('stoneSkin')) combat.block += 6;
  if (run.relics.includes('warHorn')) combat.energy += 1;
  drawCards(run, combat, 5 + (run.relics.includes('swiftBoots') ? 1 : 0));
  log(combat, `${combat.enemies.map((e) => e.name).join(' & ')} appear${combat.enemies.length > 1 ? '' : 's'}!`);
  return combat;
}

function log(combat, text) { combat.log.push(text); if (combat.log.length > 60) combat.log.shift(); }
function ev(combat, e) { combat.events.push(e); }

function drawCards(run, combat, n) {
  for (let i = 0; i < n; i += 1) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = shuffle(run.rng, combat.discardPile);
      combat.discardPile = [];
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}

export function canPlay(combat, i) {
  const card = combat.hand[i];
  return !!card && !combat.finished && cardCost(card) <= combat.energy;
}

function damageEnemy(run, combat, e, base, opts = {}) {
  if (e.hp <= 0) return 0;
  let dmg = base + (opts.fromPlayer ? combat.strength : 0);
  if (opts.fromPlayer && combat.pWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  let dealt = dmg;
  if (!opts.pierce && e.block > 0) {
    const absorbed = Math.min(e.block, dmg);
    e.block -= absorbed;
    dealt = dmg - absorbed;
  }
  e.hp -= dealt;
  run.stats.damageDealt += dealt;
  ev(combat, { type: 'damage', target: e, n: dealt, blocked: dmg - dealt });
  log(combat, `${e.name} takes ${dealt} damage${dmg - dealt > 0 ? ` (${dmg - dealt} blocked)` : ''}.`);
  if (e.hp <= 0) { e.hp = 0; ev(combat, { type: 'death', target: e }); log(combat, `${e.name} is destroyed!`); }
  return dealt;
}

function damagePlayer(run, combat, base, attacker) {
  let dmg = base + (attacker ? attacker.strength : 0);
  if (attacker && attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (combat.pVuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const absorbed = Math.min(combat.block, dmg);
  combat.block -= absorbed;
  const dealt = dmg - absorbed;
  run.hp -= dealt;
  ev(combat, { type: 'playerDamage', n: dealt, blocked: absorbed });
  log(combat, `You take ${dealt} damage${absorbed ? ` (${absorbed} blocked)` : ''}.`);
  if (attacker && combat.thorns > 0 && attacker.hp > 0) {
    attacker.hp -= combat.thorns;
    ev(combat, { type: 'damage', target: attacker, n: combat.thorns, thorns: true });
    log(combat, `Thorns deal ${combat.thorns} to ${attacker.name}.`);
    if (attacker.hp <= 0) { attacker.hp = 0; ev(combat, { type: 'death', target: attacker }); log(combat, `${attacker.name} is destroyed by thorns!`); }
  }
  if (run.hp <= 0) {
    if (run.relics.includes('phoenixFeather') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.floor(run.maxHp * 0.25);
      ev(combat, { type: 'revive' });
      log(combat, 'The Phoenix Feather burns — you rise again!');
    } else {
      run.hp = 0;
      run.over = true; run.won = false;
      combat.finished = true; combat.victory = false;
      ev(combat, { type: 'defeat' });
    }
  }
  return dealt;
}

function checkVictory(run, combat) {
  if (combat.finished) return;
  if (combat.enemies.every((e) => e.hp <= 0)) {
    combat.finished = true;
    combat.victory = true;
    ev(combat, { type: 'victory' });
    log(combat, 'Victory!');
    if (combat.node.type === 'elite') run.stats.elitesSlain += 1;
    healRun(run, 4);
    if (run.relics.includes('vialOfLife')) healRun(run, 4);
    if (combat.node.type === 'boss') { run.won = true; run.over = true; }
  }
}

function applyFx(run, combat, f, target) {
  const living = () => combat.enemies.filter((e) => e.hp > 0);
  const tgt = target && target.hp > 0 ? target : living()[0];
  const times = f.times || 1;
  switch (f.k) {
    case 'damage': for (let i = 0; i < times; i += 1) if (tgt) damageEnemy(run, combat, tgt, f.n, { fromPlayer: true }); break;
    case 'damageAll': for (let i = 0; i < times; i += 1) for (const e of living()) damageEnemy(run, combat, e, f.n, { fromPlayer: true }); break;
    case 'damageRandom': { const l = living(); if (l.length) damageEnemy(run, combat, pick(run.rng, l), f.n, { fromPlayer: true }); break; }
    case 'pierce': if (tgt) damageEnemy(run, combat, tgt, f.n, { fromPlayer: true, pierce: true }); break;
    case 'shieldBash': if (tgt) damageEnemy(run, combat, tgt, combat.block, { fromPlayer: true }); break;
    case 'soulHarvest': { const l = living(); for (const e of l) damageEnemy(run, combat, e, f.n, { fromPlayer: true }); healRun(run, 2 * l.length); break; }
    case 'lastStand': combat.block += Math.min(f.n, 3 * (run.maxHp - run.hp)); break;
    case 'block': combat.block += f.n + combat.dex; ev(combat, { type: 'block', n: f.n + combat.dex }); break;
    case 'draw': drawCards(run, combat, f.n); break;
    case 'energy': combat.energy += f.n; break;
    case 'energyNext': combat.energyNext += f.n; break;
    case 'strength': combat.strength += f.n; break;
    case 'dex': combat.dex += f.n; break;
    case 'thorns': combat.thorns += f.n; break;
    case 'regen': combat.regen += f.n; break;
    case 'flame': combat.flame += f.n; break;
    case 'drawPerTurn': combat.drawPerTurn += f.n; break;
    case 'poison': if (tgt) { tgt.poison += f.n; ev(combat, { type: 'poison', target: tgt, n: f.n }); } break;
    case 'poisonAll': for (const e of living()) { e.poison += f.n; ev(combat, { type: 'poison', target: e, n: f.n }); } break;
    case 'vuln': if (tgt) tgt.vuln += f.n; break;
    case 'vulnAll': for (const e of living()) e.vuln += f.n; break;
    case 'weak': if (tgt) tgt.weak += f.n; break;
    case 'weakAll': for (const e of living()) e.weak += f.n; break;
    case 'heal': healRun(run, f.n); ev(combat, { type: 'heal', n: f.n }); break;
    case 'execute': if (tgt && tgt.hp > 0 && tgt.hp <= f.n) { tgt.hp = 0; ev(combat, { type: 'death', target: tgt }); log(combat, `${tgt.name} is executed!`); } break;
    case 'selfDamage': run.hp -= f.n; ev(combat, { type: 'playerDamage', n: f.n, blocked: 0 }); if (run.hp <= 0) { run.hp = 0; run.over = true; combat.finished = true; } break;
    case 'gold': run.gold += f.n; run.stats.goldEarned += f.n; break;
    default: break;
  }
}

export function playCard(run, combat, handIndex, targetIndex = 0) {
  if (!canPlay(combat, handIndex)) return false;
  const card = combat.hand[handIndex];
  const def = cardDef(card);
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  run.stats.cardsPlayed += 1;
  ev(combat, { type: 'play', card });
  log(combat, `You play ${cardName(card)}.`);
  if (def.type === 'attack' && run.relics.includes('bloodAmulet')) healRun(run, 1);
  const target = combat.enemies[targetIndex];
  for (const f of def.fx) applyFx(run, combat, f, target);
  if (def.exhaust || def.type === 'power') combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  checkVictory(run, combat);
  return true;
}

export function usePotion(run, combat, index, targetIndex = 0) {
  const id = run.potions[index];
  if (!id || combat.finished) return false;
  run.potions.splice(index, 1);
  const target = combat.enemies[targetIndex];
  if (id === 'draught') { healRun(run, 12); ev(combat, { type: 'heal', n: 12 }); }
  if (id === 'elixir') combat.energy += 2;
  if (id === 'venom' && target && target.hp > 0) { target.poison += 8; ev(combat, { type: 'poison', target, n: 8 }); }
  if (id === 'ironbrew') combat.block += 12;
  log(combat, `You use ${POTIONS[id].name}.`);
  return true;
}

export function endTurn(run, combat) {
  if (combat.finished) return;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  run.stats.turns += 1;
  // enemy phase
  for (const e of combat.enemies) {
    if (e.hp <= 0 || combat.finished) continue;
    if (e.poison > 0) {
      const pd = e.poison + (run.relics.includes('venomFlask') ? 1 : 0);
      e.hp -= pd;
      ev(combat, { type: 'poisonTick', target: e, n: pd });
      log(combat, `Poison deals ${pd} to ${e.name}.`);
      e.poison = Math.max(0, e.poison - 1);
      if (e.hp <= 0) { e.hp = 0; ev(combat, { type: 'death', target: e }); log(combat, `${e.name} succumbs to poison!`); continue; }
    }
    const i = e.intent;
    if (i.type === 'attack') {
      const times = i.times || 1;
      for (let t = 0; t < times; t += 1) { if (!combat.finished) damagePlayer(run, combat, i.n, e); }
    } else if (i.type === 'block') { e.block += i.n; log(combat, `${e.name} gains ${i.n} Block.`); }
    else if (i.type === 'buff') { e.strength += i.n; log(combat, `${e.name} gains ${i.n} Strength.`); }
    else if (i.type === 'debuff') {
      if (i.kind === 'weak') combat.pWeak += i.n; else combat.pVuln += i.n;
      log(combat, `${e.name} applies ${i.n} ${i.kind === 'weak' ? 'Weak' : 'Vulnerable'} to you.`);
    } else if (i.type === 'summon') {
      if (combat.enemies.filter((x) => x.hp > 0).length < 4) {
        combat.enemies.push(makeEnemy(run, i.id));
        log(combat, `${e.name} summons an ${ENEMIES[i.id].name}!`);
      }
    }
    if (e.vuln > 0) e.vuln -= 1;
    if (e.weak > 0) e.weak -= 1;
    if (e.hp > 0) chooseIntent(run, e);
  }
  checkVictory(run, combat);
  if (combat.finished) return;
  // new player turn
  combat.turn += 1;
  combat.block = 0;
  if (combat.pWeak > 0) combat.pWeak -= 1;
  if (combat.pVuln > 0) combat.pVuln -= 1;
  if (combat.regen > 0) healRun(run, combat.regen);
  if (combat.flame > 0) combat.strength += combat.flame;
  combat.energy = combat.maxEnergy + combat.energyNext;
  combat.energyNext = 0;
  drawCards(run, combat, 5 + combat.drawPerTurn);
  ev(combat, { type: 'newTurn', turn: combat.turn });
  log(combat, `— Turn ${combat.turn} —`);
}
