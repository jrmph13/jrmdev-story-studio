// Procedural textures (deterministic, walang image files) para realistic pero consistent
import * as THREE from 'three';
import {random} from 'remotion';

const cache = new Map<string, THREE.Texture>();

function make(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number]) {
  const k = key + repeat.join('x');
  if (cache.has(k)) return cache.get(k)!;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(k, t);
  return t;
}

const shade = (hex: string, k: number) => {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, k);
  return '#' + c.getHexString();
};

export const woodPlanks = (base = '#A86B3C', rep: [number, number] = [3, 3]) =>
  make('wood' + base, 512, 512, (g) => {
    const rows = 6, rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      let x = -random('wo' + r) * 300;
      while (x < 512) {
        const len = 180 + random('wl' + r + x) * 220;
        g.fillStyle = shade(base, (random('wc' + r + x) - 0.5) * 0.08);
        g.fillRect(x, r * rh, len, rh);
        for (let i = 0; i < 14; i++) { // grain
          g.strokeStyle = `rgba(60,30,10,${0.05 + random('wg' + r + x + i) * 0.08})`;
          g.lineWidth = 1 + random('ww' + i + r) * 2;
          const y = r * rh + random('wy' + r + x + i) * rh;
          g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + len * 0.3, y + 4, x + len * 0.6, y - 4, x + len, y); g.stroke();
        }
        g.fillStyle = 'rgba(30,15,5,0.55)'; g.fillRect(x, r * rh, 2, rh);
        x += len;
      }
      g.fillStyle = 'rgba(30,15,5,0.5)'; g.fillRect(0, r * rh, 512, 2);
    }
  }, rep);

export const tiles = (a = '#E8E4DC', b = '#CFC9BE', rep: [number, number] = [6, 6], checker = false) =>
  make('tile' + a + b + checker, 256, 256, (g) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      g.fillStyle = checker && (i + j) % 2 ? b : shade(a, (random('t' + i + j) - 0.5) * 0.03);
      g.fillRect(i * 128, j * 128, 128, 128);
    }
    g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 4;
    for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(256, i * 128); g.stroke(); }
  }, rep);

export const paint = (base = '#EDE7DD', rep: [number, number] = [2, 2]) =>
  make('paint' + base, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = `rgba(${random('pn' + i) > 0.5 ? '255,255,255' : '0,0,0'},0.025)`;
      g.fillRect(random('px' + i) * 256, random('py' + i) * 256, 2 + random('ps' + i) * 5, 2 + random('pq' + i) * 5);
    }
  }, rep);

export const concrete = (base = '#9C9C98', rep: [number, number] = [3, 3]) =>
  make('conc' + base, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2500; i++) {
      g.fillStyle = `rgba(0,0,0,${random('cc' + i) * 0.06})`;
      g.fillRect(random('cx' + i) * 256, random('cy' + i) * 256, 1 + random('cs' + i) * 3, 1 + random('cs2' + i) * 3);
    }
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256);
  }, rep);

export const chalkboard = () =>
  make('chalk', 512, 256, (g) => {
    g.fillStyle = '#24402F'; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 40; i++) { // chalk smudges
      g.fillStyle = `rgba(255,255,255,${0.02 + random('ch' + i) * 0.04})`;
      g.beginPath(); g.ellipse(random('chx' + i) * 512, random('chy' + i) * 256, 30 + random('chr' + i) * 60, 10 + random('chq' + i) * 20, random('cha' + i), 0, 7); g.fill();
    }
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 3; g.font = '28px Georgia';
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText('Petsa: ____', 30, 50);
    g.fillText('Aralin 5', 200, 120); g.beginPath(); g.moveTo(200, 130); g.lineTo(320, 130); g.stroke();
  }, [1, 1]);

export const books = () =>
  make('books', 256, 64, (g) => {
    let x = 0; let i = 0;
    const cols = ['#8E2C2C', '#2C4A8E', '#2E7D4F', '#C9A227', '#5B3A7A', '#B5651D', '#333'];
    while (x < 256) {
      const w = 8 + random('bw' + i) * 14, h = 40 + random('bh' + i) * 24;
      g.fillStyle = cols[Math.floor(random('bc' + i) * cols.length)]; g.fillRect(x, 64 - h, w - 1, h);
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x + 2, 64 - h + 6, w - 5, 2);
      x += w; i++;
    }
  }, [1, 1]);

