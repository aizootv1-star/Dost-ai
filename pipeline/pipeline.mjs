#!/usr/bin/env node
// Jaggu Studio pipeline — wires channels + niche templates + script dept +
// voice + engine render (+mix) + QC + thumbnails + upload pack into one CLI.
//
// Usage:
//   node pipeline.mjs doctor
//   node pipeline.mjs init <channelSlug> <projectName> [--niche <niche>] [--force]
//       Creates studio/projects/<projectName>/ (or <projectName> itself if it
//       is an absolute path) with shooting-script.json skeleton pre-filled
//       from channels/<slug>/brand.json + templates-niche/<niche>/template.json,
//       plus assets/ qc/ pack/ folders.
//   node pipeline.mjs build <projectDir> [--fps N] [--scale 0.5]
//                         [--skip-voice] [--skip-render] [--force-voice]
//       shooting-script.json -> voice (engine/audio/voice.mjs) -> word-weight
//       timings -> project.json -> engine/bin/studio make (renders silent,
//       then engine/audio/mix.mjs: ducked BGM + SFX + -14 LUFS) ->
//       engine/qc/qc.mjs -> systems/thumbnail-generator.mjs ->
//       factory/upload-pack.mjs -> pipeline-report.md + pack/ stubs.
//
// Graceful degradation: a missing/failing stage is reported FAILED with the
// reason and the build continues where possible. Success is never faked.
// Exit code: 0 if render (or --skip-render) succeeded, 1 otherwise.
import { spawnSync } from "node:child_process";
import {
  copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync,
} from "node:fs";
import { basename, dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)); // studio/pipeline
const STUDIO = resolve(HERE, "..");
const P = {
  channels: join(STUDIO, "channels"),
  templates: join(STUDIO, "templates-niche"),
  projects: join(STUDIO, "projects"),
  engineBin: join(STUDIO, "engine/bin/studio"),
  voice: join(STUDIO, "engine/audio/voice.mjs"),
  mix: join(STUDIO, "engine/audio/mix.mjs"),
  qc: join(STUDIO, "engine/qc/qc.mjs"),
  scriptDept: join(STUDIO, "engine/script-department"),
  thumbGen: join(STUDIO, "systems/thumbnail-generator.mjs"),
  uploadPack: join(STUDIO, "factory/upload-pack.mjs"),
  queue: join(STUDIO, "factory/queue.mjs"),
  perfLog: join(STUDIO, "factory/performance-log.md"),
  topicBank: join(STUDIO, "systems/topic-bank.md"),
  sfxDir: join(STUDIO, "assets/sfx"),
  musicDir: join(STUDIO, "assets/music"),
  licenseLog: join(STUDIO, "assets/LICENSE-LOG.md"),
};
const CHANNEL_NICHE = {
  "01-hindi-facts": "documentary-scrapbook",
  "02-cinematic-concept": "cinematic-ai-concept",
  "03-3d-explainer": "3d-product-car",
  "04-story-motivational": "story-motivational",
};
const SFX_ALIAS = { "paper-whoosh": "whoosh", "stamp-thud": "thud", "paper": "whoosh" };
const VISUAL_TYPES = ["3d", "ai-image", "motion-graphic", "map", "chart", "document"];
const ZOOMS = ["in", "pan-left", "out", "pan-right"];

const readJson = (f) => JSON.parse(readFileSync(f, "utf8"));
const flag = (args, name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const round2 = (n) => Math.round(n * 100) / 100;
const round3 = (n) => Math.round(n * 1000) / 1000;

function run(cmd, args, opts = {}) {
  const t0 = Date.now();
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: opts.timeout ?? 900000 });
  return {
    ok: r.status === 0, status: r.status, ms: Date.now() - t0,
    out: `${r.stdout ?? ""}${r.stderr ?? ""}`.trim(),
    error: r.error ? String(r.error.message ?? r.error) : null,
  };
}
const tail = (s, n = 1200) => (s.length > n ? "…" + s.slice(-n) : s);
function probeDuration(file) {
  const r = run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
  const d = parseFloat(r.out);
  return r.ok && d > 0 ? d : null;
}
const listDirs = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []);
const listFiles = (d, re) => (existsSync(d) ? readdirSync(d).filter((f) => !re || re.test(f)).sort() : []);

