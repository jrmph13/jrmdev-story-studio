// Tunay na 3D toon character (cel shading + outline) para sa mode: "3d".
// Units: metro. Nakaharap sa +z kapag rotY = 0. Paa sa y=0.
import React from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import type {CharProps, Expression, HoldName} from './Character';
import {RealHair, RealHairStyle, REAL_STYLES} from './Hair3D';
import {skinOf, hairOf} from './palette';
import {brandBadgeImg} from '../brand';
import {assertBrand} from '../guard';

export type Acc = 'backpack' | 'cap' | 'salakot' | 'bow' | 'tie' | 'watch' | 'earrings' | 'necklace' | 'scarf' | 'beanie' | 'headphones' | 'mask'
  | 'hairclip' | 'flower' | 'sunglasses' | 'bucketHat' | 'fedora' | 'bandana' | 'hijab' | 'tiara' | 'hairband' | 'hoopEarrings' | 'bracelet' | 'pearls' | 'bowtie' | 'apronAcc' | 'stethoscope' | 'lanyard';
export type Hold = HoldName;
export type Pose3D = NonNullable<CharProps['pose']> | 'walk';  // kasama ang wipeTears, coverFace, hug, facepalm, clap, cheer, bow, run, jump, pray, phoneCall, scratchHead, thumbsUp, handOnChest, shiver, reach, sitCry, sitPhone
export type Char3DProps = Omit<Partial<CharProps>, 'pose'> & {
  id: string; frame: number; pos: [number, number, number]; rotY: number; pose?: Pose3D;
  ink: string; face: string; headK?: number; lookAt?: number;   // lookAt: ikot ng ulo (rad)
  acc?: Acc[];          // accessories
  faceStyle?: 'simple' | 'detailed';
  seatH?: number;       // taas ng upuan (m) para eksaktong nakalapat
  recline?: number;     // sandal paatras (rad), hal. sa sofa
  age?: 'kid' | 'adult' | 'old';
  iris?: string;
  badgeImg?: HTMLImageElement | null;   // hindi na ginagamit: laging ang naka-embed na badge (src/brand.ts)
  hairDetail?: 'simple' | 'detailed';
  hold?: Hold;          // hawak sa kanang kamay
};

const R = 0.28;                 // radius ng ulo
const HIP_STAND = 0.42, HIP_SIT = 0.48;

// ---------- toon material ----------
const gradCache = new Map<number, THREE.DataTexture>();
const toonGrad = () => {
  if (gradCache.has(3)) return gradCache.get(3)!;
  const d = new Uint8Array([165, 165, 165, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  gradCache.set(3, t); return t;
};
const Toon: React.FC<{c: string; map?: THREE.Texture; transparent?: boolean}> = ({c, map, transparent}) => (
  <meshToonMaterial color={c} map={map} gradientMap={toonGrad()} transparent={transparent} alphaTest={transparent ? 0.05 : 0} />
);
const Ink: React.FC<{c: string}> = ({c}) => <meshBasicMaterial color={c} side={THREE.BackSide} />;

// mesh + inverted-hull outline
const Out: React.FC<{geo: React.ReactNode; c: string; ink: string; p?: [number, number, number]; s?: [number, number, number]; r?: [number, number, number]; w?: number; map?: THREE.Texture; noOutline?: boolean}> = ({geo, c, ink, p, s = [1, 1, 1], r, w = 0.018, map, noOutline}) => (
  <group position={p} rotation={r}>
    <mesh scale={s} castShadow>{geo}<Toon c={c} map={map} /></mesh>
    {!noOutline && <mesh scale={[s[0] * (1 + w / 0.2), s[1] * (1 + w / 0.25), s[2] * (1 + w / 0.2)]}>{geo}<Ink c={ink} /></mesh>}
  </group>
);

// limb (cylinder) mula A papunta B
const Limb: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; c: string; cap?: boolean}> = ({a, b, r, c, cap = true}) => {
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const len = a.distanceTo(b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return (
    <group>
      <mesh position={mid} quaternion={q} castShadow><cylinderGeometry args={[r, r, len, 10]} /><meshBasicMaterial color={c} /></mesh>
      {cap && <mesh position={b} castShadow><sphereGeometry args={[r, 10, 8]} /><meshBasicMaterial color={c} /></mesh>}
    </group>
  );
};

// ---------- canvas textures: mukha at damit ----------
const texCache = new Map<string, THREE.CanvasTexture>();
const canvasTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  if (texCache.has(key)) return texCache.get(key)!;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texCache.set(key, t); return t;
};

// ---------- brand lock: logo (badge ng may-ari) sa bag, backpack, at sombrero ----------
// Laging ang naka-embed na badge (src/brand.ts); hindi ito mapapalitan sa story.json.
const badgeDecalTex = () => {
  assertBrand('decal', 0xc500d59a);
  const im = brandBadgeImg();
  return canvasTex(`brandDecal${im ? 1 : 0}`, 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    if (!im) return;
    g.save(); g.beginPath(); g.arc(128, 128, 118, 0, 7); g.clip(); g.drawImage(im, 10, 10, 236, 236); g.restore();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke();
  });
};
export const BadgeDecal: React.FC<{size: number; p: [number, number, number]; r?: [number, number, number]; lit?: boolean}> = ({size, p, r, lit}) => (
  <mesh position={p} rotation={r}><planeGeometry args={[size, size]} />
    {lit ? <meshStandardMaterial map={badgeDecalTex()} transparent alphaTest={0.05} roughness={0.8} /> : <meshBasicMaterial map={badgeDecalTex()} transparent alphaTest={0.05} />}</mesh>
);

const faceTex = (ink: string, e: Expression, blink: number, open: boolean, glasses: boolean, sweat: boolean, tears: boolean, blush: boolean, facial = '', fc = '#222') =>
  canvasTex(`face${ink}${e}${blink.toFixed(1)}${open}${glasses}${sweat}${tears}${blush}${facial}${fc}`, 512, 512, (g) => {
    // canvas = harap ng ulo (±57° pahalang, ±52° patayo). gitna = 256,256
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = ink; g.fillStyle = ink;
    const ex = 70, ey = 250, er = 17;
    const L = (x1: number, y1: number, x2: number, y2: number, w: number) => { g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    // kilay
    const tilt = e === 'sad' || e === 'worried' || e === 'crying' ? -1 : e === 'angry' ? 1 : 0;
    const raise = e === 'happy' || e === 'shocked' ? -14 : 0;
    [-1, 1].forEach((s) => {
      const cx = 256 + s * ex;
      const sm = e === 'smug' && s === 1 ? -16 : 0;
      L(cx - s * 34, 178 + raise + sm + tilt * 12, cx + s * 34, 178 + raise + sm - tilt * 10, 13);
    });
    // mata
    [-1, 1].forEach((s) => {
      const cx = 256 + s * ex;
      if (e === 'happy' || e === 'crying') { g.lineWidth = 11; g.beginPath(); g.arc(cx, ey + 12, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); return; }
      if (e === 'shocked') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx, ey, 30, 30 * blink, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = ink; g.beginPath(); g.ellipse(cx, ey, 12, 12 * blink, 0, 0, 7); g.fill(); return; }
      const ry = (e === 'smug' ? er * 0.6 : er * 1.2) * blink;
      g.beginPath(); g.ellipse(cx, ey + (e === 'sad' ? 6 : 0), er, Math.max(ry, 2), 0, 0, 7); g.fill();
      if (blink > 0.5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + 6, ey - 7, 5, 0, 7); g.fill(); g.fillStyle = ink; }
    });
    // bibig
    const my = 335, mw = 44;
    g.lineWidth = 10;
    if (open || e === 'shocked') { g.fillStyle = '#5A0F14'; g.beginPath(); g.ellipse(256, my, 26, 22, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); }
    else if (e === 'happy') { g.fillStyle = '#5A0F14'; g.beginPath(); g.moveTo(256 - mw, my - 10); g.quadraticCurveTo(256, my + 55, 256 + mw, my - 10); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = '#E86A7A'; g.beginPath(); g.ellipse(256, my + 18, 18, 8, 0, 0, 7); g.fill(); }
    else if (e === 'smug') { g.beginPath(); g.moveTo(256 - mw, my); g.quadraticCurveTo(256, my + 24, 256 + mw + 6, my - 18); g.stroke(); }
    else if (e === 'sad' || e === 'crying') { g.beginPath(); g.moveTo(256 - mw * 0.8, my + 14); g.quadraticCurveTo(256, my - 22, 256 + mw * 0.8, my + 14); g.stroke(); }
    else if (e === 'worried') { g.beginPath(); g.moveTo(256 - 34, my); g.quadraticCurveTo(256 - 17, my - 12, 256, my); g.quadraticCurveTo(256 + 17, my + 12, 256 + 34, my); g.stroke(); }
    else if (e === 'angry') { g.fillStyle = '#fff'; g.fillRect(256 - 34, my - 10, 68, 20); g.lineWidth = 5; g.strokeRect(256 - 34, my - 10, 68, 20); }
    else L(256 - 24, my, 256 + 24, my, 10);
    // bigote / balbas
    if (facial) {
      g.fillStyle = fc; const my2 = 310;
      const stache = (k: number, th: number) => { g.beginPath(); g.moveTo(256 - 60 * k, my2 + 8); g.quadraticCurveTo(256 - 30 * k, my2 - th, 256, my2 - 4); g.quadraticCurveTo(256 + 30 * k, my2 - th, 256 + 60 * k, my2 + 8); g.quadraticCurveTo(256, my2 + 6, 256 - 60 * k, my2 + 8); g.fill(); };
      if (facial === 'moustache') stache(1, 24);
      if (facial === 'thickMoustache') stache(1.3, 40);
      if (facial === 'pencilMoustache') { g.fillRect(216, my2 - 2, 80, 6); }
      if (facial === 'goatee') { g.beginPath(); g.moveTo(236, 372); g.quadraticCurveTo(256, 420, 276, 372); g.fill(); stache(0.8, 16); }
      if (facial === 'stubble') { g.globalAlpha = 0.18; g.beginPath(); g.ellipse(256, 360, 150, 100, 0, 0, Math.PI); g.fill(); g.globalAlpha = 1; }
      if (facial === 'beard' || facial === 'fullBeard') { g.globalAlpha = facial === 'beard' ? 0.85 : 1; g.beginPath(); g.moveTo(110, 270); g.quadraticCurveTo(130, 470, 256, 490); g.quadraticCurveTo(382, 470, 402, 270); g.quadraticCurveTo(330, 390, 256, 380); g.quadraticCurveTo(182, 390, 110, 270); g.fill(); g.globalAlpha = 1; stache(1.1, 28); }
    }
    if (blush) { g.fillStyle = 'rgba(255,120,140,0.45)'; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(256 + s * 120, 300, 32, 18, 0, 0, 7); g.fill(); }); }
    if (glasses) { g.lineWidth = 6; [-1, 1].forEach((s) => { g.beginPath(); g.arc(256 + s * ex, ey, 40, 0, 7); g.stroke(); }); L(256 - 30, ey, 256 + 30, ey, 6); }
    const drop = (x: number, y: number) => { g.fillStyle = '#6EC6FF'; g.beginPath(); g.moveTo(x, y - 22); g.quadraticCurveTo(x + 16, y + 6, x, y + 14); g.quadraticCurveTo(x - 16, y + 6, x, y - 22); g.fill(); g.lineWidth = 3; g.stroke(); };
    if (sweat || e === 'worried') drop(400, 170);
    if (tears || e === 'crying') { drop(256 - ex, ey + 50); drop(256 + ex, ey + 60); }
  });


