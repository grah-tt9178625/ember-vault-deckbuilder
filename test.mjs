// Headless play-test: drives the real engine with a greedy policy over many seeds
// and asserts full runs terminate, the boss is reachable, and both wins and losses
// occur. Run: node test.mjs
import { CARDS } from './game/src/data.js';
import {
  createRun, startCombat, playCard, endTurn, usePotion, canPlay, cardDef,
  reachableNodes, finishNode, combatRewards, cardChoices, gainRelic, healRun,
} from './game/src/engine.js';

function playCombat(run, combat) {
  let guard = 0;
  while (!combat.finished && !run.over && guard < 200) {
    guard += 1;
    // Emergency potion.
    const draught = run.potions.indexOf('draught');
    if (run.hp <= 14 && draught >= 0) { usePotion(run, combat, draught); continue; }
    // Pick a card: draw/energy first, then powers, then best attack, then block if threatened.
    let best = -1; let bestScore = -1;
    const incoming = combat.enemies.filter((e) => e.hp > 0 && e.intent.type === 'attack')
      .reduce((s, e) => s + e.intent.n * e.intent.times, 0);
    combat.hand.forEach((card, i) => {
      if (!canPlay(combat, i)) return;
      const def = cardDef(card);
      let score = 1;
      for (const f of def.fx) {
        if (f.k === 'draw' || f.k === 'energy') score += 40;
        if (f.k === 'strength' || f.k === 'thorns') score += 30;
        if (f.k === 'damage') score += f.n * (f.times || 1);
        if (f.k === 'damageAll') score += f.n * 2;
        if (f.k === 'execute') score += 6;
        if (f.k === 'poison' || f.k === 'poisonAll') score += f.n;
        if (f.k === 'vuln' || f.k === 'weak') score += 5;
        if (f.k === 'block') score += incoming > combat.block ? f.n * 1.2 : 1;
        if (f.k === 'heal') score += run.hp < 30 ? 8 : 1;
      }
      if (score > bestScore) { bestScore = score; best = i; }
    });
    if (best === -1) { endTurn(run, combat); continue; }
    const living = combat.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
    living.sort((a, b) => combat.enemies[a].hp - combat.enemies[b].hp);
    playCard(run, combat, best, living[0] ?? 0);
  }
  if (guard >= 200) throw new Error('combat did not terminate');
}

function playRun(seed) {
  const run = createRun(seed);
  let guard = 0;
  while (!run.over && guard < 60) {
    guard += 1;
    const options = reachableNodes(run);
    if (!options.length) throw new Error(`no reachable node, seed ${seed}`);
    let node = options[0];
    const byType = (t) => options.find((n) => n.type === t);
    if (run.hp < 28 && byType('rest')) node = byType('rest');
    else if (byType('boss')) node = byType('boss');
    else if (run.gold > 110 && byType('shop')) node = byType('shop');
    else node = byType('elite') || byType('combat') || byType('event') || byType('shop') || byType('rest') || options[0];
    if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
      const combat = startCombat(run, node);
      playCombat(run, combat);
      if (run.over && !run.won) break;
      const rewards = combatRewards(run, node);
      run.gold += rewards.gold;
      if (rewards.relic) gainRelic(run, rewards.relic);
      if (rewards.potion && run.potions.length < 2) run.potions.push(rewards.potion);
      const choices = cardChoices(run, 3, node.type === 'elite' ? 0.18 : 0);
      const rank = { rare: 3, uncommon: 2, common: 1, starter: 0 };
      choices.sort((a, b) => rank[CARDS[b.id].rarity] - rank[CARDS[a.id].rarity]);
      if (choices[0]) run.deck.push(choices[0]);
      run.stats.fights += 1;
    } else if (node.type === 'rest') {
      if (run.hp < 38) healRun(run, Math.floor(run.maxHp * 0.3));
      else { const c = run.deck.find((x) => !x.up); if (c) c.up = true; }
    } else if (node.type === 'shop') {
      const choices = cardChoices(run, 4);
      const affordable = choices.find((c) => ({ common: 45, uncommon: 70, rare: 110 }[CARDS[c.id].rarity] <= run.gold));
      if (affordable) { run.gold -= { common: 45, uncommon: 70, rare: 110 }[CARDS[affordable.id].rarity]; run.deck.push(affordable); }
    } else if (node.type === 'event') {
      healRun(run, 6);
    }
    finishNode(run, node);
  }
  if (guard >= 60) throw new Error(`run did not terminate, seed ${seed}`);
  return run;
}

let wins = 0; let losses = 0; let bossReached = 0;
for (let seed = 1; seed <= 60; seed += 1) {
  const run = playRun(seed);
  if (!run.over) throw new Error(`run not over, seed ${seed}`);
  if (run.won) wins += 1; else losses += 1;
  if (run.map[run.map.length - 1][0].done || run.won) bossReached += 1;
  if (run.deck.length < 10) throw new Error(`deck shrank, seed ${seed}`);
}
console.log(`60 seeded runs: ${wins} wins, ${losses} losses, boss node finished in ${bossReached}.`);
if (wins === 0) throw new Error('greedy policy never wins: game may be unwinnable');
if (losses === 0) throw new Error('greedy policy never loses: game may be trivial');
console.log('test.mjs: all checks passed');
