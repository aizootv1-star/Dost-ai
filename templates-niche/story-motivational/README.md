# story-motivational

Motivational kahani: warm grade, slow zooms, emotional Hindi voice front and centre.

## Kab use karein (when to use)
- Hook style: "Log haste the — aaj wahi log salaam karte hain."
- Format: 720x1280, 30fps, 30-45s Shorts pehle; lambi video isi recipe ko chapters mein repeat karke.
- Palette: #2A1503, #FFB020, #FFF7E6 · Transition: cross-dissolve 0.6s
- Color grade (CSS): `sepia(0.18) contrast(1.04) saturate(1.1) brightness(1.02)`
- Fonts: Hind-Bold, TiroDevanagariHindi-Regular (files: `assets/fonts/`)
- Sound: BGM = emotional piano + strings swell at twist; SFX = sparkle, soft-whoosh; duck -8dB under voice.
- Captions: Hind-Bold 46px, #FFFFFF on rgba(60,30,5,0.55), word-highlight, highlight #FFB020.
- Headline: Hind-Bold 66px, soft fade-up.

## Scene recipe
1. 0-2s emotional hook line, face/hands close-up
2. Struggle scenes, desaturate slightly
3. Turning point: grade warms, music swells
4. Last line = shareable quote card

## Example project.json snippet
```json
{
  "title": "Chai Wala Jo IAS Ban Gaya — Asli Kahani",
  "width": 720,
  "height": 1280,
  "fps": 30,
  "duration": 35
}
// scenes[0]: {"start": 0, "end": 7, "image": "assets/scene1.jpg", "headline": "Haar Mat Maan", "sub": "Subah 4 baje ki chai, raat 2 baje ki padhai", "label": "KAHANI", "stat": "3rd attempt", "stamp": "", "zoom": 1.1}
// audio: {"voice": "audio/voice.wav", "bgm": "audio/bgm.wav", "sfx": [{"t": 0.1, "type": "sparkle"}, {"t": 7, "type": "whoosh"}, {"t": 28, "type": "ding"}]}
```
Poora runnable example: `project.example.json` isi folder mein. Schema: `systems/project-schema.json`.
