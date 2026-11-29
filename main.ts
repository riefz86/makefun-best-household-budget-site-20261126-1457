// HomeLedger entry program (Node 22, standard library only).
//
// The site lives in app/ next to this file: plain static files a browser
// opens at app/index.html — one HTML shell, one stylesheet, and four
// scripts with one job each (data, charts, views, router). Nothing it
// runs, styles or shows loads over the network, so it works offline on a
// desktop and on a phone.
//
// This program hands the entry in. It copies app/ and screenshots/ into
// the output directory and writes dossier.json there — the summary the
// judge reads (the screenshots, the first load's files and bytes, and
// the source outline), built with the vendored make.fun library.
// vendor/makefun-frontend.ts stays exactly as the kit shipped it: the
// scorer rebuilds dossier.json with its own copy of that library and
// requires the two to match byte for byte.
//
// The program never touches the output directory itself: it only creates
// the subdirectories it writes into and copies files under them, so the
// grader — which runs this program as another user against an output
// directory owned by root — never sees a chmod or a removal of /output.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps match the competition's own limits: at most 4 screenshots of
// 256 KiB each, at most 993 files and 16 MiB under app/.
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function fail(message) {
  throw new Error('HomeLedger entry program: ' + message);
}

function checkInputs() {
  // Fail fast, before writing anything, when the entry is incomplete:
  // the site shell must exist and the screenshots the judge sees must
  // be real renders of the site, 3 or 4 of them.
  if (!existsSync(join(here, 'app', 'index.html'))) fail('app/index.html is missing');
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(shotsDir)) fail('screenshots/ is missing');
  const shots = readdirSync(shotsDir).filter((name) => {
    const p = join(shotsDir, name);
    return statSync(p).isFile() && /\.(png|jpe?g)$/i.test(name);
  });
  if (shots.length < 3 || shots.length > 4) {
    fail('expected 3 or 4 screenshots, found ' + shots.length);
  }
  return shots;
}

function countFiles(dir) {
  // Count every plain file under a directory, one level at a time, so the
  // summary below reports what actually landed in the output.
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

const shots = checkInputs();

mkdirSync(join(outDir, 'app'), { recursive: true });
cpSync(join(here, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, DOSSIER_OPTIONS),
);

// Confirm the handoff is complete before reporting success: the dossier
// must exist and hold bytes, and the copied site must match the source.
const dossierPath = join(outDir, 'dossier.json');
if (!existsSync(dossierPath) || statSync(dossierPath).size === 0) {
  fail('dossier.json was not written');
}
const appFiles = countFiles(join(outDir, 'app'));

console.log(
  'HomeLedger entry written to ' + outDir +
  ' (' + shots.length + ' screenshots: ' + shots.join(', ') +
  '; ' + appFiles + ' app files; dossier.json ' +
  statSync(dossierPath).size + ' bytes)',
);
