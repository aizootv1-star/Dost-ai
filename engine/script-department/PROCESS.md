# PROCESS — The Multi-Draft Script Pipeline
### Script Department · Jaggu's Video Studio

> No script goes to production on draft 1. Every video passes eight gates. A gate can send the script back; no gate can be skipped because "topic accha hai".

```
1 RESEARCH DOSSIER → 2 LOGLINE → 3 OUTLINE → 4 DRAFT 1 → 5 RETENTION PASS
→ 6 FACT-CHECK PASS → 7 TABLE-READ TIMING PASS → 8 FINAL SHOOTING SCRIPT
        (+ RUBRIC score ≥7.5 avg, no criterion <6, before gate 8 locks)
```

---

## Gate 1 — Research dossier

Before a single line is written. If the dossier is thin, the topic waits.

Must contain:
- **Sources:** minimum 2 credible sources per load-bearing claim (institutional/scientific preferred: FAO, universities, FishBase, peer-reviewed, established reference). URLs recorded.
- **Verified facts:** each with its condition/nuance ("6 din — *sirf nami rahe to*"). Conditions travel with the fact into the script; a fact stripped of its condition is a lie by omission.
- **Myths:** famous claims + verdict (proven / unproven / false) + origin of the myth. Myth-busting is our best twist material — research it as seriously as the facts.
- **Numbers:** every usable number (days, metres, years, counts) with source. No number enters a script without a dossier row. Precise-sounding numbers with weak sourcing are banned ("180 metre ek raat mein" — unproven, do not script).
- **Human angle:** who meets this creature/thing in real life? Local names (Koi/Kawai), where in India, what people believe. This is the shareability layer.
- **Visual possibilities:** what can actually be shown/generated photorealistically, scene by scene? A fact we cannot visualise is a fact we probably cannot use in a Short.

### Dossier template

```markdown
# [Topic] — Research Dossier
Channel/series: ___ · Episode: ___ · Date: ___

## Central question (draft)
[One question the video will answer]

## Fact table
| # | Claim | Verdict (VERIFIED / VERIFIED+CONDITION / UNPROVEN / MYTH) | Evidence + nuance | Source URL |
|---|---|---|---|---|

## Myths & their origin
- Myth: ___ · Verdict: ___ · Origin story: ___ · Source: ___

## Numbers bank (script-safe only)
- ___ (source: ___)

## Human angle
- Local names / regions / beliefs / who encounters it:

## Visual possibilities (per beat)
- Cold open frame: ___
- Mechanism visual: ___
- Journey visual: ___
- Evidence visual (document/map/measurement): ___
- Final image: ___

## Script rules from this dossier
- Must include condition: ___
- Must NOT claim: ___
- Must NOT depict as fact: ___
```

---

## Gate 2 — Logline

One sentence: **character + impossible thing + stakes + twist.**

- Template: `[Character] [does impossible thing] to [goal], but [twist/verdict].`
- Example: "Ek machli paani chhodkar zameen par rengti hai taaki sookhte talaab se bach sake — lekin ped par chadhne wali baat sirf 1791 ki kahaani hai."
- Test: if the logline doesn't make a stranger say "kaise?", the topic or angle is wrong. Fix here, where it's cheap.

## Gate 3 — Outline

Beat outline on the reconciled sequence (`NETFLIX-DOC.md` §10) with loop ledger (`DOPAMINE-LOOP.md` §2):
cold open → central question → expert beat → journey → evidence/twist → reframe+loop → precap.
Each beat: one line of intent + visual + which loop opens/closes. No dialogue yet.

## Gate 4 — Draft 1

Write fast, write long. Draft 1 target = 130% of final word count. Hindi craft rules apply from the first draft (`HINDI-CRAFT.md`) — retrofitting natural Hindi onto translated-English structure never works.
Word budgets: 30s Short = 78–86 words · 60s Short = 150–168 words · 8-min video ≈ 1,150–1,300 words.

## Gate 5 — Retention pass

