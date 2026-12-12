// The Sunken Astrolabe — hand-in program for the make.fun roguelike deckbuilder bounty.
// It copies this repository's game/ and screenshots/ folders into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json there
// with the kit's vendored buildDossier, so the judge reads exactly what was shipped.
// Paths resolve from this file's own URL, never from the working directory, and the
// output directory is only ever created, never removed: the grader mounts it.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, mirrored so a local run refuses the same entries the gate would.
const astrolabeCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(folder: string): void {
  const from = join(repoRoot, folder);
  const to = join(outputDir, folder);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');
writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, astrolabeCaps));
console.log('dossier written');
