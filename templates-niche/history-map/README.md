# history-map

History + animated map (Leaflet/D3): routes draw-on, dates, parchment grade.

## Kab use karein (when to use)
- Hook style: "Ek raat mein 64 km — ghode par itihaas badal gaya."
- Format: 720x1280, 30fps, 30-45s Shorts pehle; lambi video isi recipe ko chapters mein repeat karke.
- Palette: #F0E2C0, #2B1D0E, #9A3412, #365314 · Transition: map-pan / ink dissolve 0.5s
- Color grade (CSS): `sepia(0.45) contrast(1.05) saturate(0.75) brightness(0.96)`
- Fonts: TiroDevanagariHindi-Regular, Hind-Bold (files: `assets/fonts/`)
- Sound: BGM = tanpura/drone + soft tabla pulse (own synth); SFX = paper-whoosh, thud, bell-ding; duck -12dB under voice.
- Captions: TiroDevanagariHindi-Regular 44px, #2B1D0E on rgba(240,226,192,0.92), fade-line, highlight #9A3412.
- Headline: TiroDevanagariHindi-Regular 68px, ink fade + date stamp.

## Scene recipe
1. 0-2s map zoom to place + date stamp
2. Route line draws (Leaflet polyline / D3 path)
3. Event cards pin onto map
4. 'Aaj wahan kya hai' present-day reveal

## Example project.json snippet
```json
{
  "title": "1857: Delhi Se Meerut Tak Ka Safar Map Par",
  "width": 720,
  "height": 1280,
  "fps": 30,
  "duration": 35
}
// scenes[0]: {"start": 0, "end": 7, "image": "assets/scene1.jpg", "headline": "10 May 1857", "sub": "Meerut se Delhi — 64 km", "label": "ROUTE", "stat": "64 km, 1 raat", "stamp": "1857", "zoom": 1.15}
// audio: {"voice": "audio/voice.wav", "bgm": "audio/bgm.wav", "sfx": [{"t": 0.1, "type": "paper-whoosh"}, {"t": 7, "type": "whoosh"}, {"t": 28, "type": "ding"}]}
```
Poora runnable example: `project.example.json` isi folder mein. Schema: `systems/project-schema.json`.
