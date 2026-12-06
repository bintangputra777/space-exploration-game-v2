// PARALLAX: Triangulate 30 Worlds — hand-in program (Node 22, stdlib only).
// Copies game/ and screenshots/ beside this file to /output and writes
// /output/dossier.json with the vendored make.fun library, exactly as the
// grader rebuilds it. The game itself is static files under game/ and plays
// offline in a desktop browser with no network request.
//
// Local check, exactly as the grader runs it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Pre-flight: the hand-in is only meaningful with a playable game and the
// 3–4 screenshots the judge reads first. Fail loudly here, not at the gate.
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing — nothing playable to hand in');
  process.exit(1);
}
const shotFiles = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((f) => /\.(png|jpe?g)$/i.test(f))
  : [];
if (shotFiles.length < 3 || shotFiles.length > 4) {
  console.error(`main.ts: screenshots/ holds ${shotFiles.length} images; the bounty takes 3 or 4`);
  process.exit(1);
}
console.log(`handing in PARALLAX: game/ + ${shotFiles.length} screenshots (${shotFiles.sort().join(', ')})`);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: text_max_bytes shapes the dossier bytes; the rest
// refuse entries the scorer would refuse (screenshot count/size, game tree
// file count, total bytes, path length).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
  process.exitCode = 1;
}
