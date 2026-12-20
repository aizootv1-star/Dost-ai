# documentary-scrapbook

Case-file / scrapbook documentary (Lantana-style): taped photos, red string, stamps, evidence labels.

## Kab use karein (when to use)
- Hook style: "Ek phool wala ped pure jungle ko kaise kha gaya?"
- Format: 720x1280, 30fps, 30-45s Shorts pehle; lambi video isi recipe ko chapters mein repeat karke.
- Palette: #1A1208, #E8DCC0, #C0392B, #FFC53D · Transition: paper-tear / whip-pan 0.25s
- Color grade (CSS): `sepia(0.35) contrast(1.08) saturate(0.82) brightness(0.97)`
- Fonts: ArchivoBlack-Regular, Hind-Bold, TiroDevanagariHindi-Regular (files: `assets/fonts/`)
- Sound: BGM = documentary-bed (low pulse, minor pad); SFX = paper-whoosh, stamp-thud, tick, riser; duck -12dB under voice.
- Captions: Hind-Bold 44px, #FFF7E0 on rgba(20,14,8,0.72), word-highlight, highlight #FFC53D.
- Headline: ArchivoBlack-Regular 72px, stamp-in rotate(-2deg).

## Scene recipe
1. 0-2s hook: mystery photo + red stamp 'CASE FILE'
2. Evidence scenes: photo card taped, label + stat chip, slow zoom 1.0->1.12
3. Twist scene: stamp flips / red circle draw-on
4. Punchline: all cards pin-board wide, verdict stamp

## Example project.json snippet
```json
{
  "title": "Ye Ped Pure Gaon Ko Kha Gaya — Lantana Case File",
  "width": 720,
  "height": 1280,
  "fps": 30,
  "duration": 35
}
// scenes[0]: {"start": 0, "end": 7, "image": "assets/scene1.jpg", "headline": "CASE FILE: LANTANA", "sub": "Ek ped, pura jungle gayab", "label": "EVIDENCE 01", "stat": "40% jungle cover", "stamp": "DANGER", "zoom": 1.12}
// audio: {"voice": "audio/voice.wav", "bgm": "audio/bgm.wav", "sfx": [{"t": 0.1, "type": "paper-whoosh"}, {"t": 7, "type": "whoosh"}, {"t": 28, "type": "ding"}]}
```
Poora runnable example: `project.example.json` isi folder mein. Schema: `systems/project-schema.json`.
