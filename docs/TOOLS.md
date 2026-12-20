# Tools Evaluation — Jaggu Studio (2026-12-20)

Machine checked live: 4 CPU, 8GB RAM (614MB free at check time), no GPU, Node v24.22.1,
Python 3.12.3, FFmpeg present, Pillow 10.2 + numpy/pandas/matplotlib present,
**no** cv2, **no** librosa, **no** sharp/canvas, **no** standalone Chrome/Chromium,
pip is PEP-668 externally-managed (`pip install --user` blocked without `--break-system-packages`).

| Tool | Purpose in studio | Weight on this machine | Verdict |
|---|---|---|---|
| HyperFrames (+GSAP) | HTML+GSAP → deterministic frame-by-frame MP4; core renderer | npm package + headless browser it drives; moderate CPU per frame | **Integrate now** (core engine agent owns it). Note: no HyperFrames skill exists in Muse skill catalog (searched 2026-12-20) — engine docs are the source of truth, don't invent skill APIs. |
| whisper.cpp | Word-level caption timestamps from voiceover, CPU-friendly C++ | Binary ~few MB; models: tiny 75MB / base 142MB / small 466MB | **Optional, recommended next** — build once, use `base` (Hindi needs ≥base; small better but slower on 4 CPU). Not installed now to avoid competing with parallel engine work. |
| faster-whisper | Same, Python/CTranslate2, faster CPU int8 | pip pkg + model download; needs venv (PEP-668) | **Optional** — pick ONE of whisper.cpp/faster-whisper. faster-whisper easier from Python, whisper.cpp fewer deps. |
| rembg | Background removal for thumbnails/product cutouts | Pulls onnxruntime + u2net model ~170MB; heavy-ish, CPU slow per image | **Optional/heavy** — only when thumbnail cutouts become daily need. Pillow + AI-generated images cover now. |
| Lottie (lottie-web) | Vector animations (icons, loaders, kids/quiz pops) in HTML scenes | Vendored: `assets/js/lottie.min.js` 306KB, MIT | **Integrated now** ✅ (no CDN at render time) |
| Manim | Math/science animated diagrams (tech/finance) | pip + LaTeX + cairo/pango system deps, GB-scale, slow renders | **Skip for now** — Chart.js/D3/GSAP cover 95% of explainer needs at 1% weight. Revisit only for a maths channel. |
| Piper TTS | Offline Hindi voiceover, fast CPU | Binary ~15MB + voice model 60-100MB per voice | **Optional, recommended** for draft voice; check Hindi voice quality (hi_IN voices exist but robotic vs cloud TTS). Final voice quality bar is high — A/B before committing. |
| Kokoro TTS | Higher-quality offline TTS | ~350MB model + torch/onnx deps, heavier | **Optional/heavy** — Hindi support limited; Piper first, Kokoro only if Piper quality fails and Hindi voice verified. |
| yt-dlp | Download **own/reference** material only (apni purani video, licensed reference) | Standalone zipapp 3.0MB at `systems/bin/yt-dlp` v2026.12.12, tested `--version` ✅ | **Integrated now** ✅ — pip blocked (PEP-668) so standalone binary used; never for others' copyrighted content. |
| OpenCV (cv2) | Frame QC, face/object detection, scene-cut detection | pip wheel ~90MB + deps; not installed | **Optional** — QC agent may want it; install in venv when QC needs detection, not before. |
| librosa | Beat detection, audio analysis for auto-cut-on-beat | Pulls numba/scipy stack, heavy; not installed (scipy already present) | **Skip for now** — FFmpeg astats + numpy cover loudness/silence; beat-sync is polish, not pipeline. |
| Chart.js | Animated finance/tech charts in HTML scenes | Vendored `assets/js/chart.umd.min.js` 206KB, MIT | **Integrated now** ✅ |
| D3 | Custom data-viz, map routes, force diagrams | Vendored `assets/js/d3.min.js` 280KB, ISC | **Integrated now** ✅ |
| Leaflet | Animated history/travel maps, route draw-on | Vendored `assets/js/leaflet.js` 148KB + `leaflet.css`, BSD-2 | **Integrated now** ✅ — note: map tiles need network at render or pre-cached tiles; for offline render, screenshot tiles once / use D3 with local GeoJSON. |

## Already on machine, use freely
FFmpeg (encode/grade/mix), Pillow (thumbnails — `systems/thumbnail-generator.mjs` uses it
since sharp/canvas/Chrome are absent), numpy/scipy/matplotlib/pandas (audio synth, charts as PNG fallback).

## Vendored JS (no CDN at render time)
`assets/js/`: chart.umd.min.js (Chart.js 4.4.7), lottie.min.js (5.12.2),
leaflet.js+css (1.9.4), d3.min.js (7.9.0). Licenses in `assets/LICENSE-LOG.md`.
Scene HTML loads these via relative path, e.g. `<script src="../../assets/js/chart.umd.min.js"></script>`.
