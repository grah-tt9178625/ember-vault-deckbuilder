# EMBER VAULT — 72 Cards, 14 Relics, One Burning Throne

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/grah-tt9178625/ember-vault-deckbuilder/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/grah-tt9178625/ember-vault-deckbuilder/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser. Forge a deck from **72 cards**, fight **16 kinds of monsters** across a 12-floor branching descent, claim **14 rule-bending relics**, and dethrone **IGNIVAR, THE BURNING THRONE** — a boss who summons minions and burns hotter across three phases.

![Combat](screenshots/1-combat.jpg)
![Map](screenshots/2-map.jpg)
![Reward](screenshots/3-reward.jpg)
![Boss](screenshots/4-boss.jpg)

## Features

- **72 cards** across starter/common/uncommon/rare: multi-hit attacks, poison, vulnerable/weak, thorns, regen, executes, exhausts, energy engines, and build-around powers (Eternal Flame, War Banner, Apotheosis…). Every card upgrades.
- **16 monsters** with readable intents — imps, golems, venom widows, ash knights, flame dancers, obsidian titans — plus elites that drop relics.
- **3-phase boss**: Ignivar summons Ash Imps, then enrages at 66% and 33% HP with heavier multi-hit attacks.
- **14 relics** (Phoenix Feather revive, Lucky Coin 4th card choice, War Horn +1 energy…) and **4 potions**.
- **Branching 12-floor map**: fights, elites, rest sites (heal or smith), shops (buy/remove cards), and 4 story events with real choices.
- **Full combat feedback**: damage numbers, poison ticks, screen shake, status badges, battle log, fanned hand with rarity frames, keyboard play (1–9, E).
- **Run statistics** panel: fights, elites, damage dealt, gold earned, turns.
- Seeded runs, fully offline, zero external assets — all art is inline SVG drawn by the game itself.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then http://localhost:8080). Click a glowing map node to advance. In combat, click a card, then click a target if it needs one; spend ⚡ energy wisely and read enemy intents (⚔ damage, 🛡 block, 💪 buff). Win fights to draft cards, hunt 💀 elites for relics, and reach floor 12.

## Tech

- `game/` — static site: `src/data.js` (72 cards, 16 monsters, 14 relics), `src/engine.js` (pure rules, no DOM), `src/art.js` (inline SVG art), `src/main.js` (UI + screenshot staging), `style.css`.
- `main.ts` — Node 22 entry program: copies `game/` + `screenshots/` to `/output` and writes the dossier via the vendored make.fun library.
- `test.mjs` — headless play-test: a greedy policy plays 60 seeded full runs and asserts wins, losses, and boss reachability (`node test.mjs`).

## License

MIT — see `LICENSE`.
