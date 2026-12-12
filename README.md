# Ember Vault — Roguelike Deckbuilder

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/grah-tt9178625/ember-vault-deckbuilder/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/grah-tt9178625/ember-vault-deckbuilder/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

An entry in the [make.fun roguelike deckbuilder competition](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600).

You are the Lantern Keeper, descending into the Ember Vault. Build your deck card by card, spend energy wisely, read every enemy's intent, and cross a branching map of combat, elite, rest, shop and mystery rooms — until the Vault Warden ends your run, or you end its reign.

## Play

Open `game/index.html` in a desktop browser (it plays fully offline, no network requests), or serve it:

```sh
node serve.ts        # http://localhost:8080
```

Mouse + keyboard: click cards and enemies, or press `1`–`9` to play a card, `←`/`→` to aim, `Enter` to confirm, `E` to end your turn, `D` for your deck, `M` for the map.

## What's inside

- **Deckbuilding:** 23 original cards across starter/common/uncommon/rare rarities, each with an upgraded form; choose 1 of 3 rewards after every fight (or skip to stay lean).
- **Combat:** a 5-card hand, 3-energy turns, Block, Strength, Thorns, Vulnerable, Weak and Poison; every enemy shows its next-turn **intent** (attack, defend, buff or debuff) so you can plan.
- **The run:** an 8-floor branching room map — combat, elites (relic drops), rest sites (heal or upgrade), shops (cards, relics, potions, card removal), mystery events, and the Vault Warden boss with an enrage phase.
- **Relics & potions:** 9 relics and 4 potions that bend the rules of a run.
- **Presentation:** dark vault art drawn entirely as inline SVG, damage floaters, a combat log, WebAudio blips, screen-reader announcements, and a persistent win record.

## Layout

- `game/` — the playable game as static files (`index.html`, `style.css`, `src/` ES modules; no dependencies, no build step).
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game (combat, map, card reward, boss).
- `test.mjs` — headless play-test: a greedy policy plays 60 seeded full runs through the real engine.

```sh
node test.mjs
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed; see `LICENSE`.
