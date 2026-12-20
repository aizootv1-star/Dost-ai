# Factory Layer — Multi-Channel YouTube Studio

Ek engine, kai channels. Ye folder factory ka control room hai:
kaunsa channel, kaunsa topic, render queue, upload pack, performance seekh.
**Yahan se kuch upload nahi hota** — Jaggu approve karta hai, upload manual hai.

## Channels (`../channels/`)
| Slug | Recommended name | Niche | Look |
|---|---|---|---|
| `01-hindi-facts` | **Sach File** | Hindi facts/documentary scrapbook, 30-60s | Cream paper, deep green, stamp red, Anton |
| `02-cinematic-concept` | **Agar Aisa Hota** | Cinematic AI "what if" concepts, minimal faces | Teal-navy + amber, Archivo Black |
| `03-3d-explainer` | **Samjho 3D Mein** | Three.js/GLB car/tech/science explainers | Navy + cyan HUD, Poppins |
| `04-story-motivational` | **Ek Kahani Roz** | Original Hindi motivational stories | Warm cream/maroon/amber, Tiro Devanagari Hindi serif |

Har channel folder mein:
- `brand.json` — **machine-readable source of truth** (colors, fonts, caption/headline style,
  color grade, voice, sting, watermark, thumbnail/title formula, description template,
  hashtags, pinned comment, cadence, doNotDo policy). Engine aur upload-pack yahi padhte hain.
- `README.md` — insaanon ke liye brand pack summary.
- `topics.md` — 15 ready topics, har ek ke saath pehle-2-second hook + format note.

Naam/handle final nahi hain — channel banate time Jaggu confirm karega aur handle availability check hogi.
**Abhi koi YouTube channel created nahi hai, kuch upload nahi hua.**

## Factory tools (is folder mein)
| File | Kaam |
|---|---|
| `queue.mjs` + `render-queue.json` | Render queue CLI: `add <channel> <projectDir>` · `list` · `next` (claim) · `done <id>` |
| `upload-pack.mjs` | `node upload-pack.mjs <channelSlug> <projectDir>` → `<projectDir>/upload-pack.md` (3 titles, description, hashtags, pinned comment, thumbnail brief, AI-disclosure + license checklist) |
| `daily-pipeline.md` | Roz ka flow, schedule (no GPU: 1 Short/day start), approval gate |
| `performance-log.md` | Views/CTR/retention log table + weekly review checklist |

## Quick start (ek video)
```bash
# 1. Topic chuno: ../channels/01-hindi-facts/topics.md
# 2. Engine se project banao: ../projects/<project>/project.json
# 3. Render queue mein dalo
node queue.mjs add 01-hindi-facts ~/workspace/studio/projects/<project>
node queue.mjs next     # render shuru karne se pehle claim
node queue.mjs done <id>
# 4. Upload pack
node upload-pack.mjs 01-hindi-facts ~/workspace/studio/projects/<project>
# 5. Jaggu ko video + upload-pack.md dikhao → approval → manual upload
# 6. performance-log.md mein entry
```

## Policy (channel band na ho isliye)
Original script/voice/edit har video · AI disclosure jahan zaroori · CC0/licensed assets +
license log · facts checked · ek hi video kai channels par repost nahi ·
Jaggu approval ke bina upload nahi. Detail: har `brand.json → doNotDo`, `daily-pipeline.md`.
