// main.ts — the entrypoint (Node 22, standard library only).
// It hands the game in: copies game/ and screenshots/ from beside this file to
// /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the vendored make.fun library, as the kit asks.
// Run it twice into two fresh directories and the bytes must match.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Why the output is cleared and re-chmodded: the grader runs this program
// twice into the same /output. The repository arrives read-only, and cpSync
// copies that mode along, so after the first run the copied game/ is mode
// 0555 and a second copy into it fails with EACCES. So this program clears
// only the entries inside /output (never /output itself) before it copies,
// and leaves every file it writes readable by any user (0644) and every
// directory enterable by any user (0755), so the next run can clear them.

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Check the entry's shape before anything is copied, so a missing index or a
// bad screenshot fails here with a plain message instead of inside the dossier.
const problems: string[] = [];
if (!existsSync(join(here, 'game', 'index.html'))) {
  problems.push('game/index.html is missing');
}
const shotsDir = join(here, 'screenshots');
if (!existsSync(shotsDir)) {
  problems.push('screenshots/ is missing');
} else {
  const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  if (shots.length < 3 || shots.length > 4) {
    problems.push(`screenshots/ holds ${shots.length} images, need 3 or 4`);
  }
  for (const name of shots) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes (max 262144)`);
  }
}
// The gate takes plain files only: refuse a symlink under game/ here.
const stack = [''];
while (stack.length > 0) {
  const rel = stack.pop()!;
  for (const entry of readdirSync(rel === '' ? join(here, 'game') : join(here, 'game', rel), { withFileTypes: true })) {
    const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
    if (entry.isSymbolicLink()) problems.push(`game/${path} is a symbolic link`);
    else if (entry.isDirectory()) stack.push(path);
  }
}
if (problems.length > 0) {
  for (const problem of problems) console.error(`main.ts: ${problem}`);
  process.exitCode = 1;
  process.exit(1);
}

// Make a tree writable, so a run that follows this one can clear it again:
// directories 0755, files 0644 — readable by any user, as the grader requires.
function makeWritableTree(root: string): void {
  const st = lstatSync(root);
  if (st.isDirectory()) {
    chmodSync(root, 0o755);
    for (const entry of readdirSync(root)) makeWritableTree(join(root, entry));
  } else if (st.isFile()) {
    chmodSync(root, 0o644);
  }
}

// Clear only the entries inside /output, never /output itself: the second run
// of the grader starts from the first run's files, and must not trip over them.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  const path = join(out, entry);
  makeWritableTree(path);
  rmSync(path, { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
makeWritableTree(join(out, 'game'));
makeWritableTree(join(out, 'screenshots'));

// The scorer's own caps: the dossier text cap, at most 4 screenshots of 256 KiB,
// and the game/ limits (993 entries, 48 MiB, paths within 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  chmodSync(join(out, 'dossier.json'), 0o644);
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  console.log(`main.ts: handed in game/ + ${shots.length} screenshots + dossier.json to ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