// ---------------------------------------------------------------- doctor
function doctor() {
  const rows = [];
  const row = (name, ok, detail) => rows.push({ name, ok, detail });
  row("node", true, process.version);
  const ff = run("ffmpeg", ["-version"]);
  row("ffmpeg/ffprobe", ff.ok && run("ffprobe", ["-version"]).ok, ff.ok ? ff.out.split("\n")[0] : "NOT FOUND");
  row("engine CLI", existsSync(P.engineBin), "engine/bin/studio make <projectDir> [--fps N] [--scale 0.5]");
  row("engine built (dist)", existsSync(join(STUDIO, "engine/dist/cli.js")), "engine/dist/cli.js (npm run build in engine/)");
  row("voice dept", existsSync(P.voice), "engine/audio/voice.mjs <script.txt> <out.mp3> --lang hi (+ .words.json)");
  row("mixer (-14 LUFS)", existsSync(P.mix), "engine/audio/mix.mjs — called by engine make automatically");
  row("QC dept", existsSync(P.qc), "engine/qc/qc.mjs <video.mp4> --out <dir>");
  const sd = existsSync(P.scriptDept) ? readdirSync(P.scriptDept) : null;
  row("script department", !!sd && sd.length > 0, sd === null ? "engine/script-department/ MISSING" : sd.length ? `engine/script-department/ (${sd.length} files)` : "engine/script-department/ exists but EMPTY (still being built — pipeline only references it)");
  for (const slug of listDirs(P.channels)) {
    const ok = existsSync(join(P.channels, slug, "brand.json"));
    let name = "";
    if (ok) { try { name = readJson(join(P.channels, slug, "brand.json")).channelName?.recommended ?? ""; } catch { /* keep blank */ } }
    row(`channel ${slug}`, ok, `channels/${slug}/brand.json${name ? ` "${name}"` : ""} + topics.md=${existsSync(join(P.channels, slug, "topics.md"))}`);
  }
  const niches = listDirs(P.templates).filter((n) => existsSync(join(P.templates, n, "template.json")));
  row("niche templates", niches.length > 0, `${niches.length} templates: ${niches.join(", ")}`);
  row("thumbnail generator", existsSync(P.thumbGen), "systems/thumbnail-generator.mjs <project.json> <outDir> [--image bg]");
  row("factory upload-pack", existsSync(P.uploadPack), "factory/upload-pack.mjs <channelSlug> <projectDir>");
  row("factory queue", existsSync(P.queue), "factory/queue.mjs add|list|next|done (not auto-called by build)");
  row("performance log", existsSync(P.perfLog), "factory/performance-log.md (build writes a stub in project pack/, never edits this)");
  row("topic bank", existsSync(P.topicBank), "systems/topic-bank.md");
  const sfx = listFiles(P.sfxDir, /\.wav$/);
  row("SFX library", sfx.length > 0, `assets/sfx/: ${sfx.map((f) => f.replace(".wav", "")).join(", ") || "empty"}`);
  const music = listFiles(P.musicDir, /\.(wav|mp3|m4a)$/);
  row("music library", music.length > 0, `assets/music/: ${music.join(", ") || "empty"}`);
  row("fonts", listFiles(join(STUDIO, "assets/fonts"), /\.ttf$/).length > 0, `assets/fonts/: ${listFiles(join(STUDIO, "assets/fonts"), /\.ttf$/).length} ttf`);
  row("license log", existsSync(P.licenseLog), "assets/LICENSE-LOG.md");
  row("shooting-script schema", existsSync(join(HERE, "shooting-script.schema.json")), "pipeline/shooting-script.schema.json");
  row("example shooting script", existsSync(join(HERE, "example-shooting-script.json")), "pipeline/example-shooting-script.json (climbing perch)");

  console.log("Jaggu Studio pipeline — wiring status\n");
  for (const r of rows) console.log(`  ${r.ok ? "OK  " : "MISS"}  ${r.name.padEnd(26)} ${r.detail}`);
  const miss = rows.filter((r) => !r.ok);
  console.log(`\n${rows.length - miss.length}/${rows.length} wired${miss.length ? ` — missing: ${miss.map((r) => r.name).join(", ")}` : ""}`);
  return miss.length ? 1 : 0;
}