**Cut every line that doesn't earn its second.** Line-by-line audit:

1. Does this line open a loop, close a loop, deliver a micro-payoff, or raise stakes? If none → cut.
2. Dopamine map filled (`DOPAMINE-LOOP.md` §8): payoff gap ≤5s, loop always open, interrupts varied.
3. Re-hooks at ~0/8/16/23s (30s) present?
4. Best payoff in last 20%? Twist at ~75%?
5. First 2 seconds: subject + impossible thing + (number if available)?
6. Last line loops to first line? Read them back-to-back aloud.
7. Any line that merely describes what the visual already shows → cut or convert to cause/stakes.

Record cuts in the script file ("Retention-pass notes") — the department learns from what it kills.

## Gate 6 — Fact-check pass

**Every claim traced to a dossier row.** Mark each scripted claim with its fact-table number in the working draft.

- Claim with no row → source it properly or cut it. No exceptions, no "sabko pata hai".
- Condition check: conditional facts carry their condition in voice or on screen ("nami rahe, to…", "*sirf nami rahe to").
- Myth check: myths framed as myths in narration AND visuals (never depict the myth as real behaviour).
- Number check: every number matches its source exactly; years/dates verified.
- Superlative check: "sabse bada/khatarnaak" only with a sourced ranking.

## Gate 7 — Table-read timing pass

Read aloud at performance energy, stopwatch running. Twice.

- **Hindi energetic documentary pace: ~2.5–2.8 words/sec.** 81 words ≈ 29–32s. Budget lines to scenes at this pace; a 14-word line needs ~5s of screen.
- If TTS is available, generate the actual voice and measure real duration per line; adjust scene timings to the TTS, not the estimate. Check TTS pronunciation traps: digits (write "सत्रह सौ इक्यानवे", not "1791", in TTS input), English terms (labyrinth, champion), nukta words (ज़मीन, काँटेदार).
- Mark pauses: `…` ≈ 0.3s, `[silence]` ≈ 0.5s. Pauses count in the runtime budget.
- If over time: cut words, never speed up delivery. Rushed narration reads as cheap.

## Gate 8 — Final shooting script

The production contract. Per line/scene: timing, narration, visual/shot, headline text, caption chunk, SFX/ambience cue. Plus rubric scores (`RUBRIC.md`) attached — **average ≥7.5 and no criterion <6, else back to Gate 4.**

### Shooting script template

```markdown
# [Title] — Final Shooting Script
Channel/series/episode: ___ · Runtime target: ___s · Word count: ___ (___ wps)
Logline: ___
Central question: ___

## Narration (Devanagari, TTS input)
> [full script]

## Roman Hinglish (captions)
> [full script]

## Shooting table
| # | Time | Narration line | Visual / shot | Headline | Caption chunk | SFX / ambience |
|---|---|---|---|---|---|---|

## Dopamine map
| Time | Open loop | Micro-payoff | Pattern interrupt |
|---|---|---|---|

## Fact trace
| Scripted claim | Dossier row | Source |
|---|---|---|

## Rubric scores
| Criterion | Score /10 | Justification |
|---|---|---|

## Series note (if applicable)
Series/episode, precap line, arc position.

## Production guardrails
- Must depict: ___ · Must NOT depict: ___ · On-screen conditions: ___
```

---

## Roles & handoffs

- **Script department** owns Gates 1–8 and the rubric verdict. A script that fails the rubric does not go to production "to see how it looks".
- **Production/engine** receives only the locked shooting script. Visual impossibility discovered in production returns to script with the specific beat flagged — script rewrites the beat, production doesn't improvise facts.
- **QC** verifies the rendered video against the shooting script: claims, conditions on screen, myth framing, caption accuracy, timing.
- **Jaggu** approves the upload pack before anything is uploaded (brand policy).

## Versioning

`research-script.md` (dossier + draft) → `script-final.md` (locked shooting script). Iterations inside script-final.md are summarised briefly (what changed, why, score movement) so the department's learning is preserved.
