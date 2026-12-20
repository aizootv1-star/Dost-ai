# quiz

Quiz / GK / paheli: question card, 3-2-1 timer, answer reveal, comment bait.

## Kab use karein (when to use)
- Hook style: "99% log galat jawab dete hain — tum kitne tez ho?"
- Format: 720x1280, 30fps, 30-45s Shorts pehle; lambi video isi recipe ko chapters mein repeat karke.
- Palette: #DBEAFE, #1E3A8A, #DC2626, #16A34A · Transition: card flip 0.3s
- Color grade (CSS): `contrast(1.05) saturate(1.15) brightness(1.03)`
- Fonts: Poppins-Bold, Hind-Bold (files: `assets/fonts/`)
- Sound: BGM = quiz clock pulse; SFX = tick, ding, buzz, sparkle; duck -9dB under voice.
- Captions: Hind-Bold 44px, #1E3A8A on #DBEAFE, word-highlight, highlight #DC2626.
- Headline: Poppins-Bold 64px, question card pop + timer ring.

## Scene recipe
1. 0-2s sawal + '99% galat jawab dete hain'
2. Options A/B/C/D cards pop
3. 3-2-1 timer ring + tick SFX
4. Answer green flash + explanation 1 line

## Example project.json snippet
```json
{
  "title": "99% Log Galat Jawab Dete Hain — GK Quiz",
  "width": 720,
  "height": 1280,
  "fps": 30,
  "duration": 35
}
// scenes[0]: {"start": 0, "end": 7, "image": "assets/scene1.jpg", "headline": "Sawal: Bharat Ka Sabse Lamba Pul?", "sub": "A) Bandra-Worli  B) Bhupen Hazarika  C) Howrah", "label": "QUIZ", "stat": "3 sec", "stamp": "?", "zoom": 1.02}
// audio: {"voice": "audio/voice.wav", "bgm": "audio/bgm.wav", "sfx": [{"t": 0.1, "type": "tick"}, {"t": 7, "type": "whoosh"}, {"t": 28, "type": "ding"}]}
```
Poora runnable example: `project.example.json` isi folder mein. Schema: `systems/project-schema.json`.
