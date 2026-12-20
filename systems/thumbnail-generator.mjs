#!/usr/bin/env node
// thumbnail-generator.mjs — 3 thumbnail variants (1280x720 JPG) from project.json
// Usage: node systems/thumbnail-generator.mjs <project.json> [outDir] [--image bg.jpg]
// Variants: 1) big-text-left  2) object-right (image/placeholder right, text left)  3) stamp
// Rasterizer: sharp if installed, else Pillow (python3, already on this machine),
// else writes SVG only. No headless Chrome on this box (checked 2026-12-20), so
// Pillow is the working path; fonts come from assets/fonts/.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const studio = resolve(here, '..');
const args = process.argv.slice(2);
const projPath = args.find(a => !a.startsWith('--')) || join(studio, 'templates-niche/documentary-scrapbook/project.example.json');
const imgIdx = args.indexOf('--image');
const bgImage = imgIdx >= 0 ? resolve(args[imgIdx + 1]) : null;
const outDir = resolve(args.filter(a => !a.startsWith('--'))[1] || join(here, 'thumbnails'));
mkdirSync(outDir, { recursive: true });

const proj = JSON.parse(readFileSync(projPath, 'utf8'));
const scene = (proj.scenes || [])[0] || {};
const headline = (scene.headline || proj.title || 'VIDEO').toUpperCase();
const sub = scene.sub || '';
const stamp = scene.stamp || 'DEKHO!';
const title = proj.title || headline;

// Niche accent colours (mirrors templates-niche/*/template.json palettes)
const ACCENT = { 'documentary-scrapbook':'#FFC53D','cinematic-ai-concept':'#E8B34B','3d-product-car':'#35D0FF',
  'tech-explainer':'#0284C7','finance-charts':'#4ADE80','history-map':'#9A3412','story-motivational':'#FFB020',
  'kids-rhyme':'#DC2626','news-style':'#FDE047','listicle-countdown':'#F0ABFC','before-after':'#34D399','quiz':'#DC2626' };
const accent = ACCENT[proj.niche] || '#FFC53D';

const spec = { headline, sub, stamp, title, accent, bgImage,
  fonts: { display: join(studio,'assets/fonts/ArchivoBlack-Regular.ttf'),
           anton: join(studio,'assets/fonts/Anton-Regular.ttf'),
           hindi: join(studio,'assets/fonts/Hind-Bold.ttf') },
  outDir };
const specPath = join(outDir, '.thumb-spec.json');
writeFileSync(specPath, JSON.stringify(spec, null, 2));