export const poster = (title: string, bg = '#F2C14E', fg = '#1E2A5A') =>
  make('poster' + title + bg, 256, 340, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 256, 340);
    g.fillStyle = fg; g.font = 'bold 34px Arial'; g.textAlign = 'center';
    title.split('\n').forEach((l, i) => g.fillText(l, 128, 80 + i * 42));
    g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 5; i++) g.fillRect(30, 200 + i * 22, 196 - random('pl' + i + title) * 80, 10);
  }, [1, 1]);

export const nightSky = () =>
  make('night', 256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0A0F35'); gr.addColorStop(1, '#27306B');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,230,${0.4 + random('st' + i) * 0.6})`; g.beginPath(); g.arc(random('sx' + i) * 256, random('sy' + i) * 180, random('sr' + i) * 1.6, 0, 7); g.fill(); }
    g.fillStyle = '#141A40'; g.beginPath(); g.moveTo(0, 256); for (let x = 0; x <= 256; x += 32) g.lineTo(x, 200 - random('m' + x) * 40); g.lineTo(256, 256); g.fill();
  }, [1, 1]);

export const daySky = () =>
  make('day', 256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#7EC8F2'); gr.addColorStop(1, '#DFF3FF');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(random('cl' + i) * 256, 40 + random('cy' + i) * 80, 30, 12, 0, 0, 7); g.fill(); }
    g.fillStyle = '#5E9E5A'; g.fillRect(0, 200, 256, 56);
    g.fillStyle = '#3F7A44'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(i * 36 + 10, 200, 18 + random('tr' + i) * 10, Math.PI, 0); g.fill(); }
  }, [1, 1]);

export const bamboo = (base = '#C9A86A', rep: [number, number] = [4, 1]) =>
  make('bamboo' + base, 256, 256, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = shade(base, (random('bb' + i) - 0.5) * 0.1); g.fillRect(i * 32, 0, 32, 256);
      g.fillStyle = 'rgba(80,50,20,0.35)'; g.fillRect(i * 32, 0, 3, 256);
      const n = 60 + random('bn' + i) * 60; for (let y = n; y < 256; y += 90) { g.fillStyle = 'rgba(80,50,20,0.45)'; g.fillRect(i * 32, y, 32, 4); }
    }
  }, rep);
export const plywood = (base = '#D8B98A', rep: [number, number] = [2, 1]) =>
  make('ply' + base, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(120,80,40,${0.08 + random('pw' + i) * 0.1})`; g.lineWidth = 2; g.beginPath(); const y = random('py' + i) * 256; g.moveTo(0, y); g.bezierCurveTo(80, y + 10, 170, y - 10, 256, y + 4); g.stroke(); }
    g.fillStyle = 'rgba(60,40,20,0.5)'; g.fillRect(0, 0, 3, 256); g.fillRect(253, 0, 3, 256);
  }, rep);
export const label = (text: string, bg: string, fg: string) => poster(text, bg, fg);

export const canLabel = (text: string, color = '#2C6FB8') =>
  make('can' + text + color, 1024, 256, (g) => {
    g.fillStyle = '#F4EBD5'; g.fillRect(0, 0, 1024, 256);
    g.fillStyle = color; g.fillRect(0, 0, 1024, 92);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 64px Arial'; g.textAlign = 'center';
    [256, 768].forEach((x) => g.fillText('GATAS', x, 70));
    g.fillStyle = '#1E2A5A'; g.font = 'italic bold 58px Georgia';
    [256, 768].forEach((x) => g.fillText(text, x, 180));
    g.fillStyle = color; g.fillRect(0, 236, 1024, 20);
  }, [1, 1]);

export const corrugated = (base = '#8E979E', rep: [number, number] = [4, 1]) =>
  make('corr' + base, 256, 64, (g) => {
    for (let x = 0; x < 256; x++) { const k = Math.sin((x / 256) * Math.PI * 16); g.fillStyle = shade(base, k * 0.08); g.fillRect(x, 0, 1, 64); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(120,60,30,${random('rust' + i) * 0.15})`; g.fillRect(random('rx' + i) * 256, random('ry' + i) * 64, 4 + random('rw' + i) * 10, 2 + random('rh' + i) * 6); }
  }, rep);
