// EMBER VAULT ui: rendering, input, deterministic screenshot scenes.
(function () {
  'use strict';
  var E = window.Engine, D = window.DATA;
  var app = document.getElementById('app');
  var fx = document.getElementById('fx');
  var scene = new URLSearchParams(location.search).get('scene');

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function S() { return E.S; }

  // ---------- enemy art (inline SVG, glow) ----------
  function enemySVG(f) {
    var kind = f.art;
    var body = '#3a1402', glow = '#ff8a2e', eye = '#ffd27a';
    if (kind === 4) { body = '#2a0a12'; glow = '#ff5a3d'; }
    var inner = '';
    if (kind === 0) { // horned brute: jagged helm, fangs, ember cracks
      inner = '<path d="M64 52 L18 8 L52 84 Z" fill="' + glow + '"/><path d="M176 52 L222 8 L188 84 Z" fill="' + glow + '"/>' +
        '<path d="M48 96 L120 52 L192 96 L204 176 L164 224 L76 224 L36 176 Z" fill="' + body + '" stroke="' + glow + '" stroke-width="5"/>' +
        '<path d="M66 108 L104 122 M174 108 L136 122" stroke="' + glow + '" stroke-width="7"/>' +
        '<path d="M74 128 L100 120 L96 138 L78 140 Z" fill="#ff3d12"/><path d="M166 128 L140 120 L144 138 L162 140 Z" fill="#ff3d12"/>' +
        '<path d="M76 178 L92 196 L104 180 L118 200 L132 180 L146 196 L162 178 L156 206 L84 206 Z" fill="' + eye + '"/>' +
        '<path d="M60 150 L88 168 M180 150 L152 168" stroke="' + glow + '" stroke-width="4" opacity="0.8"/>' +
        '<path d="M30 168 L4 222 L44 206 Z" fill="' + body + '" stroke="' + glow + '" stroke-width="4"/><path d="M210 168 L236 222 L196 206 Z" fill="' + body + '" stroke="' + glow + '" stroke-width="4"/>';
    } else if (kind === 1) { // beast: spiked jaw, claws
      inner = '<path d="M44 92 L16 30 L70 66 Z" fill="' + glow + '"/><path d="M196 92 L224 30 L170 66 Z" fill="' + glow + '"/>' +
        '<path d="M36 140 L120 84 L204 140 L188 200 L52 200 Z" fill="' + body + '" stroke="' + glow + '" stroke-width="5"/>' +
        '<path d="M70 124 L102 136 M170 124 L138 136" stroke="' + glow + '" stroke-width="6"/>' +
        '<circle cx="90" cy="144" r="9" fill="#ff3d12"/><circle cx="150" cy="144" r="9" fill="#ff3d12"/>' +
        '<path d="M66 176 L80 198 L94 178 L108 200 L122 178 L136 200 L150 178 L164 198 L176 176 L168 206 L74 206 Z" fill="' + eye + '"/>' +
        '<path d="M56 204 L40 232 M184 204 L200 232" stroke="' + glow + '" stroke-width="9"/>';
    } else if (kind === 2) { // golem / colossus: cracked furnace core
      inner = '<path d="M40 78 L200 78 L214 206 L26 206 Z" fill="' + body + '" stroke="' + glow + '" stroke-width="6"/>' +
        '<path d="M80 20 L160 20 L172 78 L68 78 Z" fill="' + body + '" stroke="' + glow + '" stroke-width="5"/>' +
        '<path d="M92 44 L112 50 L108 60 L94 58 Z" fill="#ff3d12"/><path d="M148 44 L128 50 L132 60 L146 58 Z" fill="#ff3d12"/>' +
        '<path d="M120 92 L104 124 L132 140 L112 172 L128 196" stroke="' + glow + '" stroke-width="6" fill="none"/>' +
        '<circle cx="120" cy="140" r="18" fill="' + glow + '"/><circle cx="120" cy="140" r="8" fill="#fff0b8"/>' +
        '<path d="M52 118 L84 130 M188 118 L156 130" stroke="' + glow + '" stroke-width="5"/>' +
        '<path d="M6 100 L36 100 L30 210 L2 196 Z" fill="' + body + '" stroke="' + glow + '" stroke-width="5"/><path d="M234 100 L204 100 L210 210 L238 196 Z" fill="' + body + '" stroke="' + glow + '" stroke-width="5"/>';
    } else if (kind === 3) { // wraith / cultist: hooded, hollow eyes
      inner = '<path d="M120 8 C178 54 202 112 192 210 L164 176 L140 218 L120 182 L100 218 L76 176 L48 210 C38 112 62 54 120 8 Z" fill="' + body + '" stroke="' + glow + '" stroke-width="5"/>' +
        '<path d="M70 96 L106 110 M170 96 L134 110" stroke="' + glow + '" stroke-width="6"/>' +
        '<path d="M78 116 L102 108 L100 126 L82 128 Z" fill="#ff3d12"/><path d="M162 116 L138 108 L140 126 L158 128 Z" fill="#ff3d12"/>' +
        '<path d="M104 156 L116 174 L124 156 L132 174 L140 156 L136 186 L108 186 Z" fill="' + eye + '"/>' +
        '<path d="M120 34 L132 58 L120 70 L108 58 Z" fill="' + glow + '"/>';
    } else { // throne warden: crowned, burning core
      inner = '<path d="M120 2 L140 42 L202 12 L180 62 L228 58 L188 98 L120 74 L52 98 L12 58 L60 62 L38 12 L100 42 Z" fill="' + glow + '"/>' +
        '<path d="M44 108 L120 66 L196 108 L206 190 L160 230 L80 230 L34 190 Z" fill="' + body + '" stroke="' + glow + '" stroke-width="6"/>' +
        '<path d="M64 122 L104 136 M176 122 L136 136" stroke="' + glow + '" stroke-width="7"/>' +
        '<path d="M72 142 L100 132 L96 152 L76 154 Z" fill="#ff3d12"/><path d="M168 142 L140 132 L144 152 L164 154 Z" fill="#ff3d12"/>' +
        '<path d="M74 188 L90 208 L104 190 L120 212 L136 190 L150 208 L166 188 L158 218 L82 218 Z" fill="' + eye + '"/>' +
        '<circle cx="120" cy="168" r="13" fill="#ff3d12"/><circle cx="120" cy="168" r="6" fill="#ffd27a"/>';
    }
    return '<svg viewBox="0 0 240 240" role="img" aria-label="' + esc(f.name) + '">' + inner + '</svg>';
  }

  function topbar() {
    var s = S();
    var relics = '';
    var shown = s.relics.slice(0, 10);
    shown.forEach(function (id) { var r = E.relicById(id); relics += '<div class="relic" data-tip="' + esc(r.name + ': ' + r.text) + '">' + r.icon + '</div>'; });
    for (var i = shown.length; i < 6; i++) relics += '<div class="relic empty">·</div>';
    return '<div class="topbar"><div class="logo">EMBER VAULT<small>ROGUE LIKE DECKBUILDER</small></div>' +
      '<div class="stat"><span class="ic">♥</span> ' + s.hp + ' / ' + s.maxHp + '</div>' +
      '<div class="stat"><span class="ic">⬤</span> ' + s.gold + ' Gold</div>' +
      '<div class="stat">Floor ' + Math.max(1, s.floor) + ' / 15</div>' +
      '<div class="stat">Deck ' + s.deck.length + '</div><div class="spacer"></div>' +
      '<div class="relicrow">' + relics + '</div></div>';
  }

  function statusChips(f) {
    var h = '';
    if (f.block > 0) h += '<span class="chip blk">⬢ Block ' + f.block + '</span>';
    if (f.burn > 0) h += '<span class="chip burn">▲ Burn ' + f.burn + '</span>';
    if (f.weak > 0) h += '<span class="chip weak">Weak ' + f.weak + '</span>';
    if (f.vuln > 0) h += '<span class="chip vuln">Vulnerable ' + f.vuln + '</span>';
    if (f.str > 0) h += '<span class="chip str">+Strength ' + f.str + '</span>';
    if (f.enraged) h += '<span class="chip vuln">ENRAGED</span>';
    return h;
  }
  function playerChips(c) {
    var h = '';
    if (c.block > 0) h += '<span class="chip blk">⬢ Block ' + c.block + '</span>';
    if (c.pStr > 0) h += '<span class="chip str">+Strength ' + c.pStr + '</span>';
    if (c.pBurn > 0) h += '<span class="chip burn">▲ Burn ' + c.pBurn + '</span>';
    if (c.pWeak > 0) h += '<span class="chip weak">Weak ' + c.pWeak + '</span>';
    if (c.pVuln > 0) h += '<span class="chip vuln">Vulnerable ' + c.pVuln + '</span>';
    return h || '<span class="chip str">Ready</span>';
  }

  function cardHTML(inst, idx, playable, selected, rot) {
    var d = E.defOf(inst);
    var cost = S() && S().combat ? E.costOf(inst) : d.cost;
    return '<div class="card ' + d.rarity + (playable ? ' playable' : '') + (selected ? ' selected' : '') + '" data-hand="' + idx + '" style="transform:rotate(' + (rot || 0) + 'deg) translateY(' + Math.abs(rot || 0) * 0.7 + 'px)" title="' + esc(E.textOf(inst)) + '">' +
      '<div class="cost">' + cost + '</div><div class="cname">' + esc(E.nameOf(inst)) + '</div>' +
      '<div class="glyph">' + d.glyph + '</div><div class="ctype">' + d.type.toUpperCase() + '</div>' +
      '<div class="ctext">' + esc(E.textOf(inst)) + '</div><div class="rar">' + d.rarity.toUpperCase() + (d.exhaust ? ' · EXHAUST' : '') + '</div></div>';
  }

  function renderBattle() {
    var s = S(), c = s.combat;
    var enraged = c.foes.some(function (f) { return f.enraged && f.hp > 0; });
    var foes = c.foes.map(function (f, i) {
      if (f.hp <= 0) return '<div class="enemy" style="opacity:.25"><div class="art">' + enemySVG(f) + '</div><div class="ename">' + esc(f.name) + ' — ash</div></div>';
      var pct = Math.round(f.hp / f.maxHp * 100);
      var targetable = c.selected >= 0;
      return '<div class="enemy' + (f.boss ? ' boss' : '') + (targetable ? ' targetable' : '') + '" data-foe="' + i + '">' +
        '<div class="intent ' + E.intentKind(f) + '">' + esc(E.intentText(f)) + '</div>' +
        '<div class="art">' + enemySVG(f) + '</div>' +
        '<div class="ename">' + esc(f.name) + (f.boss ? ' ♛' : '') + '</div>' +
        '<div class="hpbar"><div class="hpfill" style="width:' + pct + '%"></div><div class="hptext">' + f.hp + ' / ' + f.maxHp + ' HP</div></div>' +
        '<div class="statuses">' + statusChips(f) + '</div><div class="ground"></div></div>';
    }).join('');
    var orbs = '';
    for (var o = 0; o < Math.max(c.maxEnergy, c.energy); o++) orbs += '<div class="orb' + (o < c.energy ? '' : ' off') + '"></div>';
    var n = c.hand.length;
    var hand = c.hand.map(function (inst, i) {
      var rot = n > 1 ? (i - (n - 1) / 2) * 5 : 0;
      return cardHTML(inst, i, E.costOf(inst) <= c.energy, c.selected === i, rot);
    }).join('');
    var hint = c.selected >= 0 ? 'Choose a glowing enemy to strike. Click the card again to cancel.' : 'Click a glowing card to play it. Keys 1–9 play cards, Space ends turn.';
    app.innerHTML = topbar() + '<div class="battle"><div class="arena' + (s.shake ? ' shake' : '') + '">' +
      '<div class="turnbanner">TURN ' + c.turn + ' — YOUR MOVE</div>' + (enraged ? '<div class="enrage">⚠ BOSS ENRAGED ⚠</div>' : '') +
      (s.combo >= 3 ? '<div class="combo">COMBO ×' + s.combo + '!</div>' : '') + foes + '</div>' +
      '<div class="log">' + s.log.slice(0, 5).join('<br>') + '</div>' +
      '<div class="bottom"><div class="ppanel"><div class="pname">✦ The Climber</div>' +
      '<div class="hpbar"><div class="hpfill" style="width:' + Math.round(s.hp / s.maxHp * 100) + '%"></div><div class="hptext">' + s.hp + ' / ' + s.maxHp + ' HP</div></div>' +
      '<div class="orbs">' + orbs + '<b style="font-size:19px">' + c.energy + ' Energy</b></div>' +
      '<div class="statuses" style="justify-content:flex-start">' + playerChips(c) + '</div>' +
      '<div class="counters"><span>Draw ' + c.drawPile.length + '</span><span>Discard ' + c.discard.length + '</span><span>Exhaust ' + c.exhaustPile.length + '</span></div></div>' +
      '<div class="hand">' + hand + '</div>' +
      '<div class="endturn"><button class="endbtn" id="endturn">END TURN ➤</button><div class="hint">' + hint + '</div></div></div></div>';
    s.shake = false;
    renderPops();
    bindBattle();
  }

  function renderPops() {
    var s = S();
    var now = Date.now();
    s.pops = s.pops.filter(function (p) { return p.static || now - p.t < 1100; });
    fx.innerHTML = s.pops.map(function (p) {
      if (p.cls === 'combo-pop') return '';
      return '<div class="pop ' + p.cls + (p.static ? ' static' : '') + '" style="left:' + p.x + 'px;top:' + p.y + 'px">' + esc(p.text) + '</div>';
    }).join('');
  }

  function bindBattle() {
    var s = S(), c = s.combat;
    app.querySelectorAll('[data-hand]').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = parseInt(el.getAttribute('data-hand'), 10);
        if (c.selected === i) { c.selected = -1; render(); return; }
        var inst = c.hand[i];
        if (E.needsTarget(inst)) {
          var alive = c.foes.map(function (f, fi) { return f.hp > 0 ? fi : -1; }).filter(function (x) { return x >= 0; });
          if (alive.length === 1) { E.playCard(i, alive[0]); render(); return; }
          c.selected = i; render(); return;
        }
        E.playCard(i, null); render();
      });
    });
    app.querySelectorAll('[data-foe]').forEach(function (el) {
      el.addEventListener('click', function () {
        if (c.selected < 0) return;
        E.playCard(c.selected, parseInt(el.getAttribute('data-foe'), 10)); render();
      });
    });
    var eb = document.getElementById('endturn');
    if (eb) eb.addEventListener('click', function () { E.endTurn(); render(); });
  }

  var NODE_ICON = { battle: '✦', elite: '♛', rest: '♥', shop: '⬤', event: '?', boss: '☠' };
  var NODE_LABEL = { battle: 'Battle', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Event', boss: 'Boss' };

  function renderMap() {
    var s = S();
    var reach = E.reachable().map(function (n) { return n.id; });
    var W = 1220, H = 520;
    function pos(n) {
      var x = n.type === 'boss' ? W / 2 : (n.col + 1) * (W / 4);
      var y = H - (n.floor - 0.5) * (H / 15);
      return { x: x, y: y };
    }
    var edges = '';
    s.map.forEach(function (row) { row.forEach(function (n) { var a = pos(n); n.next.forEach(function (id) { var m = E.nodeById(id); var b = pos(m); var lit = n.done && (m.done || reach.indexOf(m.id) >= 0); edges += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="' + (lit ? '#ffc44d' : '#6b3a14') + '" stroke-width="' + (lit ? 5 : 3) + '" opacity="' + (lit ? 0.95 : 0.6) + '"/>'; }); }); });
    var nodes = '';
    s.map.forEach(function (row) { row.forEach(function (n) {
      var p = pos(n);
      var cls = n.done ? 'done' : (reach.indexOf(n.id) >= 0 ? 'next' : 'locked');
      nodes += '<div class="node ' + cls + (n.type === 'boss' ? ' bossnode' : '') + '" data-node="' + n.id + '" style="left:' + p.x + 'px;top:' + p.y + 'px" title="Floor ' + n.floor + ' — ' + NODE_LABEL[n.type] + '">' + NODE_ICON[n.type] + '<span class="fl">F' + n.floor + '</span></div>';
    }); });
    app.innerHTML = topbar() + '<div class="mapwrap"><h2>CLIMB THE BURNING VAULT</h2><div class="msub">Floor ' + Math.max(1, s.floor) + ' of 15 — choose a glowing path. The Throne Warden waits at the top ☠</div>' +
      '<div class="mapgrid"><svg class="edges" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' + edges + '</svg>' + nodes + '</div>' +
      '<div class="maplegend"><span>✦ Battle</span><span>♛ Elite (relic)</span><span>♥ Rest</span><span>⬤ Shop</span><span>? Event</span><span>☠ Boss</span></div></div>';
    app.querySelectorAll('[data-node]').forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-node');
        if (reach.indexOf(id) < 0) return;
        E.enterNode(id); render();
      });
    });
    fx.innerHTML = '';
  }

  function renderReward() {
    var s = S(), r = s.reward;
    var cards = r.cards.map(function (c, i) { return cardHTML(E.mkCard(c.id), i, true, false, 0); }).join('');
    var relic = r.relic ? '<div class="choice"><div class="big">' + r.relic.icon + '</div><h3>' + esc(r.relic.name) + '</h3><p>' + esc(r.relic.text) + '</p><button class="btn primary" id="takrelic">Take Relic</button></div>' : '';
    app.innerHTML = topbar() + '<div class="panel"><h2>' + (r.isBoss ? '♛ BOSS SLAIN! ♛' : r.isElite ? 'ELITE DEFEATED!' : 'VICTORY!') + '</h2>' +
      '<p>You claim <b class="gold">' + r.gold + ' Gold</b>. Choose 1 card for your deck' + (r.relic ? ', and take your relic' : '') + '.</p>' +
      '<div class="choices">' + cards + relic + '</div><div class="rowbtns"><button class="btn" id="skip">Skip card — climb on</button></div></div>';
    app.querySelectorAll('[data-hand]').forEach(function (el) {
      el.addEventListener('click', function () { E.takeRewardCard(parseInt(el.getAttribute('data-hand'), 10)); render(); });
    });
    var tr = document.getElementById('takrelic');
    if (tr) tr.addEventListener('click', function () { E.takeRewardRelic(); render(); });
    document.getElementById('skip').addEventListener('click', function () { E.takeRewardCard(-1); render(); });
    fx.innerHTML = '';
  }

  function deckListHTML(clickable, mode) {
    var s = S();
    return s.deck.map(function (inst, i) {
      var d = E.defOf(inst);
      return '<button class="choice" data-deck="' + i + '" style="width:200px;padding:12px"><div class="big" style="font-size:30px">' + d.glyph + '</div><h3 style="font-size:17px">' + esc(E.nameOf(inst)) + '</h3><p style="font-size:14px">' + esc(E.textOf(inst)) + '</p><p class="price">' + d.cost + ' Energy · ' + d.type + '</p></button>';
    }).join('');
  }

  function renderRest() {
    var s = S();
    var healAmt = Math.floor(s.maxHp * 0.3);
    app.innerHTML = topbar() + '<div class="panel"><h2>♥ REST BY THE COALS</h2><p>The vault breathes slowly here. Heal <b>' + healAmt + ' HP</b> (30%), or temper one card into its stronger “+” form.</p>' +
      '<div class="rowbtns"><button class="btn primary" id="restheal">Rest — Heal ' + healAmt + ' HP</button><button class="btn" id="restup">Upgrade a Card</button></div><div id="upzone"></div></div>';
    document.getElementById('restheal').addEventListener('click', function () { E.restHeal(); render(); });
    document.getElementById('restup').addEventListener('click', function () {
      var z = document.getElementById('upzone');
      z.innerHTML = '<p>Choose a card to upgrade:</p><div class="choices">' + deckListHTML(true) + '</div>';
      z.querySelectorAll('[data-deck]').forEach(function (el) {
        el.addEventListener('click', function () { E.restUpgrade(parseInt(el.getAttribute('data-deck'), 10)); render(); });
      });
    });
    fx.innerHTML = '';
  }

  function renderShop() {
    var s = S(), sh = s.shop;
    var cards = sh.cards.map(function (it, i) {
      if (!it) return '<div class="choice"><h3>Sold</h3><p>—</p></div>';
      return '<div class="choice"><div class="big">' + it.c.glyph + '</div><h3>' + esc(it.c.name) + '</h3><p>' + esc(it.c.text) + '</p><p>' + it.c.cost + ' Energy · ' + it.c.type + ' · ' + it.c.rarity + '</p><p class="price">' + it.price + ' Gold</p><button class="btn primary" data-buy="' + i + '">Buy</button></div>';
    }).join('');
    var relic = sh.relic ? '<div class="choice"><div class="big">' + sh.relic.icon + '</div><h3>' + esc(sh.relic.name) + '</h3><p>' + esc(sh.relic.text) + '</p><p class="price">' + sh.relicPrice + ' Gold</p><button class="btn primary" id="buyrelic">Buy Relic</button></div>' : '<div class="choice"><h3>No relic</h3><p>The shelf is bare.</p></div>';
    app.innerHTML = topbar() + '<div class="panel"><h2>⬤ EMBER MARKET</h2><p>You hold <b class="gold">' + s.gold + ' Gold</b>. Buy cards and a relic, or pay ' + sh.removePrice + ' Gold to remove a card forever.</p>' +
      '<div class="choices">' + cards + relic + '</div><div class="rowbtns"><button class="btn" id="rembtn">' + (sh.removed ? 'Removal used' : 'Remove a Card — ' + sh.removePrice + ' Gold') + '</button><button class="btn primary" id="leave">Leave Shop</button></div><div id="remzone"></div></div>';
    app.querySelectorAll('[data-buy]').forEach(function (el) { el.addEventListener('click', function () { E.shopBuyCard(parseInt(el.getAttribute('data-buy'), 10)); render(); }); });
    var br = document.getElementById('buyrelic'); if (br) br.addEventListener('click', function () { E.shopBuyRelic(); render(); });
    document.getElementById('leave').addEventListener('click', function () { E.finishNode(); render(); });
    var rb = document.getElementById('rembtn');
    if (rb) rb.addEventListener('click', function () {
      var z = document.getElementById('remzone');
      z.innerHTML = '<p>Choose a card to remove:</p><div class="choices">' + deckListHTML(true) + '</div>';
      z.querySelectorAll('[data-deck]').forEach(function (el) { el.addEventListener('click', function () { E.shopRemove(parseInt(el.getAttribute('data-deck'), 10)); render(); }); });
    });
    fx.innerHTML = '';
  }

  function renderEvent() {
    var s = S(), ev = s.event;
    var ch = ev.choices.map(function (c, i) { return '<button class="choice" data-ev="' + i + '"><h3>' + esc(c.label) + '</h3></button>'; }).join('');
    app.innerHTML = topbar() + '<div class="panel"><h2>? ' + esc(ev.title) + '</h2><p>' + esc(ev.text) + '</p><div class="choices">' + ch + '</div></div>';
    app.querySelectorAll('[data-ev]').forEach(function (el) { el.addEventListener('click', function () { E.eventChoice(parseInt(el.getAttribute('data-ev'), 10)); render(); }); });
    fx.innerHTML = '';
  }

  function statsHTML() {
    var s = S();
    return '<div class="stats"><div><b>' + s.stats.floors + '</b><span>FLOORS CLIMBED</span></div>' +
      '<div><b>' + s.stats.dmgDealt + '</b><span>DAMAGE DEALT</span></div>' +
      '<div><b>' + s.stats.cardsPlayed + '</b><span>CARDS PLAYED</span></div>' +
      '<div><b>' + s.relics.length + '</b><span>RELICS HELD</span></div>' +
      '<div><b>' + E.runTime() + '</b><span>RUN TIME</span></div></div>';
  }
  function renderEnd(won) {
    var s = S();
    app.innerHTML = '<div class="end"><div class="throne">' + (won ? '♛' : '☠') + '</div><h1>' + (won ? 'THE THRONE IS YOURS' : 'ASHES TO ASHES') + '</h1>' +
      '<div class="tag">' + (won ? 'THRONE WARDEN SLAIN — EMBER VAULT CONQUERED' : 'THE VAULT KEEPS ITS THRONE… THIS TIME') + '</div>' +
      '<p style="max-width:760px;font-size:19px;line-height:1.5;color:#f0d9ae">' + (won ? 'Flames bow as you take the burning throne. Every ember in the vault answers to you now.' : 'Your run ends on floor ' + s.floor + '. The embers remember your climb — rise and try again.') + '</p>' +
      statsHTML() + '<button class="bigbtn" id="again">▶ CLIMB AGAIN</button></div>';
    document.getElementById('again').addEventListener('click', function () { E.newRun(); render(); });
    fx.innerHTML = '';
  }

  function renderMenu() {
    app.innerHTML = '<div class="menu"><div class="throne">♛</div><h1>EMBER VAULT</h1><div class="sub">72 CARDS · 14 RELICS · 5 BOSSES · ONE BURNING THRONE</div>' +
      '<p>Climb a burning vault floor by floor. Build your deck card by card, read every enemy intent, stack Burn, Weak and Vulnerable — and dethrone the <b>Throne Warden</b> on floor 15. One life. No mercy. All ember.</p>' +
      '<button class="bigbtn" id="start">▶ BEGIN THE CLIMB</button>' +
      '<div class="counts"><div><b>72</b> Cards</div><div><b>14</b> Relics</div><div><b>5</b> Bosses</div><div><b>15</b> Floors</div><div><b>75</b> HP · 3 Energy</div></div>' +
      '<p style="font-size:15px">Mouse: click cards &amp; enemies · Keys 1–9 play cards · Space ends turn · Plays fully offline</p></div>';
    document.getElementById('start').addEventListener('click', function () { E.newRun(); render(); });
    fx.innerHTML = '';
  }

  function render() {
    var s = S();
    if (!s) { renderMenu(); return; }
    if (s.screen === 'battle') renderBattle();
    else if (s.screen === 'map') renderMap();
    else if (s.screen === 'reward') renderReward();
    else if (s.screen === 'rest') renderRest();
    else if (s.screen === 'shop') renderShop();
    else if (s.screen === 'event') renderEvent();
    else if (s.screen === 'victory') renderEnd(true);
    else if (s.screen === 'defeat') renderEnd(false);
    else renderMenu();
  }

  document.addEventListener('keydown', function (ev) {
    var s = S(); if (!s || s.screen !== 'battle') return;
    if (ev.code === 'Space') { ev.preventDefault(); E.endTurn(); render(); return; }
    var n = parseInt(ev.key, 10);
    if (n >= 1 && n <= 9) {
      var i = n - 1, c = s.combat;
      if (!c.hand[i]) return;
      if (E.needsTarget(c.hand[i])) {
        var alive = c.foes.map(function (f, fi) { return f.hp > 0 ? fi : -1; }).filter(function (x) { return x >= 0; });
        if (alive.length === 1) { E.playCard(i, alive[0]); render(); return; }
        c.selected = i; render(); return;
      }
      E.playCard(i, null); render();
    }
  });

  // ---------- deterministic screenshot scenes ----------
  function stageScene(name) {
    E.newRun(20261214);
    var s = S();
    s.relics = ['ember_heart', 'cinder_lens', 'ash_aegis', 'war_drum', 'thorn_crown', 'deep_pockets', 'feast_stone', 'throne_key'];
    s.gold = 186; s.floor = 15;
    s.deck = s.deck.concat([E.mkCard('pyre_blast', true), E.mkCard('wildfire'), E.mkCard('obsidian_wall'), E.mkCard('flame_dance'), E.mkCard('meteor')]);
    if (name === 'hero') {
      s.hp = 52; s.maxHp = 75; s.stats = { floors: 15, dmgDealt: 412, cardsPlayed: 63, kills: 21, start: Date.now() - 754000 };
      s.nodeId = 'f15b';
      E.enterNode('f15b');
      var c = s.combat;
      c.turn = 4; c.energy = 2; c.block = 14; c.pStr = 2; c.playedThisTurn = 2; s.combo = 2;
      var boss = c.foes[0];
      boss.hp = Math.round(boss.maxHp * 0.6); boss.burn = 4; boss.vuln = 2; boss.block = 6;
      boss.intent = { k: 'atk', v: 18 };
      c.hand = [E.mkCard('ember_strike'), E.mkCard('pyre_blast', true), E.mkCard('ash_guard'), E.mkCard('meteor'), E.mkCard('flame_dance')];
      c.drawPile = s.deck.slice(0, 7); c.discard = s.deck.slice(7, 11); c.exhaustPile = [E.mkCard('stoke')];
      s.log = ['Played <b>Pyre Blast+</b> — the Warden reels!', 'Burn sears the Throne Warden for 4.', 'The throne stair shakes with heat.'];
      s.pops = [
        { text: '-12', cls: 'dmg static', x: 560, y: 250, t: Date.now(), static: true },
        { text: '-8', cls: 'dmg static', x: 680, y: 290, t: Date.now(), static: true },
        { text: 'Burn -4', cls: 'burn static', x: 620, y: 228, t: Date.now(), static: true },
        { text: '+14 Block', cls: 'blk static', x: 70, y: 470, t: Date.now(), static: true }
      ];
      s.screen = 'battle';
    } else if (name === 'map') {
      s.hp = 61; s.floor = 9; s.stats.floors = 9;
      // light a path to floor 9
      var path = ['f1c1', 'f2c1', 'f3c1', 'f4b', 'f5c1', 'f6c1', 'f7b', 'f8c1'];
      path.forEach(function (id) { var n = E.nodeById(id); if (n) n.done = true; });
      s.nodeId = 'f8c1'; s.screen = 'map';
    } else if (name === 'elite') {
      s.hp = 44; s.floor = 11; s.relics = s.relics.concat(['greed_coal', 'mirror_shard']);
      s.nodeId = 'f11c1';
      E.enterNode('f11c1');
      var c2 = s.combat;
      // force a two-enemy elite stage
      var d1 = E.enemyById('rust_knight'), d2 = E.enemyById('flame_acolyte');
      function mkFoe(d, hp, maxHp, burn, vuln, intent) { return { defId: d.id, name: d.name, art: d.art, boss: false, final: false, hp: hp, maxHp: maxHp, block: 0, burn: burn, weak: 0, vuln: vuln, str: 1, moveIdx: 0, enraged: false, intent: intent }; }
      c2.foes = [mkFoe(d1, 38, 74, 6, 2, { k: 'atk', v: 11 }), mkFoe(d2, 22, 48, 3, 0, { k: 'burn', v: 3 })];
      c2.turn = 3; c2.energy = 1; c2.block = 9; c2.pStr = 3; c2.playedThisTurn = 4; s.combo = 4;
      c2.hand = [E.mkCard('ember_sweep'), E.mkCard('kindle', true), E.mkCard('brace'), E.mkCard('inferno'), E.mkCard('guard')];
      c2.drawPile = s.deck.slice(0, 5); c2.discard = s.deck.slice(5, 9);
      s.log = ['<b>COMBO ×4!</b> Flames chain across both foes.', 'Burn stacks climb: 6 and 3.', 'Elite spoils within reach — finish them!'];
      s.pops = [
        { text: '-16', cls: 'dmg static', x: 400, y: 260, t: Date.now(), static: true },
        { text: '-11', cls: 'dmg static', x: 790, y: 250, t: Date.now(), static: true },
        { text: 'Burn -6', cls: 'burn static', x: 440, y: 232, t: Date.now(), static: true }
      ];
      s.screen = 'battle';
    } else if (name === 'victory') {
      s.hp = 31; s.stats = { floors: 15, dmgDealt: 987, cardsPlayed: 142, kills: 38, start: Date.now() - 1264000 };
      s.screen = 'victory'; s.won = true;
    }
    render();
  }

  function fit() {
    var st = document.getElementById('stage');
    var k = Math.min(window.innerWidth / 1280, window.innerHeight / 720, 1);
    if (k < 1) st.style.transform = 'scale(' + k + ')';
  }
  window.addEventListener('resize', fit);

  if (scene) stageScene(scene);
  else render();
  fit();
})();
