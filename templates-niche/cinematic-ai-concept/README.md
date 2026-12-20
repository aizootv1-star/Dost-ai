# cinematic-ai-concept

Photorealistic AI concept (train-to-train transfer type): minimal text, film look, sound carries it.

## Kab use karein (when to use)
- Hook style: "Bina ruke ek train se dusri train mein — kya ye mumkin hai?"
- Format: 720x1280, 30fps, 30-45s Shorts pehle; lambi video isi recipe ko chapters mein repeat karke.
- Palette: #0B0E13, #FFFFFF, #E8B34B · Transition: match-cut / dip-to-black 0.4s
- Color grade (CSS): `contrast(1.12) saturate(1.05) brightness(0.94) hue-rotate(-4deg)`
- Fonts: Anton-Regular, Poppins-SemiBold (files: `assets/fonts/`)
- Sound: BGM = cinematic drone / sparse piano, long reverb; SFX = wind, metal-clank, deep-boom, whoosh; duck -9dB under voice.
- Captions: Poppins-SemiBold 38px, #FFFFFF on transparent, fade-line, highlight #FFFFFF.
- Headline: Anton-Regular 84px, slow letter-spacing reveal.

## Scene recipe
1. 0-2s impossible visual, NO text
2. Build: 3 escalating shots, camera push-in
3. Climax hold 1s longer than comfortable
4. End card: one line + channel name

## Example project.json snippet
```json
{
  "title": "Chalti Train Se Dusri Train Mein Transfer — AI Concept",
  "width": 720,
  "height": 1280,
  "fps": 30,
  "duration": 35
}
// scenes[0]: {"start": 0, "end": 7, "image": "assets/scene1.jpg", "headline": "IMPOSSIBLE TRANSFER", "sub": "", "label": "", "stat": "", "stamp": "", "zoom": 1.06}
// audio: {"voice": "audio/voice.wav", "bgm": "audio/bgm.wav", "sfx": [{"t": 0.1, "type": "wind"}, {"t": 7, "type": "whoosh"}, {"t": 28, "type": "ding"}]}
```
Poora runnable example: `project.example.json` isi folder mein. Schema: `systems/project-schema.json`.
