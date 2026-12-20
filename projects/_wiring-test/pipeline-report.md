# Pipeline report — Wiring test — machli
Project: `/home/hatch/workspace/studio/projects/_wiring-test` · Channel: 01-hindi-facts · Niche: documentary-scrapbook · 2026-12-20T16:28:40.503Z

| Stage | Status | Time | Detail |
|---|---|---|---|
| validate shooting-script | ✅ OK | — | 2 lines, channel=01-hindi-facts, niche=documentary-scrapbook |
| script score gate | ✅ OK | — | script score 81 >= threshold 70 |
| voice (TTS) | ✅ OK | 7.6s | audio/voice.mp3 6.24s, lang=hi, word timings: audio/voice.mp3.words.json |
| scene builder (project.json) | ✅ OK | — | 2 scenes, 5 caption chunks, 4 SFX cues, duration 6.74s (voice duration distributed by narration word weight); bgm=audio/documentary-bed-35s.wav |
| render (engine make + mix) | ✅ OK | 80.2s | out.mp4 (6.73s) — silent render + mix.mjs (-14 LUFS, ducked BGM, SFX) inside engine make |
| QC | ✅ OK | 6.5s | PASS 9 / WARN 1 / FAIL 0 — qc/qc-report.md + qc/frames/ |
| thumbnails | ✅ OK | 4.4s | pack/thumbnails/: thumb-1-bigtext.jpg, thumb-2-object-right.jpg, thumb-3-stamp.jpg |
| upload pack (factory) | ✅ OK | 0.5s | upload-pack.md + pack/upload-pack.md (titles/description/hashtags/pinned comment/thumbnail brief/AI-disclosure + license checklists) — DRAFT, Jaggu approves, manual upload |
| performance stub | ✅ OK | — | pack/performance-stub.md (paste into factory/performance-log.md after upload; feedback -> topic bank) |

## Outputs
- `project.json` — engine project (scenes/captions/audio) built from shooting-script.json
- `audio/voice.mp3` + `audio/voice.mp3.words.json` — narration + estimated word timings
- `out.mp4` — final render (engine make = silent render + mix.mjs -14 LUFS)
- `qc/qc-report.md` + `qc/frames/` — QC (loudness/black/silence/frames)
- `pack/thumbnails/` — 3 thumbnail variants · `pack/upload-pack.md` — upload pack (DRAFT)
- `pack/performance-stub.md` — paste into factory/performance-log.md after upload

## Human gates (pipeline never does these)
1. Jaggu approves video + upload pack before any upload (manual upload first).
2. YouTube AI/altered-content disclosure ON when AI visuals/voice used (see pack checklist).
3. License log entry for every asset (studio/assets/LICENSE-LOG.md).
4. After upload: performance row + 24h/7d numbers -> lessons feed topic bank.
