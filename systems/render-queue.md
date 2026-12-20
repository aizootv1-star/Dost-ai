# Render Queue — convention

Machine: 4 CPU / 8GB RAM / no GPU. Ek time par **ek hi render** — parallel render RAM kha jayega aur dono slow honge.

## Queue file format
`systems/queue.json` (neeche example) — coordinator/agent isko padh ke ek-ek karke render karta hai:

```json
{
  "queue": [
    { "id": "2026-12-21-lantana", "project": "projects/machli/project.json",
      "niche": "documentary-scrapbook", "priority": 1, "status": "pending",
      "added": "2026-12-20", "notes": "aaj ka video" }
  ]
}
```

Status flow: `pending → rendering → qc → done` (fail ho to `failed` + `error` field, agla uthao, atko mat).
Priority: 1 = aaj ka video, 2 = kal ka, 3 = backlog. Same priority mein pehle added pehle render (FIFO).

## Rules
1. Render se pehle `project.json` ko `systems/project-schema.json` se validate karo.
2. Draft 720x1280 pehle, QC frames check, phir final. Lambi video (>60s) hisso mein render karke FFmpeg concat.
3. Render ke baad `systems/cleanup.mjs --apply` se temp frames saaf (2 din se purane).
4. Done hone par topic-bank status + performance-log mein entry.
5. Queue khaali ho to topic-bank se pehla `idea` uthao — Jaggu ko poochhne ki zaroorat nahi, yahi "aaj ka video banao" mode hai.