// ---------- DETAILED face (faceStyle: "detailed") ----------
type EyeM = 'open' | 'closedHappy' | 'closedTight' | 'half' | 'heart' | 'small' | 'side' | 'up' | 'wink';
type BrowM = 'neutral' | 'sad' | 'verySad' | 'angry' | 'up' | 'asym' | 'soft';
type MouthM = 'line' | 'smile' | 'grin' | 'laugh' | 'wail' | 'shout' | 'wavy' | 'quiver' | 'o' | 'side' | 'frown' | 'smirk';
const EXPR: Record<string, {eye: EyeM; brow: BrowM; mouth: MouthM; tears?: 'pool' | 'stream' | 'joy'; blush?: number; lines?: boolean; sweat?: boolean; redNose?: boolean}> = {
  neutral: {eye: 'open', brow: 'neutral', mouth: 'line'},
  happy: {eye: 'closedHappy', brow: 'up', mouth: 'grin'},
  smug: {eye: 'half', brow: 'asym', mouth: 'smirk'},
  sad: {eye: 'open', brow: 'sad', mouth: 'wavy', tears: 'pool'},
  worried: {eye: 'open', brow: 'sad', mouth: 'wavy', sweat: true},
  crying: {eye: 'closedTight', brow: 'verySad', mouth: 'quiver', tears: 'stream', blush: 0.45, redNose: true},
  sobbing: {eye: 'closedTight', brow: 'verySad', mouth: 'wail', tears: 'stream', blush: 0.55, redNose: true},
  teary: {eye: 'open', brow: 'sad', mouth: 'quiver', tears: 'pool', blush: 0.35},
  angry: {eye: 'open', brow: 'angry', mouth: 'frown'},
  shout: {eye: 'small', brow: 'angry', mouth: 'shout', blush: 0.3},
  shocked: {eye: 'small', brow: 'up', mouth: 'o'},
  scared: {eye: 'small', brow: 'verySad', mouth: 'wavy', sweat: true},
  laughing: {eye: 'closedHappy', brow: 'up', mouth: 'laugh', tears: 'joy', blush: 0.4},
  love: {eye: 'heart', brow: 'soft', mouth: 'smile', blush: 0.55},
  embarrassed: {eye: 'side', brow: 'sad', mouth: 'wavy', blush: 0.6, lines: true, sweat: true},
  sleepy: {eye: 'half', brow: 'soft', mouth: 'o'},
  disgust: {eye: 'wink', brow: 'asym', mouth: 'side'},
  thinking: {eye: 'up', brow: 'asym', mouth: 'side'},
  proud: {eye: 'closedHappy', brow: 'up', mouth: 'smirk', blush: 0.3},
  relieved: {eye: 'closedHappy', brow: 'soft', mouth: 'smile', sweat: true},
};

