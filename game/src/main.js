// Ember Vault v2 UI: renders engine state, routes clicks/keys into engine calls,
// and stages the deterministic ?shot= scenes used for screenshots.
import { CARDS, RELICS, POTIONS, EVENTS, SHOP_PRICES } from './data.js';
import {
  createRun, startCombat, playCard, endTurn, usePotion, canPlay, cardDef, cardName,
  cardCost, cardText, reachableNodes, finishNode, combatRewards, cardChoices,
  gainRelic, healRun, randomRelic, randomPotion, upgradeRandomCard, removeRandomCard,
  intentText,
} from './engine.js';
import { creatureSvg, cardArtSvg, nodeIcon } from './art.js';

const $ = (sel) => document.querySelector(sel);
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SEED = parseInt(params.get('seed') || '7', 10) || 7;

let run = null;
let combat = null;
let screen = 'title';
let selectedCard = -1;
let reward = null;
let shopStock = null;
let currentEvent = null;
let pendingNode = null;
let message = '';

const RARITY_CLASS = { starter: 'r-starter', common: 'r-common', uncommon: 'r-uncommon', rare: 'r-rare' };
const TARGET_FX = ['damage', 'poison', 'vuln', 'weak', 'pierce', 'shieldBash', 'execute'];
function needsTarget(card) {
  return cardDef(card).fx.some((f) => TARGET_FX.includes(f.k));
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function embers(n = 14) {
  let out = '';
  for (let i = 0; i < n; i += 1) {
    const left = (i * 37) % 100; const delay = -((i * 1.7) % 9); const size = 2 + (i % 4);
    out += `<span class="ember" style="left:${left}%;width:${size}px;height:${size}px;animation-delay:${delay}s"></span>`;
  }
  return `<div class="embers">${out}</div>`;
}

function topBar() {
  if (!run) return '';
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  const relics = run.relics.map((id) => `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  const potions = run.potions.map((id, i) => `<button class="potion" data-action="potion" data-i="${i}" title="${esc(POTIONS[id].name)}: ${esc(POTIONS[id].text)}">${POTIONS[id].icon}</button>`).join('');
  return `<header class="topbar">
    <div class="brand">🔥 EMBER VAULT</div>
    <div class="hpwrap"><div class="hpbar"><div class="hpfill" style="width:${hpPct}%"></div><span class="hptext">❤️ ${run.hp} / ${run.maxHp}</span></div></div>
    <div class="stat">🪙 ${run.gold}</div>
    <div class="stat">🗺️ Floor ${run.floor + 1} / 12</div>
    <div class="stat">🃏 ${run.deck.length}</div>
    <div class="relics">${relics || '<span class="dim">no relics</span>'}</div>
    <div class="potions">${potions}</div>
  </header>`;
}

function cardHtml(card, i, opts = {}) {
  const def = cardDef(card);
  const playable = opts.playable;
  const sel = opts.selected ? ' selected' : '';
  const dis = opts.disabled ? ' disabled' : '';
  return `<div class="card ${RARITY_CLASS[def.rarity]}${sel}${dis}" data-action="card" data-i="${i}" title="${esc(cardText(card))}">
    <div class="cost">${def.cost}</div>
    <div class="cname">${esc(cardName(card))}</div>
    <div class="cart">${cardArtSvg(def.art)}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="ctext">${esc(cardText(card))}</div>
    ${playable === false ? '<div class="cant">✖</div>' : ''}
  </div>`;
}

function statusBadges(e) {
  const b = [];
  if (e.block > 0) b.push(`<span class="badge block">🛡 ${e.block}</span>`);
  if (e.strength > 0) b.push(`<span class="badge str">💪 ${e.strength}</span>`);
  if (e.poison > 0) b.push(`<span class="badge poison">☠ ${e.poison}</span>`);
  if (e.vuln > 0) b.push(`<span class="badge vuln">🎯 ${e.vuln}</span>`);
  if (e.weak > 0) b.push(`<span class="badge weak">⬇ ${e.weak}</span>`);
  return b.join('');
}

function renderCombat() {
  const c = combat;
  const enemies = c.enemies.map((e, i) => {
    const pct = Math.max(0, (e.hp / e.maxHp) * 100);
    const targetable = selectedCard >= 0 && e.hp > 0 ? ' targetable' : '';
    const dead = e.hp <= 0 ? ' dead' : '';
    return `<div class="enemy${targetable}${dead}" data-action="enemy" data-i="${i}">
      <div class="intent">${e.hp > 0 ? esc(intentText(e)) : '💀'}</div>
      <div class="eart">${creatureSvg(e.art, e.boss ? 300 : 210)}</div>
      <div class="ename">${esc(e.name)}${e.elite && !e.boss ? ' <span class="elite-tag">ELITE</span>' : ''}</div>
      <div class="ehpbar"><div class="ehpfill" style="width:${pct}%"></div><span>${e.hp} / ${e.maxHp}</span></div>
      <div class="badges">${statusBadges(e)}</div>
      <div class="floaters" id="float-e${i}"></div>
    </div>`;
  }).join('');
  const hand = c.hand.map((card, i) => {
    const ok = canPlay(c, i);
    return `<div class="handcard" style="--tilt:${(i - (c.hand.length - 1) / 2) * 4}deg">${cardHtml(card, i, { playable: ok, selected: i === selectedCard, disabled: !ok })}</div>`;
  }).join('');
  const pBadges = [
    c.block > 0 ? `<span class="badge block">🛡 ${c.block}</span>` : '',
    c.strength > 0 ? `<span class="badge str">💪 ${c.strength}</span>` : '',
    c.dex > 0 ? `<span class="badge dex">🌀 ${c.dex}</span>` : '',
    c.thorns > 0 ? `<span class="badge thorn">🌵 ${c.thorns}</span>` : '',
    c.regen > 0 ? `<span class="badge regen">🌿 ${c.regen}</span>` : '',
    c.pWeak > 0 ? `<span class="badge weak">⬇ Weak ${c.pWeak}</span>` : '',
    c.pVuln > 0 ? `<span class="badge vuln">🎯 Vuln ${c.pVuln}</span>` : '',
  ].join('');
  const phase = c.enemies.some((e) => e.boss)
    ? `<div class="phase-banner">${bossPhaseText()}</div>` : '';
  return `${topBar()}
  <main class="combat-screen" id="combatScreen">
    ${phase}
    <section class="arena">
      <div class="hero">
        <div class="eart">${creatureSvg('hero', 190)}</div>
        <div class="ename">The Ember Knight</div>
        <div class="ehpbar"><div class="ehpfill hero-fill" style="width:${(run.hp / run.maxHp) * 100}%"></div><span>${run.hp} / ${run.maxHp}</span></div>
        <div class="badges">${pBadges}</div>
        <div class="floaters" id="float-hero"></div>
      </div>
      <div class="enemies">${enemies}</div>
      <aside class="logpanel"><h3>Battle Log</h3><div class="log">${c.log.slice(-9).map((l) => `<div>${esc(l)}</div>`).join('')}</div></aside>
    </section>
    <section class="handzone">
      <div class="pile">🂠<br>${c.drawPile.length}</div>
      <div class="energy" title="Energy">⚡ ${c.energy}<span>/${c.maxEnergy}</span></div>
      <div class="hand">${hand || '<div class="dim">No cards in hand</div>'}</div>
      <div class="pile">🗑<br>${c.discardPile.length}</div>
      <button class="endturn" data-action="endturn">END TURN ⏭</button>
    </section>
    <div class="turnbanner">Turn ${c.turn} · ${selectedCard >= 0 ? 'Choose a target!' : 'Play your cards'}</div>
  </main>`;
}
function bossPhaseText() {
  const b = combat.enemies.find((e) => e.boss);
  if (!b) return '';
  const frac = b.hp / b.maxHp;
  return frac > 0.66 ? '⚔ PHASE I — THE THRONE AWAKENS' : frac > 0.33 ? '🔥 PHASE II — THE THRONE BURNS HOTTER' : '💀 PHASE III — LAST EMBERS';
}

function renderMap() {
  const reach = new Set(reachableNodes(run).map((n) => n.id));
  const W = 760; const H = 620;
  let lines = '';
  let nodes = '';
  for (const row of run.map) {
    for (const n of row) {
      const x = n.x * W; const y = H - 30 - n.y * (H - 70);
      for (const nid of n.next) {
        const m = run.map.flat().find((z) => z.id === nid);
        if (m) lines += `<line x1="${x}" y1="${y}" x2="${m.x * W}" y2="${H - 30 - m.y * (H - 70)}" class="mapline${n.done ? ' walked' : ''}"/>`;
      }
      const cls = ['mapnode', `t-${n.type}`, n.done ? 'done' : '', reach.has(n.id) ? 'reach' : '', run.current && run.current.id === n.id ? 'here' : ''].join(' ');
      nodes += `<button class="${cls}" style="left:${x - 24}px;top:${y - 24}px" data-action="node" data-id="${n.id}" ${reach.has(n.id) ? '' : 'disabled'} title="${n.type}">${nodeIcon(n.type)}</button>`;
    }
  }
  const deckList = run.deck.map((c) => `<span class="deckchip ${RARITY_CLASS[CARDS[c.id].rarity]}">${esc(cardName(c))}</span>`).join('');
  return `${topBar()}
  <main class="map-screen">
    <div class="mapwrap">
      <h2>🗺️ The Descent — choose your path</h2>
      <div class="map" style="width:${W}px;height:${H}px">
        <svg width="${W}" height="${H}">${lines}</svg>${nodes}
      </div>
      <div class="legend">⚔️ Fight · 💀 Elite (relic!) · 🔥 Rest · 🛒 Shop · ❓ Event · 👹 Boss</div>
    </div>
    <aside class="sidepanel">
      <h3>Run Statistics</h3>
      <div class="stats">
        <div>⚔️ Fights won <b>${run.stats.fights}</b></div>
        <div>💀 Elites slain <b>${run.stats.elitesSlain}</b></div>
        <div>🃏 Cards played <b>${run.stats.cardsPlayed}</b></div>
        <div>💥 Damage dealt <b>${run.stats.damageDealt}</b></div>
        <div>🪙 Gold earned <b>${run.stats.goldEarned}</b></div>
        <div>⏱️ Turns <b>${run.stats.turns}</b></div>
      </div>
      <h3>Your Deck (${run.deck.length})</h3>
      <div class="decklist">${deckList}</div>
      <h3>Relics</h3>
      <div>${run.relics.length ? run.relics.map((id) => `<div class="relicline">${RELICS[id].icon} <b>${esc(RELICS[id].name)}</b> — ${esc(RELICS[id].text)}</div>`).join('') : '<span class="dim">None yet. Slay an Elite!</span>'}</div>
    </aside>
  </main>`;
}

function renderReward() {
  const r = reward;
  const choices = r.choices.map((c, i) => `<div class="rewardcard">${cardHtml(c, i, {})}<button class="pick" data-action="pickcard" data-i="${i}">TAKE</button></div>`).join('');
  return `${topBar()}
  <main class="reward-screen">
    <h1 class="victory">🏆 VICTORY!</h1>
    <div class="rewardlines">
      <div>🪙 Gold +${r.gold}</div>
      ${r.relic ? `<div>${RELICS[r.relic].icon} Relic: <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}</div>` : ''}
      ${r.potion ? `<div>${POTIONS[r.potion].icon} Potion: <b>${esc(POTIONS[r.potion].name)}</b></div>` : ''}
    </div>
    <h2>Choose a card for your deck</h2>
    <div class="rewardchoices">${choices}</div>
    <button class="skip" data-action="skipcard">Skip — keep the deck lean</button>
  </main>`;
}

function renderShop() {
  const s = shopStock;
  const discount = run.relics.includes('merchantsSeal') ? 0.8 : 1;
  const cards = s.cards.map((c, i) => {
    const price = Math.floor(SHOP_PRICES[CARDS[c.id].rarity] * discount);
    return `<div class="rewardcard">${cardHtml(c, i, {})}<button class="pick" data-action="buycard" data-i="${i}" ${run.gold < price ? 'disabled' : ''}>🪙 ${price}</button></div>`;
  }).join('');
  return `${topBar()}
  <main class="shop-screen">
    <h1>🛒 The Ember Merchant</h1>
    <p class="dim">"Fine wares for a fine knight. Gold first, questions never."</p>
    <div class="rewardchoices">${cards}</div>
    <div class="shoprow">
      <button data-action="buypotion" ${run.gold < 30 || run.potions.length >= 3 ? 'disabled' : ''}>🧪 Random Potion — 🪙 30</button>
      <button data-action="removecard" ${run.gold < 75 ? 'disabled' : ''}>✂️ Remove a card — 🪙 75</button>
      <button data-action="leaveshop">Leave →</button>
    </div>
    ${message ? `<div class="msg">${esc(message)}</div>` : ''}
  </main>`;
}

function renderRest() {
  const upgradable = run.deck.map((c, i) => ({ c, i })).filter(({ c }) => !c.up);
  return `${topBar()}
  <main class="rest-screen">
    <h1>🔥 Rest Site</h1>
    <p class="dim">The fire is warm. The vault, for once, is quiet.</p>
    <div class="restchoices">
      <button class="bigchoice" data-action="restheal">😴 Rest<br><span>Heal ${Math.floor(run.maxHp * 0.3)} HP</span></button>
      <div class="smithbox"><h3>⚒️ Smith — upgrade a card</h3>
      <div class="decklist">${upgradable.map(({ c, i }) => `<button class="deckchip btn ${RARITY_CLASS[CARDS[c.id].rarity]}" data-action="smith" data-i="${i}">${esc(cardName(c))} ⬆</button>`).join('') || '<span class="dim">All cards upgraded!</span>'}</div></div>
    </div>
  </main>`;
}

function renderEvent() {
  const ev = currentEvent;
  return `${topBar()}
  <main class="event-screen">
    <h1>❓ ${esc(ev.title)}</h1>
    <p class="eventtext">${esc(ev.text)}</p>
    <div class="eventchoices">${ev.choices.map((ch, i) => `<button class="bigchoice" data-action="eventchoice" data-i="${i}">${esc(ch.label)}</button>`).join('')}</div>
    ${message ? `<div class="msg">${esc(message)}</div>` : ''}
  </main>`;
}

function renderEnd() {
  const s = run.stats;
  return `${topBar()}
  <main class="end-screen">
    <h1 class="${run.won ? 'victory' : 'defeat'}">${run.won ? '👑 THE BURNING THRONE FALLS!' : '💀 THE VAULT CLAIMS YOU'}</h1>
    <p>${run.won ? 'Ignivar shatters into a thousand embers. The vault is yours, Ember Knight.' : 'Your embers fade... but the vault remembers. Rise and try again.'}</p>
    <div class="stats big">
      <div>🗺️ Floor reached <b>${run.floor + 1}</b></div>
      <div>⚔️ Fights won <b>${s.fights}</b></div>
      <div>💀 Elites slain <b>${s.elitesSlain}</b></div>
      <div>🃏 Cards played <b>${s.cardsPlayed}</b></div>
      <div>💥 Damage dealt <b>${s.damageDealt}</b></div>
      <div>🪙 Gold earned <b>${s.goldEarned}</b></div>
      <div>🃏 Final deck <b>${run.deck.length} cards</b></div>
      <div>🏺 Relics <b>${run.relics.length}</b></div>
    </div>
    <button class="startbtn" data-action="restart">🔥 NEW RUN</button>
  </main>`;
}

function renderTitle() {
  return `<main class="title-screen">
    ${embers(22)}
    <div class="title-art">${creatureSvg('boss', 300)}</div>
    <h1 class="gametitle">EMBER VAULT</h1>
    <div class="subtitle">72 CARDS · 16 MONSTERS · 14 RELICS · ONE BURNING THRONE</div>
    <p class="blurb">A roguelike deckbuilder. Forge a deck from 72 cards, slay 16 kinds of monsters across a branching descent, claim 14 relics — and dethrone <b>IGNIVAR</b>, who burns in three phases.</p>
    <button class="startbtn" data-action="start">⚔️ BEGIN THE DESCENT</button>
    <div class="howto">
      <div>🃏 <b>Build:</b> win fights, draft cards, upgrade at rest sites</div>
      <div>👁️ <b>Read intents:</b> every monster shows its next move</div>
      <div>💀 <b>Hunt elites:</b> they drop relics that bend the rules</div>
      <div>⌨️ <b>Keys:</b> 1–9 play cards · E end turn</div>
    </div>
    <div class="seedline">Seed ${SEED} · runs fully offline · no downloads</div>
  </main>`;
}

function render() {
  const app = $('#app');
  if (screen === 'title') app.innerHTML = renderTitle();
  else if (screen === 'map') app.innerHTML = renderMap();
  else if (screen === 'combat') app.innerHTML = renderCombat();
  else if (screen === 'reward') app.innerHTML = renderReward();
  else if (screen === 'shop') app.innerHTML = renderShop();
  else if (screen === 'rest') app.innerHTML = renderRest();
  else if (screen === 'event') app.innerHTML = renderEvent();
  else if (screen === 'end') app.innerHTML = renderEnd();
  if (screen === 'combat') flushFloaters();
}

function floater(hostId, text, cls) {
  const host = document.getElementById(hostId);
  if (!host) return;
  const el = document.createElement('div');
  el.className = `floater ${cls}${SHOT ? ' frozen' : ''}`;
  el.textContent = text;
  el.style.left = `${18 + Math.random() * 55}%`;
  host.appendChild(el);
  if (!SHOT) setTimeout(() => el.remove(), 1400);
}
function flushFloaters() {
  if (!combat) return;
  for (const e of combat.events) {
    if (e.type === 'damage') {
      const idx = combat.enemies.indexOf(e.target);
      floater(`float-e${idx}`, e.n > 0 ? `-${e.n}` : 'BLOCKED', e.thorns ? 'thorn' : 'dmg');
    } else if (e.type === 'poisonTick') {
      floater(`float-e${combat.enemies.indexOf(e.target)}`, `☠ -${e.n}`, 'poison');
    } else if (e.type === 'poison') {
      floater(`float-e${combat.enemies.indexOf(e.target)}`, `☠ +${e.n}`, 'poison');
    } else if (e.type === 'playerDamage') {
      floater('float-hero', e.n > 0 ? `-${e.n}` : 'BLOCKED', 'pdmg');
      if (e.n >= 10 && !SHOT) { const s = $('#combatScreen'); if (s) { s.classList.add('shake'); setTimeout(() => s.classList.remove('shake'), 450); } }
    } else if (e.type === 'heal') floater('float-hero', `+${e.n}`, 'heal');
    else if (e.type === 'block') floater('float-hero', `🛡 +${e.n}`, 'block');
    else if (e.type === 'revive') floater('float-hero', '🪶 REVIVED!', 'heal');
  }
  combat.events = [];
}

// ---------- flow ----------
function newRun() {
  run = createRun(SEED);
  combat = null; selectedCard = -1; message = '';
  screen = 'map';
  render();
}
function enterNode(node) {
  pendingNode = node;
  message = '';
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    combat = startCombat(run, node);
    selectedCard = -1;
    screen = 'combat';
  } else if (node.type === 'shop') {
    shopStock = { cards: cardChoices(run, 4) };
    screen = 'shop';
  } else if (node.type === 'rest') screen = 'rest';
  else if (node.type === 'event') {
    currentEvent = EVENTS[Math.floor(run.rng() * EVENTS.length)];
    screen = 'event';
  }
  render();
}
function afterCombat() {
  run.stats.fights += 1;
  const node = pendingNode;
  finishNode(run, node);
  if (run.won) { screen = 'end'; render(); return; }
  const r = combatRewards(run, node);
  run.gold += r.gold; run.stats.goldEarned += r.gold;
  if (r.relic) gainRelic(run, r.relic);
  if (r.potion && run.potions.length < 3) run.potions.push(r.potion); else r.potion = null;
  const nChoices = run.relics.includes('luckyCoin') ? 4 : 3;
  reward = { ...r, choices: cardChoices(run, nChoices, node.type === 'elite' ? 0.18 : 0) };
  combat = null;
  screen = 'reward';
  render();
}
function applyEventFx(fx) {
  if (fx === 'relicForHp') { run.hp = Math.max(1, run.hp - 8); const r = randomRelic(run); if (r) { gainRelic(run, r); message = `The shrine accepts. You gain ${RELICS[r].name}!`; } }
  else if (fx === 'heal10') { healRun(run, 10); message = 'Warmth returns to your limbs. +10 HP.'; }
  else if (fx === 'heal15') { healRun(run, 15); message = 'The black water heals. +15 HP.'; }
  else if (fx === 'upgradeRandom') { const c = upgradeRandomCard(run); message = c ? `The forge sings: ${cardName(c)} upgraded!` : 'Nothing left to upgrade.'; }
  else if (fx === 'sellCard') { const c = removeRandomCard(run); if (c) { run.gold += 60; message = `Melted ${cardName(c)} for 60 Gold.`; } }
  else if (fx === 'gamble') { if (run.rng() < 0.5) { run.gold += 80; message = 'Your hand closes on gold! +80.'; } else { run.hp = Math.max(1, run.hp - 6); message = 'Something bites! -6 HP.'; } }
  else if (fx === 'buyPotion') { if (run.gold >= 20 && run.potions.length < 3) { run.gold -= 20; const p = randomPotion(run); run.potions.push(p); message = `Bought ${POTIONS[p].name}.`; } else message = 'Not enough gold or potion slots.'; }
  else if (fx === 'buyRare') { if (run.gold >= 30) { run.gold -= 30; const c = cardChoices(run, 1, 1)[0]; if (c) { run.deck.push(c); message = `The ghost hands you ${cardName(c)}.`; } } else message = 'Not enough gold.'; }
  else message = 'You walk on.';
}

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const a = el.dataset.action;
  if (a === 'start' || a === 'restart') newRun();
  else if (a === 'node') { const n = reachableNodes(run).find((x) => x.id === Number(el.dataset.id)); if (n) enterNode(n); }
  else if (a === 'card') {
    const i = Number(el.dataset.i);
    if (screen !== 'combat') return;
    if (!canPlay(combat, i)) return;
    if (needsTarget(combat.hand[i])) { selectedCard = selectedCard === i ? -1 : i; render(); }
    else { playCard(run, combat, i, 0); selectedCard = -1; if (combat.finished) { if (combat.victory) afterCombat(); else { screen = 'end'; render(); } } else render(); }
  } else if (a === 'enemy') {
    if (selectedCard < 0) return;
    const i = Number(el.dataset.i);
    playCard(run, combat, selectedCard, i);
    selectedCard = -1;
    if (combat.finished) { if (combat.victory) afterCombat(); else { screen = 'end'; render(); } } else render();
  } else if (a === 'endturn') {
    selectedCard = -1;
    endTurn(run, combat);
    if (combat.finished) { if (combat.victory) afterCombat(); else { screen = 'end'; render(); } } else render();
  } else if (a === 'potion') {
    if (screen === 'combat') { usePotion(run, combat, Number(el.dataset.i), 0); render(); }
  } else if (a === 'pickcard') {
    run.deck.push(reward.choices[Number(el.dataset.i)]);
    reward = null; screen = 'map'; render();
  } else if (a === 'skipcard') { reward = null; screen = 'map'; render(); }
  else if (a === 'buycard') {
    const i = Number(el.dataset.i); const c = shopStock.cards[i];
    const price = Math.floor(SHOP_PRICES[CARDS[c.id].rarity] * (run.relics.includes('merchantsSeal') ? 0.8 : 1));
    if (run.gold >= price) { run.gold -= price; run.deck.push(c); shopStock.cards.splice(i, 1); message = `Bought ${cardName(c)}.`; }
    render();
  } else if (a === 'buypotion') {
    if (run.gold >= 30 && run.potions.length < 3) { run.gold -= 30; const p = randomPotion(run); run.potions.push(p); message = `Bought ${POTIONS[p].name}.`; }
    render();
  } else if (a === 'removecard') {
    if (run.gold >= 75) { const c = removeRandomCard(run); if (c) { run.gold -= 75; message = `Removed ${cardName(c)} from your deck.`; } }
    render();
  } else if (a === 'leaveshop') { finishNode(run, pendingNode); screen = 'map'; render(); }
  else if (a === 'restheal') { healRun(run, Math.floor(run.maxHp * 0.3)); finishNode(run, pendingNode); screen = 'map'; render(); }
  else if (a === 'smith') { run.deck[Number(el.dataset.i)].up = true; finishNode(run, pendingNode); screen = 'map'; render(); }
  else if (a === 'eventchoice') {
    applyEventFx(currentEvent.choices[Number(el.dataset.i)].fx);
    finishNode(run, pendingNode);
    screen = 'map';
    render();
  }
});

document.addEventListener('keydown', (ev) => {
  if (screen !== 'combat') return;
  if (ev.key === 'e' || ev.key === 'E') { selectedCard = -1; endTurn(run, combat); if (combat.finished) { if (combat.victory) afterCombat(); else { screen = 'end'; render(); } } else render(); }
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= combat.hand.length) {
    const i = n - 1;
    if (!canPlay(combat, i)) return;
    if (needsTarget(combat.hand[i])) { selectedCard = i; render(); }
    else { playCard(run, combat, i, 0); if (combat.finished) { if (combat.victory) afterCombat(); else { screen = 'end'; render(); } } else render(); }
  }
});

// ---------- screenshot staging ----------
function stagedRun() {
  run = createRun(SEED);
  run.hp = 54; run.gold = 137; run.floor = 7;
  for (const r of ['emberSigil', 'warHorn', 'thornCrown', 'vialOfLife']) gainRelic(run, r);
  run.potions = ['draught', 'venom', 'elixir'];
  for (const id of ['infernoBlade', 'bladeDance', 'aegis', 'plague', 'warDrums', 'tripleCut', 'venomFang', 'bulwark', 'executioner']) run.deck.push({ id, up: id === 'tripleCut' });
  run.stats = { fights: 7, cardsPlayed: 63, damageDealt: 812, goldEarned: 340, turns: 41, elitesSlain: 2 };
  return run;
}
function stageShot() {
  stagedRun();
  if (SHOT === 'map') {
    // walk a path down to row 5
    let cur = run.map[0][1];
    finishNode(run, cur);
    for (let r = 1; r <= 5; r += 1) {
      const nexts = reachableNodes(run);
      cur = nexts[Math.min(1, nexts.length - 1)];
      finishNode(run, cur);
    }
    screen = 'map';
  } else if (SHOT === 'reward') {
    reward = { gold: 48, relic: 'thornCrown', potion: 'venom', choices: [{ id: 'dragonBreath', up: false }, { id: 'executioner', up: false }, { id: 'aegis', up: false }] };
    screen = 'reward';
  } else if (SHOT === 'boss') {
    const bossNode = run.map[run.map.length - 1][0];
    run.hp = 31;
    combat = startCombat(run, bossNode);
    const b = combat.enemies[0];
    b.hp = 118; b.strength = 3; b.poison = 6; b.vuln = 2;
    b.intent = { type: 'attack', n: 20, shown: 23 };
    combat.turn = 5; combat.strength = 4; combat.block = 12; combat.thorns = 5; combat.energy = 3;
    combat.hand = [{ id: 'infernoBlade', up: true }, { id: 'bladeDance', up: false }, { id: 'aegis', up: false }, { id: 'strike', up: true }, { id: 'plague', up: false }, { id: 'timeWarp', up: false }];
    combat.log = ['IGNIVAR, THE BURNING THRONE appears!', 'You play War Drums.', 'Ignivar takes 21 damage.', 'Poison deals 7 to Ignivar.', '— Turn 5 —', 'The throne cracks — Phase II!'];
    combat.events = [
      { type: 'damage', target: b, n: 24 },
      { type: 'poisonTick', target: b, n: 7 },
      { type: 'block', n: 12 },
    ];
    pendingNode = bossNode;
    screen = 'combat';
  } else {
    // combat: elite fight, dense mid-combat state
    const eliteNode = { id: 999, row: 7, col: 0, type: 'elite', next: [], done: false, x: 0.5, y: 0.6 };
    combat = startCombat(run, eliteNode);
    if (combat.enemies.length === 1) { const base = combat.enemies[0]; combat.enemies.push({ ...base, id: 'ashWyrm', name: 'Ash Wyrm', art: 'wyrm', hp: 96, maxHp: 102, poison: 0, vuln: 0, weak: 0, block: 0, strength: 0, intent: { type: 'attack', n: 9, times: 3, shown: 9 } }); }
    combat.enemies = combat.enemies.slice(0, 2);
    const [e0, e1] = combat.enemies;
    if (e0) { e0.hp = Math.floor(e0.maxHp * 0.62); e0.poison = 5; e0.vuln = 2; e0.intent = { type: 'attack', n: 16, shown: 18 }; }
    if (e1) { e1.hp = Math.floor(e1.maxHp * 0.8); e1.intent = { type: 'attack', n: 8, times: 2, shown: 8 }; }
    combat.turn = 3; combat.strength = 3; combat.block = 9; combat.thorns = 2; combat.energy = 3;
    combat.hand = [{ id: 'infernoBlade', up: false }, { id: 'bladeDance', up: false }, { id: 'aegis', up: false }, { id: 'tripleCut', up: true }, { id: 'warDrums', up: false }, { id: 'plague', up: false }];
    const en0 = combat.enemies[0] ? combat.enemies[0].name : 'Enemy';
    combat.log = [`${en0} & Ash Wyrm appear!`, 'You play Venom Fang.', `${en0} takes 11 damage.`, `Poison deals 6 to ${en0}.`, '— Turn 3 —', 'You play Triple Cut.'];
    combat.events = [
      ...(e0 ? [{ type: 'damage', target: e0, n: 18 }, { type: 'poisonTick', target: e0, n: 6 }] : []),
      ...(e1 ? [{ type: 'damage', target: e1, n: 9 }] : []),
      { type: 'block', n: 9 },
    ];
    pendingNode = eliteNode;
    screen = 'combat';
  }
  render();
}

if (SHOT) stageShot();
else render();
