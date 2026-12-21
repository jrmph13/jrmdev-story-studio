// Isang command na export (Windows, Mac, Linux)
//   node export.mjs                    -> final, format ng story (default 9:16)
//   node export.mjs draft              -> kalahating resolution
//   node export.mjs final --formats 9:16,16:9,1:1   -> multi-platform (Reels/TikTok/Shorts + YouTube + FB feed)
import {execSync} from 'child_process';
import fs from 'fs';
import os from 'os';
import {BRAND_METADATA, addCaptionCredit} from './brand-check.mjs';   // brand lock: hihinto kapag binago ang branding

const args = process.argv.slice(2);
const Q = args.find((a) => a === 'final' || a === 'draft') || 'final';
const fi = args.indexOf('--formats');
const storyPath = 'public/story.json';
const story0 = JSON.parse(fs.readFileSync(storyPath, 'utf8'));
const main = story0.format ?? '9:16';
const formats = fi > 0 ? args[fi + 1].split(',') : [main];
const run = (c) => { console.log('> ' + c); execSync(c, {stdio: 'inherit'}); };
const cores = os.cpus().length;
const gpu = process.platform !== 'linux' || fs.existsSync('/dev/nvidia0') || fs.existsSync('/dev/dri/renderD128');
const gl = gpu ? 'angle' : 'swangle';
const scale = Q === 'draft' ? 0.5 : 1;
const extra = Q === 'draft' ? '--scale=0.5' : '';
const tag = (f) => f.replace(':', 'x');
const meta = Object.entries(BRAND_METADATA).map(([k, v]) => `--metadata="${k}=${v}"`).join(' ');   // Created by JrmDev sa loob ng mp4
fs.mkdirSync('out', {recursive: true});
const t0 = Date.now();
if (!fs.existsSync('node_modules')) run('npm install --no-audit --no-fund');

const outs = [];
try {
  for (const fmt of formats) {
    const isMain = fmt === main;
    const dir = isMain ? 'shots' : `shots_${tag(fmt)}`;
    const story = {...story0};
    if (story.mode === '3d') {
      console.log(`\n== 3D shots (${fmt}) ==`);
      if (!process.env.SKIP3D) run(`node fast/render.mjs --scale ${scale} --format ${fmt} --out public/${dir}`);
      story.prerendered = true; story.shotsDir = dir;
    }
    fs.writeFileSync(storyPath, JSON.stringify(story));
    fs.writeFileSync('out/props.json', JSON.stringify({format: fmt}));
    const v = isMain ? 'out/story.mp4' : `out/story_${tag(fmt)}.mp4`;
    const th = isMain ? 'out/thumbnail.png' : `out/thumbnail_${tag(fmt)}.png`;
    console.log(`\n== video ${fmt} (GL=${gl}, ${cores} cores) ==`);
    run(`npx remotion render Story ${v} --props=out/props.json --codec=h264 --crf=20 --x264-preset=veryfast --gl=${gl} --concurrency=${cores} --jpeg-quality=85 ${meta} ${extra}`);
    run(`npx remotion still Thumbnail ${th} --props=out/props.json --gl=${gl} ${extra}`);
    outs.push(v, th);
  }
} finally {
  fs.writeFileSync(storyPath, JSON.stringify(story0));
}
['caption.txt', 'out/caption.txt', '../caption.txt'].forEach((f) => addCaptionCredit(f));   // laging may credit sa dulo ng caption
console.log(`\nTAPOS sa ${Math.round((Date.now() - t0) / 1000)}s:\n  ` + outs.join('\n  ') + (fs.existsSync('caption.txt') ? '\n  caption.txt' : ''));