export const faceTexHD = (ink: string, e: Expression, blink: number, open: boolean, glasses: boolean, sweat: boolean, tears: boolean, age: string, facial: string, fc: string, iris: string, female: boolean, tick = 0) =>
  canvasTex(`hd${ink}${e}${blink.toFixed(1)}${open}${glasses}${sweat}${tears}${age}${facial}${fc}${iris}${female}${tick}`, 1024, 1024, (g) => {
    g.scale(2, 2);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const X = EXPR[e] ?? EXPR.neutral;
    const C = 256, ey = 250, ex = 72, old = age === 'old';
    const line = (pts: number[][], w: number, col = ink) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
    const curve = (x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, w: number, col = ink) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2); g.stroke(); };
    // ----- blush / pulang ilong / hiya lines -----
    const bl = X.blush ?? 0.25;
    g.fillStyle = `rgba(255,105,125,${bl})`; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(C + s * 118, 312, 44, 24, 0, 0, 7); g.fill(); });
    if (X.lines) [-1, 1].forEach((s) => { for (let k = 0; k < 3; k++) line([[C + s * (98 + k * 14), 300], [C + s * (90 + k * 14), 322]], 3, 'rgba(200,60,80,0.8)'); });
    if (X.redNose) { g.fillStyle = 'rgba(235,90,100,0.45)'; g.beginPath(); g.ellipse(C + 2, 300, 18, 12, 0, 0, 7); g.fill(); }
    // ----- kilay -----
    [-1, 1].forEach((s) => {
      const cx = C + s * ex; let inner = 0, outer = 0, lift = 0, arc = -12;
      switch (X.brow) {
        case 'sad': inner = -12; outer = 6; break;
        case 'verySad': inner = -22; outer = 12; arc = -6; break;
        case 'angry': inner = 16; outer = -8; arc = -4; break;
        case 'up': lift = -14; break;
        case 'soft': lift = -6; arc = -8; break;
        case 'asym': lift = s === 1 ? -16 : 2; break;
      }
      curve(cx - s * 38, 190 + lift + inner, cx, 176 + lift + arc + 12 + (X.brow === 'verySad' ? -6 : 0) - 12, cx + s * 36, 186 + lift + outer, 7, old ? '#6B6B6B' : ink);
      if (X.brow === 'verySad') curve(cx - s * 20, 168, cx - s * 10, 160, cx, 166, 2.5, 'rgba(110,70,60,0.5)'); // kunot ng noo
    });
    // ----- mata -----
    const shine = (cx: number, iy: number, big = false) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx + 7, iy - 9, big ? 9 : 7, big ? 7 : 5.5, -0.4, 0, 7); g.fill(); g.beginPath(); g.arc(cx - 8, iy + 9, big ? 4.5 : 3, 0, 7); g.fill(); if (big) { g.beginPath(); g.arc(cx + 10, iy + 6, 2.5, 0, 7); g.fill(); } };
    [-1, 1].forEach((s) => {
      const cx = C + s * ex;
      const em: EyeM = X.eye === 'wink' ? (s === 1 ? 'closedTight' : 'open') : X.eye;
      if (em === 'closedHappy') { curve(cx - 30, ey + 10, cx, ey - 22, cx + 30, ey + 10, 8); line([[cx + s * 30, ey + 8], [cx + s * 40, ey - 2]], 5); return; }
      if (em === 'closedTight') {
        // mahigpit na nakapikit (> <) na may pilikmata
        line([[cx - s * 30, ey - 12], [cx + s * 4, ey + 2], [cx - s * 30, ey + 12]], 8);
        if (female) line([[cx + s * 4, ey + 2], [cx + s * 16, ey - 6]], 4);
        curve(cx - 24, ey + 22, cx, ey + 30, cx + 24, ey + 22, 3, 'rgba(110,70,60,0.5)');
        return;
      }
      const rx = 27;
      const baseRy = em === 'small' ? 34 : em === 'half' ? 15 : 30;
      const ry = baseRy * Math.max(blink, 0.08);
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(cx, ey, rx, ry, 0, 0, 7); g.fill();
      if (blink > 0.3) {
        g.save(); g.beginPath(); g.ellipse(cx, ey, rx, ry, 0, 0, 7); g.clip();
        let ix = cx, iy = ey + (X.brow === 'sad' || X.brow === 'verySad' ? 6 : 3);
        if (em === 'side') ix += -s * 0 + 12; if (em === 'up') { iy -= 12; ix += 8; }
        if (em === 'heart') {
          g.fillStyle = '#E8285A'; g.beginPath(); const hx = cx, hy = ey - 2, k = 1.1;
          g.moveTo(hx, hy + 18 * k); g.bezierCurveTo(hx - 30 * k, hy - 2 * k, hx - 14 * k, hy - 24 * k, hx, hy - 8 * k); g.bezierCurveTo(hx + 14 * k, hy - 24 * k, hx + 30 * k, hy - 2 * k, hx, hy + 18 * k); g.fill();
          g.fillStyle = '#fff'; g.beginPath(); g.arc(hx + 8, hy - 8, 4, 0, 7); g.fill();
        } else {
          const ir = em === 'small' ? 10 : 21;
          const gr = g.createRadialGradient(ix, iy + 6, 2, ix, iy, ir); gr.addColorStop(0, '#E9B27A'); gr.addColorStop(0.55, iris); gr.addColorStop(1, '#2A160C');
          g.fillStyle = gr; g.beginPath(); g.arc(ix, iy, ir, 0, 7); g.fill();
          g.fillStyle = '#1A0E08'; g.beginPath(); g.arc(ix, iy, ir * 0.45, 0, 7); g.fill();
          shine(ix, iy, X.tears === 'pool');
        }
        // luha sa loob ng mata
        if (X.tears === 'pool' || tears) { g.fillStyle = 'rgba(140,205,255,0.6)'; g.beginPath(); g.ellipse(cx, ey + ry - 5, rx, 11, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, ey + ry - 9, rx - 8, 4, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
        g.restore();
      }
      // talukap + pilikmata
      g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.ellipse(cx, ey, rx + 1, ry + 1, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
      if (em === 'half') line([[cx - rx, ey - ry + 2], [cx + rx, ey - ry + 2]], 6);
      line([[cx + s * (rx - 2), ey - ry * 0.5], [cx + s * (rx + 12), ey - ry * 0.85]], 5);
      if (female) line([[cx + s * (rx - 8), ey - ry * 0.8], [cx + s * (rx + 4), ey - ry * 1.15]], 4);
      g.strokeStyle = 'rgba(60,30,20,0.5)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, ey, rx - 2, ry, 0, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
      if (old) {
        curve(cx - 22, ey + ry + 10, cx, ey + ry + 20, cx + 22, ey + ry + 10, 3, 'rgba(110,70,60,0.55)');
        [-10, 4].forEach((d) => curve(cx + s * 36, ey + d, cx + s * 48, ey + d - 4, cx + s * 56, ey + d + 4, 3, 'rgba(90,60,50,0.55)'));
      }
    });
    // ----- ilong -----
    curve(C - 6, 290, C + 8, 300, C + 2, 306, 4, 'rgba(90,50,40,0.6)');
    if (old) {
      [148, 162, 176].forEach((y, i) => curve(C - 60 + i * 6, y - 30, C, y - 38, C + 60 - i * 6, y - 30, 3, 'rgba(110,70,60,0.45)'));
      [-1, 1].forEach((s) => curve(C + s * 52, 300, C + s * 66, 330, C + s * 58, 362, 4, 'rgba(110,70,60,0.5)'));
    }
    // ----- bibig -----
    const my = 352;
    const teeth = (w: number, top: number, bot: number) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(C - w, top); g.quadraticCurveTo(C, top - 6, C + w, top); g.lineTo(C + w * 0.9, top + bot); g.quadraticCurveTo(C, top + bot + 4, C - w * 0.9, top + bot); g.fill(); };
    const mo = open && ['line', 'smile', 'wavy', 'side', 'frown', 'smirk', 'o'].includes(X.mouth) ? 'o' : X.mouth;
    switch (mo) {
      case 'o': g.fillStyle = '#5A1A1E'; g.beginPath(); g.ellipse(C, my, 22, open ? 18 : 16, 0, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 5; g.stroke(); g.fillStyle = '#E86A7A'; g.beginPath(); g.ellipse(C, my + 8, 12, 6, 0, 0, 7); g.fill(); break;
      case 'grin': case 'smirk': {
        const w = mo === 'smirk' ? 42 : 58, off = mo === 'smirk' ? 10 : 0;
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(C - w + off, my - 12 + off); g.quadraticCurveTo(C + off, my + 52, C + w + off, my - 16); g.quadraticCurveTo(C + off, my + 4, C - w + off, my - 12 + off); g.fill();
        g.strokeStyle = ink; g.lineWidth = 6; g.stroke();
        for (let i = -3; i <= 3; i++) line([[C + off + i * w * 0.24, my - 4], [C + off + i * w * 0.22, my + 22 - Math.abs(i) * 5]], 2.5);
        line([[C + off - w * 0.85, my + 4], [C + off + w * 0.85, my + 4]], 2.5);
        break;
      }
      case 'smile': curve(C - 40, my - 8, C, my + 26, C + 40, my - 8, 7); break;
      case 'laugh': case 'wail': case 'shout': {
        // malaking bukas na bibig (tawa / hagulgol / sigaw)
        const w = mo === 'laugh' ? 62 : 54, h = mo === 'wail' ? 70 : 62, up = mo === 'wail';
        g.fillStyle = '#4A1216'; g.beginPath();
        if (up) { g.moveTo(C - w * 0.6, my - 18); g.quadraticCurveTo(C, my - 34, C + w * 0.6, my - 18); g.quadraticCurveTo(C + w, my + h * 0.7, C, my + h); g.quadraticCurveTo(C - w, my + h * 0.7, C - w * 0.6, my - 18); }
        else { g.moveTo(C - w, my - 16); g.quadraticCurveTo(C, my - 6, C + w, my - 16); g.quadraticCurveTo(C + w * 0.8, my + h, C, my + h); g.quadraticCurveTo(C - w * 0.8, my + h, C - w, my - 16); }
        g.fill(); g.strokeStyle = ink; g.lineWidth = 6; g.stroke();
        g.save(); g.clip();
        if (mo !== 'wail') teeth(w * 0.8, my - 14, 14);
        if (mo === 'shout') { g.fillStyle = '#fff'; g.fillRect(C - w * 0.6, my + h - 16, w * 1.2, 14); }
        g.fillStyle = '#E86A7A'; g.beginPath(); g.ellipse(C, my + h - 8, w * 0.45, 16, 0, 0, 7); g.fill();
        g.restore();
        break;
      }
      case 'wavy': { g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.moveTo(C - 34, my + 10); for (let i = 0; i <= 6; i++) g.lineTo(C - 34 + i * 11.3, my + (i % 2 ? -4 : 4) - Math.sin((i / 6) * Math.PI) * 10); g.stroke(); break; }
      case 'quiver': {
        // nanginginig na labi (pinipigilang iyak)
        const j = (tick % 2) * 2;
        g.fillStyle = '#5A1A1E'; g.beginPath(); g.moveTo(C - 30, my + 8); for (let i = 0; i <= 6; i++) g.lineTo(C - 30 + i * 10, my - 6 + (i % 2 ? 4 + j : -2)); g.quadraticCurveTo(C, my + 22, C - 30, my + 8); g.fill();
        g.strokeStyle = ink; g.lineWidth = 5; g.stroke(); break;
      }
      case 'side': curve(C - 10, my + 4, C + 20, my - 4, C + 40, my - 10, 6); break;
      case 'frown': curve(C - 34, my + 12, C, my - 12, C + 34, my + 12, 7); break;
      default: curve(C - 24, my, C, my + 8, C + 24, my, 6);
    }
    // ----- bigote / balbas -----
    if (facial) {
      g.fillStyle = fc;
      const stc = (k: number, th: number) => { g.beginPath(); g.moveTo(C - 56 * k, my - 18); g.quadraticCurveTo(C - 28 * k, my - 30 - th, C, my - 26); g.quadraticCurveTo(C + 28 * k, my - 30 - th, C + 56 * k, my - 18); g.quadraticCurveTo(C, my - 22, C - 56 * k, my - 18); g.fill(); };
      if (facial === 'moustache' || facial === 'goatee') stc(1, 8);
      if (facial === 'thickMoustache') stc(1.25, 22);
      if (facial === 'pencilMoustache') g.fillRect(C - 40, my - 26, 80, 5);
      if (facial === 'goatee') { g.beginPath(); g.moveTo(C - 18, my + 30); g.quadraticCurveTo(C, my + 70, C + 18, my + 30); g.fill(); }
      if (facial === 'stubble') { g.globalAlpha = 0.16; g.beginPath(); g.ellipse(C, my + 10, 140, 90, 0, 0, Math.PI); g.fill(); g.globalAlpha = 1; }
      if (facial === 'beard' || facial === 'fullBeard') { g.beginPath(); g.moveTo(112, 290); g.quadraticCurveTo(130, 480, C, 495); g.quadraticCurveTo(382, 480, 400, 290); g.quadraticCurveTo(330, 410, C, 400); g.quadraticCurveTo(182, 410, 112, 290); g.fill(); stc(1.1, 12); }
    }
    if (glasses) { g.strokeStyle = '#8B4A1E'; g.lineWidth = 7; [-1, 1].forEach((s) => { g.beginPath(); g.arc(C + s * ex, ey, 48, 0, 7); g.stroke(); }); line([[C - 26, ey - 6], [C + 26, ey - 6]], 6, '#8B4A1E'); }
    // ----- luha sa pisngi (bakas ng iyak) -----
    if (X.tears === 'stream') [-1, 1].forEach((s) => {
      const x0 = C + s * (ex - 10);
      g.strokeStyle = 'rgba(150,210,255,0.7)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x0, ey + 22); g.bezierCurveTo(x0 + s * 6, ey + 70, x0 - s * 4, ey + 120, x0 + s * 6, ey + 170); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0 - 2, ey + 30); g.bezierCurveTo(x0 + s * 4, ey + 70, x0 - s * 6, ey + 110, x0 + s * 3, ey + 150); g.stroke();
    });
    if (X.tears === 'joy') [-1, 1].forEach((s) => { g.fillStyle = 'rgba(150,210,255,0.85)'; g.beginPath(); g.ellipse(C + s * (ex + 34), ey + 6, 7, 11, s * 0.5, 0, 7); g.fill(); });
    const drop = (x: number, y: number) => { g.fillStyle = 'rgba(110,198,255,0.9)'; g.beginPath(); g.moveTo(x, y - 20); g.quadraticCurveTo(x + 14, y + 6, x, y + 13); g.quadraticCurveTo(x - 14, y + 6, x, y - 20); g.fill(); };
    if (sweat || X.sweat) drop(402, 175);
  });

// 3D na patak ng luha na dumadaloy sa pisngi (para sa crying/sobbing)
export const TearDrops: React.FC<{f: number; R: number; heavy: boolean}> = ({f, R, heavy}) => {
  const drops: React.ReactNode[] = [];
  [-1, 1].forEach((s) => {
    const n = heavy ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const period = heavy ? 26 : 38, t = ((f + i * (period / n) + (s > 0 ? 7 : 0)) % period) / period;
      // mula sa mata (phi ≈ ±0.22 rad, theta ≈ 1.6) pababa sa pisngi
      const phi = s * (0.24 + Math.sin(t * 3) * 0.02), theta = 1.62 + t * 0.55;
      const r = R * 1.012;
      const pos: [number, number, number] = [Math.sin(theta) * Math.sin(phi) * r, Math.cos(theta) * r, Math.sin(theta) * Math.cos(phi) * r];
      const sc = (heavy ? 1.2 : 1) * (t < 0.1 ? t / 0.1 : t > 0.85 ? (1 - t) / 0.15 : 1);
      drops.push(<group key={s + '_' + i} position={pos} scale={[sc * 0.6, sc * 1.1, sc * 0.45]}><mesh><sphereGeometry args={[0.02, 12, 10]} /><meshBasicMaterial color="#9FD8FF" transparent opacity={0.9} /></mesh><mesh position={[0.006, 0.006, 0.012]}><sphereGeometry args={[0.006, 8, 6]} /><meshBasicMaterial color="#FFFFFF" /></mesh></group>);
    }
  });
  return <group>{drops}</group>;
};

const OUTFIT: Record<string, {shirt: string; pants: string; decal: string}> = {
  polkaRed: {shirt: '#D7261E', pants: '#D7261E', decal: 'polka'}, labCoat: {shirt: '#F7F7F7', pants: '#2A2F3A', decal: 'coat'},
  greenShirt: {shirt: '#2E9E6A', pants: '#2C3550', decal: ''}, navyToga: {shirt: '#1E2A5A', pants: '#1E2A5A', decal: 'toga'},
  navySuit: {shirt: '#1B1F33', pants: '#1B1F33', decal: 'buttons'}, apron: {shirt: '#E8E1D4', pants: '#4A3A30', decal: 'apron'},
  plain: {shirt: '#888', pants: '#444', decal: ''}, schoolBoy: {shirt: '#FAFAF7', pants: '#2A2420', decal: 'uniform'},
  schoolGirl: {shirt: '#FAFAF7', pants: '#1E3A6E', decal: 'uniformG'}, pe: {shirt: '#2C5DA8', pants: '#1E2A5A', decal: 'pe'},
  tshirt: {shirt: '#E8505B', pants: '#2C3550', decal: 'tee'}, dress: {shirt: '#F28CB1', pants: '#F28CB1', decal: 'dress'},
  jacket: {shirt: '#3B4A63', pants: '#2C3550', decal: 'jacket'}, barong: {shirt: '#F3EBD8', pants: '#1B1B1B', decal: 'barong'},
  pajamas: {shirt: '#9EC5F0', pants: '#9EC5F0', decal: 'pj'}, sando: {shirt: '#F4F4F2', pants: '#5A6E8C', decal: 'sando'},
  police: {shirt: '#2E3D63', pants: '#1E2740', decal: 'badge'}, chef: {shirt: '#FFFFFF', pants: '#2A2A2A', decal: 'chef'},
};

