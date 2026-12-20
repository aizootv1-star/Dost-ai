# Samjho 3D Mein — Channel Brand Pack

> Slug: `03-3d-explainer` · Status: **brand pack ready, channel NOT created yet** (Jaggu ke approval ke baad hi channel banega)
> Machine-readable source of truth: [`brand.json`](brand.json) — engine aur `factory/upload-pack.mjs` wahi padhte hain. Look badalna ho to pehle brand.json badlo, phir ye README.

Three.js/GLB 3D explainer. Navy + cyan HUD look, saaf teacher energy. Gaadi/tech/science — jo cheez khul ke dikhayi ja sake, wahi topic.

## Naam
- **Recommended: Samjho 3D Mein** — Promises the format in the name; 'samjho' is the exact Hindi search intent for explainers.
- Options: Samjho 3D Mein, Kaise Kaam Karta Hai, 3D Samjhao
- Handle options (availability channel banate time check hogi): @Samjho3DMein, @Samjho3D, @KaiseKaamKartaHai3D

## Niche / audience
- **Niche:** 3D explainer Shorts — cars, tech and science explained with Three.js/GLB scenes, cutaways and HUD labels
- **Audience:** Hindi viewers 18-40, car/tech curious, students and DIY learners; saves and shares to friends/family
- **Language:** voiceover Hindi with English technical terms kept (hazard light, engine, sensor); captions Roman Hinglish + English terms; titles Hinglish question + 3D keyword
- **Format:** 720×1280, 9:16, 30fps Shorts

## Look (distinct pehchan)
| Token | Value |
|---|---|
| Primary | `#0F2B5B` |
| Accent | `#22D3EE` |
| Background | `#081426` |
| Text | `#E0F2FE` |
| Fonts | display Poppins · body Poppins · caption Poppins |
| Color grade (CSS) | `contrast(1.1) saturate(1.08) brightness(1.03)` |
| Captions | bottom, 3 words/chunk, highlight `#22D3EE` — HUD-style caption pill with cyan active word; technical terms stay in English. |
| Headline | Clean HUD headline top-left with cyan underline bar and small label chip (CAR / TECH / SCIENCE) |
| Watermark | "SAMJHO 3D MEIN" top-right, opacity 0.5 |

## Awaaz aur sting
- **Voice:** Friendly teacher male voice, clear and energetic, pauses before the reveal (hi-IN, speed 1.02×)
- **Intro sting (1.0s):** Wireframe object assembles into solid 3D, cyan HUD ring locks on, channel name types in · SFX: sparkle + tick (assets/sfx/sparkle.wav, tick.wav)
- **Outro (2s):** Object rotates once, HUD chip: 'Samajh aaya?' + next-topic tease · CTA: "Roz ek cheez 3D mein samjho — subscribe karo"

## Video formula
Sawaal → 3D object ghumta hai → hissa highlight/cutaway → 'samajh aaya?' Mechanism pehle verify, phir animate.

## Title formula
1. `{topic} kaise kaam karta hai? 3D mein samjho` — e.g. Hazard light kaise kaam karta hai? 3D mein samjho
2. `{subject} ke andar kya hota hai? 👀` — e.g. Engine ke andar kya hota hai? 👀
3. `{topic}: {number} second mein pura sach` — e.g. ABS braking: 45 second mein pura sach

## Thumbnail formula
- **Layout:** Hero 3D object three-quarter view on navy, one part highlighted/glowing cyan with arrow, headline left
- **Text rule:** Max 4 words, question form ('HAZARD LIGHT KYUN?')
- **Colors:** Navy #0F2B5B, cyan #22D3EE, white/ice text
- Variant A: Whole object + glowing part + arrow
- Variant B: Cutaway/X-ray half view
- Variant C: Object + big number/stat chip

## Description / hashtags / pinned comment
- Description template: `brand.json → descriptionTemplate` (upload-pack automatic bharta hai)
- Hashtags: #Samjho3DMein #3DExplainer #KaiseKaamKartaHai #TechInHindi #CarFacts #Shorts #ScienceInHindi
- Pinned comment: Quiz question with answer hidden in replies; invite next-topic requests — "Quiz: {question} 👇 Jawab comment karo, sahi jawab kal pin hoga. Agla topic bhi batao!"

## Posting cadence
- Launch: 2-3 Shorts/week (3D scene build is the bottleneck, no GPU)
- Steady state: Alternate days; reuse rigged scenes/GLB library to speed up
- Long-form: Weekly 3-5 min deep-dive stitching related Shorts with fresh narration

## Do NOT do (policy)
- Original script, original voiceover and original edit on every video — no reused-content uploads
- Turn ON YouTube's AI disclosure / altered-content label whenever AI generated or materially altered visuals, voice or scenes
- CC0 or properly licensed assets only; log every asset + licence in the project license log before upload
- Never repost the same video (or a near-identical cut) across channels — each channel gets its own script, voice and edit
- Fact-check every claim against at least one credible source; no invented viral facts, fake quotes or fake news framing
- No copyrighted music, film/TV clips, book text or other creators' footage without a licence
- No misleading thumbnail/title that the video does not actually deliver (clickbait that lies = retention + policy risk)
- Jaggu approves every upload pack before anything is uploaded; manual upload first, no auto-upload
- No unsafe driving/DIY instruction presented as advice; add 'manual/expert dekho' where safety-relevant
- No brand logos/trademarks as hero elements; generic models only
- Accuracy over speed: verify mechanism before animating it

## Topics
15 ready topics with hooks: [`topics.md`](topics.md)