// ------------------------------------------------------------------ init
function brandSnapshot(brand) {
  return {
    channelName: brand.channelName?.recommended ?? brand.slug,
    colors: brand.colors, fonts: brand.fonts, captionStyle: brand.captionStyle,
    headlineStyle: brand.headlineStyle, colorGrade: brand.colorGrade,
    watermark: brand.watermark, voice: brand.voice,
  };
}
function templateSnapshot(t) {
  return {
    description: t.description, colorGrade: t.colorGrade, captionStyle: t.captionStyle,
    headlineStyle: t.headlineStyle, soundPalette: t.soundPalette,
    transition: t.transition, palette: t.palette, sceneRecipe: t.sceneRecipe,
  };
}
function init(args) {
  const [slug, projectName] = args.filter((a) => !a.startsWith("--") && a !== flag(args, "--niche"));
  if (!slug || !projectName) throw new Error("usage: pipeline.mjs init <channelSlug> <projectName> [--niche <niche>] [--force]");
  const brandPath = join(P.channels, slug, "brand.json");
  if (!existsSync(brandPath)) throw new Error(`unknown channel "${slug}" — no ${brandPath}. Channels: ${listDirs(P.channels).join(", ")}`);
  const niche = flag(args, "--niche") ?? CHANNEL_NICHE[slug];
  if (!niche) throw new Error(`no default niche for channel "${slug}" — pass --niche <niche>`);
  const templatePath = join(P.templates, niche, "template.json");
  if (!existsSync(templatePath)) throw new Error(`unknown niche "${niche}" — no ${templatePath}. Niches: ${listDirs(P.templates).join(", ")}`);
  const brand = readJson(brandPath);
  const template = readJson(templatePath);
  const projectDir = isAbsolute(projectName) ? resolve(projectName) : join(P.projects, projectName);
  const scriptPath = join(projectDir, "shooting-script.json");
  if (existsSync(scriptPath) && !args.includes("--force"))
    throw new Error(`${scriptPath} already exists — refusing to overwrite (pass --force)`);
  for (const d of ["assets", "qc", "pack", "audio"]) mkdirSync(join(projectDir, d), { recursive: true });

  const fmt = template.format ?? brand.format ?? {};
  const skeleton = {
    channel: slug, niche,
    title: "TODO: working title (hook first, Hinglish)",
    topic: "TODO topic", subject: "TODO subject",
    hook: "TODO: pehle 2 second ka hook line",
    logline: "TODO: ek line mein video ka vaada",
    centralQuestion: "TODO: wo sawaal jiska jawab poori video deti hai (open loop)",
    series: { name: brand.channelName?.recommended ?? slug, episode: 1, precap: "TODO: agle episode ka tease" },
    scriptScore: { hook: 0, retention: 0, cliffhanger: 0, payoff: 0, factCheck: 0, total: 0, threshold: 70, scoredBy: "", notes: "Script department rubric se score bharo; total < threshold par build warn karega." },
    format: { width: fmt.width ?? 720, height: fmt.height ?? 1280, fps: fmt.fps ?? 30 },
    voice: { lang: (brand.voice?.lang ?? "hi").split("-")[0], file: "audio/voice.mp3" },
    brand: brandSnapshot(brand),
    template: templateSnapshot(template),
    lines: [
      { n: 1, narration: "TODO: पहला वाक्य — हुक (देवनागरी, TTS के लिए)", caption: "TODO: pehla vaakya — hook (Roman Hinglish captions)", shot: "TODO: shot description / image prompt (guardrails likho: kya NAHI dikhana)", visualType: "ai-image", image: "assets/scene1.webp", headline: "HOOK HEADLINE", sub: "", label: "CASE FILE 01", stat: "", stamp: "", sfx: ["whoosh"], musicCue: "bed in", transition: template.transition ?? "cut", zoom: "in", durationHint: 3 },
      { n: 2, narration: "TODO: दूसरा वाक्य — सबूत / जानकारी।", caption: "TODO: dusra vaakya — saboot / jaankari.", shot: "TODO: evidence shot", visualType: "ai-image", image: "assets/scene2.webp", headline: "", sub: "", label: "EVIDENCE 01", stat: "", stamp: "", sfx: ["pop"], musicCue: "", transition: "cut", zoom: "pan-left", durationHint: 4 },
      { n: 3, narration: "TODO: आख़िरी वाक्य — पेच / पंचलाइन + अगला सच।", caption: "TODO: aakhri vaakya — twist / punchline + agla sach.", shot: "TODO: payoff shot", visualType: "ai-image", image: "assets/scene3.webp", headline: "", sub: "", label: "", stat: "", stamp: "SACH", sfx: ["ding"], musicCue: "bed resolves", transition: "cut", zoom: "out", durationHint: 3 },
    ],
  };
  writeFileSync(scriptPath, JSON.stringify(skeleton, null, 2) + "\n");
  console.log(`Init OK: ${projectDir}`);
  console.log(`  channel=${slug} (${skeleton.brand.channelName}) niche=${niche} format=${skeleton.format.width}x${skeleton.format.height}@${skeleton.format.fps}`);
  console.log(`  wrote shooting-script.json skeleton + assets/ qc/ pack/ audio/`);
  console.log(`  next: fill lines[] (schema: pipeline/shooting-script.schema.json), drop stills in assets/, then:`);
  console.log(`        node ${join(HERE, "pipeline.mjs")} build ${projectDir}`);
}