const shirtTex = (decal: string, ink: string, name: string, medal: boolean, badge?: HTMLImageElement | null) =>
  canvasTex(`shirt${decal}${ink}${name}${medal}${badge ? badge.src : ''}`, 512, 512, (g) => {
    g.scale(2, 2);
    g.clearRect(0, 0, 256, 256); g.lineCap = 'round';
    if (decal === 'polka') { g.fillStyle = '#F2C14E'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc((i % 6) * 46 + ((i / 6) % 2 ? 23 : 0) + 10, Math.floor(i / 6) * 50 + 20, 7, 0, 7); g.fill(); } }
    if (decal === 'uniform' || decal === 'uniformG' || decal === 'coat') {
      g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 4;
      g.beginPath(); g.moveTo(70, 0); g.lineTo(110, 60); g.lineTo(128, 20); g.lineTo(146, 60); g.lineTo(186, 0); g.fill(); g.stroke();
      if (decal === 'coat') { g.fillStyle = '#1F5FBF'; g.beginPath(); g.moveTo(118, 30); g.lineTo(138, 30); g.lineTo(132, 140); g.lineTo(124, 140); g.fill(); }
      if (decal === 'uniformG') { g.fillStyle = '#C8202A'; g.beginPath(); g.moveTo(112, 58); g.lineTo(128, 90); g.lineTo(144, 58); g.fill(); }
    }
    if (decal === 'uniform' || decal === 'uniformG') {
      if (badge) { g.save(); g.beginPath(); g.arc(190, 80, 22, 0, 7); g.clip(); g.drawImage(badge, 168, 58, 44, 44); g.restore(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.beginPath(); g.arc(190, 80, 22, 0, 7); g.stroke(); }
      else { g.fillStyle = '#F2C230'; g.strokeStyle = '#2C4A8E'; g.lineWidth = 4; g.beginPath(); g.arc(190, 80, 18, 0, 7); g.fill(); g.stroke(); }
      g.strokeStyle = '#C8202A'; g.lineWidth = 6; g.beginPath(); g.moveTo(85, 5); g.lineTo(120, 110); g.moveTo(170, 5); g.lineTo(126, 110); g.stroke();
      g.fillStyle = '#fff'; g.strokeStyle = '#C8202A'; g.lineWidth = 3; g.fillRect(96, 108, 56, 72); g.strokeRect(96, 108, 56, 72);
      g.fillStyle = '#C8202A'; g.fillRect(96, 108, 56, 12); if (badge) g.drawImage(badge, 110, 122, 28, 28); else { g.fillStyle = '#C98A55'; g.fillRect(112, 124, 24, 24); }
      g.fillStyle = '#111'; g.font = 'bold 11px Arial'; g.textAlign = 'center'; g.fillText(name.toUpperCase(), 124, 164);
      for (let k = 0; k < 6; k++) g.fillRect(106 + k * 7, 168, 3, 8);
    }
    if (decal === 'buttons') { g.fillStyle = '#555'; [70, 120, 170].forEach((y) => { g.beginPath(); g.arc(128, y, 7, 0, 7); g.fill(); }); }
    if (decal === 'apron') { g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 3; g.fillRect(70, 60, 116, 196); g.strokeRect(70, 60, 116, 196); }
    if (decal === 'pe') { g.fillStyle = '#fff'; g.fillRect(0, 70, 256, 14); }
    if (decal === 'tee') { g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText(name ? name.toUpperCase() : '★', 128, 130); }
    if (decal === 'dress') { g.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 20; i++) { const x = (i % 5) * 56 + 16, y = Math.floor(i / 5) * 60 + 30; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 8, y + Math.sin(k * 1.26) * 8, 5, 0, 7); g.fill(); } } }
    if (decal === 'jacket') { g.fillStyle = '#F4F4F2'; g.beginPath(); g.moveTo(96, 0); g.lineTo(128, 70); g.lineTo(160, 0); g.fill(); g.fillRect(118, 0, 20, 256); g.strokeStyle = ink; g.lineWidth = 4; g.beginPath(); g.moveTo(118, 0); g.lineTo(118, 256); g.moveTo(138, 0); g.lineTo(138, 256); g.stroke(); }
    if (decal === 'barong') { g.strokeStyle = 'rgba(160,130,80,0.6)'; g.lineWidth = 3; for (let y = 30; y < 230; y += 26) { g.beginPath(); for (let x = 70; x < 186; x += 10) g.lineTo(x, y + Math.sin(x / 8) * 6); g.stroke(); } g.fillStyle = '#C9B58A'; [80, 130, 180].forEach((y) => { g.beginPath(); g.arc(128, y, 5, 0, 7); g.fill(); }); }
    if (decal === 'pj') { g.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 16; i++) { g.font = '28px Arial'; g.fillText('☾', (i % 4) * 64 + 10, Math.floor(i / 4) * 64 + 40); } }
    if (decal === 'sando') { g.clearRect(0, 0, 256, 256); }
    if (decal === 'badge') { g.fillStyle = '#F2C230'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 10 : 22, a = (i / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(80 + Math.cos(a) * r, 80 + Math.sin(a) * r); } g.fill(); g.fillStyle = '#1B1B1B'; g.fillRect(140, 60, 50, 12); }
    if (decal === 'chef') { g.fillStyle = '#222'; [[100, 70], [156, 70], [100, 130], [156, 130]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }); }
    if (decal === 'toga' || medal) { g.strokeStyle = '#C8202A'; g.lineWidth = 8; g.beginPath(); g.moveTo(80, 0); g.lineTo(128, 100); g.lineTo(176, 0); g.stroke(); g.fillStyle = '#F2C230'; g.beginPath(); g.arc(128, 112, 20, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 3; g.stroke(); }
  });

// ---------- poses (kamay/siko na target sa local space) ----------
type V = [number, number, number];
const v = (a: V) => new THREE.Vector3(...a);
function armTargets(pose: Pose3D, s: 1 | -1, f: number, k: number, sitting: boolean, hip = HIP_STAND, hold?: Hold): {e: V; h: V} {
  const lift = sitting ? hip - HIP_STAND : 0;
  const up = (p: V): V => [p[0], p[1] + lift, p[2]];
  const cyc = (n: number) => (Math.sin(f / n) + 1) / 2;
  const L = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const idle = {e: up([s * 0.27, 0.62, 0.02]), h: up([s * 0.29, 0.43, 0.06])};
  const raise = {e: up([s * 0.33, 1.05, 0.0]), h: up([s * 0.36 + (pose === 'wave' ? Math.sin(f / 3) * 0.06 : 0), 1.38, 0.02])};
  const right = s === -1; // kanang kamay ng character (screen-left kapag nakaharap)
  // may hawak pero walang tiyak na pose: itaas ang kanang kamay para kita ang hawak
  if (right && hold && (pose === 'idle' || pose === 'sit' || pose === 'leanForward' || pose === 'holdItem')) {
    if (hold === 'bag') return {e: up([s * 0.28, 0.62, 0.0]), h: up([s * 0.31, 0.47, 0.06])};
    if (hold === 'broom') return idle;
    if (hold === 'umbrella') return {e: L(idle.e, up([s * 0.27, 0.68, 0.14]), k), h: L(idle.h, up([s * 0.17, 0.9, 0.24]), k)};
    if (hold === 'phone') return {e: L(idle.e, up([s * 0.25, 0.66, 0.16]), k), h: L(idle.h, up([s * 0.13, 0.9, 0.3]), k)};
    return {e: L(idle.e, up([s * 0.26, 0.64, 0.16]), k), h: L(idle.h, up([s * 0.16, 0.8, 0.32]), k)};
  }
  switch (pose) {
    case 'wave': case 'raiseHand': case 'sitRaiseHand': return right ? {e: L(idle.e, raise.e, k), h: L(idle.h, raise.h, k)} : idle;
    case 'point': return right ? {e: L(idle.e, up([s * 0.34, 0.84, 0.16]), k), h: L(idle.h, up([s * 0.42, 0.9, 0.42]), k)} : idle;
    case 'shrug': return {e: L(idle.e, up([s * 0.36, 0.74, 0.05]), k), h: L(idle.h, up([s * 0.48, 0.9, 0.12]), k)};
    case 'crossArms': return {e: up([s * 0.25, 0.64, 0.14]), h: up([-s * 0.1, 0.72, 0.2])};
    case 'handsOnHips': return {e: up([s * 0.4, 0.62, -0.02]), h: up([s * 0.2, 0.46, 0.06])};
    case 'holdItem': return {e: up([s * 0.25, 0.64, 0.16]), h: up([s * 0.12, 0.72, 0.34])};
    case 'walk': { const w = Math.sin(f / 5) * s; return {e: up([s * 0.27, 0.62, w * 0.08]), h: up([s * 0.28, 0.45, w * 0.18])}; }
    case 'sitWrite': return {e: up([s * 0.25, 0.62, 0.22]), h: up([s * 0.13 + (right ? Math.sin(f / 2.5) * 0.02 : 0), 0.73, 0.4])};
    case 'sitHandsOnTable': return {e: up([s * 0.27, 0.64, 0.2]), h: up([s * 0.17, 0.74, 0.38])};
    case 'sitType': { const tap = Math.max(0, Math.sin(f / 1.7 + (s > 0 ? 1.3 : 0))) * 0.012; return {e: up([s * 0.25, 0.64, 0.22]), h: up([s * 0.075, 0.77 + tap, 0.42])}; }
    case 'sitEat': return right ? {e: up([s * 0.24, 0.66, 0.26]), h: L(up([s * 0.12, 0.74, 0.4]), up([s * 0.05, 1.08, 0.3]), cyc(9))} : {e: up([s * 0.27, 0.64, 0.2]), h: up([s * 0.17, 0.74, 0.38])};
    case 'sitThink': return right ? {e: up([s * 0.2, 0.78, 0.3]), h: up([s * 0.05, 1.0, 0.27])} : {e: up([s * 0.25, 0.64, 0.2]), h: up([s * 0.12, 0.74, 0.36])};
    case 'sitSleep': return {e: up([s * 0.3, 0.74, 0.28]), h: up([-s * 0.05, 0.77, 0.4])};
    case 'sit': return {e: up([s * 0.27, 0.6, 0.1]), h: up([s * 0.15, 0.46, 0.3])};
    case 'wipeTears': return right ? {e: up([s * 0.22, 0.85, 0.22]), h: up([s * 0.1 + Math.sin(f / 4) * 0.02, 1.15, 0.26])} : idle;
    case 'coverFace': case 'sitCry': return {e: up([s * 0.24, 0.8, 0.24]), h: up([s * 0.07, 1.12 + Math.sin(f / 5 + s) * 0.01, 0.27])};
    case 'hug': case 'reach': return {e: up([s * 0.3, 0.8, 0.25]), h: up([s * (pose === 'hug' ? 0.12 : 0.22), 0.84, pose === 'hug' ? 0.42 : 0.55])};
    case 'facepalm': return right ? {e: up([s * 0.25, 0.85, 0.24]), h: up([s * 0.02, 1.2, 0.27])} : idle;
    case 'clap': { const c = Math.abs(Math.sin(f / 3.2)); return {e: up([s * 0.24, 0.72, 0.2]), h: up([s * (0.02 + c * 0.1), 0.86, 0.34])}; }
    case 'cheer': return {e: L(idle.e, up([s * 0.34, 1.02, 0.02]), k), h: L(idle.h, up([s * 0.42 + Math.sin(f / 4 + s) * 0.03, 1.36, 0.04]), k)};
    case 'pray': return {e: up([s * 0.22, 0.7, 0.2]), h: up([s * 0.015, 0.9, 0.3])};
    case 'phoneCall': case 'sitPhone': return right ? {e: up([s * 0.34, 0.84, 0.02]), h: up([s * 0.31, 1.18, 0.05])} : idle;
    case 'scratchHead': return right ? {e: up([s * 0.34, 1.05, 0.05]), h: up([s * 0.14 + Math.sin(f / 2) * 0.015, 1.42, 0.06])} : idle;
    case 'thumbsUp': return right ? {e: up([s * 0.3, 0.72, 0.16]), h: up([s * 0.28, 0.9, 0.34])} : idle;
    case 'handOnChest': return right ? {e: up([s * 0.24, 0.62, 0.18]), h: up([s * 0.04, 0.74, 0.2])} : idle;
    case 'shiver': return {e: up([s * 0.2, 0.66, 0.18]), h: up([-s * 0.12, 0.76 + Math.sin(f * 1.7) * 0.006, 0.18])};
    case 'bow': return {e: up([s * 0.22, 0.55, 0.1]), h: up([s * 0.05, 0.45, 0.2])};
    case 'run': { const w = Math.sin(f / 3) * s; return {e: up([s * 0.25, 0.66, w * 0.18 - 0.02]), h: up([s * 0.2, 0.74, w * 0.3 + 0.05])}; }
    case 'jump': return {e: up([s * 0.34, 1.0, 0.04]), h: up([s * 0.42, 1.3, 0.06])};
    case 'leanForward': return idle;
    default: return idle;
  }
}

