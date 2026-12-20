# before-after

Before/after transformation: split-screen wipe, slider reveal, proof numbers.

## Kab use karein (when to use)
- Hook style: "Ye wahi talab hai? 30 din pehle koi paas nahi jaata tha."
- Format: 720x1280, 30fps, 30-45s Shorts pehle; lambi video isi recipe ko chapters mein repeat karke.
- Palette: #111827, #34D399, #F87171, #FFFFFF · Transition: vertical slider wipe 0.8s (reveal)
- Color grade (CSS): `contrast(1.06) saturate(1.1) brightness(1.02)`
- Fonts: ArchivoBlack-Regular, Poppins-SemiBold, Hind-Bold (files: `assets/fonts/`)
- Sound: BGM = build-up then drop at reveal; SFX = riser, splash, sparkle, thud; duck -10dB under voice.
- Captions: Poppins-SemiBold 42px, #FFFFFF on rgba(0,0,0,0.6), slide-up, highlight #34D399.
- Headline: ArchivoBlack-Regular 72px, split wipe labels BEFORE/AFTER.

## Scene recipe
1. 0-2s AFTER tease 0.5s, phir BEFORE
2. Process fast-forward scenes
3. Slider reveal slow, music drop
4. Result numbers + 'kitne din lage'

## Example project.json snippet
```json
{
  "title": "30 Din Mein Ganda Talab Saaf — Before After",
  "width": 720,
  "height": 1280,
  "fps": 30,
  "duration": 35
}
// scenes[0]: {"start": 0, "end": 7, "image": "assets/scene1.jpg", "headline": "BEFORE → AFTER", "sub": "30 din, ek talab", "label": "TRANSFORM", "stat": "-80% kachra", "stamp": "30 DAYS", "zoom": 1.03}
// audio: {"voice": "audio/voice.wav", "bgm": "audio/bgm.wav", "sfx": [{"t": 0.1, "type": "riser"}, {"t": 7, "type": "whoosh"}, {"t": 28, "type": "ding"}]}
```
Poora runnable example: `project.example.json` isi folder mein. Schema: `systems/project-schema.json`.
