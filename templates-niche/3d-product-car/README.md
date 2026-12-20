# 3d-product-car

Three.js GLB car/product showcase: turntable, spec HUD, studio lighting.

## Kab use karein (when to use)
- Hook style: "5 second mein 100 — ye gaadi rukna jaanti hi nahi!"
- Format: 720x1280, 30fps, 30-45s Shorts pehle; lambi video isi recipe ko chapters mein repeat karke.
- Palette: #08101C, #35D0FF, #FF5A1F, #FFFFFF · Transition: whip-pan + speed ramp 0.2s
- Color grade (CSS): `contrast(1.06) saturate(1.12) brightness(1.02)`
- Fonts: Anton-Regular, Poppins-SemiBold, Hind-Bold (files: `assets/fonts/`)
- Sound: BGM = phonk / electronic drive beat 120bpm; SFX = engine-rev, whoosh, ding, tick; duck -10dB under voice.
- Captions: Poppins-SemiBold 40px, #FFFFFF on rgba(8,12,20,0.55), slide-up, highlight #35D0FF.
- Headline: Anton-Regular 88px, speed-lines slide-in.

## Scene recipe
1. 0-2s hero 3/4 front, headlights on, rev SFX
2. Orbit + spec chips pop (power, 0-100, price)
3. Detail close-ups: wheel, light, interior
4. Final wide + price stamp + CTA

## Example project.json snippet
```json
{
  "title": "Ye SUV 5 Second Mein 100 Pakadti Hai!",
  "width": 720,
  "height": 1280,
  "fps": 30,
  "duration": 35
}
// scenes[0]: {"start": 0, "end": 7, "image": "assets/scene1.jpg", "headline": "0-100: 5.2 SEC", "sub": "Twin-turbo V8", "label": "SPEC", "stat": "510 HP", "stamp": "NEW", "zoom": 1.0}
// audio: {"voice": "audio/voice.wav", "bgm": "audio/bgm.wav", "sfx": [{"t": 0.1, "type": "engine-rev"}, {"t": 7, "type": "whoosh"}, {"t": 28, "type": "ding"}]}
```
Poora runnable example: `project.example.json` isi folder mein. Schema: `systems/project-schema.json`.