export const Character3D: React.FC<Char3DProps> = (p) => {
  const {frame: f, ink} = p;
  const pose = (p.pose ?? 'idle') as Pose3D;
  const sitting = pose.startsWith('sit');
  const hip = sitting ? (p.seatH ?? HIP_SIT - 0.02) + 0.03 : HIP_STAND;
  const o = OUTFIT[p.outfit ?? 'plain'] ?? OUTFIT.plain;
  const shirt = p.outfitColor ?? o.shirt;
  const skin = skinOf(p.skin) ?? p.face;
  const hairC = hairOf(p.hairColor) ?? (p.hair === 'oldSide' ? '#BDBDBD' : '#141218');
  const k = Math.min(1, Math.max(0, (f - 6) / 10));
  // kurap + bibig
  const seed = p.id;
  const period = 60 + Math.floor(random(seed) * 50);
  const bp = (f + Math.floor(random(seed + 'o') * 40)) % period;
  const blink = bp < 4 ? [1, 0.4, 0.1, 0.6][bp] : 1;
  const open = !!p.talking && Math.floor(f / 4) % 2 === 0;
  const female = ['bun', 'bob', 'braids', 'ponytail', 'pigtails', 'long', 'wavy', 'sideSwept', 'halfUp', 'hime', 'pixie', 'curlyLong'].includes(p.hair ?? '');
  const face = (p.faceStyle ?? 'simple') === 'detailed'
    ? faceTexHD(ink, p.expression ?? 'neutral', blink, open, !!p.glasses, !!p.sweat, !!p.tears, p.age ?? (p.hair === 'oldSide' || ['#BDBDBD', 'gray', 'white', '#9A9A9A'].includes(String(p.hairColor)) ? 'old' : 'adult'), p.facial ?? '', hairOf(p.hairColor) ?? ink, p.iris ?? '#7A4422', female, ['crying', 'sobbing', 'teary'].includes(p.expression ?? '') ? Math.floor(f / 3) % 2 : 0)
    : faceTex(ink, (({sobbing: 'crying', teary: 'sad', laughing: 'happy', shout: 'angry', scared: 'shocked', love: 'happy', embarrassed: 'worried', sleepy: 'neutral', disgust: 'angry', thinking: 'neutral', proud: 'smug', relieved: 'happy'} as Record<string, Expression>)[p.expression ?? ''] ?? p.expression ?? 'neutral'), blink, open, !!p.glasses, !!p.sweat, !!p.tears || p.expression === 'teary', p.hair === 'braids' || p.hair === 'ponytail' || p.hair === 'pigtails', p.facial ?? '', p.hairColor ?? ink);
  const _unused = () => faceTex(ink, p.expression ?? 'neutral', blink, open, !!p.glasses, !!p.sweat, !!p.tears, p.hair === 'braids' || p.hair === 'ponytail' || p.hair === 'pigtails', p.facial ?? '', p.hairColor ?? ink);
  assertBrand('3d', 0xc500d59a);
  const decal = shirtTex(o.decal, ink, p.idName ?? '', !!p.medal, brandBadgeImg());   // laging ang naka-embed na badge
  // idle na galaw
  const breath = Math.sin((f + random(seed + 'b') * 100) / 18) * 0.008;
  const lean = pose === 'sitSleep' ? 0.55 : pose === 'bow' ? 0.5 : pose === 'run' ? 0.18 : pose === 'sitCry' || pose === 'coverFace' ? 0.22 : p.expression === 'sobbing' ? 0.1 : pose === 'leanForward' ? 0.2 : sitting && pose !== 'sit' ? 0.08 : sitting ? -(p.recline ?? 0) : 0;
  const nod = p.talking ? Math.sin(f / 9) * 0.05 : 0;
  const headTilt = pose === 'sitSleep' ? 0.5 : pose === 'sitCry' || pose === 'coverFace' || p.expression === 'sobbing' ? 0.3 : pose === 'bow' ? 0.25 : p.expression === 'laughing' ? -0.15 : p.expression === 'thinking' ? -0.1 : Math.sin(f / 40) * 0.03;
  const walkPhase = pose === 'walk' ? f / 5 : 0;
  const runPhase = pose === 'run' ? f / 3 : 0;
  const jumpH = pose === 'jump' ? Math.max(0, Math.sin(((f % 24) / 24) * Math.PI)) * 0.28 : 0;
  // hagulgol / nanginginig: maliit na alog ng balikat
  const sob = p.expression === 'sobbing' || pose === 'sitCry' || pose === 'coverFace' ? Math.abs(Math.sin(f / 3.5)) * 0.018 : pose === 'shiver' ? Math.sin(f * 1.9) * 0.006 : p.expression === 'laughing' ? Math.abs(Math.sin(f / 2.5)) * 0.012 : 0;
  const bob = (pose === 'walk' ? Math.abs(Math.sin(walkPhase)) * 0.025 : pose === 'run' ? Math.abs(Math.sin(runPhase)) * 0.05 : 0) + jumpH + sob;
  const hk = p.headK ?? 1;

  const legs = [-1, 1].map((s) => {
    const hp = v([s * 0.09, hip, 0]);
    if (sitting) return {hip: hp, knee: v([s * 0.11, hip, 0.38]), foot: v([s * 0.12, 0.035, 0.42 + Math.max(0, hip - 0.5) * 0.3])};
    const sw = pose === 'walk' ? Math.sin(walkPhase + (s > 0 ? Math.PI : 0)) * 0.16 : pose === 'run' ? Math.sin(runPhase + (s > 0 ? Math.PI : 0)) * 0.26 : 0;
    if (pose === 'jump') return {hip: hp, knee: v([s * 0.1, 0.24, 0.08]), foot: v([s * 0.11, 0.1, -0.04])};
    return {hip: hp, knee: v([s * 0.095, 0.22, sw * 0.5 + 0.02]), foot: v([s * 0.1, 0.035 + Math.max(0, sw) * 0.05, sw])};
  });

  return (
    <group position={[p.pos[0], p.pos[1] + bob, p.pos[2]]} rotation={[0, p.rotY, 0]}>
      {/* binti */}
      {legs.map((l, i) => (
        <group key={i}>
          {sitting ? <><Limb a={l.hip} b={l.knee.clone().add(v([0, 0, -0.04]))} r={0.072} c={ink} cap={false} /><Limb a={l.hip} b={l.knee.clone().add(v([0, 0, -0.035]))} r={0.066} c={o.pants} cap={false} /><mesh position={l.knee.clone().add(v([0, 0, -0.04]))} scale={[1, 1, 0.6]}><sphereGeometry args={[0.068, 12, 10]} /><meshToonMaterial color={o.pants} gradientMap={toonGrad()} /></mesh></> : <Limb a={l.hip} b={l.knee} r={0.028} c={ink} />}
          <Limb a={l.knee} b={l.foot} r={0.028} c={ink} />
          <mesh position={[l.foot.x, 0.035, l.foot.z + 0.04]} scale={[1, 0.55, 1.5]} castShadow><sphereGeometry args={[0.06, 12, 10]} /><meshBasicMaterial color={ink} /></mesh>
        </group>
      ))}
      {/* katawan (umiikot sa balakang kapag nakayuko) */}
      <group position={[0, hip, 0]} rotation={[lean, 0, 0]}>
        <group position={[0, -hip, 0]}>
          {/* pantalon / palda */}
          {p.outfit === 'dress' ? <Out ink={ink} c={o.pants} p={[0, hip + 0.02, 0]} s={[1, 1, 0.85]} geo={<cylinderGeometry args={[0.19, 0.3, 0.4, 24]} />} /> : p.outfit === 'schoolGirl' || p.outfit === 'polkaRed'
            ? <Out ink={ink} c={o.pants} p={[0, HIP_STAND + 0.1 + (hip - HIP_STAND), 0]} s={[1, 1, 0.8]} geo={<cylinderGeometry args={[0.19, 0.25, 0.24, 20]} />} />
            : <Out ink={ink} c={o.pants} p={[0, HIP_STAND + 0.1 + (hip - HIP_STAND), 0]} s={[1, 1, 0.78]} geo={<cylinderGeometry args={[0.2, 0.2, 0.22, 20]} />} />}
          {/* belt */}
          {(p.outfit === 'schoolBoy' || p.outfit === 'schoolGirl') && <mesh position={[0, hip + 0.21, 0]} scale={[1, 1, 0.8]}><cylinderGeometry args={[0.205, 0.205, 0.035, 20]} /><meshBasicMaterial color="#1B1B1B" /></mesh>}
          {/* damit */}
          <Out ink={ink} c={shirt} p={[0, hip + 0.37 + breath, 0]} s={[1, 1, 0.75]} geo={<capsuleGeometry args={[0.2, 0.2, 6, 20]} />} />
          {/* decal sa harap ng damit */}
          <mesh position={[0, hip + 0.4 + breath, 0.152]}><planeGeometry args={[0.36, 0.36]} /><Toon c="#ffffff" map={decal} transparent /></mesh>
          {/* braso */}
          {([-1, 1] as const).map((s) => {
            const sh = v([s * 0.185, hip + 0.455 + breath, 0]);
            const t = armTargets(pose, s, f, k, sitting, hip, p.hold);
            const e = v(t.e), h = v(t.h);
            return (
              <group key={s}>
                {s === -1 && p.hold && <HoldItem t={p.hold} ink={ink} f={f} h={h} s={s} pose={pose} headTop={hip + 0.6 + R * 2 * hk} />}
                {s === -1 && p.acc?.includes('bracelet') && <mesh position={e.clone().lerp(h, 0.85)}><torusGeometry args={[0.034, 0.01, 6, 16]} /><meshStandardMaterial color="#F2C230" metalness={0.8} roughness={0.3} /></mesh>}
                {s === 1 && p.acc?.includes('watch') && <mesh position={e.clone().lerp(h, 0.85)}><torusGeometry args={[0.035, 0.012, 6, 16]} /><meshBasicMaterial color="#222" /></mesh>}
                <Limb a={sh} b={e} r={0.027} c={ink} />
                <Shoulder sh={sh} e={e} h={h} c={shirt} ink={ink} outfit={p.outfit ?? 'plain'} />
                <Limb a={e} b={h} r={0.027} c={ink} />
                <Hand e={e} h={h} s={s} ink={ink} pose={pose} hold={s === -1 ? p.hold : undefined} />
                {s === -1 && pose === 'thumbsUp' && !p.hold && <ThumbUp h={h} ink={ink} />}
              </group>
            );
          })}
          {/* ulo */}
          {/* leeg */}
          <mesh position={[0, hip + 0.66 + breath, 0.01]}><cylinderGeometry args={[0.07, 0.08, 0.1, 16]} /><Toon c={skin} /></mesh>
          <group position={[0, hip + 0.6 + R * hk + breath, 0.02]} rotation={[headTilt + nod, p.lookAt ?? 0, 0]} scale={hk}>
            <Out ink={ink} c={skin} geo={<sphereGeometry args={[R, 64, 48]} />} w={0.012} />
            {/* mukha */}
            <mesh><sphereGeometry args={[R * 1.004, 40, 32, Math.PI / 2 - 1.0, 2.0, Math.PI / 2 - 0.9, 1.8]} /><meshBasicMaterial map={face} transparent alphaTest={0.05} /></mesh>
            {/* tainga */}
            {[-1, 1].map((s) => <Out key={s} ink={ink} c={skin} p={[s * R * 0.98, -0.01, 0]} s={[0.5, 1, 0.8]} geo={<sphereGeometry args={[0.05, 12, 10]} />} w={0.006} />)}
            <Hair hair={p.hair ?? 'short'} c={hairC} ink={ink} f={f} detail={p.hairDetail} />
            {p.headband && <mesh position={[0, R * 0.42, 0]} rotation={[-0.15, 0, 0]}><torusGeometry args={[R * 0.93, 0.025, 8, 40]} /><Toon c={p.headband} /></mesh>}
            {(p.faceStyle === 'detailed') && ['crying', 'sobbing'].includes(p.expression ?? '') && <TearDrops f={f} R={R} heavy={p.expression === 'sobbing'} />}
            <HeadAcc acc={p.acc ?? []} ink={ink} />
            {p.gradCap && <group position={[0, R * 0.95, 0]}><Out ink={ink} c="#1E2A5A" geo={<boxGeometry args={[0.62, 0.03, 0.62]} />} r={[0.1, 0.785, 0]} /><mesh position={[0, -0.06, 0]}><cylinderGeometry args={[0.2, 0.22, 0.12, 20]} /><Toon c="#1E2A5A" /></mesh></group>}
          </group>
          {pose === 'sitSleep' && <Zzz f={f} />}
          <BodyAcc acc={p.acc ?? []} hip={hip + breath} ink={ink} outfit={p.outfit ?? 'plain'} />
        </group>
      </group>
    </group>
  );
};

