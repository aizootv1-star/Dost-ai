# Daily Pipeline — YouTube Factory

Plan (`../YOUTUBE-FACTORY-PLAN.md`) ka roz ka flow, concrete folders/commands ke saath.
**Reality: GPU nahi hai.** Shuruaat mein **roz 1 Short (ek channel)**, quality pehle.
Engine pakka hone par 2-3 Shorts/day alag channels par. Render raat ko queue mein.

## Folder map
```
studio/
  channels/<slug>/brand.json   ← channel ki pehchan (machine-readable)
  channels/<slug>/topics.md    ← topic bank (15 ready topics/channel)
  projects/<project>/project.json  ← engine project (720x1280)
  factory/queue.mjs            ← render queue CLI
  factory/render-queue.json    ← queue data
  factory/upload-pack.mjs      ← title/description/thumbnail brief generator
  factory/performance-log.md   ← views/retention log + weekly review
  engine/                      ← render engine (dusri team/agent ka territory)
```

Channels: `01-hindi-facts` (Sach File) · `02-cinematic-concept` (Agar Aisa Hota) ·
`03-3d-explainer` (Samjho 3D Mein) · `04-story-motivational` (Ek Kahani Roz)

## Roz ka flow

### 1. Subah — topic chuno (10 min)
- `channels/<slug>/topics.md` se aaj ka topic; jo ban jaye ✅ + date lagao.
- Documentary/explainer: pehle fact-check source note karo, phir script.
- Jaggu bole "aaj ka video banao" to default: documentary channel, bank ka agla topic.

### 2. Script + voiceover
- Script: hook (pehle 2s) → kahani/saboot → twist → punchline/seekh.
- Voice pehle, scene timing voice par lock (engine plan). Channel ki voice/speed `brand.json → voice`.
- Captions word-sync; caption style `brand.json → captionStyle`.

### 3. Scenes + edit (engine)
- Project banao `projects/<date>-<slug>-<topic>/project.json` (720×1280, 30fps).
- Look hamesha channel ke `brand.json` se: colors, fonts, headlineStyle, colorGrade, watermark, intro/outro sting.
- SFX har cut par, BGM voice ke neeche ducked, loudness −14 LUFS (engine audio/QC).

### 4. Render queue (raat ko / background mein)
```bash
cd ~/workspace/studio/factory
node queue.mjs add 01-hindi-facts ~/workspace/studio/projects/<project>
node queue.mjs list
node queue.mjs next        # sabse purana queued job claim karta hai (status: rendering)
# ... engine se render karo ...
node queue.mjs done <id>
```
Ek time par ek hi render (CPU limit). Queue lambi ho to cadence ghatao, quality nahi.

### 5. QC gate (upload se pehle, lazmi)
- [ ] Frames check: pehla frame hook dikhata hai? captions sync? watermark/sting sahi?
- [ ] Audio: loudness, voice saaf, SFX/BGM balance.
- [ ] Copyright/license: har asset CC0/licensed, license log complete.
- [ ] Facts verified (documentary/explainer); concept labelled (cinematic); story original.

### 6. Upload pack banao
```bash
node ~/workspace/studio/factory/upload-pack.mjs 01-hindi-facts ~/workspace/studio/projects/<project>
# -> <project>/upload-pack.md : 3 titles, description, hashtags,
#    pinned comment, thumbnail brief (3 variants), AI-disclosure + license checklist
```
Thumbnail ke 3 variants banao (`brand.json → thumbnailFormula`), chhote size par sabse saaf wala chuno.

### 7. ⚠️ Approval gate — Jaggu approve kare tabhi upload
- Video + upload-pack.md Jaggu ko dikhao. **Bina approval upload nahi.**
- Pehle **manual upload** (YouTube app/Studio se Jaggu ya uske saamne).
- AI-generated/altered hisso par YouTube **AI disclosure ON** jahan zaroori ho.
- Ek hi video dusre channel par repost kabhi nahi.
- API auto-upload tab sochenge jab channel purana/stable ho jaye aur Jaggu bole.

### 8. Upload ke baad (usi din)
- Pinned comment post + pin karo (pack mein ready hai), comments ka jawab 24h ke andar.
- `performance-log.md` mein entry; 24h aur 7d par numbers update.
- Sunday: weekly review checklist (`performance-log.md`).

## Realistic schedule
| Phase | Cadence | Note |
|---|---|---|
| Launch (pehle ~2 hafte) | 1 Short/day, sirf 01-hindi-facts | Template + engine pakka karo |
| Ramp | Roz 1 documentary + alternate din dusra channel | Cinematic/3D zyada time lete hain |
| Steady | 2-3 Shorts/day alag channels par | Sirf jab render queue raat bhar mein saaf ho |
| Weekly | 1 lambi video (3-5 min), hisso mein jodkar | Fresh edit/commentary, repost nahi |

## Policy yaad-dihani (har channel, har video)
Original script/voice/edit · AI disclosure jahan zaroori · CC0/licensed assets + license log ·
facts checked · same video cross-channel repost nahi. Poori list har `brand.json → doNotDo` mein hai.
