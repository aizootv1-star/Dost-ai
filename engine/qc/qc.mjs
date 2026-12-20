#!/usr/bin/env node
// QC dept: stream info, loudness, black frames, silence, frame grabs, report.
// Usage: node qc.mjs <video.mp4> [--out reportDir]
// Writes <reportDir>/qc-report.md and <reportDir>/frames/frame-{10,30,50,70,90}.jpg
// Default reportDir: <videoDir>/qc-<basename>/
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, parse } from 'node:path';

const args = process.argv.slice(2);
const video = args.find((a) => !a.startsWith('--'));
if (!video) { console.error('Usage: node qc.mjs <video.mp4> [--out reportDir]'); process.exit(2); }
const outIdx = args.indexOf('--out');
const reportDir = outIdx >= 0 ? args[outIdx + 1]
  : join(dirname(video) || '.', `qc-${parse(video).name}`);
const framesDir = join(reportDir, 'frames');
mkdirSync(framesDir, { recursive: true });

function ff(argsList) {
  const r = spawnSync('ffmpeg', argsList, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.stderr || '';
}
const lines = [];
const check = (ok, warn, msg) => lines.push(`- ${ok ? 'PASS' : warn ? 'WARN' : 'FAIL'}: ${msg}`);

// ---- ffprobe ----
const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams',
  '-show_format', '-of', 'json', video], { encoding: 'utf8' }));
const v = probe.streams.find((s) => s.codec_type === 'video');
const a = probe.streams.find((s) => s.codec_type === 'audio');
const duration = parseFloat(probe.format.duration || v?.duration || 0);
const fps = v ? eval(v.avg_frame_rate || '0') : 0;

lines.push(`# QC Report — ${basename(video)}`, '',
  `- Generated: ${new Date().toISOString()}`,
  `- Duration: ${duration.toFixed(2)}s`,
  v ? `- Video: ${v.codec_name} ${v.width}x${v.height} @ ${fps.toFixed(2)}fps` : '- Video: NONE',
  a ? `- Audio: ${a.codec_name} ${a.sample_rate}Hz ${a.channels}ch` : '- Audio: NONE', '',
  '## Checks');
check(!!v, false, v ? `video stream present (${v.width}x${v.height})` : 'no video stream');
if (v) {
  const vertical = v.height > v.width;
  check(vertical, true, vertical ? 'vertical (Shorts-friendly)' : `not vertical (${v.width}x${v.height})`);
  check(fps >= 24 && fps <= 61, true, `fps ${fps.toFixed(2)}`);
  check(v.codec_name === 'h264', true, `video codec ${v.codec_name} (want h264)`);
}
check(duration > 0 && duration <= 180, true, `duration ${duration.toFixed(2)}s`);
check(!!a, false, a ? `audio stream present (${a.codec_name})` : 'no audio stream');

// ---- Loudness (ebur128) + true peak ----
let lufs = null, truePeak = null;
if (a) {
  const err = ff(['-hide_banner', '-i', video, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const summary = err.slice(err.lastIndexOf('Summary:'));
  const mI = summary.match(/I:\s*(-?[\d.]+) LUFS/);
  const mP = summary.match(/Peak:\s*(-?[\d.]+) dBFS/);
  if (mI) lufs = parseFloat(mI[1]);
  if (mP) truePeak = parseFloat(mP[1]);
  if (lufs !== null) check(Math.abs(lufs + 14) <= 2, Math.abs(lufs + 14) <= 4,
    `integrated loudness ${lufs} LUFS (target -14 ±2)`);
  else lines.push('- WARN: loudness could not be measured');
  if (truePeak !== null) check(truePeak <= -1, truePeak <= 0,
    `true peak ${truePeak} dBFS (want <= -1)`);
}

// ---- Black frames ----
const blackErr = ff(['-hide_banner', '-i', video, '-an',
  '-vf', 'blackdetect=d=0.5:pix_th=0.10', '-f', 'null', '-']);
const blacks = [...blackErr.matchAll(/black_start:([\d.]+) black_end:([\d.]+) black_duration:([\d.]+)/g)]
  .map((m) => ({ start: +m[1], end: +m[2], dur: +m[3] }));
check(blacks.length === 0, blacks.every((b) => b.dur < 1.5),
  blacks.length ? `black segments: ${blacks.map((b) => `${b.start.toFixed(1)}-${b.end.toFixed(1)}s`).join(', ')}`
    : 'no black segments >=0.5s');

// ---- Silence ----
let silences = [];
if (a) {
  const silErr = ff(['-hide_banner', '-i', video, '-vn',
    '-af', 'silencedetect=noise=-45dB:d=1.0', '-f', 'null', '-']);
  const starts = [...silErr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
  const ends = [...silErr.matchAll(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g)]
    .map((m) => ({ end: +m[1], dur: +m[2] }));
  silences = starts.map((s, i) => ({ start: s, end: ends[i]?.end, dur: ends[i]?.dur }));
  const long = silences.filter((s) => (s.dur || 0) >= 2);
  check(long.length === 0, true,
    silences.length ? `silence >=1s at: ${silences.map((s) => `${s.start.toFixed(1)}s (${(s.dur || 0).toFixed(1)}s)`).join(', ')}`
      : 'no silence >=1s at -45dB');
}

// ---- Frame grabs ----
const frameFiles = [];
for (const pct of [10, 30, 50, 70, 90]) {
  const t = (duration * pct) / 100;
  const file = join(framesDir, `frame-${pct}.jpg`);
  ff(['-y', '-hide_banner', '-ss', String(t), '-i', video, '-frames:v', '1', '-q:v', '3', file]);
  frameFiles.push(`frames/frame-${pct}.jpg (t=${t.toFixed(1)}s)`);
}
lines.push('', '## Frames', ...frameFiles.map((f) => `- ${f}`),
  '', '## Summary',
  `- Loudness: ${lufs ?? 'n/a'} LUFS | True peak: ${truePeak ?? 'n/a'} dBFS`,
  `- Black segments: ${blacks.length} | Silence segments >=1s: ${silences.length}`, '');

const reportPath = join(reportDir, 'qc-report.md');
writeFileSync(reportPath, lines.join('\n'));
console.log(lines.join('\n'));
console.log(`Report: ${reportPath}`);
const fails = lines.filter((l) => l.includes('- FAIL')).length;
process.exit(fails ? 1 : 0);
