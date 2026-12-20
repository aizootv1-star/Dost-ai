# Audio Department

All SFX/BGM are self-synthesized (numpy) — no copyrighted material, see `assets/LICENSE-LOG.md`.

## SFX pack
`assets/sfx/{whoosh,thud,pop,tick,sparkle,riser,ding,splash}.wav` — 44.1kHz mono.
Regenerate: `python3 engine/audio/make-sfx.py [outdir]`

## BGM bed
`assets/music/documentary-bed-35s.wav` — dark ambient pulse, A-minor pad + soft pulse + sparse plucks, stereo.
Regenerate / other lengths: `python3 engine/audio/make-bgm.py [out.wav] [durationSec]`
(e.g. `python3 engine/audio/make-bgm.py assets/music/bed-60s.wav 60`)

## Voice + caption timings
```bash
node engine/audio/voice.mjs script.txt voice.mp3 --lang hi   # also writes voice.mp3.words.json
node engine/audio/voice.mjs --timings script.txt 32.5        # estimator only, prints JSON
```
`words.json` = caption chunks `[{start,end,text}]` (3–5 words), timings estimated
proportionally by word length. Paste into `project.json` captions.
Replace with Whisper word timestamps when available for exact sync.

## Mixer
```bash
node engine/audio/mix.mjs <projectDir> <silent.mp4> <out.mp4>
```
Reads `<projectDir>/project.json`:
```json
{"audio":{"voice":"voice.mp3","bgm":"bgm.wav",
          "sfx":[{"t":0.2,"type":"whoosh"},{"t":4.0,"type":"thud","gain":0.9}]}}
```
- Voice upfront (light compression), BGM at ~-18dB under + sidechain ducking, SFX at cue times.
- BGM loops if shorter than video; fades in/out. Missing voice/bgm/SFX = warn + continue.
- Master: two-pass loudnorm to -14 LUFS, TP target -1.5 dB (AAC headroom, delivered ≤ -1).
- Output: H.264 stream-copy + AAC 192k 48kHz stereo, faststart.
