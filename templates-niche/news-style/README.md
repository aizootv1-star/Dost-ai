# news-style

News-style bulletin: ticker, breaking banner, lower-third, urgent but clean.

## Kab use karein (when to use)
- Hook style: "10 din pehle baarish — kisaanon ke liye khushkhabri ya khatra?"
- Format: 720x1280, 30fps, 30-45s Shorts pehle; lambi video isi recipe ko chapters mein repeat karke.
- Palette: #7F1D1D, #FFFFFF, #FDE047, #111827 · Transition: hard cut + banner wipe 0.2s
- Color grade (CSS): `contrast(1.08) saturate(1.0) brightness(1.0)`
- Fonts: ArchivoBlack-Regular, Hind-Bold (files: `assets/fonts/`)
- Sound: BGM = news sting + low urgent pulse; SFX = sting, whoosh, tick; duck -11dB under voice.
- Captions: Hind-Bold 40px, #FFFFFF on rgba(127,29,29,0.92), slide-up line, highlight #FDE047.
- Headline: ArchivoBlack-Regular 62px, breaking banner slide-in.

## Scene recipe
1. 0-2s BREAKING banner + headline
2. Facts scene: 3 bullet lower-thirds
3. Map/stat full-screen
4. 'Aage kya' + ticker loop

## Example project.json snippet
```json
{
  "title": "Breaking: Monsoon 10 Din Pehle Aa Gaya!",
  "width": 720,
  "height": 1280,
  "fps": 30,
  "duration": 35
}
// scenes[0]: {"start": 0, "end": 7, "image": "assets/scene1.jpg", "headline": "BREAKING NEWS", "sub": "Monsoon samay se 10 din pehle", "label": "LIVE", "stat": "IMD report", "stamp": "BREAKING", "zoom": 1.04}
// audio: {"voice": "audio/voice.wav", "bgm": "audio/bgm.wav", "sfx": [{"t": 0.1, "type": "sting"}, {"t": 7, "type": "whoosh"}, {"t": 28, "type": "ding"}]}
```
Poora runnable example: `project.example.json` isi folder mein. Schema: `systems/project-schema.json`.
