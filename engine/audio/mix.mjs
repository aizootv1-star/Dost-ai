#!/usr/bin/env node
// Mixer: voice upfront, BGM ducked under voice, SFX at cue times,
// master loudness ~-14 LUFS, true peak <= -1 dB. Video stream copied.
// Usage: node mix.mjs <projectDir> <silent.mp4> <out.mp4>
// Reads <projectDir>/project.json -> audio: {voice, bgm, sfx:[{t,type,gain?}]}
// Paths in project.json are relative to projectDir. SFX resolved from
// ~/workspace/studio/assets/sfx/<type>.wav . Missing voice/bgm handled.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve, isAbsolute } from 'node:path';
import { homedir } from 'node:os';

const SFX_DIR = join(homedir(), 'workspace/studio/assets/sfx');
const SFX_GAIN = { whoosh: 0.7, thud: 0.9, pop: 0.8, tick: 0.6, sparkle: 0.6, riser: 0.7, ding: 0.7, splash: 0.8 };

function probeDuration(file) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration',
    '-of', 'csv=p=0', file], { encoding: 'utf8' });
  return parseFloat(out.trim());
}
function runFfmpeg(args, label) {
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) {
    console.error(`ffmpeg failed (${label}):\n${(r.stderr || '').slice(-3000)}`);
    process.exit(1);
  }
  return r.stderr || '';
}

const [projectDir, silentMp4, outMp4] = process.argv.slice(2);
if (!projectDir || !silentMp4 || !outMp4) {
  console.error('Usage: node mix.mjs <projectDir> <silent.mp4> <out.mp4>');
  process.exit(2);
}
const projPath = join(projectDir, 'project.json');
const project = existsSync(projPath) ? JSON.parse(readFileSync(projPath, 'utf8')) : {};
const audio = project.audio || {};
const resolveIn = (p) => (p ? (isAbsolute(p) ? p : join(projectDir, p)) : null);

const voicePath = resolveIn(audio.voice);
const bgmPath = resolveIn(audio.bgm);
const hasVoice = !!(voicePath && existsSync(voicePath));
const hasBgm = !!(bgmPath && existsSync(bgmPath));
if (audio.voice && !hasVoice) console.warn(`WARN: voice not found: ${voicePath} (continuing without)`);
if (audio.bgm && !hasBgm) console.warn(`WARN: bgm not found: ${bgmPath} (continuing without)`);

const sfxCues = (audio.sfx || []).filter((c) => {
  const f = join(SFX_DIR, `${c.type}.wav`);
  if (!existsSync(f)) { console.warn(`WARN: sfx not found: ${f} (skipped)`); return false; }
  return true;
});

const duration = probeDuration(silentMp4);
console.log(`Video ${duration.toFixed(2)}s | voice=${hasVoice} bgm=${hasBgm} sfx=${sfxCues.length}`);

// ---- Build inputs: 0=video, then voice, bgm, each sfx ----
const inputs = ['-i', silentMp4];
let idx = 1;
const voiceIdx = hasVoice ? idx++ : -1; if (hasVoice) inputs.push('-i', voicePath);
const bgmIdx = hasBgm ? idx++ : -1; if (hasBgm) inputs.push('-stream_loop', '-1', '-i', bgmPath);
const sfxIdx = sfxCues.map((c) => { inputs.push('-i', join(SFX_DIR, `${c.type}.wav`)); return idx++; });

// ---- Filter graph (pre-loudnorm mix -> [mix]) ----
const parts = [];
const mixLabels = [];
if (hasVoice) {
  // voice: resample, light compression for upfront presence, pad to full length
  parts.push(`[${voiceIdx}:a]aresample=48000,aformat=channel_layouts=stereo,acompressor=threshold=-18dB:ratio=3:attack=5:release=150,apad,atrim=0:${duration}[voice]`);
  mixLabels.push('[voice]');
}
if (hasBgm) {
  // bgm base level -18dB-ish under voice; sidechain duck further when voice present
  parts.push(`[${bgmIdx}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${duration},volume=0.16,afade=t=in:d=0.8,afade=t=out:st=${Math.max(0, duration - 1.5)}:d=1.5[bgmraw]`);
  if (hasVoice) {
    // split voice for sidechain key
    parts[parts.length - 1] = parts[parts.length - 1]; // keep
    // rework: voice label needs split; append split from [voice]
    parts.push(`[voice]asplit=2[voiceout][voicekey]`);
    parts.push(`[bgmraw][voicekey]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400:makeup=1[bgm]`);
    mixLabels.splice(mixLabels.indexOf('[voice]'), 1, '[voiceout]');
  } else {
    parts.push(`[bgmraw]volume=2.2[bgm]`); // no voice: bring bed up
  }
  mixLabels.push('[bgm]');
}
sfxCues.forEach((c, i) => {
  const delayMs = Math.max(0, Math.round((c.t || 0) * 1000));
  const gain = c.gain ?? SFX_GAIN[c.type] ?? 0.7;
  parts.push(`[${sfxIdx[i]}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${gain},adelay=${delayMs}|${delayMs}[sfx${i}]`);
  mixLabels.push(`[sfx${i}]`);
});
if (mixLabels.length === 0) {
  parts.push(`anullsrc=r=48000:cl=stereo,atrim=0:${duration}[mix]`);
} else if (mixLabels.length === 1) {
  parts.push(`${mixLabels[0]}anull[mix]`);
} else {
  parts.push(`${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=first:dropout_transition=0:normalize=0[mix]`);
}
const filterPre = parts.join(';');

// ---- Pass 1: measure loudness of the mix ----
function loudnormMeasure() {
  const stderr = runFfmpeg(['-hide_banner', ...inputs, '-filter_complex',
    `${filterPre};[mix]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[measured]`,
    '-map', '[measured]', '-f', 'null', '-'], 'loudnorm measure');
  const m = stderr.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch { return null; }
}
const measured = loudnormMeasure();
let loudnormFilter = 'loudnorm=I=-14:TP=-1.5:LRA=11';
if (measured && isFinite(parseFloat(measured.input_i))) {
  loudnormFilter = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${measured.input_i}` +
    `:measured_TP=${measured.input_tp}:measured_LRA=${measured.input_lra}` +
    `:measured_thresh=${measured.input_thresh}:offset=${measured.target_offset}:linear=true`;
  console.log(`Measured mix: I=${measured.input_i} LUFS TP=${measured.input_tp} dBTP -> two-pass loudnorm to -14 LUFS`);
} else {
  console.warn('WARN: loudnorm measurement unavailable, using single-pass');
}

// ---- Pass 2: render ----
mkdirSync(dirname(resolve(outMp4)), { recursive: true });
runFfmpeg(['-y', '-hide_banner', ...inputs, '-filter_complex',
  `${filterPre};[mix]${loudnormFilter},aresample=48000[aout]`,
  '-map', '0:v:0', '-map', '[aout]', '-c:v', 'copy',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', String(duration),
  '-movflags', '+faststart', outMp4], 'render');
console.log(`Wrote ${outMp4}`);
