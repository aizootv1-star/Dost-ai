# WIRING — Jaggu Studio, one connected pipeline

"aaj ka video banao" se upload pack tak ka poora flow, har stage apni concrete
file/command ke saath. Orchestrator: `studio/pipeline/pipeline.mjs`.
Contract jo sab departments ko jodta hai: **`shooting-script.json`**
(schema: `pipeline/shooting-script.schema.json`, example:
`pipeline/example-shooting-script.json` — climbing perch).

Legend: 🤖 automatic (code) · 🧠 agent judgment (Muse) · 👤 Jaggu approval

## Diagram

```mermaid
flowchart TD
    A["1. Topic bank<br/>systems/topic-bank.md<br/>channels/&lt;slug&gt;/topics.md"] -->|🧠 pick idea| B
    B["2. Research dossier<br/>projects/&lt;name&gt;/research-script.md<br/>fact table: verified vs myth"] -->|🧠| C
    C["3. Script department<br/>engine/script-department/<br/>NETFLIX-DOC + SERIAL-CRAFT +<br/>DOPAMINE-LOOP + RUBRIC"] -->|🧠 write + score| D
    D{"4. Score gate<br/>scriptScore.total &gt;= threshold (70)?"} -->|no: 🧠 rewrite| C
    D -->|yes / warn-only in build| E
    E["5. shooting-script.json<br/>lines[]: narration Devanagari,<br/>caption Roman, shot, visualType,<br/>headline/stat/stamp/sfx"] --> F
    F["6. Voice + word timings 🤖<br/>engine/audio/voice.mjs --lang hi<br/>audio/voice.mp3 + .words.json"] --> G
    E -->|visualType per line| V
    V["7. Scene builders 🧠/🤖<br/>3d: Three.js/GLB · ai-image: generated still<br/>motion-graphic: HTML/GSAP · map: Leaflet<br/>chart: Chart.js/d3 · document: scrapbook card<br/>stills land in projects/&lt;name&gt;/assets/"] --> G
    G["8. Scene builder 🤖 pipeline.mjs<br/>voice duration / word weight = scene timings<br/>Roman captions chunked, SFX at scene starts,<br/>brand colors + template grade -> project.json"] --> H
    H["9. Render + mix 🤖<br/>engine/bin/studio make<br/>HTML+GSAP seek(t) headless Chrome frames<br/>-> silent mp4 -> engine/audio/mix.mjs<br/>ducked BGM + SFX + -14 LUFS"] --> I
    I["10. QC 🤖 + 🧠<br/>engine/qc/qc.mjs: loudness/peak/black/<br/>silence/frames; agent eyeballs frames,<br/>sync + license check"] -->|fail: fix + rebuild| E
    I -->|pass| J
    J["11. Pack 🤖<br/>systems/thumbnail-generator.mjs (3 variants)<br/>factory/upload-pack.mjs (titles/description/<br/>hashtags/pinned comment/checklists)"] --> K
    K{"12. 👤 Jaggu approves<br/>video + pack + AI disclosure"} -->|no| E
    K -->|yes: manual upload| L
    L["13. Performance log 🧠<br/>pack/performance-stub.md -><br/>factory/performance-log.md<br/>24h + 7d numbers"] -->|lessons| A
```

ASCII (same flow, terminal-friendly):

```
topic-bank ─🧠─> research dossier ─🧠─> script dept (Netflix doc + serial
   ^                                        cliffhanger + dopamine loops)
   |                                              │ score gate (RUBRIC)
   |                                              v
   |                                     shooting-script.json
   |                                       │              │
   |                            voice.mjs 🤖│              │🧠 visualType
   |                                       v              v
   |                              voice.mp3+timings   scene builders
   |                                       │        (3D/AI-img/motion/
   |                                       v         map/chart/document)
   |                              pipeline scene builder 🤖 -> project.json
   |                                       v
   |                              studio make 🤖 (GSAP frames -> mix -14 LUFS)
   |                                       v
   |                              QC 🤖🧠 ──fail──> fix shooting-script
   |                                       v pass
   └─ lessons ─ performance log <─ upload <👤─ pack 🤖 (thumbs + upload-pack)
```

