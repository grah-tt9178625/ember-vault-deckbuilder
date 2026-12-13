// EMBER VAULT engine: run state, map, combat, rewards. Pure logic; ui.js renders.
(function () {
  'use strict';
  var D = window.DATA;

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function cardById(id) {
    var i;
    for (i = 0; i < D.CARDS.length; i++) if (D.CARDS[i].id === id) return D.CARDS[i];
    for (i = 0; i < D.STARTER.length; i++) if (D.STARTER[i].id === id) return D.STARTER[i];
    return null;
  }
  function relicById(id) { for (var i = 0; i < D.RELICS.length; i++) if (D.RELICS[i].id === id) return D.RELICS[i]; return null; }
  function enemyById(id) {
    var i;
    for (i = 0; i < D.ENEMIES.length; i++) if (D.ENEMIES[i].id === id) return D.ENEMIES[i];
    for (i = 0; i < D.BOSSES.length; i++) if (D.BOSSES[i].id === id) return D.BOSSES[i];
    return null;
  }
  function mkCard(id, up) { return { uid: Math.random().toString(36).slice(2, 9) + Date.now().toString(36), id: id, up: !!up }; }
  function defOf(inst) { return cardById(inst.id); }
  function effOf(inst) { var d = defOf(inst); return inst.up ? d.up : d.eff; }
  function textOf(inst) { var d = defOf(inst); return inst.up ? d.upText : d.text; }
  function nameOf(inst) { var d = defOf(inst); return d.name + (inst.up ? '+' : ''); }

  var S = null; // game state

  function newRun(seed) {
    var rng = mulberry32(seed || (Date.now() % 2147483647));
    var deck = [];
    var i;
    for (i = 0; i < 5; i++) deck.push(mkCard('ember_strike'));
    for (i = 0; i < 4; i++) deck.push(mkCard('guard'));
    deck.push(mkCard('first_flame'));
    S = {
      rng: rng, screen: 'map', floor: 0, gold: 60,
      hp: 75, maxHp: 75, deck: deck, relics: [], phoenixUsed: false,
      map: buildMap(rng), nodeId: null, combat: null,
      reward: null, shop: null, event: null, restChoice: null,
      stats: { floors: 0, dmgDealt: 0, cardsPlayed: 0, kills: 0, start: Date.now() },
      log: [], pops: [], combo: 0, shake: false, over: false, won: false
    };
    log('You enter the burning vault. Climb 15 floors. Slay the Throne Warden.');
    return S;
  }

  function buildMap(rng) {
    // 15 floors (1..15). Boss floors: 4,7,10,13 (act bosses), 15 final.
    var bossFloors = { 4: 0, 7: 1, 10: 2, 13: 3, 15: 4 };
    var floors = [];
    var f, i;
    for (f = 1; f <= 15; f++) {
      var row = [];
      if (bossFloors[f] !== undefined) {
        row.push({ id: 'f' + f + 'b', floor: f, col: 1, type: 'boss', bossIdx: bossFloors[f], done: false });
      } else {
        for (i = 0; i < 3; i++) {
          var t = pickNodeType(rng, f);
          row.push({ id: 'f' + f + 'c' + i, floor: f, col: i, type: t, done: false });
        }
      }
      floors.push(row);
    }
    // edges: node -> next floor nodes with |col diff| <= 1 (boss connects to all)
    floors.forEach(function (row, fi) {
      row.forEach(function (n) {
        n.next = [];
        if (fi + 1 < floors.length) {
          floors[fi + 1].forEach(function (m) {
            if (m.type === 'boss' || n.type === 'boss' || Math.abs(m.col - n.col) <= 1) n.next.push(m.id);
          });
        }
      });
    });
    return floors;
  }
  function pickNodeType(rng, floor) {
    if (floor === 1) return 'battle';
    if (floor === 3 || floor === 6 || floor === 9 || floor === 12 || floor === 14) {
      var r0 = rng(); return r0 < 0.5 ? 'rest' : (r0 < 0.8 ? 'shop' : 'battle');
    }
    var r = rng();
    if (r < 0.45) return 'battle';
    if (r < 0.60) return 'elite';
    if (r < 0.72) return 'event';
    if (r < 0.86) return 'rest';
    return 'shop';
  }
  function nodeById(id) {
    for (var f = 0; f < S.map.length; f++) for (var i = 0; i < S.map[f].length; i++) if (S.map[f][i].id === id) return S.map[f][i];
    return null;
  }
  function reachable() {
    if (!S.nodeId) return S.map[0].slice();
    var cur = nodeById(S.nodeId);
    if (!cur) return [];
    return cur.next.map(nodeById).filter(Boolean);
  }

  function log(msg) { S.log.unshift(msg); if (S.log.length > 7) S.log.length = 7; }
  function pop(text, cls, x, y) { S.pops.push({ text: text, cls: cls || '', x: x, y: y, t: Date.now() }); }
  function hasRelic(id) { return S.relics.indexOf(id) >= 0; }

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(S.rng() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }
  function randomCard(rarityBias) {
    var pool = D.CARDS.filter(function (c) {
      var r = S.rng();
      if (rarityBias === 'rare') return c.rarity !== 'common';
      if (r < 0.55) return c.rarity === 'common';
      if (r < 0.85) return c.rarity === 'uncommon';
      return c.rarity === 'rare';
    });
    if (!pool.length) pool = D.CARDS;
    return pool[Math.floor(S.rng() * pool.length)];
  }
  function randomRelic() {
    var pool = D.RELICS.filter(function (r) { return !hasRelic(r.id); });
    if (!pool.length) return null;
    return pool[Math.floor(S.rng() * pool.length)];
  }
  function gainRelic(r) {
    if (!r) return;
    S.relics.push(r.id);
    if (r.id === 'iron_bark') { S.maxHp += 10; S.hp = Math.min(S.maxHp, S.hp + 10); }
    log('Relic gained: <b>' + r.name + '</b> — ' + r.text);
  }

  // ---------- combat ----------
  function startCombat(node) {
    var isBoss = node.type === 'boss';
    var isElite = node.type === 'elite';
    var foes = [];
    if (isBoss) {
      foes.push(spawn(D.BOSSES[node.bossIdx]));
    } else if (isElite) {
      var e1 = D.ENEMIES[Math.floor(S.rng() * D.ENEMIES.length)];
      foes.push(spawn(e1, 1.35));
      if (S.rng() < 0.6) foes.push(spawn(D.ENEMIES[Math.floor(S.rng() * D.ENEMIES.length)], 1.1));
    } else {
      var n = 1 + (S.rng() < 0.45 ? 1 : 0) + (S.rng() < 0.18 ? 1 : 0);
      for (var i = 0; i < n; i++) foes.push(spawn(D.ENEMIES[Math.floor(S.rng() * D.ENEMIES.length)], 1 + S.floor * 0.03));
    }
    var drawPile = shuffle(S.deck.slice());
    S.combat = {
      foes: foes, turn: 0, energy: 3, maxEnergy: 3, block: 0,
      drawPile: drawPile, hand: [], discard: [], exhaustPile: [],
      pStr: 0, pWeak: 0, pVuln: 0, pBurn: 0, playedThisTurn: 0,
      firstAttackUsed: false, selected: -1, nodeType: node.type, over: false
    };
    if (hasRelic('ash_aegis')) S.combat.block += 8;
    if (hasRelic('war_drum')) S.combat.pStr += 1;
    if (hasRelic('mirror_shard')) foes.forEach(function (f) { f.weak += 1; });
    S.screen = 'battle';
    log(isBoss ? '<b>' + foes[0].name + '</b> bars the throne stair!' : 'Enemies approach: ' + foes.map(function (f) { return f.name; }).join(', ') + '.');
    startPlayerTurn(true);
  }
  function spawn(def, mult) {
    mult = mult || 1;
    var hp = Math.round((def.hp[0] + S.rng() * (def.hp[1] - def.hp[0])) * mult);
    var f = { defId: def.id, name: def.name, art: def.art, boss: !!def.boss, final: !!def.final,
      hp: hp, maxHp: hp, block: 0, burn: 0, weak: 0, vuln: 0, str: 0, moveIdx: 0, enraged: false, intent: null };
    chooseIntent(f);
    return f;
  }
  function chooseIntent(f) {
    var def = enemyById(f.defId);
    // cycle with slight randomness; enraged bosses prefer attacks
    var idx = Math.floor(S.rng() * def.moves.length);
    if (f.enraged) { var atks = def.moves.filter(function (m) { return m.k === 'atk'; }); if (atks.length) { f.intent = atks[Math.floor(S.rng() * atks.length)]; return; } }
    f.intent = def.moves[idx];
  }
  function intentText(f) {
    var m = f.intent; if (!m) return '';
    var dmg = calcEnemyDmg(f, m.v);
    switch (m.k) {
      case 'atk': return 'Attack ' + dmg + (m.hits && m.hits > 1 ? ' ×' + m.hits : '');
      case 'block': return 'Block ' + m.v;
      case 'buffStr': return 'Buff +Strength';
      case 'weak': return 'Weaken you';
      case 'vuln': return 'Expose you';
      case 'burn': return 'Burn ' + m.v;
      case 'summon': return 'Summon aid';
      case 'healSelf': return 'Recover ' + m.v;
      default: return m.k;
    }
  }
  function intentKind(f) {
    var k = f.intent ? f.intent.k : 'atk';
    if (k === 'atk' || k === 'burn') return 'atk';
    if (k === 'block' || k === 'healSelf') return 'block';
    if (k === 'buffStr' || k === 'summon') return 'buff';
    return 'debuff';
  }
  function calcEnemyDmg(f, base) {
    var d = base + f.str;
    if (f.weak > 0) d = Math.floor(d * 0.75);
    if (f.enraged) d = Math.floor(d * 1.3);
    return Math.max(0, d);
  }
  function calcPlayerDmg(base, foe) {
    var d = base + S.combat.pStr;
    if (S.combat.pWeak > 0) d = Math.floor(d * 0.75);
    if (foe && foe.vuln > 0) d = Math.floor(d * 1.5);
    if (foe && foe.boss && hasRelic('throne_key')) d = Math.ceil(d * 1.25);
    return Math.max(0, d);
  }
  function drawCards(n) {
    var c = S.combat;
    for (var i = 0; i < n; i++) {
      if (c.hand.length >= 10) break;
      if (!c.drawPile.length) { c.drawPile = shuffle(c.discard); c.discard = []; }
      if (!c.drawPile.length) break;
      c.hand.push(c.drawPile.pop());
    }
  }
  function startPlayerTurn(first) {
    var c = S.combat;
    c.turn++;
    // burn tick on player
    if (c.pBurn > 0) { damagePlayer(c.pBurn, true); log('Burn sears you for ' + c.pBurn + '.'); c.pBurn = Math.max(0, c.pBurn - 1); if (S.hp <= 0) return; }
    c.block = first && hasRelic('ash_aegis') ? c.block : 0;
    if (!first) c.block = 0;
    c.energy = c.maxEnergy + (first && hasRelic('ember_heart') ? 1 : 0);
    c.playedThisTurn = 0; c.selected = -1;
    drawCards(5 + (first && hasRelic('deep_pockets') ? 1 : 0));
    if (c.pWeak > 0) c.pWeak--;
    if (c.pVuln > 0) c.pVuln--;
    S.combo = 0;
  }
  function costOf(inst) {
    var d = defOf(inst);
    if (hasRelic('swift_boots') && d.type === 'Attack' && !S.combat.firstAttackUsed) return 0;
    return d.cost;
  }
  function needsTarget(inst) {
    return effOf(inst).some(function (e) { return ['dmg','burn','weak','vuln','dmgVulnBonus'].indexOf(e.k) >= 0; });
  }
  function playCard(handIdx, targetIdx) {
    var c = S.combat;
    if (!c || c.over) return;
    var inst = c.hand[handIdx]; if (!inst) return;
    var cost = costOf(inst);
    if (cost > c.energy) { log('Not enough energy for ' + nameOf(inst) + '.'); return; }
    if (needsTarget(inst) && (targetIdx === undefined || targetIdx === null)) { c.selected = handIdx; return; }
    c.energy -= cost;
    if (defOf(inst).type === 'Attack') c.firstAttackUsed = true;
    c.hand.splice(handIdx, 1);
    c.playedThisTurn++; S.stats.cardsPlayed++;
    S.combo = c.playedThisTurn;
    if (c.playedThisTurn >= 3) pop('COMBO ×' + c.playedThisTurn + '!', 'combo-pop', 980, 150);
    applyEffects(inst, targetIdx);
    if (defOf(inst).exhaust) c.exhaustPile.push(inst); else c.discard.push(inst);
    c.selected = -1;
    checkCombatEnd();
  }
  function applyEffects(inst, targetIdx) {
    var c = S.combat;
    var foe = (targetIdx !== undefined && targetIdx !== null) ? c.foes[targetIdx] : null;
    effOf(inst).forEach(function (e) {
      var hits = e.hits || 1, h;
      switch (e.k) {
        case 'dmg': for (h = 0; h < hits; h++) if (foe && foe.hp > 0) hitFoe(foe, calcPlayerDmg(e.v, foe), targetIdx); break;
        case 'dmgVulnBonus': if (foe && foe.hp > 0 && foe.vuln > 0) hitFoe(foe, calcPlayerDmg(e.v, foe), targetIdx); break;
        case 'dmgAll': for (h = 0; h < hits; h++) c.foes.forEach(function (f, fi) { if (f.hp > 0) hitFoe(f, calcPlayerDmg(e.v, f), fi); }); break;
        case 'block': c.block += e.v; pop('+' + e.v + ' Block', 'blk', 140, 430); break;
        case 'draw': drawCards(e.v); break;
        case 'energy': c.energy += e.v; break;
        case 'heal': healPlayer(e.v); break;
        case 'loseHp': S.hp = Math.max(1, S.hp - e.v); pop('-' + e.v, 'dmg', 140, 400); break;
        case 'gold': S.gold += e.v; pop('+' + e.v + ' Gold', '', 640, 90); break;
        case 'str': c.pStr += e.v; pop('+' + e.v + ' Strength', '', 140, 460); break;
        case 'burn': if (foe) { foe.burn += e.v + (hasRelic('cinder_lens') ? 1 : 0); pop('Burn ' + foe.burn, 'burn', 560 + targetIdx * 320, 180); } break;
        case 'burnAll': c.foes.forEach(function (f) { if (f.hp > 0) f.burn += e.v + (hasRelic('cinder_lens') ? 1 : 0); }); break;
        case 'weak': if (foe) foe.weak += e.v; break;
        case 'weakAll': c.foes.forEach(function (f) { if (f.hp > 0) f.weak += e.v; }); break;
        case 'vuln': if (foe) foe.vuln += e.v; break;
        case 'vulnAll': c.foes.forEach(function (f) { if (f.hp > 0) f.vuln += e.v; }); break;
      }
    });
    log('Played <b>' + nameOf(inst) + '</b>.');
  }
  function hitFoe(f, dmg, idx) {
    var blocked = Math.min(f.block, dmg);
    f.block -= blocked;
    var dealt = dmg - blocked;
    f.hp -= dealt;
    S.stats.dmgDealt += dealt;
    S.shake = true;
    pop('-' + dealt + (blocked ? ' (' + blocked + ' blocked)' : ''), 'dmg', 520 + (idx || 0) * 320, 210);
    if (f.hp <= 0) { f.hp = 0; S.stats.kills++; log('<b>' + f.name + '</b> crumbles to ash!'); }
    checkEnrage(f);
  }
  function checkEnrage(f) {
    var def = enemyById(f.defId);
    if (def && def.enrageAt && !f.enraged && f.hp > 0 && f.hp <= f.maxHp * def.enrageAt) {
      f.enraged = true; f.str += 3;
      log('<b>' + f.name + ' ENRAGES!</b> (+3 Strength, harder hits)');
      pop('ENRAGED!', 'dmg', 640, 120);
    }
  }
  function healPlayer(v) {
    var before = S.hp;
    S.hp = Math.min(S.maxHp, S.hp + v);
    if (S.hp > before) pop('+' + (S.hp - before) + ' HP', 'heal', 140, 410);
  }
  function damagePlayer(dmg, ignoreBlock) {
    var c = S.combat;
    var dealt = dmg;
    if (!ignoreBlock && c) {
      var blocked = Math.min(c.block, dealt);
      c.block -= blocked; dealt -= blocked;
      if (blocked) pop('Blocked ' + blocked, 'blk', 140, 430);
    }
    if (c && c.pVuln > 0 && !ignoreBlock) dealt = Math.floor(dealt * 1.5);
    S.hp -= dealt;
    if (dealt > 0) { pop('-' + dealt, 'dmg', 140, 400); S.shake = true; }
    if (S.hp <= 0) {
      if (hasRelic('phoenix_down') && !S.phoenixUsed) {
        S.phoenixUsed = true; S.hp = Math.floor(S.maxHp * 0.5);
        log('<b>Phoenix Down</b> flares! You rise at ' + S.hp + ' HP.');
        pop('REBORN!', 'heal', 200, 360);
      } else {
        S.hp = 0; S.over = true; S.won = false;
        if (c) c.over = true;
        S.screen = 'defeat';
        log('The vault claims another climber.');
      }
    }
    return dealt;
  }
  function endTurn() {
    var c = S.combat;
    if (!c || c.over) return;
    c.discard = c.discard.concat(c.hand); c.hand = [];
    // enemies act
    c.foes.forEach(function (f) {
      if (f.hp <= 0 || S.hp <= 0) return;
      if (f.burn > 0) { f.hp -= f.burn; S.stats.dmgDealt += f.burn; pop('Burn -' + f.burn, 'burn', 560, 180); f.burn = Math.max(0, f.burn - 1); if (f.hp <= 0) { f.hp = 0; S.stats.kills++; log('<b>' + f.name + '</b> burns away!'); return; } checkEnrage(f); }
      f.block = 0;
      var m = f.intent;
      if (m) {
        if (m.k === 'atk') {
          var hits = m.hits || 1;
          for (var h = 0; h < hits; h++) {
            var dealt = damagePlayer(calcEnemyDmg(f, m.v));
            if (hasRelic('thorn_crown') && dealt > 0 && f.hp > 0) { f.hp -= 3; if (f.hp <= 0) { f.hp = 0; S.stats.kills++; } }
            if (S.hp <= 0) break;
          }
        } else if (m.k === 'block') { f.block += m.v; }
        else if (m.k === 'buffStr') { f.str += m.v; }
        else if (m.k === 'weak') { c.pWeak += m.v; }
        else if (m.k === 'vuln') { c.pVuln += m.v; }
        else if (m.k === 'burn') { c.pBurn += m.v; }
        else if (m.k === 'healSelf') { f.hp = Math.min(f.maxHp, f.hp + m.v); }
        else if (m.k === 'summon') {
          if (c.foes.filter(function (x) { return x.hp > 0; }).length < 3) {
            var nf = spawn(D.ENEMIES[Math.floor(S.rng() * D.ENEMIES.length)], 0.9);
            c.foes.push(nf); log('<b>' + f.name + '</b> summons ' + nf.name + '!');
          }
        }
      }
      if (f.weak > 0) f.weak--;
      if (f.vuln > 0) f.vuln--;
      chooseIntent(f);
    });
    if (S.hp <= 0) return;
    if (checkCombatEnd()) return;
    startPlayerTurn(false);
  }
  function checkCombatEnd() {
    var c = S.combat;
    if (!c || c.over) return true;
    if (c.foes.every(function (f) { return f.hp <= 0; })) {
      c.over = true;
      onVictory();
      return true;
    }
    return false;
  }
  function onVictory() {
    var node = nodeById(S.nodeId);
    var isBoss = S.combat.nodeType === 'boss';
    var isElite = S.combat.nodeType === 'elite';
    if (hasRelic('feast_stone')) healPlayer(3);
    if (isElite && hasRelic('blood_pact')) healPlayer(6);
    var gold = isBoss ? 90 + Math.floor(S.rng() * 40) : isElite ? 55 + Math.floor(S.rng() * 30) : 18 + Math.floor(S.rng() * 16);
    if (hasRelic('greed_coal')) gold = Math.floor(gold * 1.25);
    S.gold += gold;
    log('Victory! +' + gold + ' Gold.');
    if (node && node.type === 'boss' && node.bossIdx === 4) {
      S.won = true; S.over = true; S.screen = 'victory';
      return;
    }
    var choices = [randomCard(isElite ? 'rare' : null), randomCard(), randomCard()];
    // dedupe lightly
    S.reward = { gold: gold, cards: choices, relic: (isElite || isBoss) ? randomRelic() : null, isElite: isElite, isBoss: isBoss };
    S.screen = 'reward';
  }
  function takeRewardCard(idx) {
    if (idx >= 0 && S.reward) { S.deck.push(mkCard(S.reward.cards[idx].id)); log('Added <b>' + S.reward.cards[idx].name + '</b> to your deck.'); }
    finishNode();
  }
  function takeRewardRelic() {
    if (S.reward && S.reward.relic) { gainRelic(S.reward.relic); S.reward.relic = null; }
  }
  function finishNode() {
    var n = nodeById(S.nodeId);
    if (n) n.done = true;
    S.stats.floors = Math.max(S.stats.floors, S.floor);
    S.reward = null; S.shop = null; S.event = null; S.restChoice = null;
    if (S.won) { S.screen = 'victory'; return; }
    S.screen = 'map';
  }

  // ---------- map nodes ----------
  function enterNode(id) {
    var n = nodeById(id); if (!n) return;
    S.nodeId = id; S.floor = n.floor; S.stats.floors = Math.max(S.stats.floors, n.floor);
    S.pops = [];
    if (n.type === 'battle' || n.type === 'elite' || n.type === 'boss') startCombat(n);
    else if (n.type === 'rest') { S.screen = 'rest'; S.restChoice = null; }
    else if (n.type === 'shop') { openShop(); }
    else if (n.type === 'event') { S.event = D.EVENTS[Math.floor(S.rng() * D.EVENTS.length)]; S.screen = 'event'; }
  }
  function restHeal() { healPlayer(Math.floor(S.maxHp * 0.3)); log('You rest by the coals and recover.'); finishNode(); }
  function restUpgrade(idx) {
    var inst = S.deck[idx]; if (!inst || inst.up) return;
    inst.up = true; log('Upgraded <b>' + nameOf(inst) + '</b>.'); finishNode();
  }
  function openShop() {
    S.shop = {
      cards: [ { c: randomCard(), price: 55 }, { c: randomCard(), price: 70 }, { c: randomCard('rare'), price: 110 } ],
      relic: randomRelic(), relicPrice: 150, removePrice: 75, removed: false
    };
    S.screen = 'shop';
  }
  function shopBuyCard(i) {
    var it = S.shop.cards[i]; if (!it || S.gold < it.price) return;
    S.gold -= it.price; S.deck.push(mkCard(it.c.id)); S.shop.cards[i] = null;
    log('Bought <b>' + it.c.name + '</b>.');
  }
  function shopBuyRelic() {
    if (!S.shop.relic || S.gold < S.shop.relicPrice) return;
    S.gold -= S.shop.relicPrice; gainRelic(S.shop.relic); S.shop.relic = null;
  }
  function shopRemove(idx) {
    if (S.shop.removed || S.gold < S.shop.removePrice) return;
    var inst = S.deck[idx]; if (!inst) return;
    S.gold -= S.shop.removePrice; S.deck.splice(idx, 1); S.shop.removed = true;
    log('Removed <b>' + nameOf(inst) + '</b> from your deck.');
  }
  function eventChoice(i) {
    var ev = S.event; if (!ev) return;
    var fx = ev.choices[i].fx;
    if (fx === 'shrineHeal') { if (S.gold >= 30) { S.gold -= 30; healPlayer(15); } }
    else if (fx === 'shrineCard') { var c = randomCard(); S.deck.push(mkCard(c.id)); log('The shrine grants <b>' + c.name + '</b>.'); }
    else if (fx === 'forgeUpgrade') { var ups = S.deck.filter(function (x) { return !x.up; }); if (ups.length) { var u = ups[Math.floor(S.rng() * ups.length)]; u.up = true; log('Tempered <b>' + nameOf(u) + '</b>.'); } }
    else if (fx === 'forgeGold') { S.gold += 40; }
    else if (fx === 'gamble') { if (S.gold >= 25) { S.gold -= 25; if (S.rng() < 0.5) { S.gold += 60; log('The bones favour you! +60 Gold.'); } else log('Ash. The gambler pockets your coin.'); } }
    else if (fx === 'fountain') { S.maxHp = Math.max(10, S.maxHp - 5); S.hp = Math.min(S.maxHp, S.hp); healPlayer(20); }
    else if (fx === 'fountainGold') { S.gold += 30; }
    finishNode();
  }

  function runTime() {
    var s = Math.floor((Date.now() - S.stats.start) / 1000);
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }

  window.Engine = {
    newRun: newRun, enterNode: enterNode, reachable: reachable, nodeById: nodeById,
    playCard: playCard, endTurn: endTurn, takeRewardCard: takeRewardCard, takeRewardRelic: takeRewardRelic,
    restHeal: restHeal, restUpgrade: restUpgrade, shopBuyCard: shopBuyCard, shopBuyRelic: shopBuyRelic, shopRemove: shopRemove,
    eventChoice: eventChoice, finishNode: finishNode,
    cardById: cardById, relicById: relicById, enemyById: enemyById,
    defOf: defOf, textOf: textOf, nameOf: nameOf, costOf: costOf, needsTarget: needsTarget,
    intentText: intentText, intentKind: intentKind, hasRelic: hasRelic, runTime: runTime, mkCard: mkCard,
    mulberry32: mulberry32,
    get S() { return S; }, set S(v) { S = v; }
  };
})();