const Zzz: React.FC<{f: number}> = ({f}) => (
  <group>{[0, 1, 2].map((i) => { const t = ((f + i * 15) % 45) / 45; return <mesh key={i} position={[0.3 + t * 0.15, 1.3 + t * 0.4, 0.3]}><boxGeometry args={[0.05 + i * 0.015, 0.01, 0.01]} /><meshBasicMaterial color="#fff" transparent opacity={1 - t} /></mesh>; })}</group>
);

const REAL = REAL_STYLES;
const Hair: React.FC<{hair: string; c: string; ink: string; f?: number; detail?: string}> = ({hair, c, ink, f = 0, detail}) => {
  if (detail !== 'simple' && REAL.includes(hair)) return <RealHair style={hair as RealHairStyle} c={c} ink={ink} R={R} f={f} />;
  const cap = (theta: number, k = 1.04, phiStart = 0, phiLen = Math.PI * 2) => <sphereGeometry args={[R * k, 40, 24, phiStart, phiLen, 0, theta]} />;
  const spike = (x: number, z: number, h: number, rx: number) => <Out key={x + ',' + z} ink={ink} c={c} p={[x, R * 0.78, z]} r={[rx, 0, -x * 2]} geo={<coneGeometry args={[0.06, h, 8]} />} w={0.01} />;
  switch (hair) {
    case 'spiky': return <group><Out ink={ink} c={c} geo={cap(1.15)} w={0.01} />{spike(-0.1, 0, 0.2, -0.2)}{spike(0, 0.02, 0.24, -0.1)}{spike(0.1, 0, 0.2, -0.2)}{spike(0, -0.12, 0.18, -0.6)}</group>;
    case 'buzz': return <Out ink={ink} c={c} geo={cap(1.25, 1.015)} w={0.006} />;
    case 'bun': return <group><Out ink={ink} c={c} geo={cap(1.2)} w={0.01} /><Out ink={ink} c={c} p={[0, R * 1.02, -0.04]} geo={<sphereGeometry args={[0.1, 16, 12]} />} w={0.01} /></group>;
    case 'bob': return <group><Out ink={ink} c={c} geo={cap(1.75, 1.06, Math.PI * 0.05, Math.PI * 1.9)} w={0.01} /><Out ink={ink} c={c} geo={cap(0.95, 1.07)} w={0.01} /></group>;
    case 'sidePart': case 'oldSide': return <group><Out ink={ink} c={c} geo={cap(1.3)} w={0.01} /><Out ink={ink} c={c} p={[0.06, 0, 0]} r={[0, 0, 0.5]} geo={cap(0.9, 1.06)} w={0.01} /></group>;
    case 'braids': case 'ponytail': return (
      <group><Out ink={ink} c={c} geo={cap(1.25)} w={0.01} />
        {(hair === 'braids' ? [-1, 1] : [0]).map((s) => <group key={s}>{[0, 1, 2, 3].map((i) => <Out key={i} ink={ink} c={c} p={[s * R * 0.85, R * 0.1 - i * 0.075, -R * (hair === 'braids' ? 0.35 : 0.95)]} geo={<sphereGeometry args={[0.05, 10, 8]} />} w={0.006} />)}<mesh position={[s * R * 0.85, R * 0.1 - 4 * 0.075, -R * (hair === 'braids' ? 0.35 : 0.95)]}><sphereGeometry args={[0.03, 8, 8]} /><meshBasicMaterial color="#E8283C" /></mesh></group>)}
      </group>);
    case 'curly': return <group><Out ink={ink} c={c} geo={cap(1.1)} w={0.01} />{Array.from({length: 22}).map((_, i) => { const a = (i / 22) * Math.PI * 2, t = 0.5 + (i % 3) * 0.3; return <Out key={i} ink={ink} c={c} p={[Math.cos(a) * R * Math.sin(t), R * Math.cos(t), Math.sin(a) * R * Math.sin(t)]} geo={<sphereGeometry args={[0.07, 10, 8]} />} w={0.005} />; })}</group>;
    case 'afro': return <group><Out ink={ink} c={c} geo={cap(1.2)} w={0.01} /><Out ink={ink} c={c} p={[0, R * 0.3, -R * 0.38]} geo={<sphereGeometry args={[R * 1.18, 32, 24]} />} w={0.01} /></group>;
    case 'long': return <group><Out ink={ink} c={c} geo={cap(1.3)} w={0.01} /><Out ink={ink} c={c} p={[0, -R * 0.55, -R * 0.35]} s={[1, 1, 0.6]} geo={<capsuleGeometry args={[R * 0.95, R * 1.1, 8, 20]} />} w={0.01} /></group>;
    case 'pigtails': return <group><Out ink={ink} c={c} geo={cap(1.25)} w={0.01} />{[-1, 1].map((s) => <Out key={s} ink={ink} c={c} p={[s * R * 1.1, R * 0.45, -R * 0.2]} geo={<sphereGeometry args={[0.1, 14, 12]} />} w={0.006} />)}</group>;
    case 'mohawk': return <group><Out ink={ink} c={c} geo={cap(1.25, 1.012)} w={0.004} />{[0.25, 0, -0.25, -0.5].map((z, i) => <Out key={i} ink={ink} c={c} p={[0, R * 0.95 - Math.abs(z) * 0.08, z * R]} r={[z * 0.8, 0, 0]} geo={<coneGeometry args={[0.05, 0.2, 6]} />} w={0.006} />)}</group>;
    case 'bald': return <mesh position={[-R * 0.3, R * 0.75, R * 0.35]}><sphereGeometry args={[0.04, 8, 6]} /><meshBasicMaterial color="#fff" transparent opacity={0.4} /></mesh>;
    case 'bowl': return <Out ink={ink} c={c} geo={cap(1.45, 1.05)} w={0.01} />;
    case 'topknot': return <group><Out ink={ink} c={c} geo={cap(1.2)} w={0.01} /><Out ink={ink} c={c} p={[0, R * 1.08, 0]} geo={<sphereGeometry args={[0.08, 12, 10]} />} w={0.006} /></group>;
    case 'curtains': return <group><Out ink={ink} c={c} geo={cap(1.2)} w={0.01} />{[-1, 1].map((s) => <Out key={s} ink={ink} c={c} p={[s * 0.07, 0, 0]} r={[0, 0, s * 0.45]} geo={cap(0.95, 1.06)} w={0.008} />)}</group>;
    case 'messy': return <group><Out ink={ink} c={c} geo={cap(1.3)} w={0.01} />{[-0.12, 0.05, 0.15].map((x, i) => spike(x, -0.05 + i * 0.04, 0.12, -0.4))}</group>;
    default: return <Out ink={ink} c={c} geo={cap(1.2)} w={0.01} />;
  }
};

// ---------- balikat at manggas ----------
// Bilog na balikat + manggas na sumusunod sa braso (hindi na bolang nakadikit lang sa gilid).
const LONG_SLEEVE = ['jacket', 'labCoat', 'barong', 'navySuit', 'police', 'chef', 'pajamas', 'navyToga'];
const Tube: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r0: number; r1: number; c: string; ink: string}> = ({a, b, r0, r1, c, ink}) => {
  const d = b.clone().sub(a), len = d.length();
  if (len < 1e-4) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const eul = new THREE.Euler().setFromQuaternion(q);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return <Out ink={ink} c={c} p={[mid.x, mid.y, mid.z]} r={[eul.x, eul.y, eul.z]} geo={<cylinderGeometry args={[r1, r0, len, 16, 1, true]} />} w={0.006} />;
};
const Shoulder: React.FC<{sh: THREE.Vector3; e: THREE.Vector3; h: THREE.Vector3; c: string; ink: string; outfit: string}> = ({sh, e, h, c, ink, outfit}) => {
  if (outfit === 'sando') return <Out ink={ink} c={c} p={[sh.x, sh.y + 0.01, sh.z]} s={[1, 0.8, 1]} geo={<sphereGeometry args={[0.045, 14, 12]} />} w={0.006} />;
  const long = LONG_SLEEVE.includes(outfit);
  const up = e.clone().sub(sh);
  const sleeveEnd = sh.clone().addScaledVector(up, long ? 0.97 : 0.5);
  return (
    <group>
      {/* bilog na balikat */}
      <Out ink={ink} c={c} p={[sh.x, sh.y, sh.z]} geo={<sphereGeometry args={[0.062, 16, 14]} />} w={0.006} />
      {/* manggas sa itaas na braso */}
      <Tube a={sh} b={sleeveEnd} r0={0.06} r1={long ? 0.044 : 0.05} c={c} ink={ink} />
      {/* laylayan ng manggas */}
      <mesh position={sleeveEnd}><sphereGeometry args={[long ? 0.044 : 0.05, 12, 10]} /><Toon c={c} /></mesh>
      {long && <>
        <Tube a={e} b={e.clone().lerp(h, 0.78)} r0={0.044} r1={0.04} c={c} ink={ink} />
        <mesh position={e.clone().lerp(h, 0.78)}><sphereGeometry args={[0.04, 12, 10]} /><Toon c={c} /></mesh>
      </>}
    </group>
  );
};

