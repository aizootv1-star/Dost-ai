# Roadmap — built now vs later (2026-12-20)

## Built now (this expansion)
- 12 niche templates: `templates-niche/<niche>/` (template.json + README + project.example.json)
- Fonts (OFL): Hind (Devanagari), Tiro Devanagari Hindi, Anton, Archivo Black, Poppins → `assets/fonts/`
- Lucide icons (ISC): 10 SVGs → `assets/icons/`
- Vendored JS (no CDN): Chart.js, Lottie, Leaflet, D3 → `assets/js/`
- yt-dlp standalone 3MB → `systems/bin/yt-dlp` (own/reference material only)
- Systems: topic-bank (36 ideas), project-schema.json, render-queue convention + queue.json,
  thumbnail-generator.mjs (3 variants, Pillow, tested), upload-pack.mjs (tested),
  performance-log.md, cleanup.mjs (dry-run default, tested)

## Optional / heavy later (install commands + size)
Create a venv first — system pip is PEP-668 blocked:
```bash
python3 -m venv ~/workspace/studio/systems/.venv && source ~/workspace/studio/systems/.venv/bin/activate
```
| Item | Command | Size | When |
|---|---|---|---|
| faster-whisper + base model | `pip install faster-whisper` (model auto-downloads) | ~200MB pkg + 145MB model | Word-level captions automation (Phase 4). Hindi: `base` minimum, `small` (466MB) better. |
| whisper.cpp (alternative) | `git clone https://github.com/ggerganov/whisper.cpp && cmake -B build && cmake --build build -j4` + `bash models/download-ggml-model.sh base` | ~50MB build + 142MB model | If Python deps annoy; pure CPU, deterministic. Pick one whisper only. |
| Piper TTS + Hindi voice | release binary from github.com/rhasspy/piper + `hi_IN` voice from huggingface rhasspy/piper-voices | ~15MB + 60-100MB/voice | Draft/offline voiceover; A/B quality vs current voice before final use. |
| Kokoro TTS | `pip install kokoro` (+ model) | ~350MB+ | Only if Piper quality fails AND Hindi voice verified. |
| rembg | `pip install rembg onnxruntime` (u2net ~170MB auto) | ~400MB total | Daily thumbnail/product cutouts. CPU: seconds per image, fine for thumbnails, not video frames. |
| OpenCV | `pip install opencv-python-headless` | ~90MB | QC face/scene detection, auto-crop. Headless variant only. |
| librosa | `pip install librosa` | ~300MB w/ numba | Beat-synced cuts. Low priority. |
| Manim | `pip install manim` + `apt install texlive-latex-base` (sudo) | 1GB+ | Maths channel only. Chart.js/D3 cover current niches. |
| sharp (Node) | `npm i sharp` in engine | ~30MB | Faster thumbnails than Pillow spawn; thumbnail script auto-prefers Pillow today — switch when engine adds sharp anyway. |

## Asset library growth (Three.js GLB)
- Priority GLBs: car/SUV, truck, road props, trees (Lantana!), house, train. Sources with
  clear licenses only (Khronos sample models, Poly Haven CC0, Quaternius CC0) — har asset
  `assets/LICENSE-LOG.md` mein entry ke bina use nahi hoga.
- Keep GLB <20MB each, textures ≤2K — 8GB RAM / no GPU render budget.
- HDRI: Poly Haven CC0, 2K max. Textures: ambientCG CC0.
- Music/SFX: own-synthesized first (already started), else CC0 packs with log entry.

## Multi-channel note
Har niche = ek potential channel. Template + topic-bank + performance-log per niche ready hai;
channel tabhi kholo jab ek niche lagatar 5+ video retention de (performance-log se saboot).
