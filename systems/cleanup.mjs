#!/usr/bin/env node
// cleanup.mjs — temp frames / render scratch saaf karo (dry-run default)
// Usage: node systems/cleanup.mjs [--apply] [--days 2] [dir ...]
// Default targets: studio/projects/*/frames, */tmp, */.render-tmp, systems/thumbnails/.thumb-spec.json
// Kabhi project.json / final mp4 / assets nahi chhoota.
import { readdirSync, statSync, rmSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const studio = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const apply = args.includes('--apply');
const days = args.includes('--days') ? Number(args[args.indexOf('--days') + 1]) : 2;
const cutoff = Date.now() - days * 864e5;
const given = args.filter(a => !a.startsWith('--') && isNaN(Number(a)));
let targets = given.map(d => resolve(d));
if (!targets.length) {
  const projDir = join(studio, 'projects');
  if (existsSync(projDir)) for (const p of readdirSync(projDir))
    for (const sub of ['frames', 'tmp', '.render-tmp']) targets.push(join(projDir, p, sub));
}
let freed = 0, count = 0;
function walk(dir) {
  if (!existsSync(dir)) return;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const f = join(dir, e.name);
    if (e.isDirectory()) walk(f);
    else if (statSync(f).mtimeMs < cutoff && !/project\.json$|\.mp4$/i.test(e.name)) {
      freed += statSync(f).size; count++;
      console.log((apply ? 'DELETE ' : 'would delete ') + f);
      if (apply) rmSync(f);
    }
  }
}
targets.forEach(walk);
console.log(`${apply ? 'Deleted' : 'Dry-run'}: ${count} files, ${(freed / 1048576).toFixed(1)} MB (older than ${days}d). ${apply ? '' : 'Use --apply to actually delete.'}`);