## Commands (the whole factory in 3 lines)

```bash
cd ~/workspace/studio
node pipeline/pipeline.mjs doctor                                   # wiring status
node pipeline/pipeline.mjs init 01-hindi-facts machli               # skeleton from brand+template
# 🧠 fill projects/machli/shooting-script.json lines[] + drop stills in assets/
node pipeline/pipeline.mjs build projects/machli                    # voice->render->QC->pack
node pipeline/pipeline.mjs build projects/machli --fps 15 --scale 0.5   # fast draft
```

`build` flags: `--fps N` / `--scale 0.5` draft render · `--skip-voice` ·
`--force-voice` re-synthesize · `--skip-render` everything except render/QC.
Exit 0 = rendered (or skipped by flag); any stage can FAIL/WARN in
`projects/<name>/pipeline-report.md` without killing the rest — success is
never faked.

Channel → default niche (override with `init --niche <niche>`):
`01-hindi-facts`→`documentary-scrapbook` · `02-cinematic-concept`→
`cinematic-ai-concept` · `03-3d-explainer`→`3d-product-car` ·
`04-story-motivational`→`story-motivational`. All 12 niche templates under
`templates-niche/` are usable with any channel.

## Stage map

| # | Stage | Who | Concrete file / command | In → Out |
|---|---|---|---|---|
| 1 | Topic pick | 🧠 | `systems/topic-bank.md`, `channels/<slug>/topics.md` | idea → chosen topic+hook |
| 2 | Research dossier | 🧠 | `projects/<name>/research-script.md` (e.g. machli fact table) | topic → verified claims, myth flags, sources |
| 3 | Script writing | 🧠 | `engine/script-department/`: `NETFLIX-DOC.md`, `SERIAL-CRAFT.md` (cliffhanger/precap), `DOPAMINE-LOOP.md`, `FRAMEWORKS.md`, `HINDI-CRAFT.md`, `PROCESS.md` | dossier → narration lines + shot list |
| 4 | Scoring gate | 🧠 then 🤖 warn | `engine/script-department/RUBRIC.md` → `scriptScore` in shooting-script; `pipeline.mjs build` warns if `total < threshold` (default 70) | script → score; below gate = rewrite, build still runs |
| 5 | Shooting script | 🧠 | `projects/<name>/shooting-script.json` (schema `pipeline/shooting-script.schema.json`; skeleton via `pipeline.mjs init`) | script → machine contract |
| 6 | Voice + timings | 🤖 | `node engine/audio/voice.mjs audio/script.txt audio/voice.mp3 --lang hi` (called by build; emits `voice.mp3.words.json` estimated chunks) | Devanagari narration → mp3 + timings |
| 7 | Visuals per `visualType` | 🧠 (+🤖 tools) | `3d`: Three.js/GLB (`assets/models/`, `assets/hdri/`) · `ai-image`: image generation → `assets/*.webp` · `motion-graphic`: HTML/GSAP (`engine/templates/shorts.html`, `assets/js/lottie.min.js`) · `map`: `assets/js/leaflet.js` · `chart`: `assets/js/chart.umd.min.js`, `d3.min.js` · `document`: scrapbook card. Line's `image` field points at the still; missing still = build WARNs and scene renders without image | shot description → still/scene asset |
| 8 | Scene builder | 🤖 | `pipeline/pipeline.mjs build` (timings = voice duration distributed by narration word weight; Roman captions chunked 3–5 words; SFX cues at scene starts, names validated against `assets/sfx/*.wav`; BGM copied from `assets/music/`; brand colors/caption style + template `colorGrade` passed into project.json) | shooting-script + voice → `project.json` |
| 9 | Render + mix | 🤖 | `engine/bin/studio make <projectDir> [--fps N] [--scale 0.5]` — deterministic HTML+GSAP `seek(t)` frames in headless Chrome → silent mp4 → `engine/audio/mix.mjs` (voice upfront, BGM sidechain-ducked, SFX at cues, **-14 LUFS**, peak ≤ -1 dB). Mix is inside `make`; pipeline does not mix twice | project.json → `out.mp4` |
| 10 | QC | 🤖 + 🧠 | `node engine/qc/qc.mjs out.mp4 --out qc/` → `qc/qc-report.md` (streams, loudness, true peak, black frames, silence) + `qc/frames/frame-{10,30,50,70,90}.jpg`. Agent eyeballs frames for sync/look; license check against `assets/LICENSE-LOG.md` | out.mp4 → PASS/WARN/FAIL |
| 11 | Thumbnail + upload pack | 🤖 | `node systems/thumbnail-generator.mjs project.json pack/thumbnails --image <first still>` (3 variants) · `node factory/upload-pack.mjs <channelSlug> <projectDir>` (brand titleFormula/description/hashtags/pinned comment/thumbnail brief/AI-disclosure + license checklists) → `pack/upload-pack.md` | project.json + brand → pack/ |
| 12 | Approval + upload | 👤 | Jaggu watches `out.mp4`, approves pack, manual upload, AI disclosure ON when applicable. Nothing auto-uploads. Optional queue bookkeeping: `node factory/queue.mjs add <channel> <projectDir>` | pack → published video |
| 13 | Performance + feedback | 🧠 | build writes `pack/performance-stub.md`; after upload paste row into `factory/performance-log.md`, fill 24h/7d; lessons → topic bank + `channels/<slug>/topics.md` (series if a topic runs 3×) | numbers → next topics |

