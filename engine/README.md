# Jaggu Studio Engine

Deterministic HTML + GSAP → MP4 renderer. Jaggu bolta hai "aaj ka video
banao", studio departments `project.json` likhte hain, ye engine usko final
MP4 mein badal deta hai — captions, motion graphics, stamp, HUD, transitions,
color grade, grain, sab automatic. Koi editor nahi khulta.

## Quick start

```bash
cd ~/workspace/studio/engine
npm install          # gsap + puppeteer-core + typescript
npm run build        # tsc -> dist/
cp node_modules/gsap/dist/gsap.min.js assets/   # vendor GSAP (no CDN at render)

./bin/studio doctor
./bin/studio make examples/demo --out examples/demo.mp4
```

## Commands

```
studio make <projectDir> [--out file.mp4] [--fps N] [--scale 0.5]
studio doctor
studio help
```

- `make` renders frames → `<out>.silent.mp4`, then mixes audio: if
  `engine/audio/mix.mjs` exists it is called as
  `node engine/audio/mix.mjs <projectDir> <silent.mp4> <out.mp4>`
  (voice upfront, BGM ducked, SFX cues, ~-14 LUFS); otherwise a fallback
  FFmpeg mux (voice + quiet BGM, SFX ignored, silent track if no audio).
- Draft renders: `--fps 15 --scale 0.5` (quarter pixels, half frames).
- Final Shorts: project defaults 720×1280 @ 30fps. For 1080×1920 set
  `width/height` in project.json (template is resolution-agnostic, sizes are
  authored at 720×1280 and scale with the stage transform only via `--scale`;
  authoring at 1080 wide makes type relatively smaller — prefer 720×1280 and
  let YouTube upscale, or bump font sizes in the template).

## Project format (fixed interface)

A project folder contains `project.json`. All paths are relative to the
project folder.

```json
{
  "title": "Video title",
  "width": 720, "height": 1280, "fps": 30, "duration": 35,
  "scenes": [
    { "start": 0, "end": 5, "image": "assets/shot1.jpg",
      "headline": "BIG TEXT", "sub": "small supporting line",
      "label": "optional chip label", "stat": "1,200+", "statLabel": "optional",
      "stamp": "optional stamp text", "zoom": "in" }
  ],
  "captions": [ { "start": 0.2, "end": 4.8, "text": "words here" } ],
  "audio": {
    "voice": "assets/voice.mp3",
    "bgm": "assets/bgm.wav",
    "sfx": [ { "t": 5.0, "type": "whoosh" } ]
  }
}
```

- `scene.zoom`: `in | out | pan-left | pan-right` (Ken Burns).
- `scene.stat`: first number counts up in a HUD frame; prefix/suffix/decimals
  preserved (`98%`, `₹1,200`, `3.5x` all work).
- Captions: engine splits `text` into words and highlights the current word
  with length-weighted proportional timing inside the caption window. For
  exact word sync, feed Whisper word timestamps as one caption per phrase.
- `audio.sfx[].type`: `whoosh | thud | pop | tick | sparkle | riser`
  (resolved by the audio dept from `~/workspace/studio/assets/sfx/`).

## How it renders (deterministic)

1. `src/composition.ts` fills `templates/shorts.html` with the project data,
   absolutised image `file://` URLs and the vendored GSAP file. **No network
   at render time.**
2. The page builds a **paused GSAP timeline** and exposes `window.__seek(t)`.
   Captions, counters, HUD timecode, progress bar and film grain are pure
   functions of `t`. There are no CSS animations, no `requestAnimationFrame`
   clocks, no `Date.now()` in the composition.
3. `src/renderer.ts` launches headless Chrome (Puppeteer cache, preferring
   `chrome-headless-shell`; override with `CHROME_PATH`), then for each frame:
   `__seek(i/fps)` → JPEG q90 screenshot (~50ms/frame uncontended; PNG was 3x slower) → piped straight into FFmpeg
   (`image2pipe`, libx264, yuv420p, CRF 18). Same input ⇒ same frames,
   re-render safe, frame-accurate cuts.
4. Audio dept mixes voice/BGM/SFX onto the silent video.

Motion presets (headline slam, stamp, label + leader line, HUD counter,
zoom-punch / whoosh-cut transitions, word captions, top banner, grain +
vignette, house color grade) are catalogued in `presets/motion.json` and
implemented in the template. They trigger purely from `project.json` fields.

## HyperFrames status (honest)

Tested 2026-12-20: `npx -y hyperframes doctor` → **HyperFrames v0.10.57
installs and runs** on this machine (Node 24 ✓, FFmpeg 8.1 ✓, 4 CPU ✓).
Doctor failures: only ~0.6 GB RAM free of 7.8 GB, `/tmp` frames cache has
0.5 GB free, and Chrome install is refused from the group-writable
`~/.cache` (workaround verified: `HYPERFRAMES_CACHE_DIR` pointing at a
private dir makes the Chrome check pass, but it then downloads its own
chrome-headless-shell ~158).

Decision: the engine ships its **own deterministic renderer** (above) behind
the exact same contract HyperFrames uses — HTML composition + paused GSAP
timeline + `seek(t)` per frame. Reasons: uses the already-cached Puppeteer
Chrome (no extra download), no RAM/tmp-cache surprises on this 4-core/8 GB
no-GPU box, and full control over captions/HUD/stamp presets. If we later
want HyperFrames (registry blocks, cloud/Lambda render, its caption/TTS
tooling), `templates/shorts.html` + `project.json` port over without changing
the studio interface — only `src/renderer.ts` would be swapped.

## Three.js scenes (future)

A scene without `image` renders an empty `.three-slot` div. A 3D department
mounts a Three.js `<canvas>` there (GLB model + HDRI from
`~/workspace/studio/assets/{models,hdri}`), drives its camera from the same
clock, and registers `window.__threeSeek(t)` — `__seek` already calls it
every frame. Render the canvas with `preserveDrawingBuffer: true` (or render
synchronously inside `__threeSeek`) so screenshots capture the frame.
Software WebGL (SwiftShader, `--disable-gpu`) will be slow: keep 3D scenes
short, low-poly, and draft at `--scale 0.5`.

## Layout

```
engine/
  bin/studio            CLI (executable)
  src/                  types.ts (project format), composition.ts,
                        renderer.ts, cli.ts
  templates/shorts.html 720x1280 composition + all motion presets
  presets/motion.json   preset catalogue
  assets/gsap.min.js    vendored GSAP 3.15.1 (no CDN)
  audio/                audio dept (mix.mjs, voice, sfx/bgm generators)
  qc/                   QC dept
  examples/demo/        demo project + demo.mp4 proof render
../assets/              shared library: models/ hdri/ textures/ sfx/ music/
                        fonts/ + LICENSE-LOG.md (log every asset!)
../projects/            real videos, one folder per video
```

## Limitations

- No GPU, 4 CPU, 8 GB RAM (often <1 GB free while other agents work):
  720×1280@30 renders are minutes, not seconds. Use `--fps 15 --scale 0.5`
  drafts for timing checks; render finals once, overnight if long.
- Still-image scenes only today (Ken Burns). Video clips / Three.js need the
  canvas slot above or an FFmpeg pre-composite step.
- Caption word timing is proportional, not speech-aligned, until Whisper
  word timestamps are fed in.
- Fonts are system Noto Sans (+ Devanagari). Brand fonts live in
  `../assets/fonts/`; wire via `@font-face` in the template when chosen.
