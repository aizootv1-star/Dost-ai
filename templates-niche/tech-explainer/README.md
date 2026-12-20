# tech-explainer

Clean tech explainer: diagrams, UI mockups, numbered steps, crisp sans.

## Kab use karein (when to use)
- Hook style: "Cache clear karna sabse badi galti hai — asli wajah ye hai."
- Format: 720x1280, 30fps, 30-45s Shorts pehle; lambi video isi recipe ko chapters mein repeat karke.
- Palette: #F8FAFC, #0F172A, #0284C7, #22C55E · Transition: slide-left 0.3s / morph
- Color grade (CSS): `contrast(1.03) saturate(1.02) brightness(1.03)`
- Fonts: Poppins-Bold, Poppins-SemiBold, Hind-Bold (files: `assets/fonts/`)
- Sound: BGM = lofi tech / soft synth arpeggio; SFX = pop, click, ding, whoosh; duck -14dB under voice.
- Captions: Poppins-SemiBold 42px, #0F172A on #E0F2FE, word-highlight, highlight #0284C7.
- Headline: Poppins-Bold 64px, underline draw-on.

## Scene recipe
1. 0-2s problem hook with big number
2. Step scenes 1-2-3, one diagram each
3. 'Lekin rukho' twist / common galti
4. Summary card + follow CTA

## Example project.json snippet
```json
{
  "title": "Phone Slow Kyun Hota Hai? 3 Asli Wajah",
  "width": 720,
  "height": 1280,
  "fps": 30,
  "duration": 35
}
// scenes[0]: {"start": 0, "end": 7, "image": "assets/scene1.jpg", "headline": "Phone Slow Kyun?", "sub": "Wajah #1: Cache nahi hai", "label": "STEP 1/3", "stat": "RAM 92% full", "stamp": "MYTH", "zoom": 1.08}
// audio: {"voice": "audio/voice.wav", "bgm": "audio/bgm.wav", "sfx": [{"t": 0.1, "type": "pop"}, {"t": 7, "type": "whoosh"}, {"t": 28, "type": "ding"}]}
```
Poora runnable example: `project.example.json` isi folder mein. Schema: `systems/project-schema.json`.
