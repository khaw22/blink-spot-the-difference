// BLINK — The Room That Changes: entry program (Node 22, standard library
// only). The game is this directory's game/ folder: plain static files a
// desktop browser loads offline (game/index.html and its ES modules, no
// library, no network request). This program hands it in: it copies game/
// and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the
// others refuse an entry the scorer would refuse (more than 4 screenshots
// or one over 256 KiB; more than 993 entries in game/ or 48 MiB of game
// files; a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// The grader mounts the repository read-only, and copied trees keep those
// modes: a second run must make the previous output writable before it can
// clear it. Never remove the output directory itself (it is a mount whose
// parent the grader cannot write); delete only its contents.
function makeWritableTree(root: string): void {
  if (!existsSync(root)) return;
  try {
    chmodSync(root, 0o755);
  } catch {
    // A fresh output directory is already writable; keep going.
  }
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) makeWritableTree(path);
    else {
      try {
        chmodSync(path, 0o644);
      } catch {
        // Best effort: the copy below reports any real refusal.
      }
    }
  }
}

function clearOutputContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  makeWritableTree(dir);
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTreeWritable(source: string, target: string): void {
  cpSync(source, target, { recursive: true });
  // cpSync preserves modes, so a copy of a read-only tree is read-only:
  // make the copy writable before anything writes beside or inside it.
  makeWritableTree(target);
}

// Pre-flight gate: fail locally with a named reason instead of handing the
// grader an entry it must refuse. Mirrors the scorer's entry-side caps.
function assertEntryValid(root: string): void {
  const problems: string[] = [];
  if (!existsSync(join(root, 'game', 'index.html'))) {
    problems.push('game/index.html is missing');
  }
  const shotsDir = join(root, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => /\.(png|jpe?g)$/i.test(name))
    : [];
  if (shots.length < 3 || shots.length > caps.screenshots.max) {
    problems.push(`screenshots/ holds ${shots.length} images (need 3-${caps.screenshots.max})`);
  }
  for (const name of shots) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > caps.screenshots.max_bytes) {
      problems.push(`screenshots/${name} is ${bytes} bytes (max ${caps.screenshots.max_bytes})`);
    }
  }
  if (problems.length > 0) {
    console.error('entry invalid:\n' + problems.map((p) => `  - ${p}`).join('\n'));
    process.exit(1);
  }
}

assertEntryValid(here);
clearOutputContents(out);
copyTreeWritable(join(here, 'game'), join(out, 'game'));
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  copyTreeWritable(join(here, 'screenshots'), join(out, 'screenshots'));
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; the grader keeps a run's
  // output from us, so name the refusal plainly and exit 1.
  console.error(`dossier refused: ${err.message}`);
  process.exitCode = 1;
}
