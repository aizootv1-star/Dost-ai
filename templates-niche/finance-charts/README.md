# finance-charts

Finance / stock / paisa: animated Chart.js line/bar, green-red, big numbers.

## Kab use karein (when to use)
- Hook style: "Roz ke ₹17 se crorepati? Maths jhooth nahi bolta."
- Format: 720x1280, 30fps, 30-45s Shorts pehle; lambi video isi recipe ko chapters mein repeat karke.
- Palette: #04140C, #4ADE80, #F87171, #FACC15 · Transition: chart-wipe / slide-up 0.3s
- Color grade (CSS): `contrast(1.05) saturate(1.08) brightness(0.98)`
- Fonts: ArchivoBlack-Regular, Hind-Bold, Poppins-SemiBold (files: `assets/fonts/`)
- Sound: BGM = corporate pulse, muted; SFX = tick, ding, cash-pop, riser; duck -13dB under voice.
- Captions: Hind-Bold 42px, #FFFFFF on rgba(4,20,12,0.75), word-highlight, highlight #4ADE80.
- Headline: ArchivoBlack-Regular 70px, counter count-up.

## Scene recipe
1. 0-2s shocking number count-up
2. Chart builds line-by-line (Chart.js, assets/js)
3. Compare: galat vs sahi decision split
4. Disclaimer strip + summary number

## Example project.json snippet
```json
{
  "title": "₹500 Mahina = ₹1 Crore? SIP Ka Sach",
  "width": 720,
  "height": 1280,
  "fps": 30,
  "duration": 35
}
// scenes[0]: {"start": 0, "end": 7, "image": "assets/scene1.jpg", "headline": "₹500 SE ₹1 CRORE?", "sub": "30 saal ka compounding", "label": "SIP", "stat": "+12% CAGR", "stamp": "SACH?", "zoom": 1.05}
// audio: {"voice": "audio/voice.wav", "bgm": "audio/bgm.wav", "sfx": [{"t": 0.1, "type": "tick"}, {"t": 7, "type": "whoosh"}, {"t": 28, "type": "ding"}]}
```
Poora runnable example: `project.example.json` isi folder mein. Schema: `systems/project-schema.json`.
