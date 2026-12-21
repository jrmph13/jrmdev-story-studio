// Close-up ng pagsusulat: lumalabas ang sulat-kamay sa papel habang gumagalaw ang lapis (3D)
import React from 'react';
import * as THREE from 'three';

const cache = new Map<string, THREE.CanvasTexture>();
const W = 768, H = 1024;
const layout = (g: CanvasRenderingContext2D, text: string) => {
  g.font = 'italic 44px "Segoe Script", "Brush Script MT", "Comic Sans MS", cursive';
  const lines: string[] = [];
  text.split('\n').forEach((para) => {
    let cur = '';
    para.split(' ').forEach((w) => { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > W - 150) { lines.push(cur); cur = w; } else cur = t; });
    lines.push(cur);
  });
  return lines;
};
const pageTex = (text: string, n: number) => {
  const key = text + '|' + n;
  if (cache.has(key)) return cache.get(key)!;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#FBF8EE'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(90,140,210,0.45)'; g.lineWidth = 2;
  for (let y = 150; y < H; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = 'rgba(220,80,90,0.55)'; g.beginPath(); g.moveTo(96, 0); g.lineTo(96, H); g.stroke();
  const lines = layout(g, text);
  g.fillStyle = '#1F2F6B';
  let left = n;
  lines.forEach((ln, i) => { if (left <= 0) return; const s = ln.slice(0, left); left -= ln.length + 1; g.fillText(s, 112, 140 + i * 64); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (cache.size > 400) cache.clear();
  cache.set(key, t); return t;
};
// posisyon ng dulo ng lapis (sa canvas px) para sa n na letra
const penAt = (text: string, n: number) => {
  const c = document.createElement('canvas'); const g = c.getContext('2d')!;
  const lines = layout(g, text);
  let left = n, x = 112, y = 140;
  for (let i = 0; i < lines.length; i++) { if (left <= lines[i].length) { x = 112 + g.measureText(lines[i].slice(0, left)).width; y = 140 + i * 64; break; } left -= lines[i].length + 1; x = 112 + g.measureText(lines[i]).width; y = 140 + i * 64; }
  return {x, y};
};

export const WritingPaper: React.FC<{pos: THREE.Vector3; text: string; progress: number; f: number}> = ({pos, text: raw, progress, f}) => {
  const text = raw.replace(/\\n/g, '\n');
  const total = text.replace(/\n/g, ' ').length;
  const n = Math.min(total, Math.floor(total * Math.min(1, progress * 1.15)));
  const tex = pageTex(text, n);
  const pw = 0.3, ph = 0.4;
  const pen = penAt(text, n);
  const px = -pw / 2 + (pen.x / W) * pw, pz = -ph / 2 + (pen.y / H) * ph;
  const wob = Math.sin(f * 1.3) * 0.004;
  return (
    <group position={pos} rotation={[0, 0.08, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[pw, ph]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
      <mesh position={[0.02, -0.002, 0.01]} rotation={[-Math.PI / 2, 0, 0.04]}><planeGeometry args={[pw, ph]} /><meshStandardMaterial color="#EFEADB" /></mesh>
      {/* lapis */}
      <group position={[px + wob, 0.002, pz]} rotation={[0, -0.6, 0]}>
        <group rotation={[0, 0, -0.9]}>
          <mesh position={[0, 0.09, 0]} castShadow><cylinderGeometry args={[0.006, 0.006, 0.16, 6]} /><meshStandardMaterial color="#F2C230" /></mesh>
          <mesh position={[0, 0.005, 0]}><coneGeometry args={[0.006, 0.02, 6]} /><meshStandardMaterial color="#E8C9A0" /></mesh>
          <mesh position={[0, 0.175, 0]}><cylinderGeometry args={[0.0065, 0.0065, 0.015, 8]} /><meshStandardMaterial color="#E86A7A" /></mesh>
        </group>
      </group>
      {/* kamay na may hawak (simpleng bilog na kamay gaya ng characters) */}
      <mesh position={[px + wob + 0.04, 0.03, pz + 0.025]}><sphereGeometry args={[0.026, 14, 10]} /><meshBasicMaterial color="#2A1A12" /></mesh>
      <mesh position={[px + wob + 0.09, 0.05, pz + 0.11]} rotation={[0.5, 0, 0.8]}><cylinderGeometry args={[0.009, 0.009, 0.2, 8]} /><meshBasicMaterial color="#2A1A12" /></mesh>
    </group>
  );
};