// ---------- kamay (mitten na may hinlalaki) ----------
// Naka-orient sa direksyon ng bisig para mukhang tunay na kamay, hindi bola.
const handFrame = (e: THREE.Vector3, h: THREE.Vector3) => {
  const y = h.clone().sub(e).normalize();
  let z = new THREE.Vector3(0, 0, 1).addScaledVector(y, -y.z);
  if (z.lengthSq() < 0.05) z = new THREE.Vector3(0, 1, 0).addScaledVector(y, -y.y);
  z.normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
};
const HOLD_GRIP: Hold[] = ['book', 'phone', 'cup', 'bag', 'umbrella', 'broom', 'letter', 'microphone', 'spoon', 'flower', 'pencil', 'ball'];
const Hand: React.FC<{e: THREE.Vector3; h: THREE.Vector3; s: 1 | -1; ink: string; pose: string; hold?: Hold}> = ({e, h, s, ink, pose, hold}) => {
  const q = handFrame(e, h);
  const grip = !!hold && HOLD_GRIP.includes(hold);
  const open = ['wave', 'raiseHand', 'sitRaiseHand', 'cheer', 'reach', 'hug', 'shrug', 'jump'].includes(pose) && !grip;
  const flat = ['clap', 'pray', 'handOnChest', 'coverFace', 'sitCry', 'facepalm', 'wipeTears', 'sitHandsOnTable', 'sitType', 'sitSleep'].includes(pose) && !grip;
  const pointing = pose === 'point' && s === -1 && !grip;
  const thumbUp = pose === 'thumbsUp' && s === -1 && !grip;
  const fist = grip || thumbUp || pointing;
  const M = <meshBasicMaterial color={ink} />;
  return (
    <group position={h} quaternion={q}>
      {/* palad */}
      <mesh position={[0, 0.012, 0]} scale={open ? [1.05, 1.3, 0.55] : flat ? [1.05, 1.2, 0.6] : fist ? [0.95, 0.95, 0.9] : [1, 1.15, 0.75]} castShadow><sphereGeometry args={[0.046, 14, 12]} />{M}</mesh>
      {/* mga daliri (kapag bukas ang kamay) */}
      {(open || flat) && [-1, 0, 1].map((i) => <mesh key={i} position={[i * 0.022, 0.066, 0]} scale={[1, 1.6, 0.8]}><sphereGeometry args={[0.013, 8, 6]} />{M}</mesh>)}
      {/* hinlalaki */}
      {!thumbUp && <mesh position={[s * (fist ? 0.038 : 0.044), fist ? 0.018 : 0.0, fist ? 0.03 : 0.012]} rotation={[0, 0, s * 0.6]} scale={[1, 1.5, 1]}><sphereGeometry args={[0.016, 8, 6]} />{M}</mesh>}
      {/* hintuturo kapag tumuturo */}
      {pointing && <mesh position={[0, 0.075, 0.01]}><capsuleGeometry args={[0.012, 0.05, 4, 8]} />{M}</mesh>}
    </group>
  );
};
const ThumbUp: React.FC<{h: THREE.Vector3; ink: string}> = ({h, ink}) => <mesh position={[h.x, h.y + 0.055, h.z + 0.01]}><capsuleGeometry args={[0.014, 0.04, 4, 8]} /><meshBasicMaterial color={ink} /></mesh>;

// hawak: nakalagay ayon sa kamay (h), para mukhang hawak talaga at hindi lumulutang
const HoldItem: React.FC<{t: Hold; ink: string; f: number; h: THREE.Vector3; s: 1 | -1; pose: string; headTop: number}> = ({t, ink, f, h, s, pose, headTop}) => {
  const P = (dx: number, dy: number, dz: number): [number, number, number] => [h.x + dx, h.y + dy, h.z + dz];
  const inn = -s;   // papunta sa gitna ng katawan
  switch (t) {
    case 'book': return <group position={P(inn * 0.07, 0.04, 0.035)} rotation={[-0.25, 0, 0]}><Out ink={ink} c="#C0392B" geo={<boxGeometry args={[0.18, 0.24, 0.04]} />} w={0.006} /><BadgeDecal size={0.11} p={[0, 0.02, 0.0215]} /></group>;
    case 'letter': return <Out ink={ink} c="#FFF7E6" p={P(inn * 0.06, 0.05, 0.03)} r={[-0.2, 0, 0.1]} geo={<boxGeometry args={[0.2, 0.13, 0.005]} />} w={0.004} />;
    case 'phone': {
      const call = pose === 'phoneCall' || pose === 'sitPhone';
      return call
        ? <group position={P(inn * 0.038, 0.035, 0.01)} rotation={[0, s * Math.PI / 2, 0]}><Out ink={ink} c="#1E1E24" geo={<boxGeometry args={[0.07, 0.14, 0.012]} />} w={0.004} /><BadgeDecal size={0.05} p={[0, 0.02, -0.0065]} r={[0, Math.PI, 0]} /></group>
        : <group position={P(inn * 0.035, 0.05, 0.02)} rotation={[-0.55, 0, 0]}><Out ink={ink} c="#1E1E24" geo={<boxGeometry args={[0.07, 0.14, 0.012]} />} w={0.004} /><mesh position={[0, 0, 0.0065]}><planeGeometry args={[0.06, 0.12]} /><meshBasicMaterial color="#5B8EE0" /></mesh><BadgeDecal size={0.05} p={[0, 0.02, -0.0065]} r={[0, Math.PI, 0]} /></group>;
    }
    case 'pencil': return <mesh position={P(0, 0.04, 0.02)} rotation={[0.6, 0, 0.3]}><cylinderGeometry args={[0.008, 0.008, 0.17, 8]} /><meshBasicMaterial color="#F2C230" /></mesh>;
    case 'flower': return <group position={P(inn * 0.01, 0.12, 0.01)}><mesh position={[0, -0.08, 0]}><cylinderGeometry args={[0.006, 0.006, 0.2, 6]} /><meshBasicMaterial color="#2E7D3F" /></mesh>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.26) * 0.035, 0.03, Math.sin(i * 1.26) * 0.035]}><sphereGeometry args={[0.03, 10, 8]} /><Toon c="#E8283C" /></mesh>)}<mesh position={[0, 0.03, 0]}><sphereGeometry args={[0.022, 8, 8]} /><Toon c="#F2C230" /></mesh></group>;
    case 'spoon': return <mesh position={P(0, 0.06, 0.03)} rotation={[0.3, 0, 0]}><cylinderGeometry args={[0.006, 0.006, 0.16, 6]} /><meshStandardMaterial color="#C8CDD4" metalness={0.8} roughness={0.3} /></mesh>;
    case 'cup': return <group position={P(inn * 0.06, 0.03, 0.02)}><Out ink={ink} c="#F4F4F2" geo={<cylinderGeometry args={[0.042, 0.037, 0.1, 16]} />} w={0.005} /><mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.036, 16]} /><meshBasicMaterial color="#6B3F22" /></mesh><BadgeDecal size={0.05} p={[0, 0, 0.0425]} /></group>;
    case 'bag': return (<group>
      {/* hawakan ng bag mula sa kamay */}
      {[-1, 1].map((k) => <mesh key={k} position={P(k * 0.03, -0.045, 0)} rotation={[0, 0, k * 0.5]}><cylinderGeometry args={[0.007, 0.007, 0.1, 6]} /><meshBasicMaterial color="#5A3519" /></mesh>)}
      <group position={P(0, -0.18, 0)}><Out ink={ink} c="#8E5A2B" geo={<boxGeometry args={[0.24, 0.18, 0.08]} />} w={0.006} /><BadgeDecal size={0.12} p={[0, 0, 0.043]} /></group></group>);
    case 'ball': return <Out ink={ink} c="#E8742C" p={P(inn * 0.07, 0.06, 0.06)} geo={<sphereGeometry args={[0.11, 20, 16]} />} w={0.008} />;
    case 'microphone': return <group position={P(0, 0.06, 0.02)}><mesh><cylinderGeometry args={[0.015, 0.012, 0.14, 10]} /><meshBasicMaterial color="#222" /></mesh><mesh position={[0, 0.09, 0]}><sphereGeometry args={[0.03, 12, 10]} /><meshStandardMaterial color="#888" metalness={0.6} /></mesh></group>;
    case 'umbrella': {
      // tangkay mula sa kamay hanggang sa itaas ng ulo; laging nasa ibabaw ng ulo ang payong
      const top = new THREE.Vector3(h.x * 0.25, Math.max(headTop + 0.3, h.y + 0.6), 0.04), bot = h.clone();
      const mid = top.clone().add(bot).multiplyScalar(0.5), len = top.distanceTo(bot);
      const qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(bot).normalize());
      return <group>
        <mesh position={mid} quaternion={qq}><cylinderGeometry args={[0.009, 0.009, len, 6]} /><meshBasicMaterial color="#333" /></mesh>
        <mesh position={[bot.x, bot.y - 0.04, bot.z]}><torusGeometry args={[0.03, 0.008, 6, 12, Math.PI]} /><meshBasicMaterial color="#333" /></mesh>
        <group position={top}><Out ink={ink} c="#2C5DA8" geo={<coneGeometry args={[0.55, 0.24, 10, 1, true]} />} w={0.006} />
          {[0, Math.PI].map((a) => <group key={a} rotation={[0, a, 0]}><BadgeDecal size={0.16} p={[0, 0.005, 0.28]} r={[-Math.atan2(0.55, 0.24), 0, 0]} /></group>)}</group>
      </group>;
    }
    case 'broom': return <group position={h} rotation={[0, 0, 0.25]}><mesh position={[0, -0.1, 0]}><cylinderGeometry args={[0.012, 0.012, 0.9, 6]} /><meshBasicMaterial color="#8B5A2B" /></mesh><Out ink={ink} c="#D9B860" p={[0, -0.6, 0]} geo={<coneGeometry args={[0.12, 0.3, 10]} />} w={0.006} /></group>;
  }
  return null;
};

