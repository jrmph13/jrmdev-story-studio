// Mabilis na pre-render ng 3D shots → public/shots/shot_<i>.mp4
// Usage (sa loob ng video/): node fast/render.mjs [--scale 0.5] [--pages 2]
import puppeteer from 'puppeteer-core';
import {spawn, execSync} from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';
import '../brand-check.mjs';   // brand lock: hihinto kapag binago ang branding

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const scale = +arg('--scale', '1');
const story = JSON.parse(fs.readFileSync('public/story.json', 'utf8'));
const tl = JSON.parse(fs.readFileSync('public/timeline.json', 'utf8'));
const SIZES = {'9:16': [1080, 1920], '16:9': [1920, 1080], '1:1': [1080, 1080], '4:5': [1080, 1350]};
const fmt = arg('--format', story.format ?? '9:16');
const [W0, H0] = SIZES[fmt] ?? SIZES['9:16'];
const outDir = arg('--out', 'public/shots');
const W = Math.round(W0 * scale / 2) * 2, H = Math.round(H0 * scale / 2) * 2;
const pages = +arg('--pages', String(Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2) || 1))));

// i-bundle ang scene
const esbuild = await import('esbuild');
esbuild.buildSync({entryPoints: ['fast/scene.tsx'], bundle: true, outfile: 'fast/bundle.js', format: 'iife', jsx: 'automatic', loader: {'.tsx': 'tsx'}, define: {'process.env.NODE_ENV': '"production"'}, minify: true, logLevel: 'error'});
fs.writeFileSync('fast/index.html', '<!doctype html><html><body style="margin:0;background:#000"><script src="bundle.js"></script></body></html>');

// browser: Chrome ng Remotion; GPU kung meron
const findChrome = () => {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const walk = (d, depth = 0) => {
    if (depth > 6 || !fs.existsSync(d)) return null;
    for (const e of fs.readdirSync(d, {withFileTypes: true})) {
      const p = path.join(d, e.name);
      if (e.isFile() && /^chrome-headless-shell(\.exe)?$/.test(e.name)) return path.resolve(p);
      if (e.isDirectory()) { const r = walk(p, depth + 1); if (r) return r; }
    }
    return null;
  };
  return walk('node_modules/.remotion');
};
if (!findChrome()) execSync('npx remotion browser ensure', {stdio: 'inherit'});
const gpu = process.platform !== 'linux' || fs.existsSync('/dev/nvidia0') || fs.existsSync('/dev/dri/renderD128');
const gl = gpu ? ['--use-gl=angle', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const browser = await puppeteer.launch({executablePath: findChrome(), args: [...gl, '--no-sandbox', '--allow-file-access-from-files', '--disable-web-security']});

fs.mkdirSync(outDir, {recursive: true});
const only = arg('--only', '') ? arg('--only', '').split(',').map(Number) : null;  // hal. --only 2,5 = ulitin lang ang shot 2 at 5
const jobs = tl.shots.filter((t) => story.mode === '3d' && !story.shots[t.i].card && (!only || only.includes(t.i)));
const total = jobs.reduce((a, t) => a + t.dur, 0);
let done = 0; const t0 = Date.now();

const worker = async () => {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await page.goto(new URL('file:///' + path.resolve('fast/index.html').replace(/\\/g, '/').replace(/^\//, '')).href);
  await page.waitForFunction('window.ready === true');
  await page.evaluate((s, t, w, h) => window.setup(s, t, w, h), story, tl, W, H);
  while (jobs.length) {
    const t = jobs.shift();
    const out = `${outDir}/shot_${t.i}.mp4`;
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(tl.fps ?? 30), '-c:v', 'mjpeg', '-i', '-',
      '-vf', `scale=${W0}:${H0}`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', out]);
    for (let f = 0; f < t.dur; f++) {
      const url = await page.evaluate((i, f) => window.renderFrame(i, f), t.i, f);
      if (f === Math.min(20, t.dur - 1)) fs.writeFileSync(`${outDir}/shot_${t.i}.jpg`, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
      if (!ff.stdin.write(Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
      done++;
      if (done % 30 === 0) { const s = (Date.now() - t0) / 1000; console.log(`3D: ${done}/${total} frames  ${(s / done).toFixed(2)}s/frame  ~${Math.round((total - done) * s / done)}s natitira`); }
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  }
};
await Promise.all(Array.from({length: pages}, worker));
await browser.close();
console.log(`3D tapos: ${total} frames sa ${((Date.now() - t0) / 1000).toFixed(1)}s (${pages} page, GPU=${gpu})`);
