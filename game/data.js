// EMBER VAULT data: cards, relics, enemies, bosses, events.
// Effects are data; engine.js interprets them. Kinds: dmg, dmgAll, block,
// draw, energy, heal, burn, burnAll, weak, weakAll, vuln, vulnAll, str,
// loseHp, gold. Each card: eff = base effects, up = upgraded effects.
(function () {
  'use strict';
  function C(id, name, cost, type, rarity, glyph, text, upText, eff, up, extra) {
    var c = { id: id, name: name, cost: cost, type: type, rarity: rarity, glyph: glyph, text: text, upText: upText, eff: eff, up: up };
    if (extra) for (var k in extra) c[k] = extra[k];
    return c;
  }
  function E(kind, v, hits) { var e = { k: kind, v: v }; if (hits) e.hits = hits; return e; }

  var CARDS = [
    // ---- COMMON (30) ----
    C('ember_jab','Ember Jab',1,'Attack','common','✦','Deal 7 damage.','Deal 10 damage.',[E('dmg',7)],[E('dmg',10)]),
    C('cinder_cut','Cinder Cut',1,'Attack','common','◆','Deal 6 damage. Apply 1 Burn.','Deal 8 damage. Apply 2 Burn.',[E('dmg',6),E('burn',1)],[E('dmg',8),E('burn',2)]),
    C('ash_guard','Ash Guard',1,'Skill','common','⬢','Gain 7 Block.','Gain 10 Block.',[E('block',7)],[E('block',10)]),
    C('spark_toss','Spark Toss',0,'Attack','common','✧','Deal 4 damage.','Deal 6 damage.',[E('dmg',4)],[E('dmg',6)]),
    C('kindle','Kindle',1,'Skill','common','▲','Apply 3 Burn.','Apply 5 Burn.',[E('burn',3)],[E('burn',5)]),
    C('heavy_slag','Heavy Slag',2,'Attack','common','⬣','Deal 14 damage.','Deal 18 damage.',[E('dmg',14)],[E('dmg',18)]),
    C('brace','Brace',1,'Skill','common','▣','Gain 5 Block. Draw 1 card.','Gain 8 Block. Draw 1 card.',[E('block',5),E('draw',1)],[E('block',8),E('draw',1)]),
    C('twin_flames','Twin Flames',1,'Attack','common','✦✦','Deal 4 damage twice.','Deal 6 damage twice.',[E('dmg',4,2)],[E('dmg',6,2)]),
    C('smoke_step','Smoke Step',1,'Skill','common','☁','Gain 6 Block. Apply 1 Weak.','Gain 8 Block. Apply 2 Weak.',[E('block',6),E('weak',1)],[E('block',8),E('weak',2)]),
    C('sear','Sear',1,'Attack','common','✚','Deal 5 damage. Apply 1 Vulnerable.','Deal 7 damage. Apply 2 Vulnerable.',[E('dmg',5),E('vuln',1)],[E('dmg',7),E('vuln',2)]),
    C('stoke','Stoke',0,'Skill','common','↑','Gain 1 Energy. Exhaust.','Gain 2 Energy. Exhaust.',[E('energy',1)],[E('energy',2)],{exhaust:true}),
    C('coal_toss','Coal Toss',1,'Attack','common','●','Deal 8 damage.','Deal 11 damage.',[E('dmg',8)],[E('dmg',11)]),
    C('iron_hide','Iron Hide',2,'Skill','common','⬢','Gain 13 Block.','Gain 17 Block.',[E('block',13)],[E('block',17)]),
    C('fan_flames','Fan the Flames',1,'Skill','common','≈','Apply 2 Burn to ALL enemies.','Apply 3 Burn to ALL enemies.',[E('burnAll',2)],[E('burnAll',3)]),
    C('quick_draw','Quick Draw',1,'Skill','common','➤','Draw 2 cards.','Draw 3 cards.',[E('draw',2)],[E('draw',3)]),
    C('ember_sweep','Ember Sweep',1,'Attack','common','◐','Deal 5 damage to ALL enemies.','Deal 8 damage to ALL enemies.',[E('dmgAll',5)],[E('dmgAll',8)]),
    C('warmth','Warmth',1,'Skill','common','♥','Heal 5 HP.','Heal 8 HP.',[E('heal',5)],[E('heal',8)]),
    C('poke','Hot Poke',0,'Attack','common','✧','Deal 3 damage. Draw 1 card.','Deal 5 damage. Draw 1 card.',[E('dmg',3),E('draw',1)],[E('dmg',5),E('draw',1)]),
    C('shield_wall','Shield Wall',2,'Skill','common','▦','Gain 11 Block. Gain 1 Strength.','Gain 14 Block. Gain 2 Strength.',[E('block',11),E('str',1)],[E('block',14),E('str',2)]),
    C('ignite','Ignite',2,'Attack','common','▲','Deal 9 damage. Apply 3 Burn.','Deal 12 damage. Apply 4 Burn.',[E('dmg',9),E('burn',3)],[E('dmg',12),E('burn',4)]),
    C('ash_veil','Ash Veil',1,'Skill','common','☁','Apply 2 Weak. Gain 4 Block.','Apply 3 Weak. Gain 6 Block.',[E('weak',2),E('block',4)],[E('weak',3),E('block',6)]),
    C('crack','Crack Armor',1,'Skill','common','✕','Apply 2 Vulnerable.','Apply 3 Vulnerable.',[E('vuln',2)],[E('vuln',3)]),
    C('flurry','Flurry',2,'Attack','common','✦✦✦','Deal 3 damage 3 times.','Deal 5 damage 3 times.',[E('dmg',3,3)],[E('dmg',5,3)]),
    C('ember_oil','Ember Oil',1,'Power','common','⬤','Gain 1 Strength.','Gain 2 Strength.',[E('str',1)],[E('str',2)]),
    C('second_wind','Second Wind',1,'Skill','common','↺','Heal 3 HP. Draw 1 card.','Heal 5 HP. Draw 2 cards.',[E('heal',3),E('draw',1)],[E('heal',5),E('draw',2)]),
    C('slag_slam','Slag Slam',1,'Attack','common','⬣','Deal 9 damage. Lose 2 HP.','Deal 13 damage. Lose 2 HP.',[E('dmg',9),E('loseHp',2)],[E('dmg',13),E('loseHp',2)]),
    C('guard_stance','Guard Stance',1,'Power','common','⬢','Gain 4 Block now and 1 Strength.','Gain 7 Block now and 1 Strength.',[E('block',4),E('str',1)],[E('block',7),E('str',1)]),
    C('spark_shower','Spark Shower',1,'Attack','common','✧✧','Deal 3 damage to ALL enemies twice.','Deal 4 damage to ALL enemies twice.',[E('dmgAll',3,2)],[E('dmgAll',4,2)]),
    C('tend_fire','Tend the Fire',0,'Skill','common','▲','Apply 2 Burn. Exhaust.','Apply 4 Burn. Exhaust.',[E('burn',2)],[E('burn',4)],{exhaust:true}),
    C('steady_hand','Steady Hand',1,'Skill','common','✋','Draw 1 card. Gain 5 Block.','Draw 2 cards. Gain 5 Block.',[E('draw',1),E('block',5)],[E('draw',2),E('block',5)]),
    // ---- UNCOMMON (24) ----
    C('pyre_blast','Pyre Blast',2,'Attack','uncommon','✦','Deal 16 damage. Apply 2 Burn.','Deal 21 damage. Apply 3 Burn.',[E('dmg',16),E('burn',2)],[E('dmg',21),E('burn',3)]),
    C('molten_core','Molten Core',2,'Power','uncommon','⬤','Gain 2 Strength.','Gain 3 Strength.',[E('str',2)],[E('str',3)]),
    C('flame_dance','Flame Dance',2,'Attack','uncommon','✦✦','Deal 6 damage 3 times.','Deal 8 damage 3 times.',[E('dmg',6,3)],[E('dmg',8,3)]),
    C('obsidian_wall','Obsidian Wall',2,'Skill','uncommon','▦','Gain 18 Block.','Gain 24 Block.',[E('block',18)],[E('block',24)]),
    C('backdraft','Backdraft',2,'Skill','uncommon','≈','Apply 4 Burn to ALL enemies. Draw 1.','Apply 6 Burn to ALL enemies. Draw 1.',[E('burnAll',4),E('draw',1)],[E('burnAll',6),E('draw',1)]),
    C('cauterize','Cauterize',1,'Skill','uncommon','♥','Heal 9 HP. Exhaust.','Heal 13 HP. Exhaust.',[E('heal',9)],[E('heal',13)],{exhaust:true}),
    C('weakening_ash','Weakening Ash',1,'Skill','uncommon','☁','Apply 2 Weak to ALL enemies.','Apply 3 Weak to ALL enemies.',[E('weakAll',2)],[E('weakAll',3)]),
    C('expose','Expose',1,'Skill','uncommon','✕','Apply 2 Vulnerable to ALL enemies.','Apply 3 Vulnerable to ALL enemies.',[E('vulnAll',2)],[E('vulnAll',3)]),
    C('ember_charge','Ember Charge',1,'Attack','uncommon','➤','Deal 8 damage. Gain 1 Energy.','Deal 11 damage. Gain 1 Energy.',[E('dmg',8),E('energy',1)],[E('dmg',11),E('energy',1)]),
    C('forge_heart','Forge Heart',2,'Power','uncommon','♥','Heal 6 HP. Gain 1 Strength.','Heal 9 HP. Gain 2 Strength.',[E('heal',6),E('str',1)],[E('heal',9),E('str',2)]),
    C('wildfire','Wildfire',3,'Attack','uncommon','▲▲','Deal 12 damage to ALL enemies. Apply 2 Burn to ALL.','Deal 16 damage to ALL. Apply 3 Burn to ALL.',[E('dmgAll',12),E('burnAll',2)],[E('dmgAll',16),E('burnAll',3)]),
    C('riposte','Riposte',1,'Attack','uncommon','✚','Gain 6 Block. Deal 7 damage.','Gain 9 Block. Deal 10 damage.',[E('block',6),E('dmg',7)],[E('block',9),E('dmg',10)]),
    C('deep_breath','Deep Breath',1,'Skill','uncommon','↺','Draw 3 cards. Exhaust.','Draw 4 cards. Exhaust.',[E('draw',3)],[E('draw',4)],{exhaust:true}),
    C('brand','Brand',1,'Attack','uncommon','✦','Deal 6 damage. Apply 2 Vulnerable.','Deal 9 damage. Apply 3 Vulnerable.',[E('dmg',6),E('vuln',2)],[E('dmg',9),E('vuln',3)]),
    C('lava_flow','Lava Flow',2,'Attack','uncommon','≈','Deal 10 damage. Apply 4 Burn.','Deal 13 damage. Apply 6 Burn.',[E('dmg',10),E('burn',4)],[E('dmg',13),E('burn',6)]),
    C('aegis_of_ash','Aegis of Ash',3,'Skill','uncommon','⬢','Gain 22 Block. Draw 1 card.','Gain 28 Block. Draw 2 cards.',[E('block',22),E('draw',1)],[E('block',28),E('draw',2)]),
    C('fury','Fury',1,'Power','uncommon','↑','Gain 2 Strength. Lose 3 HP.','Gain 3 Strength. Lose 3 HP.',[E('str',2),E('loseHp',3)],[E('str',3),E('loseHp',3)]),
    C('ember_recall','Ember Recall',1,'Skill','uncommon','↺','Draw 2 cards. Gain 1 Energy. Exhaust.','Draw 3 cards. Gain 1 Energy. Exhaust.',[E('draw',2),E('energy',1)],[E('draw',3),E('energy',1)],{exhaust:true}),
    C('shatter','Shatter',2,'Attack','uncommon','✕','Deal 18 damage. If target is Vulnerable, deal 6 more.','Deal 24 damage. If Vulnerable, deal 8 more.',[E('dmg',18),E('dmgVulnBonus',6)],[E('dmg',24),E('dmgVulnBonus',8)]),
    C('smolder','Smolder',1,'Power','uncommon','▲','Apply 3 Burn to ALL enemies. Gain 1 Strength.','Apply 4 Burn to ALL. Gain 2 Strength.',[E('burnAll',3),E('str',1)],[E('burnAll',4),E('str',2)]),
    C('golden_spark','Golden Spark',1,'Skill','uncommon','⬤','Gain 15 Gold. Draw 1 card.','Gain 25 Gold. Draw 1 card.',[E('gold',15),E('draw',1)],[E('gold',25),E('draw',1)]),
    C('iron_skin','Iron Skin',2,'Power','uncommon','▣','Gain 10 Block. Gain 1 Strength.','Gain 14 Block. Gain 2 Strength.',[E('block',10),E('str',1)],[E('block',14),E('str',2)]),
    C('triple_strike','Triple Strike',2,'Attack','uncommon','✦✦✦','Deal 5 damage 3 times.','Deal 7 damage 3 times.',[E('dmg',5,3)],[E('dmg',7,3)]),
    C('phoenix_tear','Phoenix Tear',2,'Skill','uncommon','♥','Heal 12 HP.','Heal 16 HP.',[E('heal',12)],[E('heal',16)]),
    // ---- RARE (18) ----
    C('throne_breaker','Throne Breaker',3,'Attack','rare','♛','Deal 30 damage.','Deal 40 damage.',[E('dmg',30)],[E('dmg',40)]),
    C('inferno','Inferno',3,'Attack','rare','▲▲▲','Deal 20 damage to ALL enemies. Apply 4 Burn to ALL.','Deal 26 to ALL. Apply 6 Burn to ALL.',[E('dmgAll',20),E('burnAll',4)],[E('dmgAll',26),E('burnAll',6)]),
    C('eternal_flame','Eternal Flame',3,'Power','rare','⬤','Gain 3 Strength. Heal 8 HP.','Gain 4 Strength. Heal 12 HP.',[E('str',3),E('heal',8)],[E('str',4),E('heal',12)]),
    C('vault_ward','Vault Ward',2,'Skill','rare','⬢','Gain 26 Block.','Gain 34 Block.',[E('block',26)],[E('block',34)]),
    C('meteor','Meteor',3,'Attack','rare','✦','Deal 24 damage. Apply 3 Vulnerable.','Deal 32 damage. Apply 4 Vulnerable.',[E('dmg',24),E('vuln',3)],[E('dmg',32),E('vuln',4)]),
    C('firestorm','Firestorm',2,'Attack','rare','✦✦✦✦','Deal 4 damage 4 times.','Deal 6 damage 4 times.',[E('dmg',4,4)],[E('dmg',6,4)]),
    C('rebirth','Rebirth',3,'Skill','rare','♥','Heal 20 HP. Exhaust.','Heal 28 HP. Exhaust.',[E('heal',20)],[E('heal',28)],{exhaust:true}),
    C('crown_of_embers','Crown of Embers',2,'Power','rare','♛','Gain 2 Strength. Apply 2 Burn to ALL.','Gain 3 Strength. Apply 3 Burn to ALL.',[E('str',2),E('burnAll',2)],[E('str',3),E('burnAll',3)]),
    C('annihilate','Annihilate',4,'Attack','rare','✕','Deal 42 damage. Exhaust.','Deal 55 damage. Exhaust.',[E('dmg',42)],[E('dmg',55)],{exhaust:true}),
    C('second_dawn','Second Dawn',2,'Skill','rare','↺','Draw 3 cards. Gain 2 Energy. Exhaust.','Draw 4 cards. Gain 2 Energy. Exhaust.',[E('draw',3),E('energy',2)],[E('draw',4),E('energy',2)],{exhaust:true}),
    C('magma_armor','Magma Armor',3,'Power','rare','▦','Gain 16 Block. Gain 2 Strength.','Gain 20 Block. Gain 3 Strength.',[E('block',16),E('str',2)],[E('block',20),E('str',3)]),
    C('soul_burn','Soul Burn',2,'Attack','rare','▲','Apply 8 Burn.','Apply 12 Burn.',[E('burn',8)],[E('burn',12)]),
    C('execution','Execution',2,'Attack','rare','✚','Deal 14 damage twice.','Deal 18 damage twice.',[E('dmg',14,2)],[E('dmg',18,2)]),
    C('unbreakable','Unbreakable',3,'Skill','rare','⬢','Gain 20 Block. Heal 8 HP.','Gain 26 Block. Heal 12 HP.',[E('block',20),E('heal',8)],[E('block',26),E('heal',12)]),
    C('dragon_breath','Dragon Breath',3,'Attack','rare','▲▲','Deal 16 damage to ALL enemies twice.','Deal 20 to ALL twice.',[E('dmgAll',16,2)],[E('dmgAll',20,2)]),
    C('time_ember','Time Ember',1,'Skill','rare','◐','Gain 2 Energy. Draw 2 cards. Exhaust.','Gain 3 Energy. Draw 2 cards. Exhaust.',[E('energy',2),E('draw',2)],[E('energy',3),E('draw',2)],{exhaust:true}),
    C('warden_slayer','Warden Slayer',3,'Attack','rare','♛','Deal 22 damage. Apply 2 Weak and 2 Vulnerable.','Deal 28 damage. Apply 3 Weak and 3 Vulnerable.',[E('dmg',22),E('weak',2),E('vuln',2)],[E('dmg',28),E('weak',3),E('vuln',3)]),
    C('last_light','Last Light',2,'Power','rare','✧','Gain 2 Strength. Heal 10 HP. Draw 1.','Gain 3 Strength. Heal 14 HP. Draw 2.',[E('str',2),E('heal',10),E('draw',1)],[E('str',3),E('heal',14),E('draw',2)])
  ];

  var STARTER = [
    C('ember_strike','Ember Strike',1,'Attack','common','✦','Deal 6 damage.','Deal 9 damage.',[E('dmg',6)],[E('dmg',9)]),
    C('guard','Guard',1,'Skill','common','⬢','Gain 5 Block.','Gain 8 Block.',[E('block',5)],[E('block',8)]),
    C('first_flame','First Flame',1,'Attack','rare','♛','Deal 8 damage. Apply 2 Burn.','Deal 11 damage. Apply 3 Burn.',[E('dmg',8),E('burn',2)],[E('dmg',11),E('burn',3)])
  ];

  var RELICS = [
    { id:'ember_heart', name:'Ember Heart', icon:'♥', text:'+1 Energy on the first turn of each combat.' },
    { id:'cinder_lens', name:'Cinder Lens', icon:'◎', text:'Your Burn applies +1 stack.' },
    { id:'ash_aegis', name:'Ash Aegis', icon:'⬢', text:'Start each combat with 8 Block.' },
    { id:'greed_coal', name:'Greed Coal', icon:'⬤', text:'Gain 25% more Gold from battles.' },
    { id:'phoenix_down', name:'Phoenix Down', icon:'✧', text:'Once per run, revive at 50% HP instead of dying.' },
    { id:'thorn_crown', name:'Thorn Crown', icon:'♛', text:'When an enemy hits you, deal 3 damage back.' },
    { id:'war_drum', name:'War Drum', icon:'▲', text:'Start each combat with 1 Strength.' },
    { id:'deep_pockets', name:'Deep Pockets', icon:'▣', text:'Draw 1 extra card on the first turn.' },
    { id:'blood_pact', name:'Blood Pact', icon:'✚', text:'Heal 6 HP after defeating an elite.' },
    { id:'iron_bark', name:'Iron Bark', icon:'⬣', text:'+10 Max HP when picked up. Heal 10.' },
    { id:'swift_boots', name:'Swift Boots', icon:'➤', text:'Your first Attack each combat costs 0.' },
    { id:'mirror_shard', name:'Mirror Shard', icon:'◐', text:'Start combat: apply 1 Weak to ALL enemies.' },
    { id:'feast_stone', name:'Feast Stone', icon:'●', text:'Heal 3 HP after each battle.' },
    { id:'throne_key', name:'Throne Key', icon:'✦', text:'Deal 25% more damage to bosses.' }
  ];

  function M(kind, v, hits, label) { var m = { k: kind, v: v || 0 }; if (hits) m.hits = hits; if (label) m.label = label; return m; }
  var ENEMIES = [
    { id:'cinder_imp', name:'Cinder Imp', hp:[28,36], art:0, moves:[M('atk',7),M('atk',5,2),M('burn',2)] },
    { id:'ash_hound', name:'Ash Hound', hp:[34,42], art:1, moves:[M('atk',9),M('atk',6,2),M('buffStr',1)] },
    { id:'slag_golem', name:'Slag Golem', hp:[52,64], art:2, moves:[M('atk',12),M('block',10),M('atk',8,2)] },
    { id:'ember_wraith', name:'Ember Wraith', hp:[30,38], art:3, moves:[M('atk',8),M('weak',1),M('atk',11)] },
    { id:'coal_brute', name:'Coal Brute', hp:[48,58], art:2, moves:[M('atk',14),M('atk',7,2),M('buffStr',2)] },
    { id:'flame_acolyte', name:'Flame Acolyte', hp:[32,40], art:3, moves:[M('burn',3),M('atk',8),M('healSelf',6)] },
    { id:'soot_spider', name:'Soot Spider', hp:[26,34], art:1, moves:[M('atk',4,3),M('vuln',1),M('atk',9)] },
    { id:'magma_snake', name:'Magma Snake', hp:[36,44], art:1, moves:[M('atk',10),M('burn',2),M('atk',5,2)] },
    { id:'rust_knight', name:'Rust Knight', hp:[50,60], art:0, moves:[M('atk',11),M('block',12),M('atk',15)] },
    { id:'pyre_bat', name:'Pyre Bat', hp:[24,30], art:1, moves:[M('atk',6,2),M('atk',8),M('weak',1)] },
    { id:'obsidian_cultist', name:'Obsidian Cultist', hp:[40,48], art:3, moves:[M('buffStr',2),M('atk',10),M('vuln',2)] },
    { id:'furnace_troll', name:'Furnace Troll', hp:[58,70], art:2, moves:[M('atk',13),M('healSelf',8),M('atk',6,3)] },
    { id:'spark_sprite', name:'Spark Sprite', hp:[22,28], art:0, moves:[M('atk',5,2),M('burn',2),M('atk',7)] },
    { id:'grave_lantern', name:'Grave Lantern', hp:[38,46], art:3, moves:[M('atk',9),M('block',8),M('weak',2)] }
  ];

  var BOSSES = [
    { id:'kiln_tyrant', name:'Kiln Tyrant', hp:[150,150], art:2, boss:true, moves:[M('atk',8,3),M('atk',18),M('block',14),M('buffStr',2)] },
    { id:'ashen_matriarch', name:'Ashen Matriarch', hp:[170,170], art:3, boss:true, moves:[M('summon',1),M('atk',14),M('burn',3),M('atk',7,2)] },
    { id:'slag_colossus', name:'Slag Colossus', hp:[210,210], art:2, boss:true, moves:[M('block',18),M('buffStr',2),M('atk',20),M('atk',9,2)] },
    { id:'pyre_inquisitor', name:'Pyre Inquisitor', hp:[190,190], art:3, boss:true, moves:[M('weak',2),M('vuln',2),M('atk',16),M('atk',6,3)], enrageAt:0.4 },
    { id:'throne_warden', name:'Throne Warden', hp:[280,280], art:4, boss:true, final:true, moves:[M('atk',18),M('atk',9,3),M('summon',1),M('block',20),M('burn',4)], enrageAt:0.4 }
  ];

  var EVENTS = [
    { id:'shrine', title:'Shrine of Cinders', text:'A cracked shrine still smoulders. An offering bowl waits, warm to the touch.', choices:[
      { label:'Offer 30 Gold — heal 15 HP', fx:'shrineHeal' }, { label:'Take the ember — gain a random card', fx:'shrineCard' }, { label:'Walk away', fx:'none' } ] },
    { id:'forge', title:'Abandoned Forge', text:'Bellows sigh on their own. One blade could still be tempered here.', choices:[
      { label:'Upgrade a random card', fx:'forgeUpgrade' }, { label:'Melt scrap — gain 40 Gold', fx:'forgeGold' } ] },
    { id:'gambler', title:'The Ash Gambler', text:'"Double or ash, climber?" The dice are carved from knucklebones.', choices:[
      { label:'Bet 25 Gold (50%: win 60)', fx:'gamble' }, { label:'Refuse politely', fx:'none' } ] },
    { id:'fountain', title:'Ember Fountain', text:'Molten light pools in a basin. Drinking burns — and mends.', choices:[
      { label:'Drink — heal 20 HP, lose 5 Max HP', fx:'fountain' }, { label:'Bottle it — gain 30 Gold value', fx:'fountainGold' }, { label:'Leave it', fx:'none' } ] }
  ];

  window.DATA = { CARDS: CARDS, STARTER: STARTER, RELICS: RELICS, ENEMIES: ENEMIES, BOSSES: BOSSES, EVENTS: EVENTS };
})();