const HeadAcc: React.FC<{acc: Acc[]; ink: string}> = ({acc, ink}) => (
  <group>
    {acc.includes('hairclip') && <Out ink={ink} c="#F2C230" p={[R * 0.6, R * 0.62, R * 0.55]} r={[0.3, 0.6, 0.5]} geo={<boxGeometry args={[0.09, 0.025, 0.02]} />} w={0.004} />}
    {acc.includes('flower') && <group position={[R * 0.72, R * 0.55, R * 0.35]}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.26) * 0.035, Math.sin(i * 1.26) * 0.035, 0]}><sphereGeometry args={[0.03, 10, 8]} /><Toon c="#F7F2F2" /></mesh>)}<mesh position={[0, 0, 0.015]}><sphereGeometry args={[0.022, 8, 8]} /><Toon c="#F2C230" /></mesh></group>}
    {acc.includes('sunglasses') && <group position={[0, -0.01, R * 0.97]}>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.075, 0, 0]} scale={[1, 0.75, 0.3]}><sphereGeometry args={[0.058, 16, 12]} /><meshStandardMaterial color="#111" metalness={0.5} roughness={0.15} /></mesh>)}<mesh><boxGeometry args={[0.06, 0.012, 0.01]} /><meshBasicMaterial color="#111" /></mesh></group>}
    {acc.includes('bucketHat') && <group position={[0, R * 0.5, 0]}><Out ink={ink} c="#C9B58A" geo={<cylinderGeometry args={[R * 0.95, R * 1.1, R * 0.55, 32]} />} p={[0, R * 0.2, 0]} w={0.008} /><Out ink={ink} c="#C9B58A" p={[0, -R * 0.05, 0]} geo={<cylinderGeometry args={[R * 1.45, R * 1.55, 0.02, 32]} />} w={0.008} /><BadgeDecal size={0.11} p={[0, R * 0.2, R * 1.055]} r={[-0.27, 0, 0]} /></group>}
    {acc.includes('fedora') && <group position={[0, R * 0.7, 0]}><Out ink={ink} c="#3A3026" geo={<cylinderGeometry args={[R * 0.8, R * 0.95, R * 0.55, 32]} />} p={[0, R * 0.2, 0]} w={0.008} /><mesh position={[0, R * 0.02, 0]}><cylinderGeometry args={[R * 0.96, R * 0.96, 0.04, 32]} /><Toon c="#8A1F1F" /></mesh><Out ink={ink} c="#3A3026" geo={<cylinderGeometry args={[R * 1.6, R * 1.6, 0.02, 32]} />} w={0.008} /><BadgeDecal size={0.1} p={[0, R * 0.25, R * 0.9]} r={[-0.27, 0, 0]} /></group>}
    {acc.includes('bandana') && <mesh position={[0, R * 0.35, 0]} rotation={[-0.2, 0, 0]}><torusGeometry args={[R * 0.98, 0.04, 8, 40]} /><Toon c="#C0392B" /></mesh>}
    {acc.includes('hairband') && <mesh position={[0, R * 0.55, -R * 0.05]} rotation={[-1.1, 0, 0]}><torusGeometry args={[R * 0.9, 0.018, 8, 40, Math.PI]} /><Toon c="#E86AA6" /></mesh>}
    {acc.includes('tiara') && <group position={[0, R * 0.8, R * 0.35]} rotation={[-0.6, 0, 0]}><mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R * 0.55, 0.01, 6, 30, Math.PI]} /><meshStandardMaterial color="#E8D48A" metalness={0.9} roughness={0.2} /></mesh>{[-0.1, 0, 0.1].map((x) => <mesh key={x} position={[x, 0.04 - Math.abs(x) * 0.2, 0]}><octahedronGeometry args={[0.025]} /><meshStandardMaterial color="#BFE3F2" metalness={0.6} roughness={0.1} /></mesh>)}</group>}
    {acc.includes('hijab') && <group><Out ink={ink} c="#6E8FB0" geo={<sphereGeometry args={[R * 1.12, 40, 28, Math.PI * 0.62, Math.PI * 1.76, 0, 2.5]} />} w={0.008} /><Out ink={ink} c="#6E8FB0" p={[0, -R * 1.05, -0.02]} s={[1, 0.6, 0.9]} geo={<sphereGeometry args={[R * 0.95, 24, 16]} />} w={0.008} /></group>}
    {acc.includes('hoopEarrings') && [-1, 1].map((s) => <mesh key={'h' + s} position={[s * R * 1.0, -0.1, 0.02]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.035, 0.006, 6, 20]} /><meshStandardMaterial color="#F2C230" metalness={0.85} roughness={0.25} /></mesh>)}
    {acc.includes('cap') && <group><Out ink={ink} c="#C8202A" geo={<sphereGeometry args={[R * 1.09, 32, 16, 0, Math.PI * 2, 0, 1.2]} />} w={0.008} /><Out ink={ink} c="#C8202A" p={[0, R * 0.38, R * 0.95]} r={[0.25, 0, 0]} s={[1, 0.12, 1]} geo={<cylinderGeometry args={[0.17, 0.17, 0.1, 20, 1, false, -Math.PI / 2, Math.PI]} />} w={0.008} /><mesh position={[0, R * 1.08, 0]}><sphereGeometry args={[0.022, 8, 8]} /><Toon c="#8E1B1B" /></mesh><BadgeDecal size={0.12} p={[0, R * 1.13 * Math.cos(1.03), R * 1.13 * Math.sin(1.03)]} r={[-(Math.PI / 2 - 1.03), 0, 0]} /></group>}
    {acc.includes('beanie') && <group position={[0, R * 0.3, 0]}><Out ink={ink} c="#2E9E6A" geo={<sphereGeometry args={[R * 1.08, 32, 16, 0, Math.PI * 2, 0, 1.25]} />} w={0.008} /><Out ink={ink} c="#F4F4F2" p={[0, R * 0.95, 0]} geo={<sphereGeometry args={[0.06, 12, 10]} />} w={0.006} /><BadgeDecal size={0.12} p={[0, R * 1.115 * Math.cos(1.05), R * 1.115 * Math.sin(1.05)]} r={[-(Math.PI / 2 - 1.05), 0, 0]} /></group>}
    {acc.includes('salakot') && <group><Out ink={ink} c="#D9B860" p={[0, R * 0.95, 0]} geo={<coneGeometry args={[R * 1.9, R * 0.75, 24]} />} w={0.01} /><BadgeDecal size={0.13} p={[0, R * 0.95 - R * 0.375 + R * 0.75 * 0.4 + 0.012, R * 1.9 * 0.6 + 0.005]} r={[-Math.atan2(R * 1.9, R * 0.75), 0, 0]} /></group>}
    {acc.includes('bow') && <group position={[R * 0.55, R * 0.75, 0]} rotation={[0, 0, -0.5]}>{[-1, 1].map((s) => <Out key={s} ink={ink} c="#E8283C" p={[s * 0.06, 0, 0]} r={[0, 0, s * Math.PI / 2]} geo={<coneGeometry args={[0.055, 0.11, 4]} />} w={0.005} />)}<mesh><sphereGeometry args={[0.03, 8, 8]} /><Toon c="#B71C1C" /></mesh></group>}
    {acc.includes('earrings') && [-1, 1].map((s) => <mesh key={s} position={[s * R * 1.0, -0.08, 0.02]}><sphereGeometry args={[0.018, 8, 8]} /><meshStandardMaterial color="#F2C230" metalness={0.8} roughness={0.3} /></mesh>)}
    {acc.includes('headphones') && <group><mesh position={[0, 0.02, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[R * 1.08, 0.02, 8, 32, Math.PI]} /><meshBasicMaterial color="#222" /></mesh>{[-1, 1].map((s) => <Out key={s} ink={ink} c="#E8283C" p={[s * R * 1.05, 0, 0]} r={[0, 0, Math.PI / 2]} geo={<cylinderGeometry args={[0.07, 0.07, 0.05, 16]} />} w={0.006} />)}</group>}
    {acc.includes('mask') && <mesh position={[0, -0.12, 0.01]}><sphereGeometry args={[R * 1.01, 32, 12, Math.PI / 2 - 0.9, 1.8, 1.9, 0.55]} /><Toon c="#BFE3F2" /></mesh>}
  </group>
);

const BodyAcc: React.FC<{acc: Acc[]; hip: number; ink: string; outfit: string}> = ({acc, hip, ink}) => (
  <group>
    {acc.includes('pearls') && <group position={[0, hip + 0.56, 0.02]} rotation={[1.3, 0, 0]}>{Array.from({length: 16}).map((_, i) => { const a = Math.PI * 0.1 + (i / 15) * Math.PI * 0.8; return <mesh key={i} position={[Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0]}><sphereGeometry args={[0.012, 8, 6]} /><meshStandardMaterial color="#F7F2EA" roughness={0.2} /></mesh>; })}</group>}
    {acc.includes('bowtie') && <group position={[0, hip + 0.58, 0.155]}>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.035, 0, 0]} rotation={[0, 0, s * Math.PI / 2]}><coneGeometry args={[0.03, 0.06, 4]} /><meshBasicMaterial color="#8E1B1B" /></mesh>)}</group>}
    {acc.includes('stethoscope') && <group position={[0, hip + 0.5, 0.14]}><mesh rotation={[0.2, 0, 0]}><torusGeometry args={[0.13, 0.01, 6, 24, Math.PI]} /><meshBasicMaterial color="#333" /></mesh><mesh position={[0.06, -0.18, 0.02]}><cylinderGeometry args={[0.03, 0.03, 0.015, 14]} /><meshStandardMaterial color="#C8CDD4" metalness={0.8} /></mesh></group>}
    {acc.includes('lanyard') && <group position={[0, hip + 0.45, 0.155]}><mesh position={[0, -0.12, 0]}><boxGeometry args={[0.08, 0.11, 0.008]} /><meshBasicMaterial color="#fff" /></mesh><mesh position={[0, 0.02, -0.005]}><boxGeometry args={[0.012, 0.2, 0.004]} /><meshBasicMaterial color="#2C5DA8" /></mesh></group>}
    {acc.includes('backpack') && <group position={[0, hip + 0.38, -0.2]}><Out ink={ink} c="#2E7D9E" geo={<capsuleGeometry args={[0.15, 0.16, 6, 14]} />} s={[1, 1, 0.6]} w={0.008} /><Out ink={ink} c="#25657F" p={[0, -0.08, -0.08]} geo={<boxGeometry args={[0.2, 0.14, 0.06]} />} w={0.006} />{[-1, 1].map((s) => <mesh key={s} position={[s * 0.12, 0.08, 0.17]}><boxGeometry args={[0.035, 0.3, 0.02]} /><meshBasicMaterial color="#1E4E62" /></mesh>)}<BadgeDecal size={0.11} p={[0, -0.08, -0.113]} r={[0, Math.PI, 0]} /></group>}
    {acc.includes('tie') && <group position={[0, hip + 0.5, 0.155]}><mesh><boxGeometry args={[0.04, 0.035, 0.01]} /><meshBasicMaterial color="#8E1B1B" /></mesh><mesh position={[0, -0.1, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.035, 0.18, 4]} /><meshBasicMaterial color="#C0392B" /></mesh></group>}
    {acc.includes('necklace') && <mesh position={[0, hip + 0.55, 0.05]} rotation={[1.35, 0, 0]}><torusGeometry args={[0.12, 0.008, 6, 24]} /><meshStandardMaterial color="#F2C230" metalness={0.8} roughness={0.3} /></mesh>}
    {acc.includes('scarf') && <Out ink={ink} c="#C0392B" p={[0, hip + 0.58, 0]} r={[Math.PI / 2, 0, 0]} geo={<torusGeometry args={[0.14, 0.045, 10, 24]} />} w={0.006} />}
  </group>
);