// ----------------------------------------------------------------- build
function validateScript(s) {
  const errs = [], warns = [];
  for (const k of ["channel", "niche", "title"]) if (!s[k]) errs.push(`missing "${k}"`);
  if (!Array.isArray(s.lines) || !s.lines.length) errs.push("lines[] empty");
  (s.lines ?? []).forEach((l, i) => {
    for (const k of ["narration", "caption", "shot", "visualType"]) if (!l[k]) errs.push(`line ${l.n ?? i + 1}: missing "${k}"`);
    if (l.visualType && !VISUAL_TYPES.includes(l.visualType)) errs.push(`line ${l.n ?? i + 1}: visualType "${l.visualType}" not in ${VISUAL_TYPES.join("|")}`);
    if (/TODO/.test(`${l.narration} ${l.caption}`)) warns.push(`line ${l.n ?? i + 1} still contains TODO text`);
  });
  if (s.channel && !existsSync(join(P.channels, s.channel, "brand.json"))) warns.push(`channel "${s.channel}" has no brand.json — upload pack will fail`);
  if (s.niche && !existsSync(join(P.templates, s.niche, "template.json"))) warns.push(`niche "${s.niche}" has no template.json`);
  return { errs, warns };
}
function scriptScoreGate(s) {
  const sc = s.scriptScore ?? {};
  const threshold = typeof sc.threshold === "number" ? sc.threshold : 70;
  let total = typeof sc.total === "number" && sc.total > 0 ? sc.total : null;
  if (total === null) {
    const parts = ["hook", "retention", "cliffhanger", "payoff", "factCheck"].map((k) => sc[k]).filter((v) => typeof v === "number" && v > 0);
    if (parts.length) total = round2(parts.reduce((a, b) => a + b, 0) / parts.length);
  }
  if (total === null) return { status: "WARN", detail: `no scriptScore yet — script department scoring gate not run (threshold ${threshold}). Score it before upload.` };
  return total >= threshold
    ? { status: "OK", detail: `script score ${total} >= threshold ${threshold}` }
    : { status: "WARN", detail: `SCRIPT SCORE GATE: ${total} < threshold ${threshold} — rewrite hook/loops before upload (build continues, Jaggu decides)` };
}
// Same word-weight idea as engine/audio/voice.mjs estimateTimings.
function lineWeights(lines) {
  return lines.map((l) => String(l.narration).trim().split(/\s+/).filter(Boolean).reduce((sum, w) => {
    let wt = Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, "").length);
    if (/[।.!?]$/.test(w)) wt += 4; else if (/[,;:]$/.test(w)) wt += 2;
    return sum + wt;
  }, 0));
}
function captionChunks(text, start, end) {
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const chunks = [];
  for (let i = 0; i < words.length;) {
    let size = Math.min(4, words.length - i);
    if (words.length - i - size === 1) size += 1; // avoid orphan last word
    chunks.push(words.slice(i, i + size).join(" "));
    i += size;
  }
  const totalChars = chunks.reduce((a, c) => a + c.length, 0) || 1;
  let t = start;
  return chunks.map((c, i) => {
    const d = ((end - start) * c.length) / totalChars;
    const chunk = { start: round3(t), end: round3(i === chunks.length - 1 ? end : t + d), text: c };
    t += d;
    return chunk;
  });
}

