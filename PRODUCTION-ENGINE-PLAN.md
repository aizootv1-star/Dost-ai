# Jaggu Production Engine — Studio Plan

Goal: Jaggu sirf bole "aaj ka video banao" aur Muse poora video bana kar de —
script, direction, 3D/motion graphics, voiceover, captions, SFX, BGM, color,
QC aur upload pack ke saath.

## Stack (final)
- Node.js + TypeScript — engine aur automation
- HTML/CSS — har scene ka canvas aur overlays
- HyperFrames — HTML+GSAP ko deterministic frame-by-frame MP4 render
- GSAP — keyframes, camera moves, motion graphics, transitions
- Three.js + GLB assets — realistic 3D scenes (gaadi, sadak, kohra)
- AI image/video — sirf wahan jahan 3D mushkil ho (chehre kam se kam)
- Hindi TTS voiceover — pehle voice, phir scene timing voice par lock
- Whisper — word-level caption timestamps
- FFmpeg — cuts, color LUT, audio mix, loudness -14 LUFS, final encode

## Studio departments (sab Muse)
1. Research + Script — topic bank, hook pehle 2 second mein, fact-check
2. Director — storyboard, shot list, camera direction, timing
3. Asset dept — GLB models, HDRI, textures, SFX, music (license log ke saath)
4. 3D dept — Three.js scenes, lighting, fog, reflections
5. Motion graphics — captions, HUD, labels, stamps, counters, transitions
6. Voice dept — Hindi voiceover, speed/pitch control
7. Sound dept — SFX har cut par, BGM ducking voice ke neeche
8. Edit dept — keyframe cuts, speed ramp, rewind, zoom punch-in
9. Color dept — LUT/grade, ek jaisa look har video mein
10. QC dept — frames check, audio loudness, caption sync, galti pakadna
11. Upload dept — thumbnail, title, description, hashtags, pinned comment

## Editing software ka code-jawaab
- After Effects (motion graphics/keyframes) -> GSAP + HyperFrames
- Premiere Pro (timeline/cuts) -> FFmpeg + timeline JSON
- DaVinci Resolve (color) -> LUT + FFmpeg color grade
- CapCut (captions/effects) -> Whisper word captions + GSAP presets

## Ek video ka automatic flow
1. Topic chuna (bank se ya Jaggu ka diya)
2. Script: hook -> kahani -> twist -> punchline
3. Voiceover record (TTS), word timestamps nikale
4. Storyboard: har line ke saamne shot likha
5. Assets: GLB/AI image/SFX/music taiyaar
6. Scenes bane: Three.js 3D + HTML overlays + GSAP animation
7. Draft render 720p, QC frames check, galti sudhaari
8. Final render + audio master (-14 LUFS)
9. Thumbnail + title + description pack
10. Jaggu ko video + pack delivery

## Build phases
- Phase 1: Engine skeleton — HyperFrames setup, ek template video end-to-end
- Phase 2: Asset library — gaadi/truck/sadak GLB, HDRI, SFX pack, music pack
- Phase 3: Motion presets — caption styles, stamp, HUD, counter, transitions
- Phase 4: Voice + caption automation — TTS se word-sync tak
- Phase 5: QC automation — frame check, loudness, sync report
- Phase 6: Daily mode — "aaj ka video banao" ek command par poora flow

## Reality check
- Muse ke PC mein GPU nahi, 4 CPU core, 8GB RAM: 3D render slow hoga,
  isliye 30-60 second ke Shorts pehle; lambi video hisso mein banegi.
- Quality ka raaz: asal 3D model + lighting + sound design + timing.
  Flat code-drawn scene kabhi realistic nahi lagega.
- Har asset ka license log rakhenge taaki YouTube par copyright strike na aaye.

## Expanded scope (2026-12-20)
Studio ab general-purpose hai — ek niche nahi, koi bhi niche:
- **12 niche templates** `templates-niche/`: documentary-scrapbook, cinematic-ai-concept,
  3d-product-car, tech-explainer, finance-charts, history-map, story-motivational,
  kids-rhyme, news-style, listicle-countdown, before-after, quiz. Har ek mein
  template.json (caption style, color grade, fonts, sound palette, headline, transition),
  README (kab use karein + scene recipe) aur example project.json.
- **Tools verdicts** (`docs/TOOLS.md`): Integrated now — Chart.js, Lottie, Leaflet, D3
  (vendored `assets/js/`, render time par CDN nahi), yt-dlp standalone (`systems/bin/`,
  sirf own/reference material). Optional later — whisper (captions), Piper (offline Hindi
  voice), rembg (cutouts), OpenCV (QC). Skip for now — Manim, librosa, Kokoro.
- **Fonts/icons**: Hind + Tiro Devanagari Hindi (Devanagari), Anton + Archivo Black
  (display), Poppins (clean sans) — sab OFL, `assets/fonts/`; 10 Lucide icons (ISC)
  `assets/icons/`. Licenses `assets/LICENSE-LOG.md` mein.
- **Systems** (`systems/`): topic-bank (36 ideas, hook lines ke saath), project-schema.json,
  render-queue convention (ek time par ek render — 4 CPU/8GB), thumbnail-generator.mjs
  (3 variants, tested JPG), upload-pack.mjs (title/description/hashtags/pinned comment,
  tested), performance-log (views/retention feedback), cleanup.mjs (temp frames).
- **Roadmap** (`docs/ROADMAP.md`): heavy/optional cheezein install commands + size ke saath;
  GLB library growth CC0 sources se, har asset license log ke saath.
- Har niche ek potential channel hai — channel tabhi jab performance-log mein retention saboot de.
