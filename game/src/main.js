// Ember Vault UI: renders the engine state, routes clicks and keys into engine
// calls, and stages the deterministic ?shot= scenes the screenshots are taken from.
import { CARDS, RELICS, POTIONS, EVENTS, SHOP_PRICES } from './data.js';
import {
  createRun, startCombat, playCard, endTurn, usePotion, canPlay, cardDef, cardName, cardCost,
  cardNeedsTarget, makeCard, reachableNodes, findNode, finishNode, combatRewards, cardChoices,
  gainRelic, randomRelic, randomPotion, healRun, intentLabel, potionSlots, hasRelic,
} from './engine.js';
import { iconSvg, creatureSvg, NODE_ICONS, NODE_LABELS } from './art.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const SHOT_MODE = !!shotName;

const root = document.getElementById('app');
const statusEl = document.getElementById('status');

const ui = {
  screen: 'title',
  run: null,
  combat: null,
  selectedCard: -1,
  reward: null,
  shop: null,
  event: null,
  restMode: null,
  overlay: null,
  muted: false,
  message: '',
  lastEvents: [],
};

let audioCtx = null;
function blip(freq, dur = 0.08, type = 'triangle', gain = 0.05) {
  if (ui.muted || SHOT_MODE) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audioCtx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  } catch { /* sound is optional */ }
}

function announce(text) { statusEl.textContent = text; }
function esc(text) { return String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function bestRecord() {
  try { return JSON.parse(window.localStorage.getItem('ember-vault-best') || '{"wins":0,"runs":0}'); } catch { return { wins: 0, runs: 0 }; }
}
function saveRecord(won) {
  try {
    const rec = bestRecord();
    rec.runs += 1; if (won) rec.wins += 1;
    window.localStorage.setItem('ember-vault-best', JSON.stringify(rec));
  } catch { /* storage may be off */ }
}

function newRun(seed) {
  ui.run = createRun(seed);
  ui.combat = null; ui.selectedCard = -1; ui.reward = null; ui.shop = null; ui.event = null;
  ui.screen = 'map';
  ui.message = 'Choose your first room. Every path ends at the Vault Warden.';
  announce('New run. Choose a room on the map.');
  render();
}

function headerHtml() {
  const run = ui.run;
  if (!run) return '';
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) => `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${iconSvg(RELICS[id].art, 45, 22)}</span>`).join('');
  const potions = run.potions.map((id, i) => `<button class="potion" data-action="potion" data-index="${i}" title="${esc(POTIONS[id].name)}: ${esc(POTIONS[id].text)}">${iconSvg(POTIONS[id].art, POTIONS[id].hue, 20)}<span>${esc(POTIONS[id].name)}</span></button>`).join('');
  return `<header class="topbar">
    <div class="brand">${iconSvg('flame', 25, 26)}<div><strong>EMBER VAULT</strong><small>roguelike deckbuilder</small></div></div>
    <div class="hpbox"><span class="hplabel">HP ${run.hp}/${run.maxHp}</span><div class="hpbar"><i style="width:${hpPct}%"></i></div></div>
    <div class="stat" title="Gold">${iconSvg('coin', 50, 20)} ${run.gold}</div>
    <button class="stat btn" data-action="deck" title="View your deck (D)">${iconSvg('bag', 210, 20)} Deck ${run.deck.length}</button>
    <div class="relics">${relics || '<span class="dim">No relics yet</span>'}</div>
    <div class="potions">${potions}</div>
    <button class="stat btn" data-action="mapview" title="View the map (M)">Map</button>
    <button class="stat btn" data-action="help" title="How to play">?</button>
    <button class="stat btn" data-action="mute" title="Toggle sound">${ui.muted ? 'Muted' : 'Sound'}</button>
  </header>`;
}

function cardHtml(card, opts = {}) {
  const def = CARDS[card.id];
  const full = cardDef(card);
  const playable = opts.playable !== false;
  const classes = ['card', `rarity-${def.rarity}`, `type-${def.type}`];
  if (card.up) classes.push('upgraded');
  if (!playable) classes.push('unplayable');
  if (opts.selected) classes.push('selected');
  if (opts.big) classes.push('big');
  const keyBadge = opts.key ? `<span class="keybadge">${opts.key}</span>` : '';
  const price = opts.price ? `<span class="price">${opts.price}g</span>` : '';
  return `<button class="${classes.join(' ')}" ${opts.action ? `data-action="${opts.action}"` : ''} ${opts.index !== undefined ? `data-index="${opts.index}"` : ''} title="${esc(cardName(card))}: ${esc(full.text)}">
    <span class="cost">${def.cost}</span>${keyBadge}
    <span class="cardname">${esc(cardName(card))}</span>
    <span class="cardart" style="--hue:${def.hue}">${iconSvg(def.art, def.hue, opts.big ? 64 : 46)}</span>
    <span class="cardtype">${def.type} · ${def.rarity}</span>
    <span class="cardtext">${esc(full.text)}</span>${price}
  </button>`;
}