const py = String.raw`
import json, sys, textwrap
from PIL import Image, ImageDraw, ImageFont, ImageFilter
spec = json.load(open(sys.argv[1]))
W,H = 1280,720
def font(p,s):
    try: return ImageFont.truetype(p,s)
    except Exception: return ImageFont.load_default()
def wrap(draw,text,f,maxw):
    words,lines,cur=text.split(),[],""
    for w in words:
        t=(cur+" "+w).strip()
        if draw.textlength(t,font=f)<=maxw: cur=t
        else:
            if cur: lines.append(cur)
            cur=w
    if cur: lines.append(cur)
    return lines[:4]
def base():
    if spec.get("bgImage"):
        im=Image.open(spec["bgImage"]).convert("RGB")
        im=im.resize((W,int(H*im.width/W))) if im.width else im
        # cover-crop
        scale=max(W/im.width,H/im.height); im=im.resize((int(im.width*scale),int(im.height*scale)))
        x=(im.width-W)//2; y=(im.height-H)//2; im=im.crop((x,y,x+W,y+H))
        im=im.filter(ImageFilter.GaussianBlur(2))
        dark=Image.new("RGB",(W,H),(10,8,5)); return Image.blend(im,dark,0.45)
    im=Image.new("RGB",(W,H),(18,14,10)); d=ImageDraw.Draw(im)
    for y in range(H): d.line([(0,y),(W,y)],fill=(18+int(30*y/H),14+int(18*y/H),10))
    return im
def text_block(d,x,y,maxw,size,color="#FFFFFF"):
    f=font(spec["fonts"]["display"],size)
    lines=wrap(d,spec["headline"],f,maxw)
    while len(lines)>3 and size>48:
        size-=10; f=font(spec["fonts"]["display"],size); lines=wrap(d,spec["headline"],f,maxw)
    for ln in lines:
        d.text((x+5,y+5),ln,font=f,fill="#000000"); d.text((x,y),ln,font=f,fill=color); y+=int(size*1.12)
    return y
def sub_text(d,x,y,maxw):
    if not spec["sub"]: return y
    f=font(spec["fonts"]["hindi"],44)
    for ln in wrap(d,spec["sub"],f,maxw)[:2]:
        d.text((x,y),ln,font=f,fill=spec["accent"]); y+=54
    return y
outs=[]
# 1 big text left
im=base(); d=ImageDraw.Draw(im); d.rectangle([0,0,26,H],fill=spec["accent"])
y=text_block(d,70,120,900,118); sub_text(d,74,y+24,860)
im.save(spec["outDir"]+"/thumb-1-bigtext.jpg",quality=90); outs.append("thumb-1-bigtext.jpg")
# 2 object/face right placeholder
im=base(); d=ImageDraw.Draw(im)
if spec.get("bgImage"):
    obj=Image.open(spec["bgImage"]).convert("RGB"); s=max(560/obj.width,H/obj.height)
    obj=obj.resize((int(obj.width*s),int(obj.height*s))); obj=obj.crop((0,0,560,H)); im.paste(obj,(W-560,0)); d=ImageDraw.Draw(im)
else:
    d.rounded_rectangle([W-540,60,W-60,H-60],radius=36,outline=spec["accent"],width=8)
    f=font(spec["fonts"]["hindi"],40); d.multiline_text((W-480,300),"FACE /\nOBJECT\nYAHAN",font=f,fill="#FFFFFF",spacing=10)
y=text_block(d,60,140,640,96); sub_text(d,64,y+20,620)
im.save(spec["outDir"]+"/thumb-2-object-right.jpg",quality=90); outs.append("thumb-2-object-right.jpg")
# 3 stamp style
im=base(); d=ImageDraw.Draw(im); y=text_block(d,70,90,1080,104); sub_text(d,74,y+18,1000)
stamp=Image.new("RGBA",(520,190),(0,0,0,0)); sd=ImageDraw.Draw(stamp)
sd.rounded_rectangle([8,8,512,182],radius=18,outline="#E11D48",width=12)
f=font(spec["fonts"]["anton"],86); tw=sd.textlength(spec["stamp"],font=f)
sd.text(((520-tw)//2,42),spec["stamp"],font=f,fill="#E11D48")
stamp=stamp.rotate(-8,expand=True,resample=Image.BICUBIC)
im.paste(stamp,(W-620,H-300),stamp)
im.save(spec["outDir"]+"/thumb-3-stamp.jpg",quality=90); outs.append("thumb-3-stamp.jpg")
print("\n".join(outs))
`;
const r = spawnSync('python3', ['-c', py, specPath], { encoding: 'utf8' });
if (r.status !== 0) {
  console.error('Pillow rasterize failed, writing SVG fallback.\n', r.stderr);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><rect width="1280" height="720" fill="#120E0A"/><text x="70" y="220" font-family="sans-serif" font-size="110" font-weight="900" fill="#fff">${headline}</text><text x="74" y="300" font-size="44" fill="${accent}">${sub}</text></svg>`;
  writeFileSync(join(outDir, 'thumb-1-bigtext.svg'), svg);
  console.log('SVG fallback:', join(outDir, 'thumb-1-bigtext.svg'));
  process.exit(0);
}
console.log('Thumbnails (1280x720 JPG) in', outDir);
for (const f of r.stdout.trim().split('\n')) console.log(' -', join(outDir, f));
