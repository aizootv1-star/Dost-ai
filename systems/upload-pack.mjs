#!/usr/bin/env node
// upload-pack.mjs — title options, description, hashtags, pinned comment from project.json
// Usage: node systems/upload-pack.mjs <project.json> [--topic "extra topic words"] [--out pack.md]
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const projPath = args.find(a => !a.startsWith('--'));
if (!projPath) { console.error('Usage: node upload-pack.mjs <project.json> [--topic "..."] [--out pack.md]'); process.exit(1); }
const topic = args.includes('--topic') ? args[args.indexOf('--topic') + 1] : '';
const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : null;
const p = JSON.parse(readFileSync(projPath, 'utf8'));
const niche = p.niche || 'documentary-scrapbook';
const hook = (p.captions && p.captions[0] && p.captions[0].text) || '';
const sceneHeads = (p.scenes || []).map(s => s.headline).filter(Boolean);

const NICHE_TAGS = {
  'documentary-scrapbook': ['documentary','casefile','hindi documentary','sach','jungle','nature'],
  'cinematic-ai-concept': ['ai video','ai concept','cinematic','impossible','aivideo'],
  '3d-product-car': ['car','suv','3d','car review hindi','gaadi'],
  'tech-explainer': ['tech hindi','technology','phone tips','explained in hindi'],
  'finance-charts': ['finance hindi','sip','paisa','investing india','share market'],
  'history-map': ['history hindi','itihaas','india history','map'],
  'story-motivational': ['motivational kahani','inspiration hindi','success story','motivation'],
  'kids-rhyme': ['hindi rhyme','kids rhyme','bal geet','nursery rhyme hindi'],
  'news-style': ['breaking news hindi','news','taza khabar'],
  'listicle-countdown': ['top 5','shocking facts','ajeeb','facts hindi'],
  'before-after': ['before after','transformation','satisfying'],
  'quiz': ['quiz hindi','gk quiz','paheli','general knowledge'],
};
const tags = [...new Set([...(NICHE_TAGS[niche] || []), 'hindi','shorts','viral','jaggu'])];
const hashtags = tags.slice(0, 12).map(t => '#' + t.replace(/\s+/g, '')).join(' ');

const base = p.title.replace(/\s*—.*$/, '').trim();
const titles = [
  p.title,
  `${base} 😱 #shorts`,
  hook ? `${hook.replace(/[.!?]+$/, '')} | ${base}` : `${base} — Poori Kahani`,
].map(t => t.length > 100 ? t.slice(0, 97) + '…' : t);

const chapters = (p.scenes || []).map(s => {
  const mm = String(Math.floor(s.start / 60)).padStart(2, '0'), ss = String(Math.floor(s.start % 60)).padStart(2, '0');
  return `${mm}:${ss} ${s.headline || s.sub || 'Scene'}`;
}).join('\n');

const pack = `# Upload Pack — ${p.title}
Niche: ${niche} · Duration: ${p.duration}s · ${p.width}x${p.height}

## Title options (pick 1, A/B test baki)
${titles.map((t, i) => `${i + 1}. ${t}`).join('\n')}

## Description
${hook}
${topic ? `\n${topic}\n` : ''}
Is video mein: ${sceneHeads.join(' → ')}.

📌 Chapters
${chapters}

Roz ek nayi video — subscribe karo aur bell dabao 🔔
Comment mein batao: tumhe sabse zyada shock kis baat par laga?

${hashtags}

## Tags (comma, YouTube Studio ke liye)
${tags.join(', ')}

## Pinned comment
${hook ? `Sawal: ${hook} ` : ''}Apna jawab comment mein likho 👇 Sabse best jawab ko agli video mein shoutout milega!

## Thumbnail
systems/thumbnail-generator.mjs se 3 variants bane hain — bade text wala (thumb-1) Shorts feed ke liye, stamp wala (thumb-3) curiosity ke liye.
`;
if (out) { writeFileSync(out, pack); console.log('Wrote', out); }
console.log(pack);