function statusChips(entity, isPlayer = false) {
  const chips = [];
  if (entity.block > 0) chips.push(`<span class="chip block">Block ${entity.block}</span>`);
  if (entity.strength > 0) chips.push(`<span class="chip buff">Str +${entity.strength}</span>`);
  if (entity.thorns > 0) chips.push(`<span class="chip buff">Thorns ${entity.thorns}</span>`);
  if (entity.vuln > 0) chips.push(`<span class="chip debuff">Vuln ${entity.vuln}</span>`);
  if (entity.weak > 0) chips.push(`<span class="chip debuff">Weak ${entity.weak}</span>`);
  if (!isPlayer && entity.poison > 0) chips.push(`<span class="chip poison">Poison ${entity.poison}</span>`);
  return chips.join('');
}

function intentHtml(enemy) {
  const intent = enemy.intent;
  const icon = intent.type === 'attack' ? 'blade' : intent.type === 'defend' ? 'shield' : intent.type === 'buff' ? 'bolt' : 'smoke';
  const hue = intent.type === 'attack' ? 0 : intent.type === 'defend' ? 210 : intent.type === 'buff' ? 50 : 280;
  return `<div class="intent intent-${intent.type}" title="Next turn: ${esc(intentLabel(intent))}">${iconSvg(icon, hue, 20)}<span>${esc(intentLabel(intent))}</span></div>`;
}

function combatHtml() {
  const run = ui.run; const combat = ui.combat;
  const enemies = combat.enemies.map((enemy, i) => {
    if (enemy.hp <= 0) return `<div class="enemy dead" data-key="${enemy.key}"><div class="corpse">${creatureSvg(enemy.art, enemy.hue, enemy.boss)}</div><div class="enemyname">${esc(enemy.name)} — slain</div></div>`;
    const pct = Math.round((enemy.hp / enemy.maxHp) * 100);
    const targeting = ui.selectedCard >= 0 && cardNeedsTarget(combat.hand[ui.selectedCard]);
    return `<button class="enemy ${i === combat.target ? 'targeted' : ''} ${targeting ? 'aimable' : ''} ${enemy.boss ? 'boss' : ''}" data-action="enemy" data-index="${i}" data-key="${enemy.key}" title="Target ${esc(enemy.name)}">
      ${intentHtml(enemy)}
      <div class="creature">${creatureSvg(enemy.art, enemy.hue, enemy.boss)}</div>
      <div class="enemyname">${esc(enemy.name)}${enemy.elite ? ' <em>ELITE</em>' : ''}${enemy.boss ? ' <em>BOSS</em>' : ''}${enemy.enraged ? ' <em class="rage">ENRAGED</em>' : ''}</div>
      <div class="hpbar enemyhp"><i style="width:${pct}%"></i><span>${enemy.hp}/${enemy.maxHp}</span></div>
      <div class="chips">${statusChips(enemy)}</div>
    </button>`;
  }).join('');
  const hand = combat.hand.map((card, i) => cardHtml(card, {
    action: 'card', index: i, key: i + 1, playable: canPlay(combat, i), selected: i === ui.selectedCard,
  })).join('');
  const pips = Array.from({ length: combat.maxEnergy }, (_, i) => `<i class="${i < combat.energy ? 'on' : ''}"></i>`).join('');
  const logLines = combat.log.slice(-4).map((line) => `<div>${esc(line)}</div>`).join('');
  const hint = ui.selectedCard >= 0
    ? 'Choose a target enemy (click it, or ←/→ then Enter). Esc cancels.'
    : 'Click a card (or press 1–9) to play it. E ends your turn.';
  return `${headerHtml()}
  <main class="combat">
    <section class="scene">
      <div class="player-side" data-key="player">
        <div class="creature">${creatureSvg('keeper', 40)}</div>
        <div class="enemyname">Lantern Keeper</div>
        <div class="chips">${statusChips({ block: combat.block, strength: combat.strength, thorns: combat.thorns, vuln: combat.vuln, weak: combat.weak }, true)}</div>
        <div class="turnlabel">Turn ${combat.turn}</div>
      </div>
      <div class="enemies">${enemies}</div>
    </section>
    <section class="combatlog">${logLines || '<div>The vault stirs…</div>'}<div class="hint">${hint}</div></section>
    <section class="handrow">
      <div class="pile" title="Cards left in your draw pile">${iconSvg('bag', 210, 26)}<b>${combat.drawPile.length}</b><small>Draw</small></div>
      <div class="energy" title="Energy: spend it to play cards"><div class="orb">${combat.energy}<small>/${combat.maxEnergy}</small></div><div class="pips">${pips}</div><small>Energy</small></div>
      <div class="hand">${hand || '<div class="dim handempty">No cards in hand — end your turn.</div>'}</div>
      <div class="pile" title="Discard pile">${iconSvg('smoke', 240, 26)}<b>${combat.discard.length}</b><small>Discard</small></div>
      <button class="endturn" data-action="endturn">End Turn<br><small>(E)</small></button>
    </section>
  </main>`;
}