function build(args) {
  const projectArg = args.find((a) => !a.startsWith("--") && a !== flag(args, "--fps") && a !== flag(args, "--scale"));
  if (!projectArg) throw new Error("usage: pipeline.mjs build <projectDir> [--fps N] [--scale 0.5] [--skip-voice] [--skip-render] [--force-voice]");
  const projectDir = resolve(projectArg);
  const scriptPath = join(projectDir, "shooting-script.json");
  if (!existsSync(scriptPath)) throw new Error(`no shooting-script.json in ${projectDir} — run init first`);
  const s = readJson(scriptPath);
  for (const d of ["assets", "qc", "pack", "audio"]) mkdirSync(join(projectDir, d), { recursive: true });

  const stages = []; // {name, status: OK|WARN|FAILED|SKIPPED, detail, ms}
  const stage = (name, status, detail, ms = 0) => {
    stages.push({ name, status, detail, ms });
    console.log(`[${status.padEnd(7)}] ${name}${ms ? ` (${(ms / 1000).toFixed(1)}s)` : ""} — ${detail}`);
  };

  // 0. validate + score gate
  const { errs, warns } = validateScript(s);
  if (errs.length) { stage("validate shooting-script", "FAILED", errs.join("; ")); return finish(projectDir, s, stages, 1); }
  stage("validate shooting-script", warns.length ? "WARN" : "OK",
    `${s.lines.length} lines, channel=${s.channel}, niche=${s.niche}${warns.length ? "; " + warns.join("; ") : ""}`);
  const gate = scriptScoreGate(s);
  stage("script score gate", gate.status, gate.detail);

  // brand/template: live files win over init snapshot
  let brand = s.brand ?? {}, template = s.template ?? {};
  try { brand = { ...brandSnapshot(readJson(join(P.channels, s.channel, "brand.json"))), ...{} }; } catch { /* snapshot fallback */ }
  try { template = templateSnapshot(readJson(join(P.templates, s.niche, "template.json"))); } catch { /* snapshot fallback */ }

  // 1. voice
  const voiceRel = s.voice?.file ?? "audio/voice.mp3";
  const voiceAbs = isAbsolute(voiceRel) ? voiceRel : join(projectDir, voiceRel);
  const narration = s.lines.map((l) => l.narration.trim()).join(" ");
  let voiceDur = null;
  if (args.includes("--skip-voice")) {
    voiceDur = existsSync(voiceAbs) ? probeDuration(voiceAbs) : null;
    stage("voice (TTS)", "SKIPPED", `--skip-voice${voiceDur ? `; existing ${voiceRel} is ${voiceDur.toFixed(2)}s` : "; no voice file — timing from durationHint"}`);
  } else if (existsSync(voiceAbs) && !args.includes("--force-voice")) {
    voiceDur = probeDuration(voiceAbs);
    stage("voice (TTS)", voiceDur ? "OK" : "WARN", `reusing existing ${voiceRel}${voiceDur ? ` (${voiceDur.toFixed(2)}s)` : " (duration probe failed)"} — --force-voice to re-synthesize`);
  } else if (!existsSync(P.voice)) {
    stage("voice (TTS)", "FAILED", `voice tool missing: ${P.voice} — timing falls back to durationHint, render will have no narration`);
  } else {
    const scriptTxt = join(projectDir, "audio/script.txt");
    writeFileSync(scriptTxt, narration + "\n");
    const lang = s.voice?.lang ?? (brand.voice?.lang ?? "hi").split("-")[0];
    const vArgs = [P.voice, scriptTxt, voiceAbs, "--lang", lang];
    if (s.voice?.speed) vArgs.push("--speed", String(s.voice.speed));
    const r = run("node", vArgs, { timeout: 300000 });
    voiceDur = r.ok && existsSync(voiceAbs) ? probeDuration(voiceAbs) : null;
    stage("voice (TTS)", voiceDur ? "OK" : "FAILED",
      voiceDur ? `${voiceRel} ${voiceDur.toFixed(2)}s, lang=${lang}, word timings: ${voiceRel}.words.json`
               : `voice.mjs failed (exit ${r.status}): ${tail(r.out, 500)} — timing falls back to durationHint`, r.ms);
  }

  // 2. timings -> scenes/captions/audio -> project.json
  const weights = lineWeights(s.lines);
  const hintTotal = s.lines.reduce((a, l) => a + (l.durationHint ?? 0), 0);
  const speechDur = voiceDur ?? (hintTotal > 0 ? hintTotal : s.lines.length * 3);
  const timingSource = voiceDur ? "voice duration distributed by narration word weight"
    : hintTotal > 0 ? "durationHint sum (no voice)" : "3s/line default (no voice, no hints)";
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
  const scenes = [], captions = [], sfxCues = [], missingImages = [];
  let t = 0;
  s.lines.forEach((l, i) => {
    const dur = voiceDur || !l.durationHint ? (speechDur * weights[i]) / totalWeight : l.durationHint;
    const start = round3(t), end = round3(t + dur);
    t += dur;
    const scene = { start, end };
    if (l.image) {
      const src = isAbsolute(l.image) ? l.image : join(projectDir, l.image);
      if (existsSync(src)) {
        if (isAbsolute(l.image)) { // copy in so project is self-contained
          const dest = join(projectDir, "assets", basename(l.image));
          if (resolve(src) !== resolve(dest)) copyFileSync(src, dest);
          scene.image = `assets/${basename(l.image)}`;
        } else scene.image = l.image;
      } else missingImages.push(`line ${l.n}: ${l.image}`);
    } else missingImages.push(`line ${l.n}: (no image field, visualType=${l.visualType})`);
    for (const k of ["headline", "sub", "label", "stat", "statLabel", "stamp"]) if (l[k]) scene[k] = l[k];
    scene.zoom = ZOOMS.includes(l.zoom) ? l.zoom : ZOOMS[i % ZOOMS.length];
    scenes.push(scene);
    captions.push(...captionChunks(l.caption, start, end));
    for (const raw of [].concat(l.sfx ?? [])) {
      const type = SFX_ALIAS[raw] ?? raw;
      if (existsSync(join(P.sfxDir, `${type}.wav`))) sfxCues.push({ t: round3(start + 0.1), type });
      else stage(`sfx cue line ${l.n}`, "WARN", `"${raw}" -> assets/sfx/${type}.wav not found, cue dropped`);
    }
  });
  const duration = round2(speechDur + 0.5); // outro tail
  if (scenes.length) scenes[scenes.length - 1].end = duration;

  // BGM: explicit path wins, else first music file; copy into project.
  let bgmRel = null;
  const bgmSrc = s.bgm ? (isAbsolute(s.bgm) ? s.bgm : join(projectDir, s.bgm))
    : (listFiles(P.musicDir, /\.(wav|mp3|m4a)$/)[0] ? join(P.musicDir, listFiles(P.musicDir, /\.(wav|mp3|m4a)$/)[0]) : null);
  if (bgmSrc && existsSync(bgmSrc)) {
    bgmRel = `audio/${basename(bgmSrc)}`;
    if (resolve(bgmSrc) !== join(projectDir, bgmRel)) copyFileSync(bgmSrc, join(projectDir, bgmRel));
  }
  const fmt = s.format ?? {};
  const project = {
    title: s.title, niche: s.niche, channel: s.channel,
    topic: s.topic ?? s.title, subject: s.subject ?? s.topic ?? s.title,
    hook: s.hook ?? s.lines[0]?.caption ?? s.title,
    width: fmt.width ?? 720, height: fmt.height ?? 1280, fps: fmt.fps ?? 30,
    duration, scenes, captions,
    audio: {
      ...(existsSync(voiceAbs) ? { voice: voiceRel } : {}),
      ...(bgmRel ? { bgm: bgmRel } : {}),
      sfx: sfxCues,
    },
    // Brand/template pass-through: engine template ignores unknown fields
    // today; thumbnail/upload tools + future template consume these.
    brand: { colors: brand.colors, captionStyle: brand.captionStyle, fonts: brand.fonts, watermark: brand.watermark },
    colorGrade: template.colorGrade?.cssFilter ?? template.colorGrade ?? brand.colorGrade ?? null,
    captionStyle: template.captionStyle ?? brand.captionStyle ?? null,
    headlineStyle: template.headlineStyle ?? brand.headlineStyle ?? null,
    series: s.series ?? null, centralQuestion: s.centralQuestion ?? null,
  };
  writeFileSync(join(projectDir, "project.json"), JSON.stringify(project, null, 2) + "\n");
  stage("scene builder (project.json)", missingImages.length ? "WARN" : "OK",
    `${scenes.length} scenes, ${captions.length} caption chunks, ${sfxCues.length} SFX cues, duration ${duration}s (${timingSource}); bgm=${bgmRel ?? "NONE"}` +
    (missingImages.length ? `; MISSING STILLS (scene renders without image — visual agent must supply): ${missingImages.join(", ")}` : ""));

  // 3. render (+ mix inside engine make)
  const outMp4 = join(projectDir, "out.mp4");
  let rendered = false;
  if (args.includes("--skip-render")) {
    stage("render (engine make + mix)", "SKIPPED", "--skip-render");
  } else if (!existsSync(P.engineBin)) {
    stage("render (engine make + mix)", "FAILED", `engine CLI missing: ${P.engineBin}`);
  } else {
    const rArgs = [P.engineBin, "make", projectDir, "--out", outMp4];
    if (flag(args, "--fps")) rArgs.push("--fps", flag(args, "--fps"));
    if (flag(args, "--scale")) rArgs.push("--scale", flag(args, "--scale"));
    const r = run("node", rArgs);
    rendered = r.ok && existsSync(outMp4);
    stage("render (engine make + mix)", rendered ? "OK" : "FAILED",
      rendered ? `out.mp4 (${probeDuration(outMp4)?.toFixed(2) ?? "?"}s) — silent render + mix.mjs (-14 LUFS, ducked BGM, SFX) inside engine make`
               : `studio make failed (exit ${r.status}): ${tail(r.out)}`, r.ms);
  }

  // 4. QC
  if (rendered && existsSync(P.qc)) {
    const r = run("node", [P.qc, outMp4, "--out", join(projectDir, "qc")]);
    let summary = "";
    const qcReport = join(projectDir, "qc/qc-report.md");
    if (existsSync(qcReport)) {
      const txt = readFileSync(qcReport, "utf8");
      const count = (w) => (txt.match(new RegExp(`^- ${w}:`, "gm")) ?? []).length;
      summary = `PASS ${count("PASS")} / WARN ${count("WARN")} / FAIL ${count("FAIL")} — qc/qc-report.md + qc/frames/`;
    }
    stage("QC", r.ok ? "OK" : "FAILED", r.ok ? summary || tail(r.out, 400) : `qc.mjs failed (exit ${r.status}): ${tail(r.out, 500)}`, r.ms);
  } else {
    stage("QC", "SKIPPED", rendered ? `qc tool missing: ${P.qc}` : "no rendered video to QC");
  }

  // 5. thumbnails
  if (existsSync(P.thumbGen)) {
    const firstImage = scenes.find((sc) => sc.image)?.image;
    const tArgs = [P.thumbGen, join(projectDir, "project.json"), join(projectDir, "pack/thumbnails")];
    if (firstImage) tArgs.push("--image", join(projectDir, firstImage));
    const r = run("node", tArgs);
    const thumbs = listFiles(join(projectDir, "pack/thumbnails"), /\.jpe?g$/);
    stage("thumbnails", r.ok && thumbs.length ? "OK" : "FAILED",
      r.ok && thumbs.length ? `pack/thumbnails/: ${thumbs.join(", ")}` : `thumbnail-generator failed (exit ${r.status}): ${tail(r.out, 500)}`, r.ms);
  } else stage("thumbnails", "FAILED", `thumbnail generator missing: ${P.thumbGen}`);

  // 6. upload pack (factory) — writes <projectDir>/upload-pack.md
  if (existsSync(P.uploadPack)) {
    const r = run("node", [P.uploadPack, s.channel, projectDir]);
    const packMd = join(projectDir, "upload-pack.md");
    if (r.ok && existsSync(packMd)) copyFileSync(packMd, join(projectDir, "pack/upload-pack.md"));
    stage("upload pack (factory)", r.ok ? "OK" : "FAILED",
      r.ok ? "upload-pack.md + pack/upload-pack.md (titles/description/hashtags/pinned comment/thumbnail brief/AI-disclosure + license checklists) — DRAFT, Jaggu approves, manual upload"
           : `factory/upload-pack.mjs failed (exit ${r.status}): ${tail(r.out, 500)}`, r.ms);
  } else stage("upload pack (factory)", "FAILED", `upload-pack tool missing: ${P.uploadPack}`);

  // 7. performance stub (inside project — factory files are never edited)
  const today = new Date().toISOString().slice(0, 10);
  writeFileSync(join(projectDir, "pack/performance-stub.md"), `# Performance stub — ${s.title}
Channel: ${s.channel} · Niche: ${s.niche} · Built: ${today}

Upload ke BAAD ye row \`studio/factory/performance-log.md\` mein paste karo
(pipeline factory files edit nahi karta), phir 24h aur 7d par numbers bharo:

| Date | Channel | Video (title + link) | Views 24h | Views 7d | CTR % | Avg retention % | Hook note (pehle 2s mein kya tha) | Lesson |
|---|---|---|---|---|---|---|---|---|
| ${today} | ${s.channel} | ${s.title} + <youtube-link> |  |  |  |  | ${project.hook} |  |

Feedback loop: retention < 50% -> agla hook tez; CTR low + retention achha ->
thumbnail/title badlo; topic 3x chala -> series banao aur
\`studio/systems/topic-bank.md\` + \`channels/${s.channel}/topics.md\` mein
usi type ke 3 topic jodo. Weekly review: factory/performance-log.md checklist.
`);
  stage("performance stub", "OK", "pack/performance-stub.md (paste into factory/performance-log.md after upload; feedback -> topic bank)");

  return finish(projectDir, s, stages, args.includes("--skip-render") || rendered ? 0 : 1);
}

