// Ember Vault v2 — entry program (Node 22, standard library only).
//
// The playable game is the static site in game/ (open game/index.html; it runs
// fully offline). This program is the hand-in step the grader runs: it stages
// game/ and screenshots/ into the output directory and asks the vendored
// make.fun library to build dossier.json from them.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Local play: node serve.ts  ->  http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Scorer limits the dossier builder enforces: four screenshots of at most
// 256 KiB each, at most 993 files and 48 MiB under game/, no game/ path
// longer than 1000 bytes, and dossier text capped at 160 KiB.
const LIMITS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stageDirectory(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

function handInEntry(): void {
  mkdirSync(outputDir, { recursive: true });
  stageDirectory('game');
  stageDirectory('screenshots');
  const dossier = buildDossier(outputDir, LIMITS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Ember Vault v2 handed in -> ${outputDir} (game/, screenshots/, dossier.json)`);
}

try {
  handInEntry();
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${error.message}`);
    console.error('Fix the named cap or file (screenshot count/size, game/ size, index.html), then rerun.');
    process.exitCode = 1;
  } else {
    throw error;
  }
}