function deckSummaryHtml(run) {
  const counts = new Map();
  for (const card of run.deck) counts.set(cardName(card), (counts.get(cardName(card)) || 0) + 1);
  const chips = [...counts.entries()].sort((a, b) => b[1] - a[1])
    .map(([name, n]) => `<span class="deckchip">${esc(name)}${n > 1 ? ` ×${n}` : ''}</span>`).join('');
  const relicList = run.relics.length
    ? run.relics.map((id) => `<span class="deckchip relicchip">${iconSvg(RELICS[id].art, 45, 14)} ${esc(RELICS[id].name)}</span>`).join('')
    : '<span class="dim">No relics yet — elites drop them.</span>';
  return `<div class="runsofar">
    <div><h4>Your deck (${run.deck.length})</h4><div class="deckchips">${chips}</div></div>
    <div><h4>Relics</h4><div class="deckchips">${relicList}</div></div>
    <div><h4>Run so far</h4><div class="deckchips">
      <span class="deckchip">Fights won ${run.stats.fights}</span>
      <span class="deckchip">Elites slain ${run.stats.elites}</span>
      <span class="deckchip">Cards played ${run.stats.cardsPlayed}</span>
      <span class="deckchip">Damage dealt ${run.stats.damageDealt}</span>
    </div></div>
  </div>`;
}

function mapHtml(viewOnly = false) {
  const run = ui.run;
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  const cols = run.map.map((floor, f) => {
    const nodes = floor.map((node) => {
      const isHere = run.at === node.id;
      const canPick = !viewOnly && reachable.has(node.id) && !run.over;
      const cls = ['mapnode', `node-${node.type}`];
      if (node.done) cls.push('done');
      if (isHere) cls.push('here');
      if (canPick) cls.push('reachable');
      return `<button class="${cls.join(' ')}" data-node="${node.id}" data-next="${node.next.join(',')}" ${canPick ? `data-action="node" data-id="${node.id}"` : 'disabled'} title="${NODE_LABELS[node.type]}${node.done ? ' (cleared)' : ''}">
        ${iconSvg(NODE_ICONS[node.type], node.type === 'boss' ? 278 : node.type === 'elite' ? 0 : 45, 30)}
        <span>${NODE_LABELS[node.type]}</span>${isHere ? '<small>You are here</small>' : node.done ? '<small class="cleared">Cleared</small>' : ''}
      </button>`;
    }).join('');
    return `<div class="mapcol"><div class="floorlabel">${f === run.map.length - 1 ? 'Final' : `Floor ${f + 1}`}</div>${nodes}</div>`;
  }).join('');
  const legend = Object.keys(NODE_LABELS).map((t) => `<span>${iconSvg(NODE_ICONS[t], 45, 16)} ${NODE_LABELS[t]}</span>`).join('');
  return `${headerHtml()}
  <main class="mapscreen">
    <h2>The Vault Map</h2>
    <p class="message">${esc(ui.message)}</p>
    <div class="mapwrap"><svg class="mapedges" aria-hidden="true"></svg><div class="mapcols">${cols}</div></div>
    <div class="legend">${legend}</div>
    <p class="dim">Pick a glowing room to advance. Rest before the boss, spend gold at shops, and grow your deck after every fight. The run ends when you fall — or when the Warden does.</p>
    ${deckSummaryHtml(run)}
    ${viewOnly ? '<button class="primary" data-action="closemap">Back</button>' : ''}
  </main>`;
}