## Project folder layout (what build produces)

```
projects/<name>/
  shooting-script.json     🧠 the contract (init skeleton, agent fills)
  research-script.md       🧠 dossier (optional but expected for facts)
  assets/                  🧠 stills/GLB per line
  audio/voice.mp3 (+ .words.json, script.txt)   🤖
  audio/<bgm>.wav          🤖 copied from assets/music/
  project.json             🤖 engine project
  out.mp4 (+ out.silent.mp4)  🤖 final render
  qc/qc-report.md, qc/frames/ 🤖
  pack/thumbnails/  pack/upload-pack.md  pack/performance-stub.md  🤖
  upload-pack.md           🤖 (factory tool's own output path)
  pipeline-report.md       🤖 stage-by-stage result of last build
```

## Known seams (honest list)

- **Brand/template styling is pass-through today**: pipeline embeds brand
  colors/caption style + template color grade into `project.json`, but the
  engine template (`engine/templates/shorts.html`) does not consume them yet —
  look is currently the engine's built-in style. Wiring those fields into the
  template is an engine-core change.
- **Caption timings are estimates** (word-weight distribution, same method as
  `voice.mjs`); replace with Whisper word timestamps when available. Roman
  captions are chunked by pipeline; `voice.mp3.words.json` holds the
  Devanagari chunk estimate from the voice dept.
- **`musicCue` / `transition` are advisory** notes in the shooting script;
  mixer has one ducked BGM bed, engine motion is scene `zoom`. Per-cue music
  gain and real transitions are future engine work.
- **Render is slow** (headless Chrome frame capture, no GPU): wiring test
  rendered 6.7s at 360×640@15fps in ~80s. Use `--fps 15 --scale 0.5` drafts
  for iteration; full 720×1280@30 final renders should be queued
  (`factory/queue.mjs`) / run in background.
- **Script score gate warns, never blocks** — Jaggu/agent decide. Same for
  missing stills (scene renders without image) and unknown SFX (cue dropped).
- Pipeline never edits `channels/`, `factory/`, `systems/`, `templates-niche/`
  or engine core — it only calls their tools. Performance rows are stubs in
  the project pack for a human/agent to paste into the factory log.
