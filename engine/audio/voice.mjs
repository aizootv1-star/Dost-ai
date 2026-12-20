#!/usr/bin/env node
// Voice dept: Hindi/Hinglish TTS + estimated caption timings.
// Usage:
//   node voice.mjs <script.txt> <out.mp3> [--lang hi] [--speed 100]
//   node voice.mjs --timings <script.txt> <durationSec>   (estimator only, prints JSON)
// Wraps /opt/hatch/bin/tts speak. Emits <out>.words.json: caption chunks
// [{start,end,text}] of 3-5 words, timings distributed proportionally by
// word length (+ pause weight for punctuation) across measured duration.
// NOTE: timings are ESTIMATES; replace with Whisper word timestamps when available.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export function estimateTimings(scriptText, durationSec) {
  const words = scriptText.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!words.length || !(durationSec > 0)) return [];
  // weight: chars + extra for sentence/clause pauses
  const weights = words.map((w) => {
    let wt = Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, '').length);
    if (/[।.!?]$/.test(w)) wt += 4;
    else if (/[,;:]$/.test(w)) wt += 2;
    return wt;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  const spans = [];
  let t = 0;
  words.forEach((w, i) => {
    const d = (weights[i] / total) * durationSec;
    spans.push({ start: t, end: t + d, text: w });
    t += d;
  });
  // group into 3-5 word chunks, prefer breaking at punctuation
  const chunks = [];
  let i = 0;
  while (i < spans.length) {
    let size = 4;
    const remaining = spans.length - i;
    if (remaining <= 5) size = remaining;
    else {
      // break early at sentence end within 3..5
      for (let k = 3; k <= 5 && i + k <= spans.length; k++) {
        if (/[।.!?]$/.test(spans[i + k - 1].text)) { size = k; break; }
      }
      if (remaining - size === 1 || remaining - size === 2) size = remaining - 3 >= 3 ? size : remaining;
    }
    const group = spans.slice(i, i + size);
    chunks.push({
      start: +group[0].start.toFixed(3),
      end: +group[group.length - 1].end.toFixed(3),
      text: group.map((g) => g.text).join(' '),
    });
    i += size;
  }
  return chunks;
}

function probeDuration(file) {
  return parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries',
    'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim());
}

const args = process.argv.slice(2);
if (args[0] === '--timings') {
  const [, scriptFile, dur] = args;
  if (!scriptFile || !dur) { console.error('Usage: node voice.mjs --timings <script.txt> <durationSec>'); process.exit(2); }
  console.log(JSON.stringify(estimateTimings(readFileSync(scriptFile, 'utf8'), parseFloat(dur)), null, 2));
  process.exit(0);
}

const [scriptFile, outMp3] = args;
if (!scriptFile || !outMp3) {
  console.error('Usage: node voice.mjs <script.txt> <out.mp3> [--lang hi] [--speed 100]');
  process.exit(2);
}
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const lang = opt('--lang', 'hi');
const speed = opt('--speed', '100');
const script = readFileSync(scriptFile, 'utf8').trim();
mkdirSync(dirname(outMp3) || '.', { recursive: true });

const r = spawnSync('/opt/hatch/bin/tts',
  ['speak', '--text-stdin', '--language', lang, '--format', 'mp3',
   '--speed', String(speed), '--output', outMp3],
  { input: script, encoding: 'utf8', timeout: 180000 });
if (r.status !== 0 || !existsSync(outMp3)) {
  console.error(`TTS failed (exit ${r.status}): ${(r.stderr || r.stdout || '').slice(-1000)}`);
  console.error('Timing estimator still available: node voice.mjs --timings <script.txt> <durationSec>');
  process.exit(1);
}
const duration = probeDuration(outMp3);
const chunks = estimateTimings(script, duration);
const wordsPath = `${outMp3}.words.json`;
writeFileSync(wordsPath, JSON.stringify(chunks, null, 2));
console.log(`Voice: ${outMp3} (${duration.toFixed(2)}s, lang=${lang})`);
console.log(`Captions (estimated): ${wordsPath} (${chunks.length} chunks)`);
