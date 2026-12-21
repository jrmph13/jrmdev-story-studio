// JrmDevstory: basahin ang nakatagong tatak sa isang video.
//   node verify-mark.mjs out/story.mp4
// (c) JrmDev. All rights reserved. Tingnan ang LICENSE.txt.
import {spawnSync} from 'child_process';

const KEY = 'JrmDevstory', COLS = 48, S = 4;
const file = process.argv[2];
if (!file) { console.log('Gamit: node verify-mark.mjs <video.mp4> [--key JrmDevstory]'); process.exit(2); }
const ki = process.argv.indexOf('--key'); const key = ki > 0 ? process.argv[ki + 1] : KEY;

const ff = (args, opts = {}) => {
  let r = spawnSync('ffmpeg', args, {maxBuffer: 1 << 30, ...opts});
  if (r.error) r = spawnSync('npx', ['remotion', 'ffmpeg', ...args], {maxBuffer: 1 << 30, shell: process.platform === 'win32', ...opts});
  return r;
};
const probe = ff(['-hide_banner', '-i', file]);
const m = String(probe.stderr).match(/Video:.*?(\d{2,5})x(\d{2,5})/);
if (!m) { console.log('Hindi mabasa ang video: ' + file); process.exit(2); }
const W = +m[1], H = +m[2];
const rows = Math.max(8, Math.round((COLS * H) / W));
const fw = COLS * S, fh = rows * S;
const raw = ff(['-v', 'error', '-i', file, '-vf', `fps=3,scale=${fw}:${fh}:flags=area,format=gray`, '-f', 'rawvideo', '-']).stdout;
const F = Math.floor(raw.length / (fw * fh));
if (!F) { console.log('Walang frames na nabasa.'); process.exit(2); }

const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };
const pattern = (k) => { let a = fnv(k + ':' + rows); const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return Array.from({length: rows * COLS}, () => (rnd() < 0.5 ? -1 : 1)); };
const hp = (v) => v.map((x, i) => { const r = Math.floor(i / COLS), c = i % COLS; let s = 0, n = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if ((dr || dc) && rr >= 0 && rr < rows && cc >= 0 && cc < COLS) { s += v[rr * COLS + cc]; n++; } } return x - s / n; });
const corr = (a, b) => { let ab = 0, aa = 0, bb = 0; for (let i = 0; i < a.length; i++) { ab += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i]; } return aa && bb ? ab / Math.sqrt(aa * bb) : 0; };

const q = hp(pattern(key));
const N = rows * COLS;
let zs = [], acc = new Array(N).fill(0);
for (let f = 0; f < F; f++) {
  const off = f * fw * fh, blocks = new Array(N).fill(0);
  for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) blocks[Math.floor(y / S) * COLS + Math.floor(x / S)] += raw[off + y * fw + x];
  const r = hp(blocks.map((v) => v / (S * S)));
  r.forEach((v, i) => { acc[i] += v; });
  zs.push(corr(r, q) * Math.sqrt(N));
}
const zAll = corr(acc, q) * Math.sqrt(N);
const zMean = zs.reduce((a, b) => a + b, 0) / zs.length;
const hit = zs.filter((z) => z > 3).length / zs.length;
const found = zAll >= 6 && zMean >= 3;
console.log(`Video: ${file} (${W}x${H}, ${F} frames na sinuri)`);
console.log(`Lakas ng tatak "${key}": kabuuan ${zAll.toFixed(1)}, average bawat frame ${zMean.toFixed(1)}, ${(hit * 100).toFixed(0)}% ng frames ang malinaw`);
console.log(found ? `MAY TATAK: nakita ang nakatagong "${key}" sa video na ito.` : `WALANG malinaw na tatak na "${key}" (kailangan ang kabuuan >= 6).`);
process.exit(found ? 0 : 1);