function drawMapEdges() {
  const wrap = root.querySelector('.mapwrap');
  if (!wrap || !ui.run) return;
  const svg = wrap.querySelector('.mapedges');
  const wrapRect = wrap.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${wrapRect.width} ${wrapRect.height}`);
  const done = new Set(ui.run.map.flat().filter((n) => n.done).map((n) => n.id));
  const reachable = new Set(reachableNodes(ui.run).map((n) => n.id));
  const center = (el, side) => {
    const r = el.getBoundingClientRect();
    return { x: (side === 'right' ? r.right : r.left) - wrapRect.left, y: r.top + r.height / 2 - wrapRect.top };
  };
  let lines = '';
  for (const el of wrap.querySelectorAll('[data-node]')) {
    const from = el.dataset.node;
    for (const to of (el.dataset.next || '').split(',').filter(Boolean)) {
      const target = wrap.querySelector(`[data-node="${to}"]`);
      if (!target) continue;
      const a = center(el, 'right');
      const b = center(target, 'left');
      const cls = done.has(from) && done.has(to) ? 'trail' : ui.run.at === from && reachable.has(to) ? 'open' : 'faint';
      const mid = (a.x + b.x) / 2;
      lines += `<path class="edge ${cls}" d="M ${a.x} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x} ${b.y}"/>`;
    }
  }
  svg.innerHTML = lines;
}

function rewardHtml() {
  const reward = ui.reward;
  const cards = reward.cards.map((card, i) => cardHtml(card, { action: 'rewardcard', index: i, big: true, key: i + 1 })).join('');
  const extras = [];
  if (reward.gold) extras.push(`<span class="rewardchip">${iconSvg('coin', 50, 20)} +${reward.gold} gold</span>`);
  if (reward.relic) extras.push(`<span class="rewardchip">${iconSvg(RELICS[reward.relic].art, 45, 20)} Relic: ${esc(RELICS[reward.relic].name)} — ${esc(RELICS[reward.relic].text)}</span>`);
  if (reward.potion) extras.push(`<span class="rewardchip">${iconSvg(POTIONS[reward.potion].art, POTIONS[reward.potion].hue, 20)} Potion: ${esc(POTIONS[reward.potion].name)}</span>`);
  return `${headerHtml()}
  <main class="rewardscreen">
    <h2>Victory!</h2>
    <div class="rewardchips">${extras.join('')}</div>
    <p>Choose a card to add to your deck — or skip to keep it lean.</p>
    <div class="rewardcards">${cards}</div>
    <button class="primary" data-action="skipreward">Skip card</button>
    ${deckSummaryHtml(ui.run)}
  </main>`;
}

function restHtml() {
  const run = ui.run;
  if (ui.restMode === 'upgrade') {
    const cards = run.deck.map((card, i) => cardHtml(card, { action: 'upgradecard', index: i, playable: !card.up })).join('');
    return `${headerHtml()}<main class="restscreen"><h2>Upgrade a card</h2><p>Pick one card to upgrade permanently.</p><div class="deckgrid">${cards}</div><button class="primary" data-action="restback">Back</button></main>`;
  }
  const heal = Math.floor(run.maxHp * 0.3);
  return `${headerHtml()}
  <main class="restscreen">
    <h2>Rest Site</h2>
    <p>A quiet alcove. The lantern dims to a warm glow.</p>
    <div class="choiceRow">
      <button class="choice" data-action="restheal">${iconSvg('cross', 140, 40)}<b>Rest</b><span>Heal ${heal} HP (30% of max).</span></button>
      <button class="choice" data-action="restupgrade">${iconSvg('hammer', 35, 40)}<b>Forge</b><span>Upgrade one card in your deck.</span></button>
    </div>
  </main>`;
}

function shopHtml() {
  const run = ui.run; const shop = ui.shop;
  const cards = shop.cards.map((item, i) => item.sold
    ? '<div class="soldslot">Sold</div>'
    : cardHtml(item.card, { action: 'shopcard', index: i, price: item.price, playable: run.gold >= item.price })).join('');
  const relic = shop.relic && !shop.relicSold
    ? `<button class="shopitem" data-action="shoprelic" ${run.gold < SHOP_PRICES.relic ? 'disabled' : ''}>${iconSvg(RELICS[shop.relic].art, 45, 34)}<b>${esc(RELICS[shop.relic].name)}</b><span>${esc(RELICS[shop.relic].text)}</span><span class="price">${SHOP_PRICES.relic}g</span></button>`
    : '<div class="soldslot">Relic sold</div>';
  const potion = shop.potion && !shop.potionSold
    ? `<button class="shopitem" data-action="shoppotion" ${run.gold < SHOP_PRICES.potion || run.potions.length >= potionSlots(run) ? 'disabled' : ''}>${iconSvg(POTIONS[shop.potion].art, POTIONS[shop.potion].hue, 34)}<b>${esc(POTIONS[shop.potion].name)}</b><span>${esc(POTIONS[shop.potion].text)}</span><span class="price">${SHOP_PRICES.potion}g</span></button>`
    : '<div class="soldslot">Potion sold</div>';
  const remove = ui.shop.removing
    ? `<div class="deckgrid">${run.deck.map((card, i) => cardHtml(card, { action: 'removecard', index: i })).join('')}</div>`
    : `<button class="shopitem" data-action="shopremove" ${run.gold < SHOP_PRICES.remove || run.deck.length <= 5 ? 'disabled' : ''}>${iconSvg('smoke', 240, 34)}<b>Card Removal</b><span>Remove one card from your deck.</span><span class="price">${SHOP_PRICES.remove}g</span></button>`;
  return `${headerHtml()}
  <main class="shopscreen">
    <h2>The Ember Merchant</h2>
    <p class="message">${esc(ui.message)}</p>
    <div class="shopcards">${cards}</div>
    <div class="shoprow">${relic}${potion}${remove}</div>
    <button class="primary" data-action="leaveshop">Leave shop</button>
  </main>`;
}

function eventHtml() {
  const ev = ui.event;
  const choices = ev.choices.map((choice, i) => `<button class="choice" data-action="eventchoice" data-index="${i}"><b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span></button>`).join('');
  return `${headerHtml()}
  <main class="eventscreen">
    <h2>${esc(ev.title)}</h2>
    <p class="eventtext">${esc(ev.text)}</p>
    <div class="choiceRow">${choices}</div>
  </main>`;
}

function endHtml() {
  const run = ui.run;
  const rec = bestRecord();
  const floorsCleared = run.map.flat().filter((n) => n.done).length;
  return `<main class="endscreen ${run.won ? 'victory' : 'defeat'}">
    <div class="endart">${creatureSvg(run.won ? 'keeper' : 'warden', run.won ? 40 : 320, true)}</div>
    <h1>${run.won ? 'The Vault Is Lit!' : 'The Lantern Goes Dark…'}</h1>
    <p>${run.won ? 'The Vault Warden crumbles, and warm light floods the deep. You win the run!' : 'Your light fades among the embers. The vault keeps its secrets — this time.'}</p>
    <div class="runstats">
      <span>Rooms cleared <b>${floorsCleared}</b></span>
      <span>Fights won <b>${run.stats.fights}</b></span>
      <span>Cards played <b>${run.stats.cardsPlayed}</b></span>
      <span>Damage dealt <b>${run.stats.damageDealt}</b></span>
      <span>Deck size <b>${run.deck.length}</b></span>
      <span>Relics <b>${run.relics.length}</b></span>
      <span>Record <b>${rec.wins} wins / ${rec.runs} runs</b></span>
    </div>
    <button class="primary big" data-action="again">New Run</button>
  </main>`;
}

function titleHtml() {
  const rec = bestRecord();
  return `<main class="titlescreen">
    <div class="titleart">${creatureSvg('keeper', 40)}<div class="titlefoes">${creatureSvg('imp', 15)}${creatureSvg('warden', 320, true)}</div></div>
    <h1>EMBER VAULT</h1>
    <p class="subtitle">A roguelike deckbuilder. Descend eight floors, build your deck card by card, read every enemy intent — and face the Vault Warden.</p>
    <div class="titlefeatures">
      <span>${iconSvg('bag', 210, 18)} Build a deck</span>
      <span>${iconSvg('bolt', 50, 18)} Spend energy wisely</span>
      <span>${iconSvg('eye', 280, 18)} Read enemy intents</span>
      <span>${iconSvg('door', 320, 18)} Branching room map</span>
    </div>
    <button class="primary big" data-action="start">Start Run</button>
    <button class="ghost" data-action="help">How to Play</button>
    <p class="dim">Mouse + keyboard · 1–9 play cards · E ends turn · ${rec.runs ? `Record: ${rec.wins} wins in ${rec.runs} runs` : 'Your first descent awaits.'}</p>
  </main>`;
}

function overlayHtml() {
  if (!ui.overlay) return '';
  if (ui.overlay === 'deck') {
    const run = ui.run;
    const cards = run.deck.map((card) => cardHtml(card, {})).join('');
    return `<div class="overlay"><div class="panel"><h3>Your Deck (${run.deck.length} cards)</h3><div class="deckgrid">${cards}</div><button class="primary" data-action="closeoverlay">Close</button></div></div>`;
  }
  if (ui.overlay === 'help') {
    return `<div class="overlay"><div class="panel help">
      <h3>How to Play Ember Vault</h3>
      <p><b>Goal:</b> cross the branching map and defeat the Vault Warden on the final floor. If your HP hits 0, the run ends.</p>
      <p><b>Combat:</b> each turn you draw 5 cards and gain 3 Energy. Cards cost Energy (top-left gem). Attacks need a target: click a card, then click an enemy — or press its number key, aim with ←/→, confirm with Enter. Block absorbs damage and resets each turn. The bubble above each enemy shows its <b>intent</b> for next turn — plan around it!</p>
      <p><b>Statuses:</b> Vulnerable (+50% damage taken), Weak (−25% damage dealt), Poison (damage each turn), Strength (+damage), Thorns (retaliate).</p>
      <p><b>Between fights:</b> pick 1 of 3 reward cards (or skip), rest to heal or upgrade a card, buy cards/relics/potions at shops, and brave mystery rooms. Elites drop relics.</p>
      <p><b>Keys:</b> 1–9 play card · ←/→ choose target · Enter confirm · E end turn · D deck · M map · Esc close.</p>
      <button class="primary" data-action="closeoverlay">Close</button>
    </div></div>`;
  }
  if (ui.overlay === 'map') return `<div class="overlay"><div class="panel wide">${mapHtml(true)}</div></div>`;
  return '';
}

function render() {
  let html = '';
  if (ui.screen === 'title') html = titleHtml();
  else if (ui.screen === 'map') html = mapHtml(false);
  else if (ui.screen === 'combat') html = combatHtml();
  else if (ui.screen === 'reward') html = rewardHtml();
  else if (ui.screen === 'rest') html = restHtml();
  else if (ui.screen === 'shop') html = shopHtml();
  else if (ui.screen === 'event') html = eventHtml();
  else if (ui.screen === 'end') html = endHtml();
  root.innerHTML = html + overlayHtml();
  drawMapEdges();
  spawnFloaters();
}

function spawnFloaters() {
  if (SHOT_MODE || !ui.lastEvents.length) { ui.lastEvents = []; return; }
  for (const ev of ui.lastEvents) {
    const anchor = ev.kind === 'hurt'
      ? root.querySelector('[data-key="player"]')
      : root.querySelector(`[data-key="${ev.target}"]`);
    if (!anchor) continue;
    const floater = document.createElement('div');
    floater.className = `floater ${ev.kind}`;
    floater.textContent = ev.kind === 'kill' ? 'SLAIN' : ev.kind === 'poison' ? `-${ev.amount} poison` : ev.amount > 0 ? `-${ev.amount}` : 'Blocked';
    anchor.appendChild(floater);
    anchor.classList.add('shake');
    setTimeout(() => { floater.remove(); anchor.classList.remove('shake'); }, 900);
  }
  ui.lastEvents = [];
}

function enterNode(node) {
  const run = ui.run;
  ui.currentNode = node;
  ui.message = '';
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    ui.combat = startCombat(run, node);
    ui.selectedCard = -1;
    ui.screen = 'combat';
    announce(`Combat: ${ui.combat.enemies.map((e) => e.name).join(' and ')}. Turn 1.`);
    blip(220, 0.12, 'sawtooth', 0.03);
  } else if (node.type === 'rest') {
    ui.restMode = null; ui.screen = 'rest';
  } else if (node.type === 'shop') {
    ui.shop = {
      cards: cardChoices(run, 4).map((card) => ({ card, price: SHOP_PRICES[CARDS[card.id].rarity], sold: false })),
      relic: randomRelic(run), relicSold: false,
      potion: randomPotion(run.rng), potionSold: false,
      removing: false,
    };
    ui.message = '“Fine cards, keeper. Gold for goods, no refunds.”';
    ui.screen = 'shop';
  } else if (node.type === 'event') {
    ui.event = EVENTS[Math.floor(run.rng() * EVENTS.length)];
    ui.screen = 'event';
  }
  render();
}

function afterNode(node) {
  finishNode(ui.run, node);
  if (ui.run.over) {
    ui.screen = 'end';
    saveRecord(ui.run.won);
    blip(ui.run.won ? 660 : 140, 0.3, 'triangle', 0.06);
    announce(ui.run.won ? 'Victory! You beat the Vault Warden.' : 'Defeat. The run is over.');
  } else {
    ui.screen = 'map';
    ui.message = 'Room cleared. Choose the next glowing room.';
  }
  render();
}

function onCombatFinished() {
  const run = ui.run; const combat = ui.combat;
  if (run.over && !run.won) { ui.screen = 'end'; saveRecord(false); render(); return; }
  run.stats.fights += 1;
  if (combat.node.type === 'elite') run.stats.elites += 1;
  if (hasRelic(run, 'flask')) healRun(run, 3);
  const rewards = combatRewards(run, combat.node);
  run.gold += rewards.gold;
  run.stats.goldEarned += rewards.gold;
  if (rewards.relic) gainRelic(run, rewards.relic);
  if (rewards.potion && run.potions.length < potionSlots(run)) run.potions.push(rewards.potion);
  else rewards.potion = null;
  if (combat.node.type === 'boss') { afterNode(combat.node); return; }
  ui.reward = { ...rewards, cards: cardChoices(run, 3, combat.node.type === 'elite' ? 0.18 : 0), node: combat.node };
  ui.screen = 'reward';
  blip(520, 0.15, 'triangle', 0.05);
  announce(`Victory. Gained ${rewards.gold} gold. Choose a card.`);
  render();
}

function tryPlayCard(index) {
  const combat = ui.combat;
  if (!combat || !canPlay(combat, index)) { blip(120, 0.06, 'square', 0.02); return; }
  const card = combat.hand[index];
  if (cardNeedsTarget(card) && combat.enemies.filter((e) => e.hp > 0).length > 1 && ui.selectedCard !== index) {
    ui.selectedCard = index;
    render();
    return;
  }
  ui.selectedCard = -1;
  if (playCard(ui.run, combat, index, combat.target)) {
    ui.lastEvents = combat.events.slice();
    blip(cardDef(card).type === 'attack' ? 180 : 330, 0.09, 'triangle', 0.045);
    announce(combat.log[combat.log.length - 1] || 'Card played.');
    if (combat.finished) { render(); setTimeout(onCombatFinished, SHOT_MODE ? 0 : 650); return; }
  }
  render();
}

function doEndTurn() {
  const combat = ui.combat;
  if (!combat || combat.finished) return;
  ui.selectedCard = -1;
  endTurn(ui.run, combat);
  ui.lastEvents = combat.events.slice();
  blip(150, 0.1, 'sawtooth', 0.03);
  if (ui.run.over) { ui.screen = 'end'; saveRecord(false); render(); return; }
  if (combat.finished) { render(); setTimeout(onCombatFinished, SHOT_MODE ? 0 : 650); return; }
  announce(`Turn ${combat.turn}. Enemies intend: ${combat.enemies.filter((e) => e.hp > 0).map((e) => intentLabel(e.intent)).join(', ')}.`);
  render();
}

function applyEventChoice(choice) {
  const run = ui.run;
  if (choice.apply === 'heal12') { healRun(run, 12); ui.message = 'The coals mend you for 12 HP.'; }
  else if (choice.apply === 'relicHp') {
    run.hp = Math.max(1, run.hp - 6);
    const relic = randomRelic(run);
    if (relic) gainRelic(run, relic);
    ui.message = relic ? `The lantern flares: you gain ${RELICS[relic].name}, and lose 6 HP.` : 'The lantern flares, but finds nothing new. You lose 6 HP.';
  } else if (choice.apply === 'gamble') {
    if (run.gold >= 30) {
      run.gold -= 30;
      if (run.rng() < 0.5) { run.gold += 75; ui.message = 'The bell pays out: +75 gold!'; }
      else ui.message = 'The bell stays silent. Your 30 gold is gone.';
    } else ui.message = 'You cannot afford the toll.';
  } else if (choice.apply === 'chest') {
    run.gold += 60;
    run.hp = Math.max(1, run.hp - 7);
    ui.message = 'Inside: 60 gold. The thorn wire takes 7 HP.';
  } else ui.message = 'You move on.';
  afterNode(ui.currentNode);
}

function handleAction(action, el) {
  const run = ui.run;
  const index = Number.parseInt(el.dataset.index ?? '-1', 10);
  if (action === 'start' || action === 'again') { newRun(Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 1e9)); return; }
  if (action === 'help') { ui.overlay = 'help'; render(); return; }
  if (action === 'closeoverlay' || action === 'closemap') { ui.overlay = null; render(); return; }
  if (action === 'deck') { ui.overlay = 'deck'; render(); return; }
  if (action === 'mapview') { ui.overlay = ui.screen === 'map' ? null : 'map'; render(); return; }
  if (action === 'mute') { ui.muted = !ui.muted; render(); return; }
  if (action === 'node') {
    enterNode(findNode(run, el.dataset.id));
    return;
  }
  if (action === 'card') { tryPlayCard(index); return; }
  if (action === 'enemy') {
    ui.combat.target = index;
    if (ui.selectedCard >= 0) { const sel = ui.selectedCard; ui.selectedCard = -1; if (playCard(run, ui.combat, sel, index)) { ui.lastEvents = ui.combat.events.slice(); blip(180, 0.09); if (ui.combat.finished) { render(); setTimeout(onCombatFinished, 650); return; } } }
    render();
    return;
  }
  if (action === 'endturn') { doEndTurn(); return; }
  if (action === 'potion') {
    if (ui.screen === 'combat' && usePotion(run, ui.combat, index)) {
      ui.lastEvents = ui.combat.events.slice(); blip(440, 0.1);
      if (ui.combat.finished) { render(); setTimeout(onCombatFinished, 650); return; }
    } else if (ui.screen !== 'combat' && run.potions[index] === 'draught') {
      run.potions.splice(index, 1); healRun(run, 10); ui.message = 'You drink the Healing Draught: +10 HP.';
    }
    render();
    return;
  }
  if (action === 'rewardcard') { run.deck.push(ui.reward.cards[index]); afterNode(ui.reward.node); return; }
  if (action === 'skipreward') { afterNode(ui.reward.node); return; }
  if (action === 'restheal') { healRun(run, Math.floor(run.maxHp * 0.3)); afterNode(ui.currentNode); return; }
  if (action === 'restupgrade') { ui.restMode = 'upgrade'; render(); return; }
  if (action === 'restback') { ui.restMode = null; render(); return; }
  if (action === 'upgradecard') { if (!run.deck[index].up) { run.deck[index].up = true; afterNode(ui.currentNode); } return; }
  if (action === 'shopcard') {
    const item = ui.shop.cards[index];
    if (!item.sold && run.gold >= item.price) { run.gold -= item.price; item.sold = true; run.deck.push(item.card); ui.message = `Bought ${cardName(item.card)}.`; blip(520, 0.08); }
    render(); return;
  }
  if (action === 'shoprelic') { if (run.gold >= SHOP_PRICES.relic) { run.gold -= SHOP_PRICES.relic; gainRelic(run, ui.shop.relic); ui.shop.relicSold = true; ui.message = `Bought ${RELICS[ui.shop.relic].name}.`; } render(); return; }
  if (action === 'shoppotion') { if (run.gold >= SHOP_PRICES.potion && run.potions.length < potionSlots(run)) { run.gold -= SHOP_PRICES.potion; run.potions.push(ui.shop.potion); ui.shop.potionSold = true; ui.message = `Bought ${POTIONS[ui.shop.potion].name}.`; } render(); return; }
  if (action === 'shopremove') { ui.shop.removing = true; render(); return; }
  if (action === 'removecard') { if (run.gold >= SHOP_PRICES.remove && run.deck.length > 5) { run.gold -= SHOP_PRICES.remove; const [gone] = run.deck.splice(index, 1); ui.message = `Removed ${cardName(gone)} from your deck.`; ui.shop.removing = false; } render(); return; }
  if (action === 'leaveshop') { afterNode(ui.currentNode); return; }
  if (action === 'eventchoice') { applyEventChoice(ui.event.choices[index]); return; }
}

root.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (el) handleAction(el.dataset.action, el);
});

document.addEventListener('keydown', (event) => {
  if (SHOT_MODE) return;
  if (event.key === 'Escape') { ui.overlay = null; ui.selectedCard = -1; render(); return; }
  if (ui.overlay) return;
  if (event.key === 'd' || event.key === 'D') { if (ui.run) { ui.overlay = 'deck'; render(); } return; }
  if (event.key === 'm' || event.key === 'M') { if (ui.run && ui.screen !== 'map') { ui.overlay = 'map'; render(); } return; }
  if (ui.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) { newRun(Math.floor(Math.random() * 1e9)); return; }
  if (ui.screen === 'reward' && /^[1-3]$/.test(event.key)) { const i = Number(event.key) - 1; if (ui.reward.cards[i]) { ui.run.deck.push(ui.reward.cards[i]); afterNode(ui.reward.node); } return; }
  if (ui.screen !== 'combat' || !ui.combat) return;
  if (/^[1-9]$/.test(event.key)) { tryPlayCard(Number(event.key) - 1); return; }
  if (event.key === 'e' || event.key === 'E' || event.key === ' ') { event.preventDefault(); doEndTurn(); return; }
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'Tab') {
    event.preventDefault();
    const living = ui.combat.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
    const pos = living.indexOf(ui.combat.target);
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    ui.combat.target = living[(pos + step + living.length) % living.length];
    render();
    return;
  }
  if (event.key === 'Enter' && ui.selectedCard >= 0) {
    const sel = ui.selectedCard; ui.selectedCard = -1;
    if (playCard(ui.run, ui.combat, sel, ui.combat.target)) { ui.lastEvents = ui.combat.events.slice(); if (ui.combat.finished) { render(); setTimeout(onCombatFinished, 650); return; } }
    render();
  }
});

// --- Screenshot staging: deterministic scenes built with the real engine. ---
function stageShot(name) {
  const seed = Number.isInteger(seedParam) ? seedParam : 7;
  ui.run = createRun(seed);
  const run = ui.run;
  run.relics = ['charm', 'whet', 'coin'];
  run.gold = 86;
  run.potions = ['fire', 'draught'];
  run.deck.push(makeCard('fangs'), makeCard('expose'), makeCard('stance'), makeCard('dart'));
  run.deck[run.deck.length - 1].up = true;
  run.deck.push(makeCard('heart'));
  if (name === 'map') {
    // Clear a believable path: floor 0 -> 1 -> 2, standing on floor 2.
    let node = run.map[0][0];
    finishNode(run, node);
    node = findNode(run, node.next[0]); finishNode(run, node);
    node = findNode(run, node.next[0]); finishNode(run, node);
    run.hp = 47;
    run.stats = { fights: 3, elites: 1, cardsPlayed: 24, damageDealt: 118, goldEarned: 96 };
    ui.screen = 'map';
    ui.message = 'Room cleared. Choose the next glowing room.';
  } else if (name === 'reward') {
    run.hp = 41;
    run.stats = { fights: 4, elites: 1, cardsPlayed: 31, damageDealt: 152, goldEarned: 124 };
    const node = run.map[2][0];
    ui.reward = {
      gold: 58, relic: 'boots', potion: 'elixir', node,
      cards: [makeCard('nova'), makeCard('thorncoat'), makeCard('flurry')],
    };
    ui.reward.cards[0].up = true;
    ui.screen = 'reward';
  } else if (name === 'boss') {
    run.hp = 38;
    run.relics = ['charm', 'whet', 'coin', 'sigil', 'boots'];
    const node = run.map[run.map.length - 1][0];
    ui.combat = startCombat(run, node);
    const combat = ui.combat;
    combat.enemies[0].hp = 58;
    combat.enemies[0].enraged = true;
    combat.enemies[0].strength = 5;
    combat.enemies[0].intent = { type: 'attack', n: 17, times: 1, s: null };
    combat.enemies[0].vuln = 2;
    combat.enemies[0].poison = 3;
    combat.turn = 6;
    combat.energy = 2;
    combat.block = 9;
    combat.strength = 3;
    combat.hand = [makeCard('execute'), makeCard('guard'), makeCard('dart'), makeCard('surge'), makeCard('jab')];
    combat.hand[1].up = true;
    combat.log = ['The Vault Warden is ENRAGED!', 'Played Venom Dart on The Vault Warden.', 'The Vault Warden attacks for 12.'];
    ui.screen = 'combat';
  } else {
    // combat (cover): two enemies, mid-turn, rich hand.
    run.hp = 46;
    const node = run.map[1][0];
    ui.combat = startCombat(run, node);
    const combat = ui.combat;
    // Force the staged pair so the cover always shows two intents.
    const pair = ['squire', 'acolyte'].map((id, i) => {
      const base = combat.enemies[0];
      return { ...base, key: `${id}-shot`, id, name: { squire: 'Rust Squire', acolyte: 'Hex Acolyte' }[id], art: id, hue: id === 'squire' ? 30 : 285, hp: id === 'squire' ? 24 : 19, maxHp: id === 'squire' ? 32 : 28, block: id === 'squire' ? 5 : 0, strength: 0, vuln: id === 'acolyte' ? 1 : 0, weak: 0, poison: id === 'squire' ? 2 : 0, thorns: 0, elite: false, boss: false, enraged: false, intent: id === 'squire' ? { type: 'attack', n: 8, times: 1, s: null } : { type: 'debuff', n: 2, times: 1, s: 'weak' } };
    });
    combat.enemies = pair;
    combat.turn = 3;
    combat.energy = 2;
    combat.block = 7;
    combat.strength = 1;
    combat.target = 0;
    combat.hand = [makeCard('fangs'), makeCard('guard'), makeCard('expose'), makeCard('jab'), makeCard('wind')];
    combat.hand[0].up = true;
    combat.drawPile = combat.drawPile.slice(0, 6);
    combat.discard = [makeCard('jab'), makeCard('guard'), makeCard('jab')];
    combat.log = ['Played Ember Jab on Rust Squire.', 'Hex Acolyte applies Weak 2.', 'Turn 3 — read the intents, then strike.'];
    ui.screen = 'combat';
  }
  render();
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
}

if (SHOT_MODE) {
  document.body.classList.add('shotmode');
  stageShot(shotName);
} else {
  render();
  announce('Ember Vault. Press Start Run to begin.');
}
