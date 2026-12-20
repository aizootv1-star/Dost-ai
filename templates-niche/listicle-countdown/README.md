# listicle-countdown

Top-5 / countdown listicle: rank numbers huge, fast cuts, retention loop.

## Kab use karein (when to use)
- Hook style: "Number 1 wala ped chal sakta hai — yakeen nahi hoga!"
- Format: 720x1280, 30fps, 30-45s Shorts pehle; lambi video isi recipe ko chapters mein repeat karke.
- Palette: #2E1065, #F0ABFC, #FFFFFF, #FACC15 · Transition: slam-cut 0.15s
- Color grade (CSS): `contrast(1.1) saturate(1.18) brightness(1.01)`
- Fonts: Anton-Regular, Poppins-Bold, Hind-Bold (files: `assets/fonts/`)
- Sound: BGM = energetic beat, riser before #1; SFX = slam-thud, whoosh, ding, riser; duck -10dB under voice.
- Captions: Poppins-Bold 44px, #FFFFFF on rgba(88,28,135,0.78), word-highlight, highlight #F0ABFC.
- Headline: Anton-Regular 110px, rank number slam + shake.

## Scene recipe
1. 0-2s 'Number 1 dekh ke shock lagoge' + #5 tease
2. 5->2 fast, har item 6-8s, rank slam
3. Fake-out pause before #1
4. #1 reveal + comment prompt

## Example project.json snippet
```json
{
  "title": "Duniya Ke 5 Sabse Ajeeb Ped — #1 Shocking Hai",
  "width": 720,
  "height": 1280,
  "fps": 30,
  "duration": 35
}
// scenes[0]: {"start": 0, "end": 7, "image": "assets/scene1.jpg", "headline": "#5", "sub": "Ped jo chalta hai", "label": "TOP 5", "stat": "", "stamp": "SHOCK", "zoom": 1.12}
// audio: {"voice": "audio/voice.wav", "bgm": "audio/bgm.wav", "sfx": [{"t": 0.1, "type": "slam-thud"}, {"t": 7, "type": "whoosh"}, {"t": 28, "type": "ding"}]}
```
Poora runnable example: `project.example.json` isi folder mein. Schema: `systems/project-schema.json`.