function finish(projectDir, s, stages, exitCode) {
  const icon = { OK: "✅", WARN: "⚠️", FAILED: "❌", SKIPPED: "⏭️" };
  const report = `# Pipeline report — ${s.title ?? basename(projectDir)}
Project: \`${projectDir}\` · Channel: ${s.channel ?? "?"} · Niche: ${s.niche ?? "?"} · ${new Date().toISOString()}

| Stage | Status | Time | Detail |
|---|---|---|---|
${stages.map((st) => `| ${st.name} | ${icon[st.status]} ${st.status} | ${st.ms ? (st.ms / 1000).toFixed(1) + "s" : "—"} | ${st.detail.replaceAll("|", "\\|")} |`).join("\n")}

## Outputs
- \`project.json\` — engine project (scenes/captions/audio) built from shooting-script.json
- \`audio/voice.mp3\` + \`audio/voice.mp3.words.json\` — narration + estimated word timings
- \`out.mp4\` — final render (engine make = silent render + mix.mjs -14 LUFS)
- \`qc/qc-report.md\` + \`qc/frames/\` — QC (loudness/black/silence/frames)
- \`pack/thumbnails/\` — 3 thumbnail variants · \`pack/upload-pack.md\` — upload pack (DRAFT)
- \`pack/performance-stub.md\` — paste into factory/performance-log.md after upload

## Human gates (pipeline never does these)
1. Jaggu approves video + upload pack before any upload (manual upload first).
2. YouTube AI/altered-content disclosure ON when AI visuals/voice used (see pack checklist).
3. License log entry for every asset (studio/assets/LICENSE-LOG.md).
4. After upload: performance row + 24h/7d numbers -> lessons feed topic bank.
`;
  writeFileSync(join(projectDir, "pipeline-report.md"), report);
  console.log(`\nReport: ${join(projectDir, "pipeline-report.md")}`);
  const failed = stages.filter((st) => st.status === "FAILED").map((st) => st.name);
  console.log(failed.length ? `Build finished with FAILED stages: ${failed.join(", ")}` : "Build finished: no failed stages.");
  return exitCode;
}

// ------------------------------------------------------------------- main
const [cmd, ...rest] = process.argv.slice(2);
try {
  if (cmd === "doctor") process.exit(doctor());
  else if (cmd === "init") init(rest);
  else if (cmd === "build") process.exit(build(rest));
  else {
    console.log(`Jaggu Studio pipeline

  node pipeline.mjs doctor
  node pipeline.mjs init <channelSlug> <projectName> [--niche <niche>] [--force]
  node pipeline.mjs build <projectDir> [--fps N] [--scale 0.5] [--skip-voice] [--skip-render] [--force-voice]

Channels: ${listDirs(P.channels).join(", ")}
Niches:   ${listDirs(P.templates).join(", ")}
Wiring:   studio/docs/WIRING.md`);
    process.exit(cmd ? 2 : 0);
  }
} catch (err) {
  console.error(`pipeline: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
}
