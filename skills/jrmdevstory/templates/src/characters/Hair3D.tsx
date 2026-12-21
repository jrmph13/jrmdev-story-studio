// Detalyadong buhok (babae at lalaki): patag na kumpol ng hibla (ribbon locks), natural na hairline,
// malambot na tekstura ng hibla + kintab (angel ring), at bahagyang galaw.
// Coordinates: gitna ng ulo = (0,0,0), radius R. +z = harap ng mukha, +y = taas.
import React from 'react';
import * as THREE from 'three';

const texCache = new Map<string, THREE.CanvasTexture>();
let gradT: THREE.DataTexture | null = null;
const grad = () => {
  if (gradT) return gradT;
  const d = new Uint8Array([165, 165, 165, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
  gradT = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); gradT.minFilter = gradT.magFilter = THREE.NearestFilter; gradT.needsUpdate = true;
  return gradT;
};

// malambot na tekstura ng hibla: mahinang guhit at malambot na kintab
export const hairTex = (base: string, band = 0.3, kind: 'lock' | 'cap' | 'buzz' = 'lock') => {
  const key = base + band + kind;
  if (texCache.has(key)) return texCache.get(key)!;
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d')!;
  const col = new THREE.Color(base);
  const sh = (l: number) => { const x = col.clone(); x.offsetHSL(0, 0, l); return '#' + x.getHexString(); };
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const n = kind === 'buzz' ? 2500 : 260;
  for (let i = 0; i < n; i++) {
    if (kind === 'buzz') { g.fillStyle = rnd() > 0.5 ? sh(0.04) : sh(-0.05); g.globalAlpha = 0.5; g.fillRect(rnd() * 256, rnd() * 512, 1.5, 3); continue; }
    const x = rnd() * 256;
    g.strokeStyle = rnd() > 0.55 ? sh(0.035 + rnd() * 0.04) : sh(-0.03 - rnd() * 0.04);
    g.globalAlpha = 0.18 + rnd() * 0.22; g.lineWidth = 1 + rnd() * 2.5;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (rnd() - 0.5) * 12, 170, x + (rnd() - 0.5) * 12, 340, x + (rnd() - 0.5) * 8, 512); g.stroke();
  }
  if (kind !== 'buzz') {
    const y = band * 512;
    const gr = g.createLinearGradient(0, y - 46, 0, y + 46);
    gr.addColorStop(0, 'rgba(255,248,235,0)'); gr.addColorStop(0.5, 'rgba(255,248,235,0.32)'); gr.addColorStop(1, 'rgba(255,248,235,0)');
    g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(0, y - 46, 256, 92);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  // sa hibla (tube): u = haba, kaya iikot ang tekstura para sumunod ang hibla sa haba
  if (kind === 'lock') { t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; t.repeat.set(1, 0.5); }
  texCache.set(key, t); return t;
};

const HairMat: React.FC<{c: string; band?: number; kind?: 'lock' | 'cap' | 'buzz'}> = ({c, band, kind = 'cap'}) => <meshToonMaterial color="#ffffff" map={hairTex(c, band, kind)} gradientMap={grad()} />;
const InkMat: React.FC<{ink: string}> = ({ink}) => <meshBasicMaterial color={ink} side={THREE.BackSide} />;

// patag na kumpol (ribbon) sa kahabaan ng curve; lumiliit sa dulo
const lockGeo = (pts: THREE.Vector3[], w: number, taper: number, thick: number) => {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const seg = 20, rad = 8;
  const geo = new THREE.TubeGeometry(curve, seg, w, rad, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const fr = curve.computeFrenetFrames(seg, false);
  // ang "kapal" ay sa direksyong palabas mula sa ulo, ang "lapad" ay pahalang
  for (let i = 0; i <= seg; i++) {
    const cpt = curve.getPointAt(i / seg);
    const outward = cpt.clone().normalize();
    const k = 1 - taper * Math.pow(i / seg, 1.4);
    for (let j = 0; j <= rad; j++) {
      const idx = i * (rad + 1) + j;
      const p = new THREE.Vector3().fromBufferAttribute(pos, idx).sub(cpt);
      const along = p.dot(outward);
      p.addScaledVector(outward, -along * (1 - thick));
      p.multiplyScalar(k);
      pos.setXYZ(idx, cpt.x + p.x, cpt.y + p.y, cpt.z + p.z);
    }
    void fr;
  }
  geo.computeVertexNormals();
  return geo;
};

type L = {pts: THREE.Vector3[]; w: number; taper?: number; thick?: number; dark?: number};
const Lock: React.FC<{l: L; c: string; ink: string}> = ({l, c, ink}) => {
  const key = l.pts.map((p) => p.toArray().map((n) => n.toFixed(3)).join()).join('|') + l.w;
  const geo = React.useMemo(() => lockGeo(l.pts, l.w, l.taper ?? 0.7, l.thick ?? 0.35), [key]);
  const out = React.useMemo(() => lockGeo(l.pts, l.w * 1.12 + 0.004, l.taper ?? 0.7, (l.thick ?? 0.35) * 1.6), [key]);
  const col = l.dark ? '#' + new THREE.Color(c).offsetHSL(0, 0, -l.dark).getHexString() : c;
  return (
    <group>
      <mesh geometry={geo} castShadow><HairMat c={col} kind="lock" /></mesh>
      <mesh geometry={out}><InkMat ink={ink} /></mesh>
    </group>
  );
};

// punto sa ulo: phi (0 = harap, + = kanan ng screen kapag nakaharap), theta (0 = tuktok), k = layo mula gitna
const S = (R: number, phi: number, theta: number, k = 1.05) =>
  new THREE.Vector3(Math.sin(theta) * Math.sin(phi) * R * k, Math.cos(theta) * R * k, Math.sin(theta) * Math.cos(phi) * R * k);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// takip ng anit: nakatagilid para mataas sa noo at mababa sa batok (natural na hairline)
const Cap: React.FC<{R: number; c: string; ink: string; theta?: number; tilt?: number; k?: number; kind?: 'cap' | 'buzz'}> = ({R, c, ink, theta = 1.45, tilt = -0.5, k = 1.03, kind = 'cap'}) => (
  <group rotation={[tilt, 0, 0]}>
    <mesh castShadow><sphereGeometry args={[R * k, 48, 28, 0, Math.PI * 2, 0, theta]} /><HairMat c={c} kind={kind} band={0.18} /></mesh>
    <mesh><sphereGeometry args={[R * (k + 0.025), 48, 28, 0, Math.PI * 2, 0, theta]} /><InkMat ink={ink} /></mesh>
  </group>
);

export type RealHairStyle =
  // babae
  | 'long' | 'wavy' | 'sideSwept' | 'halfUp' | 'bob' | 'ponytail' | 'bun' | 'braids' | 'pigtails' | 'hime' | 'pixie' | 'curlyLong'
  // lalaki
  | 'short' | 'sidePart' | 'oldSide' | 'curtains' | 'spiky' | 'messy' | 'undercut' | 'quiff' | 'slickBack' | 'manBun' | 'fade' | 'wavyMen' | 'crewCut';
export const REAL_STYLES: string[] = ['long', 'wavy', 'sideSwept', 'halfUp', 'bob', 'ponytail', 'bun', 'braids', 'pigtails', 'hime', 'pixie', 'curlyLong',
  'short', 'sidePart', 'oldSide', 'curtains', 'spiky', 'messy', 'undercut', 'quiff', 'slickBack', 'manBun', 'fade', 'wavyMen', 'crewCut'];

export const RealHair: React.FC<{style: RealHairStyle; c: string; ink: string; R: number; f: number}> = ({style, c, ink, R, f}) => {
  const sw = (i: number, a = 1) => Math.sin(f / 28 + i * 0.7) * 0.01 * a;
  const locks: L[] = [];
  let cap: React.ReactNode = <Cap R={R} c={c} ink={ink} />;
  const extras: React.ReactNode[] = [];

  // ---------- helpers ----------
  // bangs: hibla mula sa tuktok papunta sa noo
  const bangs = (n: number, end: number, spread = 0.95, side = 0, w = 0.055) => {
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0.5 : i / (n - 1), phi = -spread + u * 2 * spread;
      const sweep = side * (1 - Math.abs(u - (side > 0 ? 0 : 1)));
      locks.push({pts: [S(R, phi * 0.3 + side * 0.4, 0.1, 1.02), S(R, phi * 0.7 + side * 0.3, 0.5, 1.08), S(R, phi + sweep * 0.3, 0.9, 1.09), S(R, phi + sweep * 0.5, end, 1.07)], w, taper: 0.75});
    }
  };
  // buhok sa likod at gilid na bumababa hanggang `len` (× R sa ilalim ng gitna ng ulo)
  const fall = (n: number, len: number, phiFrom: number, phiTo: number, wave = 0, w = 0.085, curlIn = 0) => {
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), phi = phiFrom + (phiTo - phiFrom) * u;
      const top = S(R, phi, 0.3, 1.04), mid = S(R, phi, 1.05, 1.11), low = S(R, phi, 1.65, 1.12);
      const endY = -R * len * (0.92 + ((i * 37) % 10) / 80);
      const tip = V(low.x * 1.04 + sw(i), endY, low.z * 1.02 + sw(i + 3));
      const pts = [top, mid, low];
      const steps = wave ? 3 : 1;
      for (let k = 1; k <= steps; k++) { const t = k / (steps + 1); pts.push(V(low.x + (tip.x - low.x) * t + Math.sin(t * 8 + i) * wave, low.y + (endY - low.y) * t, low.z + (tip.z - low.z) * t + Math.cos(t * 8 + i) * wave * 0.5)); }
      pts.push(tip);
      if (curlIn) pts.push(V(tip.x * (1 - curlIn), endY - 0.015, tip.z * (1 - curlIn)));
      locks.push({pts, w, taper: curlIn ? 0.45 : 0.65, dark: i % 3 === 0 ? 0.03 : 0});
    }
  };
  // maiikling hibla sa tuktok (lalaki): mula `t0` papunta sa direksyon (dphi, dtheta) at angat na `lift`
  const crop = (rows: number, perRow: number, dphi: number, dtheta: number, lift: number, len = 0.5, w = 0.05, phiSpan = 1.6, t0 = 0.15, jitter = 0) => {
    for (let r = 0; r < rows; r++) for (let i = 0; i < perRow; i++) {
      const u = perRow === 1 ? 0.5 : i / (perRow - 1), phi = -phiSpan / 2 + u * phiSpan + (r % 2 ? 0.08 : 0);
      const th = t0 + r * 0.28;
      const j = jitter ? (Math.sin(i * 12.9 + r * 7.1) * jitter) : 0;
      const a = S(R, phi, th, 1.03);
      const b = S(R, phi + dphi * len * 0.5 + j, th + dtheta * len * 0.5, 1.1 + lift * 0.5);
      const cc = S(R, phi + dphi * len + j, th + dtheta * len, 1.06 + lift);
      locks.push({pts: [a, b, cc], w, taper: 0.85, thick: 0.45, dark: (r + i) % 4 === 0 ? 0.04 : 0});
    }
  };

  switch (style) {
    // ================= BABAE =================
    case 'long': case 'wavy': case 'sideSwept': case 'hime': case 'curlyLong': {
      const wave = style === 'wavy' ? 0.03 : style === 'curlyLong' ? 0.05 : 0;
      if (style === 'hime') bangs(9, 1.12, 0.9, 0, 0.06);
      else if (style === 'sideSwept') bangs(7, 1.05, 0.8, 1, 0.06);
      else bangs(8, 1.05, 0.95, 0);
      fall(5, 1.9, 1.15, 1.75, wave, 0.075);       // kanang gilid
      fall(5, 1.9, -1.15, -1.75, wave, 0.075);     // kaliwang gilid
      fall(12, 2.3, 1.9, 4.38, wave, 0.095);       // likod
      if (style === 'hime') [-1, 1].forEach((sd) => locks.push({pts: [S(R, sd * 1.05, 0.6), S(R, sd * 1.15, 1.25, 1.1), V(sd * R * 0.95, -R * 0.45, R * 0.35)], w: 0.06, taper: 0.1}));
      break;
    }
    case 'halfUp': {
      bangs(7, 1.0, 0.9, 0.4);
      fall(4, 1.8, 1.2, 1.7, 0.02, 0.075); fall(4, 1.8, -1.2, -1.7, 0.02, 0.075);
      fall(10, 2.0, 2.0, 4.28, 0.02, 0.09);
      const tie = V(0, R * 0.45, -R * 0.92);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; locks.push({pts: [tie.clone().add(V(Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0)), V(Math.cos(a) * 0.05 + sw(i, 2), tie.y + 0.02, tie.z - 0.12), V(Math.cos(a) * 0.04 + sw(i, 3), tie.y - 0.2, tie.z - 0.14)], w: 0.045, taper: 0.8}); }
      extras.push(<mesh key="tie" position={tie}><torusGeometry args={[0.042, 0.016, 8, 20]} /><meshToonMaterial color="#E8283C" gradientMap={grad()} /></mesh>);
      break;
    }
    case 'bob': case 'pixie': {
      if (style === 'pixie') { cap = <Cap R={R} c={c} ink={ink} theta={1.35} tilt={-0.4} />; bangs(6, 0.95, 0.8, 1, 0.05); crop(2, 7, 0.4, 0.5, 0.06, 0.5, 0.05, 2.6, 0.3); break; }
      bangs(8, 1.08, 0.95, 0);
      fall(5, 0.75, 1.15, 1.75, 0, 0.08, 0.18); fall(5, 0.75, -1.15, -1.75, 0, 0.08, 0.18);
      fall(11, 0.8, 1.9, 4.38, 0, 0.1, 0.2);
      break;
    }
    case 'ponytail': case 'bun': case 'braids': case 'pigtails': {
      cap = <Cap R={R} c={c} ink={ink} theta={1.5} tilt={-0.35} />;
      // naka-suklay pabalik: hibla mula hairline papunta sa ipit
      const tieP = style === 'bun' ? V(0, R * 0.98, -R * 0.25) : style === 'ponytail' ? V(0, R * 0.42, -R * 0.96) : V(0, R * 0.3, -R * 1.0);
      for (let i = 0; i < 9; i++) { const u = i / 8, phi = -1.0 + u * 2; locks.push({pts: [S(R, phi, 1.0, 1.03), S(R, phi * 0.8, 0.55, 1.08), S(R, phi * 0.4 + Math.PI * (phi > 0 ? 0.15 : -0.15), 0.35, 1.1), tieP.clone().multiplyScalar(1.02)], w: 0.06, taper: 0.4, thick: 0.3}); }
      if (style === 'ponytail') {
        for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; const o = V(Math.cos(a) * 0.028, Math.sin(a) * 0.028, 0); const s1 = sw(i, 2.5);
          locks.push({pts: [tieP.clone().add(o), V(o.x + s1, tieP.y + 0.07, tieP.z - 0.14), V(o.x * 2 + s1 * 2, tieP.y - 0.15, tieP.z - 0.22), V(o.x * 1.5 + s1 * 3, tieP.y - 0.5, tieP.z - 0.14)], w: 0.05, taper: 0.8}); }
        extras.push(<mesh key="tie" position={tieP} rotation={[0.3, 0, 0]}><torusGeometry args={[0.045, 0.018, 8, 20]} /><meshToonMaterial color="#E8283C" gradientMap={grad()} /></mesh>);
      }
      if (style === 'bun') extras.push(
        <group key="bun" position={tieP}>
          {Array.from({length: 7}).map((_, i) => { const a = (i / 7) * Math.PI * 2; return <Lock key={i} c={c} ink={ink} l={{pts: [V(Math.cos(a) * 0.04, -0.03, Math.sin(a) * 0.04), V(Math.cos(a + 1) * 0.1, 0.03, Math.sin(a + 1) * 0.1), V(Math.cos(a + 2.2) * 0.07, 0.09, Math.sin(a + 2.2) * 0.07), V(Math.cos(a + 3) * 0.02, 0.11, Math.sin(a + 3) * 0.02)], w: 0.05, taper: 0.5}} />; })}
        </group>);
      if (style === 'braids' || style === 'pigtails') [-1, 1].forEach((sd) => {
        const base = style === 'braids' ? S(R, sd * 2.1, 1.5, 1.04) : S(R, sd * 1.8, 0.9, 1.06);
        const n = style === 'braids' ? 7 : 1;
        if (style === 'pigtails') { for (let i = 0; i < 5; i++) { const a = i * 1.25; locks.push({pts: [base, base.clone().add(V(sd * 0.08 + Math.cos(a) * 0.02, 0.02, Math.sin(a) * 0.03)), base.clone().add(V(sd * 0.12 + sw(i, 2), -0.18, Math.sin(a) * 0.04)), base.clone().add(V(sd * 0.1 + sw(i, 3), -0.32, 0))], w: 0.05, taper: 0.8}); } }
        for (let k = 0; k < n && style === 'braids'; k++) {
          const p = base.clone().add(V(sd * 0.015 + sw(k + sd, 1.5), -k * 0.07, -0.02));
          extras.push(<group key={sd + 'b' + k} position={p} rotation={[0, 0, (k % 2 ? 0.45 : -0.45) * sd]}>
            <mesh castShadow scale={[1, 1.35, 0.85]}><sphereGeometry args={[0.045, 16, 12]} /><HairMat c={c} band={0.5} /></mesh>
            <mesh scale={[1.12, 1.5, 0.98]}><sphereGeometry args={[0.045, 16, 12]} /><InkMat ink={ink} /></mesh></group>);
        }
        extras.push(<mesh key={sd + 'tie'} position={style === 'braids' ? base.clone().add(V(0, -n * 0.07 + 0.02, -0.02)) : base}><sphereGeometry args={[0.025, 10, 8]} /><meshToonMaterial color="#E8283C" gradientMap={grad()} /></mesh>);
        if (style === 'braids') locks.push({pts: [base.clone().add(V(0, -n * 0.07 + 0.01, -0.02)), base.clone().add(V(sd * 0.01, -n * 0.07 - 0.08, -0.01))], w: 0.035, taper: 0.9});
      });
      break;
    }
    // ================= LALAKI =================
    case 'short': case 'crewCut':
      cap = <Cap R={R} c={c} ink={ink} theta={1.4} tilt={-0.45} />;
      crop(3, 9, 0, 0.55, 0.05, 0.55, 0.05, 2.4, 0.12, 0.05);
      break;
    case 'sidePart': case 'oldSide':
      cap = <Cap R={R} c={c} ink={ink} theta={1.42} tilt={-0.45} />;
      // hati sa kanan, suklay pakaliwa
      for (let i = 0; i < 10; i++) { const u = i / 9, th = 0.15 + u * 0.95;
        locks.push({pts: [S(R, 0.55, th, 1.03), S(R, 0.1, th + 0.1, 1.12), S(R, -0.5, th + 0.25, 1.1), S(R, -1.1, th + 0.5, 1.05)], w: 0.06, taper: 0.6, dark: i % 3 === 0 ? 0.04 : 0}); }
      for (let i = 0; i < 4; i++) locks.push({pts: [S(R, 0.75, 0.3 + i * 0.25, 1.03), S(R, 1.1, 0.5 + i * 0.25, 1.08), S(R, 1.4, 0.75 + i * 0.25, 1.05)], w: 0.055, taper: 0.7});
      break;
    case 'curtains':
      cap = <Cap R={R} c={c} ink={ink} theta={1.42} tilt={-0.45} />;
      [-1, 1].forEach((sd) => { for (let i = 0; i < 6; i++) { const u = i / 5;
        locks.push({pts: [S(R, sd * 0.05, 0.15 + u * 0.3, 1.03), S(R, sd * (0.25 + u * 0.25), 0.55 + u * 0.2, 1.12), S(R, sd * (0.55 + u * 0.35), 0.95 + u * 0.2, 1.1), S(R, sd * (0.85 + u * 0.4), 1.2 + u * 0.15, 1.06)], w: 0.06, taper: 0.7}); } });
      break;
    case 'spiky':
      cap = <Cap R={R} c={c} ink={ink} theta={1.4} tilt={-0.45} />;
      for (let i = 0; i < 14; i++) { const phi = (i / 14) * Math.PI * 2, th = 0.35 + (i % 2) * 0.3;
        const a = S(R, phi, th, 1.02); const tip = a.clone().normalize().multiplyScalar(R * (1.55 + (i % 3) * 0.12)).add(V(0, 0.06, 0.02));
        locks.push({pts: [a, a.clone().lerp(tip, 0.5).multiplyScalar(1.03), tip], w: 0.06, taper: 0.95, thick: 0.6}); }
      break;
    case 'messy': case 'wavyMen':
      cap = <Cap R={R} c={c} ink={ink} theta={1.42} tilt={-0.45} />;
      crop(3, 8, style === 'wavyMen' ? 0.3 : 0, 0.6, 0.1, 0.6, 0.055, 2.5, 0.12, style === 'messy' ? 0.35 : 0.15);
      break;
    case 'undercut': case 'fade':
      cap = <Cap R={R} c={c} ink={ink} theta={1.5} tilt={-0.35} kind="buzz" k={1.015} />;   // maikling gilid
      if (style === 'undercut') crop(3, 6, 0, 0.5, 0.12, 0.55, 0.06, 1.4, 0.1, 0.05);
      else crop(2, 5, 0, 0.45, 0.06, 0.5, 0.05, 1.3, 0.12, 0.03);
      break;
    case 'quiff':
      cap = <Cap R={R} c={c} ink={ink} theta={1.5} tilt={-0.35} kind="buzz" k={1.015} />;
      for (let i = 0; i < 8; i++) { const phi = -0.6 + (i / 7) * 1.2;
        locks.push({pts: [S(R, phi, 0.95, 1.03), S(R, phi * 0.9, 0.7, 1.25), S(R, phi * 0.7, 0.35, 1.32), S(R, phi * 0.5, 0.15, 1.15)], w: 0.065, taper: 0.5, thick: 0.5}); }
      crop(2, 6, 0, -0.5, 0.06, 0.5, 0.06, 1.4, 0.45);
      break;
    case 'slickBack':
      cap = <Cap R={R} c={c} ink={ink} theta={1.5} tilt={-0.35} />;
      for (let i = 0; i < 10; i++) { const phi = -0.9 + (i / 9) * 1.8;
        locks.push({pts: [S(R, phi, 0.95, 1.03), S(R, phi * 0.85, 0.5, 1.1), S(R, phi * 0.6 + (phi > 0 ? 0.3 : -0.3), 0.2, 1.1), S(R, Math.PI + phi * 0.6, 0.6, 1.08), S(R, Math.PI + phi * 0.7, 1.2, 1.04)], w: 0.06, taper: 0.35, thick: 0.3}); }
      break;
    case 'manBun':
      cap = <Cap R={R} c={c} ink={ink} theta={1.5} tilt={-0.35} />;
      for (let i = 0; i < 8; i++) { const phi = -0.9 + (i / 7) * 1.8; locks.push({pts: [S(R, phi, 1.0, 1.03), S(R, phi * 0.7, 0.55, 1.1), V(0, R * 1.02, -R * 0.35)], w: 0.06, taper: 0.4, thick: 0.3}); }
      extras.push(<group key="mb" position={[0, R * 1.0, -R * 0.4]}><mesh castShadow><sphereGeometry args={[0.085, 20, 16]} /><HairMat c={c} band={0.5} /></mesh><mesh scale={1.1}><sphereGeometry args={[0.085, 20, 16]} /><InkMat ink={ink} /></mesh></group>);
      break;
  }
  return (
    <group>
      {cap}
      {locks.map((l, i) => <Lock key={i} l={l} c={c} ink={ink} />)}
      {extras}
    </group>
  );
};
