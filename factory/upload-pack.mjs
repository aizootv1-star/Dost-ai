#!/usr/bin/env node
// Upload pack generator.
// Usage: node upload-pack.mjs <channelSlug> <projectDir>
// Reads channels/<slug>/brand.json + <projectDir>/project.json,
// writes <projectDir>/upload-pack.md. Never uploads anything —
// Jaggu approves the pack, upload is manual first.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const [slug, projectArg] = process.argv.slice(2);
if (!slug || !projectArg) {
  console.error("Usage: node upload-pack.mjs <channelSlug> <projectDir>");
  process.exit(1);
}
const brandPath = join(HERE, "..", "channels", slug, "brand.json");
const projectDir = resolve(projectArg);
const projectPath = join(projectDir, "project.json");
if (!existsSync(brandPath)) { console.error(`Error: no brand.json for channel "${slug}" (${brandPath})`); process.exit(1); }
if (!existsSync(projectPath)) { console.error(`Error: no project.json in ${projectDir}`); process.exit(1); }

const brand = JSON.parse(readFileSync(brandPath, "utf8"));
const project = JSON.parse(readFileSync(projectPath, "utf8"));

// Flexible project fields: engine project.json has title/scenes/captions;
// richer projects may add topic/hook/subject/number.
const channelName = brand.channelName?.recommended ?? slug;
const title = project.title ?? project.topic ?? "Untitled";
const topic = project.topic ?? project.title ?? "Untitled";
const subject = project.subject ?? topic;
const hook = project.hook ?? project.captions?.[0]?.text ?? project.scenes?.[0]?.headline ?? title;
const number = project.number ?? (project.duration ? String(Math.round(project.duration)) : "60");
const hashtags = (brand.hashtagSet ?? []).join(" ");

const fill = (tpl) => String(tpl ?? "")
  .replaceAll("{topic}", topic).replaceAll("{title}", title)
  .replaceAll("{subject}", subject).replaceAll("{hook}", hook)
  .replaceAll("{number}", number).replaceAll("{channelName}", channelName)
  .replaceAll("{hashtags}", hashtags).replaceAll("{question}", hook);

const titleOptions = (brand.titleFormula ?? []).slice(0, 3).map(t => fill(t.pattern));
while (titleOptions.length < 3) titleOptions.push(title);
const description = fill(brand.descriptionTemplate);
const pinned = fill(brand.pinnedCommentStyle?.template ?? "");
const thumb = brand.thumbnailFormula ?? {};

const md = `# Upload Pack — ${title}
Channel: **${channelName}** (\`${slug}\`) · Project: \`${projectDir}\`
Status: **DRAFT — Jaggu approval required before upload. Manual upload first; nothing auto-uploads.**

## Title options (pick 1)
${titleOptions.map((t, i) => `${i + 1}. ${t}`).join("\n")}

## Description (paste as-is, check hook line)
\`\`\`
${description}
\`\`\`

## Hashtags
${hashtags}

## Pinned comment (post + pin right after upload)
${pinned}
_Style: ${brand.pinnedCommentStyle?.style ?? ""}_

## Thumbnail brief (make 3 variants, pick strongest at small size)
- **Layout:** ${thumb.layout ?? ""}
- **Text rule:** ${thumb.textRule ?? ""}
- **Colors:** ${thumb.colors ?? ""} (primary ${brand.colors?.primary}, accent ${brand.colors?.accent}, background ${brand.colors?.background})
${(thumb.variants ?? []).map(v => `- Variant ${v}`).join("\n")}
- Subject for this video: **${subject}** · Hook: "${hook}"

## AI-disclosure reminder ⚠️
- [ ] Video mein AI-generated/altered visuals, voice ya scenes hain? → YouTube upload par **"Altered content / AI" disclosure ON** karo.
- [ ] Concept/imagined content hai? → Title/description mein saaf label hai (check karo).
- [ ] Koi real person ki likeness/deepfake nahi hai.

## License checklist ⚠️
- [ ] Script original hai, voice original/TTS-licensed hai, edit original hai (reused-content policy).
- [ ] Har image/model/music/SFX CC0 ya licensed hai — project license log mein entry hai.
- [ ] Koi copyrighted music/clip/book text nahi hai.
- [ ] Facts source-checked hain (documentary/explainer ke liye source note project mein hai).
- [ ] Ye video kisi dusre channel par repost nahi ho raha (har channel ka apna script/voice/edit).
- [ ] Watermark "${brand.watermark?.text}" (${brand.watermark?.position}, opacity ${brand.watermark?.opacity}) aur intro/outro sting laga hai.

## Approval gate
- [ ] Jaggu ne video + ye pack dekha aur approve kiya → tabhi manual upload.
- [ ] Upload ke baad: pinned comment pin karo, performance-log.md mein entry banao.
`;

const out = join(projectDir, "upload-pack.md");
writeFileSync(out, md);
console.log(`Wrote ${out}`);
console.log(`Titles:\n${titleOptions.map((t, i) => `  ${i + 1}. ${t}`).join("\n")}`);
