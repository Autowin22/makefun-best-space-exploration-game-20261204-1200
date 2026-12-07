/**
 * Starforge Survey — Voyage of the Kestrel
 * 
 * A top-down 2D space exploration game: pilot the survey ship Kestrel through
 * the Vireo Reach star system, scan 5 planets, manage fuel, collect resources,
 * return home.
 * 
 * How to run locally:
 *   MAKEFUN_OUTPUT_DIR=./out node main.ts
 */

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdirSync, rmSync, existsSync, cpSync, writeFileSync } from 'node:fs';
import { buildDossier } from './vendor/makefun-game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });

const destGame = join(outputDir, 'game');
const destScreenshots = join(outputDir, 'screenshots');

if (existsSync(destGame)) {
  rmSync(destGame, { recursive: true, force: true });
}
if (existsSync(destScreenshots)) {
  rmSync(destScreenshots, { recursive: true, force: true });
}

cpSync(join(__dirname, 'game'), destGame, { recursive: true });
cpSync(join(__dirname, 'screenshots'), destScreenshots, { recursive: true });

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
};

const dossierBytes = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
