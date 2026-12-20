# kids-rhyme

Kids rhyme / ABCD / counting: bright, bouncy, huge rounded text, repeat-along.

## Kab use karein (when to use)
- Hook style: "Aalu kachalu beta kahan gaye? Bandar ki jhopdi mein so rahe!"
- Format: 720x1280, 30fps, 30-45s Shorts pehle; lambi video isi recipe ko chapters mein repeat karke.
- Palette: #FEF08A, #DC2626, #2563EB, #16A34A, #FFFFFF · Transition: bounce-cut / star wipe 0.25s
- Color grade (CSS): `contrast(1.02) saturate(1.35) brightness(1.08)`
- Fonts: Poppins-Bold, Hind-Bold (files: `assets/fonts/`)
- Sound: BGM = ukulele/xylophone loop, major key 110bpm; SFX = pop, sparkle, ding, boing; duck -6dB under voice.
- Captions: Poppins-Bold 56px, #7C2D12 on #FEF08A, bounce-word karaoke, highlight #DC2626.
- Headline: Poppins-Bold 96px, bounce scale 0.8->1.05->1.

## Scene recipe
1. 0-2s character + rhyme title bounce
2. Har line: bada shabd + tasveer pop
3. Repeat chorus with karaoke highlight
4. Bye-bye wave + subscribe star

## Example project.json snippet
```json
{
  "title": "Aalu Kachalu Beta Kahan Gaye — Hindi Rhyme",
  "width": 720,
  "height": 1280,
  "fps": 30,
  "duration": 35
}
// scenes[0]: {"start": 0, "end": 7, "image": "assets/scene1.jpg", "headline": "AALU KACHALU", "sub": "Beta kahan gaye?", "label": "RHYME", "stat": "", "stamp": "", "zoom": 1.05}
// audio: {"voice": "audio/voice.wav", "bgm": "audio/bgm.wav", "sfx": [{"t": 0.1, "type": "pop"}, {"t": 7, "type": "whoosh"}, {"t": 28, "type": "ding"}]}
```
Poora runnable example: `project.example.json` isi folder mein. Schema: `systems/project-schema.json`.
