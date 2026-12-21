// 3D model kit: lahat ng props na puwedeng ilagay sa room (meters; y = taas)
import React from 'react';
import * as THREE from 'three';
import * as T from './textures';
import {BadgeDecal} from '../characters/Character3D';   // logo sa bag (brand lock)
import {brandBadgeImg, BRAND_NAME, BRAND_SCHOOL} from '../brand';
import {assertBrand} from '../guard';

type V3 = [number, number, number];
// pandaigdigang orasan para sa gumagalaw na props (itinatakda bawat frame ng renderer)
export const CLOCK = {f: 0};
export type ItemSpec = {type: string; at: [number, number]; rot?: number; color?: string; scale?: number; sx?: number; text?: string; y?: number; count?: number};

// ---------- BRAND LOCK: poster, banner, at seal na may badge ng may-ari ----------
const brandCache = new Map<string, THREE.Texture>();
const brandTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, im: HTMLImageElement) => void) => {
  assertBrand('kit', 0xc500d59a);
  const im = brandBadgeImg(), k = key + (im ? 1 : 0);
  if (brandCache.has(k)) return brandCache.get(k)!;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  if (im) draw(g, im);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  brandCache.set(k, t); return t;
};
const seal = (g: CanvasRenderingContext2D, im: HTMLImageElement, x: number, y: number, r: number) => {
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y, r * 1.08, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.drawImage(im, x - r, y - r, r * 2, r * 2); g.restore();
};
const fitText = (g: CanvasRenderingContext2D, t: string, x: number, y: number, maxW: number, size: number) => {
  let s = size; g.font = `900 ${s}px Arial`; while (g.measureText(t).width > maxW && s > 10) { s -= 2; g.font = `900 ${s}px Arial`; }
  g.fillText(t, x, y);
};
export const brandPosterTex = (title: string, bg: string, fg: string) => brandTex('bp' + title + bg + fg, 480, 640, (g, im) => {
  g.fillStyle = bg; g.fillRect(0, 0, 480, 640);
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(18, 18, 444, 604);
  seal(g, im, 240, 250, 150);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  title.split('\n').forEach((l, i, a) => fitText(g, l, 240, 480 + (i - (a.length - 1) / 2) * 62, 400, 58));
});
export const brandBannerTex = (title: string, bg: string, fg: string, aspect: number) => {
  const H = 200, W = Math.round(H * aspect);
  return brandTex('bb' + title + bg + fg + W, W, H, (g, im) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(8, 8, W - 16, H - 16);
    seal(g, im, H * 0.55, H / 2, H * 0.36); seal(g, im, W - H * 0.55, H / 2, H * 0.36);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    fitText(g, title, W / 2, H / 2 + 4, W - H * 1.4, 110);
  });
};

const M: React.FC<{c?: string; map?: THREE.Texture; r?: number; m?: number; e?: string; ei?: number}> = ({c = '#fff', map, r = 0.75, m = 0, e, ei = 0}) => (
  <meshStandardMaterial color={c} map={map} roughness={r} metalness={m} emissive={e ?? '#000'} emissiveIntensity={ei} />
);
export const Box: React.FC<{p: V3; s: V3; c?: string; map?: THREE.Texture; r?: number; m?: number; e?: string; ei?: number; rot?: V3}> = ({p, s, rot, ...mat}) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s} /><M {...mat} /></mesh>
);
const Cyl: React.FC<{p: V3; r: number; h: number; c?: string; m?: number; rot?: V3; seg?: number}> = ({p, r, h, c, m, rot, seg = 20}) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><cylinderGeometry args={[r, r, h, seg]} /><M c={c} m={m} r={m ? 0.35 : 0.7} /></mesh>
);
const legs4 = (w: number, d: number, h: number, t: number, c: string, metal = false) =>
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Box key={i} p={[x * (w / 2 - t), h / 2, z * (d / 2 - t)]} s={[t, h, t]} c={c} m={metal ? 0.6 : 0} r={metal ? 0.4 : 0.7} />);

const WOOD = '#8B5A2B', METAL = '#6E7380';

// ---------- furniture ----------
const SchoolDesk: React.FC<{c?: string}> = ({c = '#B07A45'}) => (
  <group>
    {/* armchair na pang-eskwela: upuan + sandalan + patungan */}
    <Box p={[0, 0.45, 0]} s={[0.45, 0.04, 0.45]} map={T.woodPlanks(c, [1, 1])} />
    <Box p={[0, 0.72, 0.21]} s={[0.45, 0.32, 0.03]} map={T.woodPlanks(c, [1, 1])} />
    <Box p={[0.2, 0.72, -0.12]} s={[0.3, 0.025, 0.42]} map={T.woodPlanks(c, [1, 1])} />
    {legs4(0.42, 0.42, 0.45, 0.025, METAL, true)}
    <Box p={[0.32, 0.58, -0.12]} s={[0.02, 0.28, 0.02]} c={METAL} m={0.6} />
  </group>
);
const TeacherDesk: React.FC<{c?: string}> = ({c = WOOD}) => (
  <group>
    <Box p={[0, 0.76, 0]} s={[1.4, 0.05, 0.7]} map={T.woodPlanks(c, [2, 1])} />
    <Box p={[0.45, 0.38, 0]} s={[0.45, 0.74, 0.66]} c={c} />
    {[0.2, 0.42, 0.62].map((y) => <Box key={y} p={[0.45, y, -0.335]} s={[0.4, 0.17, 0.01]} c={new THREE.Color(c).offsetHSL(0, 0, 0.05).getStyle()} />)}
    <Box p={[-0.65, 0.38, 0]} s={[0.05, 0.74, 0.66]} c={c} />
    <Box p={[-0.2, 0.8, 0.1]} s={[0.3, 0.04, 0.22]} c="#F5F2E8" />
    <Cyl p={[0.3, 0.84, 0.05]} r={0.04} h={0.1} c="#C0392B" />
  </group>
);
const Chair: React.FC<{c?: string}> = ({c = WOOD}) => (
  <group>
    <Box p={[0, 0.45, 0]} s={[0.42, 0.04, 0.42]} map={T.woodPlanks(c, [1, 1])} />
    <Box p={[0, 0.75, 0.19]} s={[0.42, 0.5, 0.04]} map={T.woodPlanks(c, [1, 1])} />
    {legs4(0.4, 0.4, 0.45, 0.035, c)}
  </group>
);
const Table: React.FC<{c?: string; scale?: number; text?: string}> = ({c = WOOD, text}) => (
  <group>
    <Box p={[0, 0.76, 0]} s={[1.6, 0.05, 0.9]} map={T.woodPlanks(c, [2, 1])} />
    {legs4(1.5, 0.8, 0.74, 0.06, c)}
    {text === 'cloth' && <Box p={[0, 0.79, 0]} s={[1.7, 0.01, 1.0]} c="#F3F0E8" />}
  </group>
);
const Plates: React.FC<{n?: number}> = ({n = 4}) => (
  <group>
    {Array.from({length: n}).map((_, i) => (
      <group key={i} position={[(i - (n - 1) / 2) * 0.38, 0.8, (i % 2 ? 0.2 : -0.2)]}>
        <Cyl p={[0, 0, 0]} r={0.13} h={0.015} c="#FAFAFA" seg={28} />
        <mesh position={[0, 0.03, 0]} castShadow><sphereGeometry args={[0.07, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c={['#F4F1E6', '#B5542E', '#6FA83A'][i % 3]} /></mesh>
      </group>
    ))}
  </group>
);
const Bench: React.FC<{c?: string}> = ({c = WOOD}) => (<group><Box p={[0, 0.45, 0]} s={[1.6, 0.05, 0.35]} map={T.woodPlanks(c, [2, 1])} />{legs4(1.5, 0.3, 0.45, 0.05, c)}</group>);
const Blackboard: React.FC = () => (
  <group>
    <Box p={[0, 1.6, 0]} s={[3.2, 1.2, 0.05]} c="#5A3B22" />
    <mesh position={[0, 1.6, 0.03]}><planeGeometry args={[3.05, 1.08]} /><M map={T.chalkboard()} r={0.95} /></mesh>
    <Box p={[0, 0.98, 0.08]} s={[3.1, 0.04, 0.12]} c="#5A3B22" />
    <Box p={[-0.6, 1.01, 0.08]} s={[0.12, 0.02, 0.02]} c="#fff" /><Box p={[0.8, 1.02, 0.08]} s={[0.15, 0.04, 0.06]} c="#333" />
  </group>
);
const Bookshelf: React.FC<{c?: string}> = ({c = WOOD}) => (
  <group>
    <Box p={[0, 1, 0]} s={[1.1, 2, 0.35]} c={c} />
    {[0.25, 0.7, 1.15, 1.6].map((y) => (
      <group key={y}>
        <Box p={[0, y + 0.18, 0.02]} s={[1.0, 0.38, 0.33]} c={new THREE.Color(c).offsetHSL(0, 0, -0.1).getStyle()} />
        <mesh position={[0, y + 0.18, 0.19]}><planeGeometry args={[0.98, 0.34]} /><M map={T.books()} /></mesh>
      </group>
    ))}
  </group>
);
const Cabinet: React.FC<{c?: string}> = ({c = WOOD}) => (<group><Box p={[0, 0.9, 0]} s={[1, 1.8, 0.5]} map={T.woodPlanks(c, [1, 2])} /><Box p={[0, 0.9, 0.255]} s={[0.01, 1.7, 0.01]} c="#2a1a0a" />{[-0.08, 0.08].map((x) => <Box key={x} p={[x, 0.95, 0.27]} s={[0.02, 0.15, 0.02]} c="#C9A227" m={0.7} />)}</group>);
const Bed: React.FC<{c?: string}> = ({c = '#6E8FCB'}) => (<group><Box p={[0, 0.25, 0]} s={[1.5, 0.3, 2]} c={WOOD} /><Box p={[0, 0.47, 0]} s={[1.45, 0.16, 1.95]} c="#F4F4F2" /><Box p={[0, 0.57, 0.25]} s={[1.48, 0.06, 1.3]} c={c} /><Box p={[0, 0.6, -0.75]} s={[0.9, 0.12, 0.35]} c="#fff" /><Box p={[0, 0.7, -1]} s={[1.5, 0.9, 0.08]} map={T.woodPlanks(WOOD, [1, 1])} /></group>);
const Sofa: React.FC<{c?: string}> = ({c = '#7B4B3A'}) => (<group><Box p={[0, 0.25, 0]} s={[2, 0.4, 0.85]} c={c} r={0.95} /><Box p={[0, 0.65, -0.35]} s={[2, 0.6, 0.2]} c={c} r={0.95} />{[-1, 1].map((s) => <Box key={s} p={[s * 0.92, 0.45, 0]} s={[0.18, 0.4, 0.85]} c={c} r={0.95} />)}{[-0.48, 0.48].map((x) => <Box key={x} p={[x, 0.5, 0.05]} s={[0.9, 0.12, 0.7]} c={new THREE.Color(c).offsetHSL(0, 0, 0.06).getStyle()} r={0.95} />)}</group>);
const TV: React.FC = () => (<group><Box p={[0, 0.3, 0]} s={[1.4, 0.6, 0.45]} map={T.woodPlanks(WOOD, [1, 1])} /><Box p={[0, 0.98, 0]} s={[1.1, 0.65, 0.06]} c="#111" r={0.3} /><mesh position={[0, 0.98, 0.035]}><planeGeometry args={[1.02, 0.57]} /><M c="#1E3A5A" e={['#3D6E9E', '#6E9E3D', '#9E6E3D', '#3D9E8A'][Math.floor(CLOCK.f / 45) % 4]} ei={0.5 + Math.abs(Math.sin(CLOCK.f / 7)) * 0.3} /></mesh></group>);
const Counter: React.FC<{c?: string}> = ({c = WOOD}) => (<group><Box p={[0, 0.43, 0]} s={[2.4, 0.86, 0.6]} map={T.woodPlanks(c, [3, 1])} /><Box p={[0, 0.89, 0]} s={[2.45, 0.05, 0.65]} map={T.tiles('#E6E6E6', '#ccc', [6, 2])} r={0.3} />{[-0.6, 0, 0.6].map((x) => <Box key={x} p={[x, 0.6, 0.305]} s={[0.15, 0.02, 0.02]} c="#C9A227" m={0.7} />)}</group>);
const Sink: React.FC = () => (<group><Box p={[0, 0.88, 0]} s={[0.6, 0.12, 0.45]} c="#C8CDD4" m={0.7} r={0.3} /><Cyl p={[0, 1.05, -0.18]} r={0.015} h={0.3} c="#C8CDD4" m={0.8} /><Box p={[0, 1.18, -0.08]} s={[0.03, 0.03, 0.2]} c="#C8CDD4" m={0.8} /></group>);
const Stove: React.FC = () => (<group><Box p={[0, 0.45, 0]} s={[0.7, 0.9, 0.6]} c="#E8E8E8" r={0.4} />{[[-0.16, -0.12], [0.16, -0.12], [-0.16, 0.12], [0.16, 0.12]].map(([x, z], i) => <Cyl key={i} p={[x, 0.91, z]} r={0.08} h={0.02} c="#222" />)}<Cyl p={[0.16, 1.0, 0.12]} r={0.13} h={0.16} c="#555" m={0.6} /><group position={[0.16, 1.08, 0.12]}><Steam h={0.4} /></group></group>);
const Fridge: React.FC = () => (<group><Box p={[0, 0.9, 0]} s={[0.7, 1.8, 0.65]} c="#F0F0F0" r={0.3} /><Box p={[0, 1.25, 0.33]} s={[0.68, 0.01, 0.01]} c="#999" /><Box p={[-0.28, 1.4, 0.34]} s={[0.03, 0.3, 0.03]} c="#999" m={0.7} /><Box p={[-0.28, 0.8, 0.34]} s={[0.03, 0.4, 0.03]} c="#999" m={0.7} /></group>);
const CeilingFan: React.FC<{y?: number}> = () => (<group><Cyl p={[0, 2.95, 0]} r={0.02} h={0.3} c="#444" /><Cyl p={[0, 2.78, 0]} r={0.1} h={0.1} c="#ddd" /><group rotation={[0, CLOCK.f * 0.35, 0]}>{[0, 1, 2].map((i) => <Box key={i} p={[Math.cos((i * 2 * Math.PI) / 3) * 0.38, 2.76, Math.sin((i * 2 * Math.PI) / 3) * 0.38]} rot={[0, -(i * 2 * Math.PI) / 3, 0]} s={[0.6, 0.01, 0.12]} c="#F2F2F2" />)}</group></group>);
const CeilingLight: React.FC<{c?: string}> = ({c = '#FFF4E0'}) => (<group><Box p={[0, 2.96, 0]} s={[1.2, 0.05, 0.2]} c="#ddd" /><Box p={[0, 2.93, 0]} s={[1.1, 0.03, 0.12]} c={c} e={c} ei={2} /></group>);
const Lamp: React.FC<{c?: string}> = ({c = '#FFE2A8'}) => (<group><Cyl p={[0, 0.75, 0]} r={0.015} h={1.5} c="#333" m={0.5} /><mesh position={[0, 1.55, 0]}><coneGeometry args={[0.2, 0.25, 20, 1, true]} /><M c={c} e={c} ei={0.6} /></mesh><Cyl p={[0, 0.02, 0]} r={0.15} h={0.04} c="#333" /></group>);
const Clock: React.FC = () => (<group><Cyl p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} r={0.2} h={0.04} c="#fff" seg={32} /><mesh position={[0, 0, 0.021]}><torusGeometry args={[0.2, 0.02, 8, 32]} /><M c="#222" /></mesh><Box p={[0, 0.06, 0.03]} s={[0.015, 0.12, 0.005]} c="#111" /><Box p={[0.05, 0, 0.03]} s={[0.1, 0.012, 0.005]} c="#111" /></group>);
const Poster: React.FC<{text?: string; color?: string}> = ({text = 'BAWAL\nMAG-INGAY', color = '#F2C14E'}) => (<mesh><planeGeometry args={[0.6, 0.8]} /><M map={T.poster(text, color)} /></mesh>);
const Plant: React.FC = () => (<group><Cyl p={[0, 0.17, 0]} r={0.16} h={0.34} c="#B5542E" />{Array.from({length: 9}).map((_, i) => <mesh key={i} position={[Math.cos(i * 0.7) * 0.12, 0.5 + (i % 3) * 0.12, Math.sin(i * 0.7) * 0.12]} rotation={[Math.cos(i) * 0.6, i, Math.sin(i) * 0.6]} castShadow><sphereGeometry args={[0.11, 8, 6]} /><M c={i % 2 ? '#2E7D3F' : '#3E9A50'} /></mesh>)}</group>);
const Flag: React.FC = () => (<group><Cyl p={[0, 1.2, 0]} r={0.02} h={2.4} c="#C9A227" m={0.6} /><Box p={[0.4, 2.1, 0]} s={[0.75, 0.25, 0.01]} c="#0038A8" /><Box p={[0.4, 1.85, 0]} s={[0.75, 0.25, 0.01]} c="#CE1126" /><mesh position={[0.03, 1.975, 0.006]} rotation={[0, 0, -Math.PI / 2]}><circleGeometry args={[0.29, 3]} /><M c="#fff" /></mesh></group>);
const Bars: React.FC<{count?: number}> = ({count = 17}) => (<group>{Array.from({length: count}).map((_, i) => <Cyl key={i} p={[-((count - 1) * 0.25) / 2 + i * 0.25, 1.5, 0]} r={0.03} h={3} c="#8E94A6" m={0.7} />)}<Box p={[0, 2.95, 0]} s={[count * 0.25, 0.08, 0.08]} c="#8E94A6" m={0.7} /><Box p={[0, 1.6, 0]} s={[count * 0.25, 0.06, 0.06]} c="#8E94A6" m={0.7} /></group>);
const Parol: React.FC<{color?: string}> = ({color = '#D7261E'}) => {
  const shape = React.useMemo(() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.17 : 0.4, a = (i / 10) * Math.PI * 2 + Math.PI / 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return s; }, []);
  return (<group><mesh><extrudeGeometry args={[shape, {depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02}]} /><M c={color} e={color} ei={0.7 + Math.abs(Math.sin(CLOCK.f / 15)) * 0.5} /></mesh><mesh position={[0, 0, 0.09]}><circleGeometry args={[0.1, 24]} /><M c="#FFE9A8" e="#FFD25A" ei={1.5} /></mesh>{['#E8283C', '#F2C230', '#2E9E6A', '#1F5FBF'].map((c, i) => <Box key={i} p={[-0.09 + i * 0.06, -0.6, 0]} s={[0.025, 0.6, 0.005]} c={c} e={c} ei={0.4} />)}</group>);
};
const StringLights: React.FC<{text?: string}> = () => (<group>{Array.from({length: 18}).map((_, i) => { const c = ['#ff4d4d', '#4dff88', '#4db8ff', '#ffd84d'][i % 4]; return <mesh key={i} position={[-3 + i * 0.35, -Math.sin((i / 17) * Math.PI) * 0.2, 0]}><sphereGeometry args={[0.045, 10, 10]} /><M c={c} e={c} ei={(Math.floor(CLOCK.f / 12) + i) % 3 === 0 ? 0.3 : 2.2} /></mesh>; })}</group>);
const TrashBin: React.FC = () => (<group><Cyl p={[0, 0.3, 0]} r={0.2} h={0.6} c="#2E6E4E" /><Cyl p={[0, 0.61, 0]} r={0.21} h={0.03} c="#245840" /></group>);
const Cot: React.FC = () => (<group><Box p={[0, 0.4, 0]} s={[0.8, 0.06, 1.9]} c="#556070" m={0.5} /><Box p={[0, 0.46, 0]} s={[0.75, 0.06, 1.85]} c="#9AA2AE" r={0.95} />{legs4(0.75, 1.8, 0.4, 0.03, '#556070', true)}</group>);
const Locker: React.FC<{count?: number; color?: string}> = ({count = 4, color = '#4C7FA8'}) => (<group>{Array.from({length: count}).map((_, i) => <group key={i} position={[(i - (count - 1) / 2) * 0.42, 0, 0]}><Box p={[0, 0.95, 0]} s={[0.4, 1.9, 0.45]} c={color} m={0.4} r={0.5} />{[1.6, 1.55, 1.5].map((y) => <Box key={y} p={[0, y, 0.23]} s={[0.25, 0.015, 0.01]} c="#2B4A63" />)}<Box p={[0.13, 1.0, 0.235]} s={[0.03, 0.12, 0.02]} c="#ccc" m={0.8} /></group>)}</group>);
const Store: React.FC<{text?: string}> = ({text = 'SARI-SARI STORE'}) => (<group><Box p={[0, 1.2, 0]} s={[3, 2.4, 0.2]} c="#D9C7A6" /><mesh position={[0, 2.25, 0.11]}><planeGeometry args={[2.8, 0.4]} /><M map={T.poster(text, '#F2D03B', '#1B1B1B')} /></mesh><Box p={[0, 1.2, 0.12]} s={[2.4, 1.2, 0.02]} c="#2B2B2B" />{Array.from({length: 7}).map((_, i) => <Cyl key={i} p={[-1.05 + i * 0.35, 1.2, 0.15]} r={0.015} h={1.2} c="#888" m={0.6} />)}<Box p={[0, 0.5, 0.3]} s={[2.6, 0.06, 0.4]} c={WOOD} /></group>);
const Tree: React.FC = () => (<group><Cyl p={[0, 1, 0]} r={0.12} h={2} c="#5B3A1E" />{[[0, 2.3, 0, 0.8], [0.4, 2, 0.2, 0.55], [-0.4, 2.05, -0.1, 0.6]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} castShadow><sphereGeometry args={[r, 16, 12]} /><M c={i ? '#3E8A45' : '#2F7A3A'} /></mesh>)}</group>);


// ---------- school detail props ----------
const Banderitas: React.FC<{count?: number}> = ({count = 16}) => (
  <group>{Array.from({length: count}).map((_, i) => { const c = ['#F2C14E', '#E8283C', '#E86AA6', '#F28C28', '#3FC1C9', '#8BC34A', '#5C7CFA'][i % 7]; const x = -((count - 1) * 0.45) / 2 + i * 0.45; const sag = -Math.sin((i / (count - 1)) * Math.PI) * 0.35;
    return <mesh key={i} position={[x, sag, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.17, 0.32, 3]} /><M c={c} r={0.9} /></mesh>; })}</group>
);
const BulletinBoard: React.FC<{text?: string}> = ({text = 'WIKANG FILIPINO'}) => (
  <group>
    <Box p={[0, 0, 0]} s={[3, 1.5, 0.04]} c="#2F6E6A" />
    <mesh position={[0, 0.95, 0.02]}><planeGeometry args={[2.4, 0.3]} /><M map={T.poster(text, '#2E9E4F', '#FFFFFF')} /></mesh>
    {Array.from({length: 10}).map((_, i) => <mesh key={i} position={[-1.15 + (i % 5) * 0.58, i < 5 ? 0.3 : -0.3, 0.03]}><planeGeometry args={[0.45, 0.42]} /><M map={T.poster(['A', 'B', 'K', 'D', 'E'][i % 5], ['#FFFFFF', '#FFF4C2', '#DFF3FF'][i % 3], '#2C4A8E')} /></mesh>)}
    {Array.from({length: 24}).map((_, i) => <Box key={'b' + i} p={[-1.45 + i * 0.126, -0.75, 0.03]} s={[0.12, 0.06, 0.02]} c={['#E8283C', '#F2C14E', '#2E9E4F'][i % 3]} />)}
  </group>
);
const WaterBottle: React.FC<{color?: string}> = ({color = '#8BC34A'}) => (<group><Cyl p={[0, 0.12, 0]} r={0.04} h={0.24} c={color} /><Cyl p={[0, 0.26, 0]} r={0.025} h={0.04} c="#fff" /></group>);
const PencilCase: React.FC<{color?: string}> = ({color = '#2C4A8E'}) => (<group><mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.05, 0]} castShadow><capsuleGeometry args={[0.05, 0.18, 6, 12]} /><M c={color} r={0.9} /></mesh>{[0, 1, 2].map((i) => <Cyl key={i} p={[-0.04 + i * 0.03, 0.13, 0]} rot={[0, 0, 0.2 - i * 0.15]} r={0.006} h={0.14} c={['#2E9E4F', '#F28C28', '#F2C14E'][i]} />)}</group>);
const Papers: React.FC<{count?: number}> = ({count = 2}) => (<group>{Array.from({length: count}).map((_, i) => <mesh key={i} position={[i * 0.08 - 0.05, 0.002 + i * 0.002, i * 0.05]} rotation={[-Math.PI / 2, 0, i * 0.4 - 0.2]} receiveShadow><planeGeometry args={[0.21, 0.29]} /><M c="#FBFBF7" r={0.95} /></mesh>)}</group>);
const OpenBook: React.FC = () => (<group>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.11, 0.012, 0]} rotation={[-Math.PI / 2, s * 0.06, 0]}><planeGeometry args={[0.21, 0.28]} /><M c="#FFFDF4" r={0.95} /></mesh>)}<Box p={[0, 0.005, 0]} s={[0.46, 0.01, 0.3]} c="#C0392B" /></group>);
const Ruler: React.FC = () => <Box p={[0, 0.005, 0]} rot={[0, 0.3, 0]} s={[0.3, 0.008, 0.035]} c="#F2C230" />;
const Bag: React.FC<{color?: string}> = ({color = '#C0392B'}) => (<group><mesh position={[0, 0.2, 0]} castShadow><capsuleGeometry args={[0.15, 0.15, 6, 12]} /><M c={color} r={0.9} /></mesh><Box p={[0, 0.15, 0.13]} s={[0.2, 0.15, 0.06]} c={new THREE.Color(color).offsetHSL(0, 0, -0.1).getStyle()} /><BadgeDecal lit size={0.12} p={[0, 0.15, 0.162]} /></group>);
const BrandPoster: React.FC<{color?: string}> = ({color = '#1E2A5A'}) => (<group><Box p={[0, 0, 0]} s={[0.66, 0.86, 0.03]} c="#3A2A1E" /><mesh position={[0, 0, 0.017]}><planeGeometry args={[0.6, 0.8]} /><M map={brandPosterTex(BRAND_NAME, color, '#FFFFFF')} /></mesh></group>);
const AcademyPoster: React.FC = () => (<group><Box p={[0, 0, 0]} s={[0.66, 0.86, 0.03]} c="#2C2C2C" /><mesh position={[0, 0, 0.017]}><planeGeometry args={[0.6, 0.8]} /><M map={brandPosterTex('JRMDEV\nACADEMY', '#2E7D4F', '#FFFFFF')} /></mesh></group>);
const AcademyBanner: React.FC = () => (<mesh><planeGeometry args={[1.6, 0.38]} /><M map={brandBannerTex(BRAND_SCHOOL, '#1E3A6E', '#FFFFFF', 1.6 / 0.38)} /></mesh>);
const Mug: React.FC<{color?: string}> = ({color = '#F4F4F2'}) => (<group><Cyl p={[0, 0.05, 0]} r={0.045} h={0.1} c={color} seg={24} /><mesh position={[0.05, 0.05, 0]}><torusGeometry args={[0.028, 0.008, 6, 14, Math.PI]} /><M c={color} /></mesh><BadgeDecal lit size={0.055} p={[0, 0.05, 0.0465]} /></group>);
const Notebook: React.FC<{color?: string}> = ({color = '#2C5DA8'}) => (<group><Box p={[0, 0.008, 0]} s={[0.21, 0.016, 0.28]} c={color} r={0.8} /><Box p={[-0.1, 0.0165, 0]} s={[0.012, 0.002, 0.28]} c="#1B1B1B" /><BadgeDecal lit size={0.12} p={[0.01, 0.0175, -0.02]} r={[-Math.PI / 2, 0, 0]} /></group>);
const Lunchbox: React.FC<{color?: string}> = ({color = '#E8283C'}) => (<group><Box p={[0, 0.04, 0]} s={[0.22, 0.08, 0.14]} c={color} r={0.4} /><Box p={[0, 0.085, 0]} s={[0.23, 0.02, 0.15]} c="#fff" r={0.4} /></group>);
// mesa ng estudyante (pang-dalawa) na may kalat
const StudentTable: React.FC<{text?: string}> = ({text}) => (
  <group>
    <Box p={[0, 0.74, 0]} s={[1.1, 0.04, 0.55]} map={T.woodPlanks('#B57A45', [1, 1])} r={0.55} />
    <Box p={[0, 0.66, 0]} s={[1.0, 0.12, 0.5]} c="#8B5A2B" />
    {legs4(1.04, 0.5, 0.72, 0.03, METAL, true)}
    {text !== 'empty' && <group position={[0, 0.76, 0]}><OpenBook /><group position={[0.32, 0, 0.08]}><PencilCase /></group><group position={[-0.25, 0, 0.12]}><Ruler /></group><group position={[-0.4, 0, -0.15]}><WaterBottle /></group></group>}
  </group>
);
const DustBeams: React.FC<{text?: string}> = () => (
  <group>{[0, 1, 2].map((i) => <mesh key={i} position={[i * 0.9, 0, 0]} rotation={[0, 0, 0.55]}><boxGeometry args={[0.7, 6, 0.02]} /><meshBasicMaterial color="#FFE2A8" transparent opacity={0.07} depthWrite={false} /></mesh>)}</group>
);


// ---------- Pinoy home / street props ----------
const ElectricFan: React.FC = () => (<group><Cyl p={[0, 0.02, 0]} r={0.16} h={0.04} c="#E8E8E8" /><Cyl p={[0, 0.5, 0]} r={0.018} h={1} c="#ddd" m={0.4} /><group position={[0, 1.05, 0.02]} rotation={[0, Math.sin(CLOCK.f / 60) * 0.6, 0]}><mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.22, 0.008, 6, 32]} /><M c="#ccc" m={0.5} /></mesh><Cyl p={[0, 0, -0.05]} rot={[Math.PI / 2, 0, 0]} r={0.06} h={0.12} c="#4DA3E0" /><group rotation={[0, 0, CLOCK.f * 0.9]}>{[0, 1, 2].map((i) => <Box key={i} p={[Math.cos(i * 2.09) * 0.11, Math.sin(i * 2.09) * 0.11, 0]} rot={[0, 0, i * 2.09]} s={[0.18, 0.08, 0.005]} c="#7CC4F2" />)}</group></group></group>);
const WallCalendar: React.FC = () => (<mesh><planeGeometry args={[0.35, 0.5]} /><M map={T.poster('ENERO\n2027', '#FFFFFF', '#C0392B')} /></mesh>);
const FramedPhoto: React.FC<{color?: string}> = ({color = '#5B3A1E'}) => (<group><Box p={[0, 0, 0]} s={[0.45, 0.35, 0.03]} c={color} /><mesh position={[0, 0, 0.017]}><planeGeometry args={[0.37, 0.27]} /><M map={T.daySky()} /></mesh></group>);
const RiceCooker: React.FC = () => (<group><Cyl p={[0, 0.1, 0]} r={0.14} h={0.2} c="#F4F4F2" /><mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.14, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#E8E8E8" /></mesh><Box p={[0, 0.08, 0.14]} s={[0.06, 0.04, 0.01]} c="#C0392B" /></group>);
const Curtain: React.FC<{color?: string}> = ({color = '#D96B6B'}) => (<group>{Array.from({length: 8}).map((_, i) => <Cyl key={i} p={[-0.7 + i * 0.2, 0, Math.sin(CLOCK.f / 25 + i * 0.6) * 0.02]} r={0.09} h={1.7} c={i % 2 ? color : new THREE.Color(color).offsetHSL(0, 0, -0.06).getStyle()} seg={8} />)}</group>);
const Rug: React.FC<{color?: string}> = ({color = '#A0443A'}) => (<group><Box p={[0, 0.005, 0]} s={[2.2, 0.01, 1.5]} c={color} r={1} /><Box p={[0, 0.011, 0]} s={[1.8, 0.002, 1.1]} c="#E8C27A" r={1} /><Box p={[0, 0.013, 0]} s={[1.6, 0.002, 0.9]} c={color} r={1} /></group>);
const Jeepney: React.FC<{color?: string; text?: string}> = ({color = '#2C7FB8', text = 'QUIAPO'}) => (
  <group>
    <Box p={[0, 0.85, 0]} s={[1.9, 1.1, 4.2]} c="#D9D9D9" m={0.6} r={0.35} />
    <Box p={[0, 0.65, 0]} s={[1.92, 0.3, 4.22]} c={color} />
    <Box p={[0, 1.42, 0]} s={[1.95, 0.08, 4.3]} c="#C0392B" />
    {Array.from({length: 6}).map((_, i) => <Box key={i} p={[0.961, 1.08, -1.6 + i * 0.6]} s={[0.01, 0.35, 0.48]} c="#2B3A4A" r={0.2} />)}
    {Array.from({length: 6}).map((_, i) => <Box key={'l' + i} p={[-0.961, 1.08, -1.6 + i * 0.6]} s={[0.01, 0.35, 0.48]} c="#2B3A4A" r={0.2} />)}
    <Box p={[0, 1.12, 2.11]} s={[1.6, 0.45, 0.02]} c="#2B3A4A" r={0.2} />
    <Box p={[0, 0.55, 2.4]} s={[1.6, 0.5, 0.5]} c="#D9D9D9" m={0.6} r={0.35} />
    <mesh position={[0, 1.55, 2.0]}><planeGeometry args={[1.6, 0.25]} /><M map={T.poster(text, '#F2C230', '#1B1B1B')} /></mesh>
    {[0.6, -0.6].map((x) => <mesh key={x} position={[x, 1.6, 2.15]}><coneGeometry args={[0.06, 0.3, 8]} /><M c="#C8CDD4" m={0.8} r={0.2} /></mesh>)}
    {[[-0.85, 1.4], [0.85, 1.4], [-0.85, -1.4], [0.85, -1.4]].map(([x, z], i) => <Cyl key={i} p={[x, 0.3, z]} rot={[0, 0, Math.PI / 2]} r={0.3} h={0.22} c="#1B1B1B" />)}
  </group>
);
const BasketballHoop: React.FC = () => (<group><Cyl p={[0, 1.6, 0]} r={0.06} h={3.2} c="#555" m={0.5} /><Box p={[0, 3.1, 0.3]} s={[1.2, 0.8, 0.04]} c="#F4F4F2" /><Box p={[0, 2.95, 0.33]} s={[0.4, 0.3, 0.005]} c="#C0392B" /><mesh position={[0, 2.8, 0.6]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.22, 0.015, 8, 24]} /><M c="#E8742C" /></mesh></group>);
const Clothesline: React.FC = () => (<group>{[-1.5, 1.5].map((x) => <Cyl key={x} p={[x, 0.9, 0]} r={0.03} h={1.8} c="#8B5A2B" />)}<Cyl p={[0, 1.75, 0]} rot={[0, 0, Math.PI / 2]} r={0.005} h={3} c="#888" />{['#E8505B', '#4DA3E0', '#F2C230', '#FFFFFF', '#2E9E6A'].map((c, i) => <Box key={i} p={[-1.1 + i * 0.55, 1.45, Math.sin(CLOCK.f / 18 + i) * 0.03]} rot={[Math.sin(CLOCK.f / 18 + i) * 0.15, 0, 0]} s={[0.4, 0.55, 0.01]} c={c} r={1} />)}</group>);
const Stall: React.FC<{text?: string}> = ({text = 'PRUTAS'}) => (
  <group>
    <Box p={[0, 0.45, 0]} s={[2, 0.9, 0.8]} map={T.plywood('#C49A6C', [2, 1])} />
    {[-0.95, 0.95].map((x) => [-0.35, 0.35].map((z) => <Cyl key={x + ',' + z} p={[x, 1.25, z]} r={0.03} h={2.5} c="#8B5A2B" />))}
    <Box p={[0, 2.5, 0.1]} s={[2.3, 0.05, 1.3]} c="#2E7D9E" />
    <mesh position={[0, 2.25, 0.42]}><planeGeometry args={[1.6, 0.3]} /><M map={T.poster(text, '#F2C230', '#1B1B1B')} /></mesh>
    {Array.from({length: 18}).map((_, i) => <mesh key={i} position={[-0.8 + (i % 9) * 0.2, 0.97 + Math.floor(i / 9) * 0.08, -0.15 + Math.floor(i / 9) * 0.25]} castShadow><sphereGeometry args={[0.08, 10, 8]} /><M c={['#E8283C', '#F2C230', '#6FA83A', '#F28C28'][i % 4]} /></mesh>)}
  </group>
);
const BahayKubo: React.FC = () => (
  <group>
    {[[-1.4, -1], [1.4, -1], [-1.4, 1], [1.4, 1]].map(([x, z], i) => <Cyl key={i} p={[x, 0.5, z]} r={0.08} h={1} c="#6B4A2B" />)}
    <Box p={[0, 1.05, 0]} s={[3, 0.1, 2.2]} map={T.bamboo('#B8955A', [3, 1])} />
    <Box p={[0, 1.8, -1.05]} s={[3, 1.4, 0.06]} map={T.bamboo('#C9A86A', [4, 1])} />
    {[-1, 1].map((s) => <Box key={s} p={[s * 1.47, 1.8, 0]} s={[0.06, 1.4, 2.2]} map={T.bamboo('#C9A86A', [3, 1])} />)}
    <Box p={[0.6, 1.8, 1.08]} s={[1.8, 1.4, 0.06]} map={T.bamboo('#C9A86A', [3, 1])} />
    <mesh position={[0, 3.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[2.6, 1.6, 4]} /><M c="#9C7A3C" r={1} /></mesh>
    {[0, 1, 2].map((i) => <Box key={i} p={[-1, 0.2 + i * 0.3, 1.5]} s={[0.6, 0.05, 0.25]} c="#6B4A2B" />)}
  </group>
);
const CoconutTree: React.FC = () => (<group><mesh position={[0.2, 2, 0]} rotation={[0, 0, -0.1]} castShadow><cylinderGeometry args={[0.1, 0.16, 4, 10]} /><M c="#7A5A3A" /></mesh>{Array.from({length: 7}).map((_, i) => <mesh key={i} position={[0.4 + Math.cos(i * 0.9) * 0.6, 3.9, Math.sin(i * 0.9) * 0.6]} rotation={[Math.sin(i * 0.9) * 0.7, i * 0.9, -Math.cos(i * 0.9) * 0.7]} castShadow><boxGeometry args={[1.6, 0.03, 0.35]} /><M c={i % 2 ? '#3E8A45' : '#2F7A3A'} /></mesh>)}{[0, 1, 2].map((i) => <mesh key={'c' + i} position={[0.35 + Math.cos(i * 2) * 0.12, 3.75, Math.sin(i * 2) * 0.12]}><sphereGeometry args={[0.1, 10, 8]} /><M c="#5B3A1E" /></mesh>)}</group>);
const Lamppost: React.FC = () => (<group><Cyl p={[0, 2, 0]} r={0.05} h={4} c="#444" m={0.5} /><Box p={[0.35, 3.95, 0]} s={[0.8, 0.05, 0.05]} c="#444" /><Box p={[0.7, 3.88, 0]} s={[0.3, 0.1, 0.18]} c="#FFF1C2" e="#FFD98A" ei={1.5} /></group>);
const Fence: React.FC<{count?: number}> = ({count = 10}) => (<group>{Array.from({length: count}).map((_, i) => <Box key={i} p={[-(count - 1) * 0.15 + i * 0.3, 0.6, 0]} s={[0.12, 1.2, 0.04]} c="#E8E1D4" />)}<Box p={[0, 0.9, 0.03]} s={[count * 0.3, 0.08, 0.03]} c="#D9CFBE" /><Box p={[0, 0.3, 0.03]} s={[count * 0.3, 0.08, 0.03]} c="#D9CFBE" /></group>);
const Crates: React.FC = () => (<group>{[[0, 0.2, 0], [0.45, 0.2, 0.05], [0.2, 0.6, 0]].map((p, i) => <Box key={i} p={p as V3} s={[0.42, 0.4, 0.42]} map={T.plywood('#B88C5A', [1, 1])} />)}</group>);
const Sacks: React.FC = () => (<group>{[[0, 0.25, 0], [0.5, 0.25, 0.1], [0.25, 0.65, 0.05]].map((p, i) => <mesh key={i} position={p as V3} scale={[1, 0.8, 0.8]} castShadow><capsuleGeometry args={[0.22, 0.2, 6, 12]} /><M c="#D9C9A0" r={1} /></mesh>)}</group>);
const Altar: React.FC = () => (<group><Box p={[0, 0.5, 0]} s={[1, 1, 0.4]} map={T.woodPlanks('#6B4423', [1, 1])} /><Box p={[0, 1.02, 0]} s={[1.05, 0.04, 0.45]} c="#F4F0E6" />{[-0.35, 0.35].map((x) => <group key={x} position={[x, 1.04, 0]}><Cyl p={[0, 0.1, 0]} r={0.025} h={0.2} c="#FFF7E0" /><mesh position={[0, 0.23, 0]}><sphereGeometry args={[0.02, 8, 8]} /><M c="#FFB52E" e="#FFB52E" ei={2} /></mesh></group>)}<group position={[0, 1.04, 0]}><Plant /></group></group>);


// ---------- vehicles ----------
const Wheel: React.FC<{p: V3; r?: number; w?: number; spokes?: boolean}> = ({p, r = 0.3, w = 0.2, spokes}) => (
  <group position={p} rotation={[0, 0, Math.PI / 2]}>
    {spokes ? <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[r, 0.025, 8, 28]} /><M c="#1B1B1B" /></mesh>
      : <Cyl p={[0, 0, 0]} r={r} h={w} c="#1B1B1B" seg={24} />}
    {spokes ? Array.from({length: 6}).map((_, i) => <Box key={i} p={[0, 0, 0]} rot={[0, (i * Math.PI) / 6, 0]} s={[0.006, 0.006, r * 2]} c="#999" m={0.6} />)
      : <Cyl p={[0, 0, 0]} r={r * 0.55} h={w + 0.01} c="#BFC4CC" m={0.7} />}
  </group>
);
const CarBody: React.FC<{color: string; taxi?: boolean; text?: string}> = ({color, taxi, text}) => (
  <group>
    <Box p={[0, 0.55, 0]} s={[1.75, 0.55, 4.2]} c={color} m={0.3} r={0.35} />
    <Box p={[0, 1.05, -0.2]} s={[1.55, 0.5, 2.1]} c={color} m={0.3} r={0.35} />
    {[-1, 1].map((s) => <Box key={s} p={[s * 0.78, 1.06, -0.2]} s={[0.01, 0.36, 1.9]} c="#2B3A4A" r={0.1} m={0.4} />)}
    <Box p={[0, 1.04, 0.86]} rot={[-0.5, 0, 0]} s={[1.45, 0.45, 0.02]} c="#2B3A4A" r={0.1} m={0.4} />
    <Box p={[0, 1.04, -1.26]} rot={[0.5, 0, 0]} s={[1.45, 0.4, 0.02]} c="#2B3A4A" r={0.1} m={0.4} />
    {[-0.6, 0.6].map((x) => <Box key={x} p={[x, 0.62, 2.1]} s={[0.3, 0.12, 0.02]} c="#FFF7D6" e="#FFE9A8" ei={0.8} />)}
    {[-0.65, 0.65].map((x) => <Box key={'t' + x} p={[x, 0.62, -2.1]} s={[0.25, 0.1, 0.02]} c="#C0392B" e="#C0392B" ei={0.5} />)}
    <Box p={[0, 0.4, 2.12]} s={[1.6, 0.14, 0.04]} c="#555" m={0.6} />
    {taxi && <><Box p={[0, 1.4, -0.2]} s={[0.5, 0.15, 0.25]} c="#F2C230" e="#F2C230" ei={0.3} /><mesh position={[0.876, 0.62, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.4, 0.25]} /><M map={T.poster(text ?? 'TAXI', '#F2C230', '#1B1B1B')} /></mesh></>}
    {[[-0.82, 1.3], [0.82, 1.3], [-0.82, -1.3], [0.82, -1.3]].map(([x, z], i) => <Wheel key={i} p={[x, 0.33, z]} r={0.33} w={0.22} />)}
  </group>
);
const Car: React.FC<{color?: string}> = ({color = '#C0392B'}) => <CarBody color={color} />;
const Taxi: React.FC<{color?: string; text?: string}> = ({color = '#F4F4F2', text}) => <CarBody color={color} taxi text={text} />;
const Bus: React.FC<{color?: string; text?: string}> = ({color = '#2E7D9E', text = 'CUBAO'}) => (
  <group>
    <Box p={[0, 1.6, 0]} s={[2.5, 2.8, 10]} c={color} r={0.4} />
    <Box p={[0, 0.5, 0]} s={[2.52, 0.4, 10.02]} c="#F4F4F2" />
    {Array.from({length: 8}).map((_, i) => [-1, 1].map((s) => <Box key={i + ',' + s} p={[s * 1.26, 2.1, -4 + i * 1.1]} s={[0.01, 0.9, 0.95]} c="#2B3A4A" r={0.1} m={0.4} />))}
    <Box p={[0, 2.0, 5.01]} s={[2.2, 1.4, 0.02]} c="#2B3A4A" r={0.1} m={0.4} />
    <mesh position={[0, 2.85, 5.02]}><planeGeometry args={[1.8, 0.3]} /><M map={T.poster(text, '#1B1B1B', '#FFD23F')} /></mesh>
    {[[-1.1, 3.5], [1.1, 3.5], [-1.1, -3.5], [1.1, -3.5]].map(([x, z], i) => <Wheel key={i} p={[x, 0.45, z]} r={0.45} w={0.3} />)}
  </group>
);
const Motorcycle: React.FC<{color?: string}> = ({color = '#C0392B'}) => (
  <group>
    <Wheel p={[0, 0.3, 0.65]} r={0.3} w={0.1} /><Wheel p={[0, 0.3, -0.65]} r={0.3} w={0.1} />
    <Box p={[0, 0.55, 0]} rot={[0.1, 0, 0]} s={[0.25, 0.3, 0.8]} c={color} m={0.4} r={0.4} />
    <Box p={[0, 0.78, -0.25]} s={[0.28, 0.08, 0.6]} c="#1B1B1B" />
    <Cyl p={[0, 0.75, 0.55]} rot={[-0.4, 0, 0]} r={0.025} h={0.6} c="#999" m={0.7} />
    <Cyl p={[0, 1.02, 0.66]} rot={[0, 0, Math.PI / 2]} r={0.02} h={0.6} c="#222" />
    <Box p={[0, 0.85, 0.72]} s={[0.18, 0.15, 0.08]} c={color} /><Box p={[0, 0.85, 0.77]} s={[0.1, 0.08, 0.02]} c="#FFF7D6" e="#FFE9A8" ei={0.8} />
    <Cyl p={[0.15, 0.35, -0.4]} rot={[Math.PI / 2, 0, 0]} r={0.04} h={0.5} c="#BFC4CC" m={0.8} />
  </group>
);
const Tricycle: React.FC<{color?: string; text?: string}> = ({color = '#2E9E4F', text = 'TODA'}) => (
  <group>
    <Motorcycle color="#1B1B1B" />
    {/* sidecar */}
    <group position={[0.85, 0, 0.05]}>
      <Box p={[0, 0.65, 0]} s={[1.0, 0.75, 1.5]} c={color} r={0.4} />
      <Box p={[0, 1.45, -0.05]} s={[1.15, 0.08, 1.7]} c={color} r={0.4} />
      {[[-0.5, 0.7], [0.5, 0.7], [-0.5, -0.75], [0.5, -0.75]].map(([x, z], i) => <Cyl key={i} p={[x, 1.2, z]} r={0.025} h={0.5} c="#BFC4CC" m={0.7} />)}
      <Box p={[0, 1.15, 0.76]} s={[0.9, 0.45, 0.02]} c="#2B3A4A" r={0.1} />
      <mesh position={[0.51, 0.75, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.2, 0.25]} /><M map={T.poster(text, '#FFFFFF', color)} /></mesh>
      <Box p={[0, 0.6, 0.2]} s={[0.8, 0.1, 0.5]} c="#7A3B2E" />
      <Wheel p={[0.45, 0.25, 0]} r={0.25} w={0.12} />
    </group>
    {/* bubong ng driver */}
    <Box p={[0.2, 1.5, -0.1]} s={[0.6, 0.06, 1.0]} c={color} />
  </group>
);
const Bicycle: React.FC<{color?: string}> = ({color = '#2C5DA8'}) => (
  <group>
    <Wheel p={[0, 0.34, 0.55]} r={0.34} spokes /><Wheel p={[0, 0.34, -0.55]} r={0.34} spokes />
    {[[[0, 0.34, -0.55], [0, 0.75, -0.05]], [[0, 0.34, -0.55], [0, 0.4, 0.05]], [[0, 0.4, 0.05], [0, 0.75, -0.05]], [[0, 0.75, -0.05], [0, 0.8, 0.45]], [[0, 0.4, 0.05], [0, 0.8, 0.45]], [[0, 0.34, 0.55], [0, 0.95, 0.48]]].map(([a, b], i) => {
      const A = new THREE.Vector3(...(a as V3)), B = new THREE.Vector3(...(b as V3)); const mid = A.clone().add(B).multiplyScalar(0.5);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
      return <mesh key={i} position={mid} quaternion={q} castShadow><cylinderGeometry args={[0.02, 0.02, A.distanceTo(B), 8]} /><M c={color} m={0.4} r={0.4} /></mesh>;
    })}
    <Box p={[0, 0.82, -0.08]} s={[0.12, 0.04, 0.24]} c="#1B1B1B" />
    <Cyl p={[0, 0.97, 0.48]} rot={[0, 0, Math.PI / 2]} r={0.015} h={0.5} c="#222" />
  </group>
);
const Pedicab: React.FC<{color?: string}> = ({color = '#E8742C'}) => (<group><Bicycle color="#333" /><group position={[0.75, 0, 0]}><Box p={[0, 0.55, 0]} s={[0.8, 0.5, 1.1]} c={color} r={0.5} /><Box p={[0, 1.25, -0.05]} s={[0.9, 0.05, 1.2]} c={color} />{[[-0.4, 0.5], [0.4, 0.5], [-0.4, -0.55], [0.4, -0.55]].map(([x, z], i) => <Cyl key={i} p={[x, 1.0, z]} r={0.02} h={0.5} c="#999" m={0.6} />)}<Wheel p={[0.35, 0.22, 0]} r={0.22} w={0.08} spokes /></group></group>);

// usok o singaw na umaakyat
export const Steam: React.FC<{h?: number; n?: number}> = ({h = 0.3, n = 3}) => (
  <group>{Array.from({length: n}).map((_, i) => { const t = ((CLOCK.f + i * (40 / n)) % 40) / 40; return <mesh key={i} position={[Math.sin(t * 6 + i) * 0.03, t * h, Math.cos(t * 5 + i) * 0.02]} scale={0.5 + t}><sphereGeometry args={[0.03, 8, 6]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.28 * (1 - t)} depthWrite={false} /></mesh>; })}</group>
);
// ---------- more props ----------
const Kaldero: React.FC<{count?: number}> = ({count = 3}) => (<group>{Array.from({length: count}).map((_, i) => <group key={i} position={[(i - (count - 1) / 2) * 0.4, 0, 0]}><Cyl p={[0, 0.12, 0]} r={0.16} h={0.24} c="#BFC4CC" m={0.7} /><mesh position={[0, 0.25, 0]}><sphereGeometry args={[0.165, 16, 8, 0, Math.PI * 2, 0, 0.6]} /><M c="#A9AFB8" m={0.7} r={0.3} /></mesh><Cyl p={[0, 0.33, 0]} r={0.02} h={0.03} c="#222" /><group position={[0, 0.34, 0]}><Steam /></group></group>)}</group>);
const Galon: React.FC = () => (<group><Cyl p={[0, 0.25, 0]} r={0.15} h={0.5} c="#8EC9F0" /><Cyl p={[0, 0.53, 0]} r={0.04} h={0.06} c="#2C5DA8" /></group>);
const MonoblocTable: React.FC<{color?: string}> = ({color = '#EDEDED'}) => (<group><Cyl p={[0, 0.72, 0]} r={0.45} h={0.04} c={color} />{[0, 1, 2, 3].map((i) => <Cyl key={i} p={[Math.cos(i * 1.57 + 0.78) * 0.3, 0.36, Math.sin(i * 1.57 + 0.78) * 0.3]} r={0.03} h={0.72} c={color} />)}</group>);
const Speaker: React.FC = () => (<group><Box p={[0, 0.45, 0]} s={[0.45, 0.9, 0.4]} c="#1B1B1B" />{[0.25, 0.6].map((y, i) => <Cyl key={y} p={[0, y, 0.205]} rot={[Math.PI / 2, 0, 0]} r={i ? 0.08 : 0.15} h={0.01} c="#444" />)}</group>);
const Guitar: React.FC = () => (<group rotation={[0, 0, 0.25]}><mesh position={[0, 0.3, 0]} scale={[1, 1.2, 0.4]} castShadow><sphereGeometry args={[0.2, 16, 12]} /><M c="#C8803A" /></mesh><Box p={[0, 0.75, 0]} s={[0.05, 0.55, 0.03]} c="#5B3A1E" /><Cyl p={[0, 0.33, 0.08]} rot={[Math.PI / 2, 0, 0]} r={0.05} h={0.01} c="#222" /></group>);
const ComputerDesk: React.FC = () => (<group><TeacherDesk c="#5B3A1E" /><Box p={[0, 1.08, -0.15]} s={[0.6, 0.38, 0.03]} c="#111" /><mesh position={[0, 1.08, -0.134]}><planeGeometry args={[0.55, 0.33]} /><M c="#2C5DA8" e="#4D8AE0" ei={0.6} /></mesh><Box p={[0, 0.86, -0.15]} s={[0.06, 0.1, 0.06]} c="#222" /><Box p={[0, 0.8, 0.12]} s={[0.45, 0.02, 0.15]} c="#222" /></group>);
const Whiteboard: React.FC = () => (<group><Box p={[0, 1.5, 0]} s={[2.4, 1.2, 0.04]} c="#D9DCE0" m={0.4} /><mesh position={[0, 1.5, 0.025]}><planeGeometry args={[2.3, 1.1]} /><M c="#FFFFFF" r={0.2} /></mesh><Box p={[0, 0.88, 0.06]} s={[2.2, 0.03, 0.08]} c="#AAB" /></group>);
const Balloons: React.FC = () => (<group>{['#E8283C', '#F2C230', '#3FC1C9', '#E86AA6', '#8BC34A'].map((c, i) => <group key={i} position={[(i - 2) * 0.22, 1.6 + (i % 2) * 0.2, (i % 3) * 0.1]}><mesh castShadow scale={[1, 1.2, 1]}><sphereGeometry args={[0.15, 16, 12]} /><M c={c} r={0.3} /></mesh><Cyl p={[0, -0.6, 0]} r={0.003} h={1} c="#ddd" /></group>)}</group>);
const Cake: React.FC = () => (<group><Cyl p={[0, 0.08, 0]} r={0.2} h={0.16} c="#F7D9E3" /><Cyl p={[0, 0.2, 0]} r={0.14} h={0.1} c="#FFFFFF" />{[-0.05, 0, 0.05].map((x) => <group key={x}><Cyl p={[x, 0.3, 0]} r={0.008} h={0.08} c="#3FC1C9" /><mesh position={[x, 0.35, 0]}><sphereGeometry args={[0.012, 6, 6]} /><M c="#FFB52E" e="#FFB52E" ei={2} /></mesh></group>)}</group>);
const Gift: React.FC<{color?: string}> = ({color = '#C0392B'}) => (<group><Box p={[0, 0.15, 0]} s={[0.3, 0.3, 0.3]} c={color} /><Box p={[0, 0.15, 0]} s={[0.06, 0.31, 0.31]} c="#F2C230" /><Box p={[0, 0.15, 0]} s={[0.31, 0.31, 0.06]} c="#F2C230" /></group>);
const XmasTree: React.FC = () => (<group><Cyl p={[0, 0.15, 0]} r={0.06} h={0.3} c="#5B3A1E" />{[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.55 + i * 0.4, 0]} castShadow><coneGeometry args={[0.6 - i * 0.15, 0.7, 12]} /><M c="#2F7A3A" /></mesh>)}{Array.from({length: 12}).map((_, i) => { const c = ['#E8283C', '#F2C230', '#4db8ff'][i % 3]; return <mesh key={'o' + i} position={[Math.cos(i * 1.3) * (0.45 - (i % 4) * 0.08), 0.5 + (i % 4) * 0.35, Math.sin(i * 1.3) * (0.45 - (i % 4) * 0.08)]}><sphereGeometry args={[0.04, 8, 8]} /><M c={c} e={c} ei={1} /></mesh>; })}<mesh position={[0, 1.65, 0]}><octahedronGeometry args={[0.1]} /><M c="#F2C230" e="#F2C230" ei={1.5} /></mesh></group>);
const Tarpaulin: React.FC<{text?: string; color?: string}> = ({text = 'HAPPY BIRTHDAY!', color = '#3FC1C9'}) => (<mesh><planeGeometry args={[2.8, 0.9]} /><M map={T.poster(text, color, '#FFFFFF')} /></mesh>);
const TrafficLight: React.FC = () => (<group><Cyl p={[0, 1.6, 0]} r={0.05} h={3.2} c="#333" /><Box p={[0, 3.2, 0.1]} s={[0.3, 0.8, 0.25]} c="#222" />{['#E8283C', '#F2C230', '#2E9E4F'].map((c, i) => <Cyl key={i} p={[0, 3.45 - i * 0.25, 0.23]} rot={[Math.PI / 2, 0, 0]} r={0.08} h={0.02} c={c} />)}</group>);
const StreetSign: React.FC<{text?: string}> = ({text = 'BAWAL\nTUMAWID'}) => (<group><Cyl p={[0, 1.1, 0]} r={0.03} h={2.2} c="#888" m={0.6} /><mesh position={[0, 2.1, 0.03]}><planeGeometry args={[0.6, 0.5]} /><M map={T.poster(text, '#FFFFFF', '#C0392B')} /></mesh></group>);
const Dog: React.FC<{color?: string}> = ({color = '#C8945A'}) => (<group><mesh position={[0, 0.3, 0]} scale={[0.7, 0.6, 1.2]} castShadow><sphereGeometry args={[0.2, 14, 10]} /><M c={color} /></mesh><mesh position={[0, 0.45, 0.25]} castShadow><sphereGeometry args={[0.13, 14, 10]} /><M c={color} /></mesh>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.08, 0.55, 0.22]} rotation={[0, 0, s * 0.4]}><coneGeometry args={[0.04, 0.09, 6]} /><M c="#5B3A1E" /></mesh>)}<mesh position={[0, 0.43, 0.37]}><sphereGeometry args={[0.025, 8, 8]} /><M c="#111" /></mesh>{[[-0.08, 0.15], [0.08, 0.15], [-0.08, -0.15], [0.08, -0.15]].map(([x, z], i) => <Cyl key={i} p={[x, 0.1, z]} r={0.03} h={0.2} c={color} />)}<Cyl p={[0, 0.4, -0.27]} rot={[-0.8, 0, 0]} r={0.02} h={0.18} c={color} /></group>);
const Cat: React.FC<{color?: string}> = ({color = '#555'}) => (<group scale={0.7}><Dog color={color} /></group>);
const Chicken: React.FC = () => (<group><mesh position={[0, 0.2, 0]} castShadow><sphereGeometry args={[0.13, 12, 10]} /><M c="#F4F0E6" /></mesh><mesh position={[0, 0.33, 0.08]}><sphereGeometry args={[0.07, 10, 8]} /><M c="#F4F0E6" /></mesh><mesh position={[0, 0.41, 0.08]}><boxGeometry args={[0.02, 0.05, 0.07]} /><M c="#C0392B" /></mesh><mesh position={[0, 0.33, 0.16]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.02, 0.05, 6]} /><M c="#F2C230" /></mesh></group>);
const PlantPot: React.FC = () => (<group><Plant /><group position={[0.4, 0, 0]} scale={0.7}><Plant /></group></group>);
const TrashBags: React.FC = () => (<group>{[[0, 0.2, 0], [0.3, 0.18, 0.1], [0.15, 0.45, 0.05]].map((p, i) => <mesh key={i} position={p as V3} castShadow scale={[1, 1.1, 1]}><sphereGeometry args={[0.2, 12, 10]} /><M c="#222" r={0.3} /></mesh>)}</group>);


// ---------- close-up objects ----------
const GatasCan: React.FC<{text?: string; color?: string}> = ({text = 'Pang-abroad', color = '#2C6FB8'}) => (
  <group>
    <mesh castShadow rotation={[0, -Math.PI / 2, 0]}><cylinderGeometry args={[0.11, 0.11, 0.26, 48, 1, true]} /><M map={T.canLabel(text, color)} r={0.4} /></mesh>
    <Cyl p={[0, 0.132, 0]} r={0.112} h={0.006} c="#C8CDD4" m={0.8} />
    <Cyl p={[0, 0.128, 0]} r={0.108} h={0.004} c="#AEB4BC" m={0.8} />
    <Box p={[0, 0.136, 0]} s={[0.07, 0.004, 0.01]} c="#222" />
    <Cyl p={[0, -0.132, 0]} r={0.112} h={0.006} c="#C8CDD4" m={0.8} />
  </group>
);
const Coins: React.FC<{count?: number}> = ({count = 40}) => (<group>{Array.from({length: count}).map((_, i) => <Cyl key={i} p={[Math.cos(i * 2.4) * 0.08 * Math.sqrt(i / count), (i % 5) * 0.006, Math.sin(i * 2.4) * 0.08 * Math.sqrt(i / count)]} rot={[Math.sin(i) * 0.4, 0, Math.cos(i) * 0.4]} r={0.014} h={0.003} c={i % 3 ? '#D9A62E' : '#C8CDD4'} m={0.8} />)}</group>);
const Parcel: React.FC<{text?: string}> = ({text = 'HATID\nSTALL 214'}) => (
  <group>
    <Box p={[0, 0.15, 0]} s={[0.45, 0.3, 0.35]} c="#C49A6C" r={0.9} />
    <Box p={[0, 0.301, 0]} s={[0.08, 0.002, 0.36]} c="#E8D9B0" />
    <mesh position={[0.05, 0.15, 0.176]}><planeGeometry args={[0.28, 0.18]} /><M map={T.poster(text, '#FFFFFF', '#1B1B1B')} /></mesh>
  </group>
);
const Envelope: React.FC = () => (<group><Box p={[0, 0.003, 0]} s={[0.24, 0.006, 0.15]} c="#FFF7E6" /><mesh position={[0, 0.007, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.12, 3, Math.PI / 2]} /><M c="#EFE3C8" /></mesh></group>);
const Money: React.FC<{count?: number}> = ({count = 5}) => (<group>{Array.from({length: count}).map((_, i) => <Box key={i} p={[i * 0.02, 0.002 + i * 0.002, i * 0.01]} rot={[0, i * 0.15, 0]} s={[0.16, 0.002, 0.07]} c={i % 2 ? '#D98B4A' : '#4E8FD9'} />)}</group>);
const Phone3D: React.FC = () => (<group><Box p={[0, 0.005, 0]} s={[0.075, 0.01, 0.15]} c="#1E1E24" r={0.3} /><Box p={[0, 0.011, 0]} s={[0.068, 0.002, 0.135]} c="#2C5DA8" e="#4D8AE0" ei={0.5} /></group>);


// ---------- exterior / gusali (para sa sariling background) ----------
const Building: React.FC<{color?: string; text?: string; count?: number}> = ({color = '#E8DCC4', text = 'GUSALI', count = 2}) => {
  const floors = count ?? 2, w = 7, h = floors * 3;
  return (
    <group>
      <Box p={[0, h / 2, 0]} s={[w, h, 0.4]} map={T.paint(color, [3, 2])} />
      {Array.from({length: floors}).map((_, fl) => Array.from({length: 5}).map((_, i) => (
        <group key={fl + '_' + i} position={[-2.8 + i * 1.4, 1.6 + fl * 3, 0.21]}>
          <Box p={[0, 0, 0]} s={[0.9, 1.1, 0.04]} c="#F4F4F2" />
          <mesh position={[0, 0, 0.025]}><planeGeometry args={[0.8, 1.0]} /><M map={T.daySky()} r={0.2} /></mesh>
          {[0, 1, 2, 3].map((k) => <Box key={k} p={[0, -0.4 + k * 0.27, 0.03]} s={[0.8, 0.02, 0.01]} c="#555" m={0.5} />)}
        </group>
      )))}
      <Box p={[0, h + 0.15, 0]} s={[w + 0.3, 0.3, 0.6]} c={new THREE.Color(color).offsetHSL(0, 0, -0.12).getStyle()} />
      <mesh position={[0, h - 0.45, 0.22]}><planeGeometry args={[4.2, 0.55]} /><M map={T.poster(text, '#1E3A6E', '#FFFFFF')} /></mesh>
    </group>
  );
};
// Pangalan ng school: laging JRMDEV ACADEMY na may seal (brand lock; hindi pinapalitan ng text)
const SchoolGate: React.FC<{text?: string}> = () => (
  <group>
    {[-2.2, 2.2].map((x) => <Box key={x} p={[x, 1.6, 0]} s={[0.6, 3.2, 0.6]} map={T.concrete('#D9D2C0', [1, 2])} />)}
    <Box p={[0, 3.35, 0]} s={[5.2, 0.7, 0.5]} c="#2E7D4F" />
    <mesh position={[0, 3.35, 0.26]}><planeGeometry args={[4.6, 0.6]} /><M map={brandBannerTex(BRAND_SCHOOL, '#2E7D4F', '#FFFFFF', 4.6 / 0.6)} /></mesh>
    {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.95, 0, 0.05]} rotation={[0, sd * 0.5, 0]}>{Array.from({length: 9}).map((_, i) => <Cyl key={i} p={[-0.85 + i * 0.21, 1.1, 0]} r={0.02} h={2.2} c="#2C5A3E" m={0.6} />)}<Box p={[0, 2.15, 0]} s={[1.85, 0.06, 0.04]} c="#2C5A3E" m={0.6} /><Box p={[0, 0.1, 0]} s={[1.85, 0.06, 0.04]} c="#2C5A3E" m={0.6} /></group>)}
    {[-1, 1].map((sd) => <group key={'w' + sd} position={[sd * 5, 0, 0]}><Box p={[0, 0.9, 0]} s={[5, 1.8, 0.3]} map={T.concrete('#E8E1D0', [3, 1])} />{Array.from({length: 12}).map((_, i) => <Cyl key={i} p={[-2.3 + i * 0.42, 2.2, 0]} r={0.015} h={0.8} c="#2C5A3E" m={0.6} />)}</group>)}
  </group>
);
const GuardHouse: React.FC = () => (<group><Box p={[0, 1.2, 0]} s={[1.6, 2.4, 1.4]} map={T.paint('#E8DCC4', [1, 1])} /><Box p={[0, 2.5, 0]} s={[1.9, 0.12, 1.7]} c="#2E7D4F" /><Box p={[0, 1.4, 0.71]} s={[1.0, 0.7, 0.02]} c="#2B3A4A" r={0.2} /><mesh position={[0, 2.1, 0.72]}><planeGeometry args={[1.2, 0.3]} /><M map={T.poster('GUARD', '#FFFFFF', '#1B1B1B')} /></mesh></group>);
const FishballCart: React.FC = () => (
  <group>
    <Box p={[0, 0.75, 0]} s={[1.2, 0.5, 0.7]} c="#C0392B" r={0.5} />
    <Cyl p={[0.25, 1.06, 0]} r={0.22} h={0.1} c="#BFC4CC" m={0.7} /><Cyl p={[-0.3, 1.05, 0]} r={0.15} h={0.08} c="#BFC4CC" m={0.7} />
    {Array.from({length: 8}).map((_, i) => <mesh key={i} position={[0.15 + (i % 4) * 0.06, 1.13, -0.08 + Math.floor(i / 4) * 0.12]}><sphereGeometry args={[0.03, 8, 6]} /><M c="#D99A4A" /></mesh>)}
    {[[-0.5, 1.8], [0.5, 1.8]].map(([x, h], i) => <Cyl key={i} p={[x, 1.0 + h / 2, -0.3]} r={0.02} h={h} c="#888" m={0.5} />)}
    <Box p={[0, 1.95, -0.1]} s={[1.4, 0.05, 0.9]} c="#F2C230" />
    {[-0.5, 0.5].map((x) => <Wheel key={x} p={[x, 0.25, 0.38]} r={0.25} w={0.06} spokes />)}
  </group>
);
const Church: React.FC = () => (
  <group>
    <Box p={[0, 3, 0]} s={[6, 6, 0.6]} map={T.concrete('#D8CDB4', [3, 3])} />
    <mesh position={[0, 6.9, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[4.3, 4.3, 0.6]} /><M map={T.concrete('#D8CDB4', [2, 2])} /></mesh>
    {[-3.4, 3.4].map((x) => <group key={x}><Box p={[x, 4.5, 0]} s={[1.3, 9, 1.3]} map={T.concrete('#CFC3A8', [1, 4])} /><mesh position={[x, 9.6, 0]}><coneGeometry args={[0.95, 1.6, 4]} /><M c="#8A5A3A" /></mesh></group>)}
    <Box p={[0, 1.4, 0.31]} s={[1.6, 2.8, 0.04]} map={T.woodPlanks('#6B4423', [1, 2])} />
    <mesh position={[0, 4.6, 0.31]}><circleGeometry args={[0.7, 24]} /><M c="#4A6FA8" e="#2C4A8E" ei={0.3} /></mesh>
  </group>
);
const BarangayHall: React.FC = () => <group><Building color="#F2E6C9" text="BARANGAY HALL" count={2} /><Cyl p={[3.2, 2.5, 1.2]} r={0.04} h={5} c="#C9A227" m={0.6} /><Box p={[3.6, 4.6, 1.2]} s={[0.75, 0.25, 0.01]} c="#0038A8" /><Box p={[3.6, 4.35, 1.2]} s={[0.75, 0.25, 0.01]} c="#CE1126" /></group>;
const BeachUmbrella: React.FC<{color?: string}> = ({color = '#E8283C'}) => (<group><Cyl p={[0, 1.1, 0]} r={0.03} h={2.2} c="#EEE" /><mesh position={[0, 2.15, 0]} castShadow><coneGeometry args={[1.2, 0.5, 12, 1, true]} /><M c={color} /></mesh><Box p={[0.6, 0.1, 0.8]} s={[0.6, 0.03, 1.5]} c="#3FC1C9" /></group>);
const Sea: React.FC = () => (<group><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -12]}><planeGeometry args={[80, 24]} /><meshStandardMaterial color="#5EC2F0" roughness={0.25} metalness={0.05} emissive="#1E7FB8" emissiveIntensity={0.25} /></mesh><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -0.4 + Math.sin(CLOCK.f / 30) * 0.35]}><planeGeometry args={[80, 0.6 + Math.abs(Math.sin(CLOCK.f / 30)) * 0.3]} /><M c="#F4F4F2" /></mesh></group>);
const ComputerRow: React.FC<{count?: number}> = ({count = 4}) => (<group>{Array.from({length: count}).map((_, i) => <group key={i} position={[(i - (count - 1) / 2) * 1.1, 0, 0]}><Box p={[0, 0.74, 0]} s={[1, 0.04, 0.6]} c="#3A3A3A" /><Box p={[0, 0.37, -0.25]} s={[0.04, 0.74, 0.04]} c="#222" /><Box p={[0, 1.02, -0.15]} s={[0.55, 0.34, 0.03]} c="#111" /><mesh position={[0, 1.02, -0.134]}><planeGeometry args={[0.5, 0.29]} /><M c="#1E3A5A" e={['#4D8AE0', '#3FC17A', '#E8742C', '#A84DE0'][i % 4]} ei={0.6} /></mesh><Box p={[0, 0.77, 0.1]} s={[0.4, 0.02, 0.13]} c="#222" /></group>)}</group>);
const CarinderiaCounter: React.FC = () => (<group><Box p={[0, 0.5, 0]} s={[3, 1, 0.7]} map={T.woodPlanks('#8B5A2B', [3, 1])} /><Box p={[0, 1.02, 0]} s={[3.05, 0.04, 0.75]} c="#DADDE2" /><group position={[0, 1.04, 0]}><Kaldero count={5} /></group><Box p={[0, 1.6, -0.3]} s={[3.2, 0.9, 0.02]} c="#BFE3F2" r={0.1} /></group>);


// ---------- hapag-kainan at gamit sa mesa (lahat: y = 0 ay ibabaw ng mesa) ----------
const FOOD: Record<string, string[]> = {adobo: ['#6B3A1E', '#8A4F2A'], sinigang: ['#C9A24A', '#6FA83A'], prito: ['#C8803A', '#E0A060'], gulay: ['#4E9A3A', '#8BC34A'], kanin: ['#FBF8EE', '#F2EEDC'], pansit: ['#D9A64A', '#B5652D'], itlog: ['#FFF8E8', '#F2B92E'], tinapay: ['#D9A066', '#C08040']};
const FoodHeap: React.FC<{kind?: string; r?: number; h?: number}> = ({kind = 'adobo', r = 0.07, h = 0.035}) => {
  const [a, b] = FOOD[kind] ?? FOOD.adobo;
  if (kind === 'itlog') return <group><Cyl p={[0, 0.004, 0]} r={r * 0.9} h={0.006} c={a} /><mesh position={[0, 0.012, 0]} scale={[1, 0.45, 1]}><sphereGeometry args={[r * 0.38, 12, 8]} /><M c={b} r={0.4} /></mesh></group>;
  if (kind === 'prito') return <mesh position={[0, 0.015, 0]} scale={[1.6, 0.35, 0.7]} castShadow><sphereGeometry args={[r * 0.6, 14, 10]} /><M c={a} /></mesh>;
  return <group>
    <mesh position={[0, 0, 0]} scale={[1, h / r, 1]} castShadow><sphereGeometry args={[r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c={a} r={kind === 'sinigang' ? 0.2 : 0.8} /></mesh>
    {Array.from({length: 5}).map((_, i) => <mesh key={i} position={[Math.cos(i * 1.3) * r * 0.5, h * 0.8, Math.sin(i * 1.3) * r * 0.5]}><boxGeometry args={[r * 0.35, r * 0.2, r * 0.3]} /><M c={b} /></mesh>)}
  </group>;
};
const Plate: React.FC<{text?: string}> = ({text}) => (<group><Cyl p={[0, 0.006, 0]} r={0.12} h={0.012} c="#FAFAFA" seg={32} /><Cyl p={[0, 0.013, 0]} r={0.085} h={0.002} c="#EFEFEF" seg={32} />
  {text !== 'empty' && <group position={[0.03, 0.014, 0.02]}><FoodHeap kind="kanin" r={0.05} h={0.03} /></group>}
  {text && text !== 'empty' && text !== 'kanin' && <group position={[-0.04, 0.014, -0.02]}><FoodHeap kind={text} r={0.045} h={0.025} /></group>}</group>);
const Spoon: React.FC = () => (<group><Box p={[0, 0.003, 0]} s={[0.012, 0.004, 0.13]} c="#C8CDD4" m={0.85} r={0.25} /><mesh position={[0, 0.005, -0.07]} scale={[1, 0.25, 1.4]}><sphereGeometry args={[0.018, 10, 6]} /><M c="#C8CDD4" m={0.85} r={0.25} /></mesh></group>);
const Fork: React.FC = () => (<group><Box p={[0, 0.003, 0]} s={[0.012, 0.004, 0.13]} c="#C8CDD4" m={0.85} r={0.25} />{[-1, 0, 1].map((k) => <Box key={k} p={[k * 0.007, 0.003, -0.08]} s={[0.003, 0.003, 0.035]} c="#C8CDD4" m={0.85} r={0.25} />)}</group>);
const Glass: React.FC<{color?: string}> = ({color = '#CFEAFF'}) => (<group><mesh position={[0, 0.055, 0]}><cylinderGeometry args={[0.035, 0.03, 0.11, 16, 1, true]} /><meshStandardMaterial color="#E8F6FF" transparent opacity={0.35} roughness={0.05} side={THREE.DoubleSide} /></mesh><Cyl p={[0, 0.035, 0]} r={0.031} h={0.07} c={color} /></group>);
const Bowl: React.FC<{text?: string}> = ({text = 'sinigang'}) => (<group><mesh position={[0, 0.045, 0]} rotation={[Math.PI, 0, 0]} castShadow><sphereGeometry args={[0.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#F4F0E6" /></mesh><group position={[0, 0.03, 0]}><FoodHeap kind={text} r={0.085} h={0.02} /></group><Cyl p={[0, 0.003, 0]} r={0.05} h={0.006} c="#E8E2D2" />{text === 'sinigang' && <group position={[0, 0.06, 0]}><Steam h={0.2} n={2} /></group>}</group>);
const ServingPlate: React.FC<{text?: string}> = ({text = 'prito'}) => (<group><mesh position={[0, 0.008, 0]} scale={[1.4, 1, 1]}><cylinderGeometry args={[0.12, 0.11, 0.016, 28]} /><M c="#F7F7F2" /></mesh><group position={[0, 0.016, 0]} scale={[1.3, 1, 1]}><FoodHeap kind={text} r={0.08} h={0.04} /></group></group>);
const RicePot: React.FC = () => (<group><Cyl p={[0, 0.045, 0]} r={0.09} h={0.09} c="#BFC4CC" m={0.7} /><group position={[0, 0.09, 0]}><FoodHeap kind="kanin" r={0.085} h={0.03} /></group><mesh position={[0, 0.13, 0.04]} rotation={[0.6, 0, 0]}><boxGeometry args={[0.025, 0.1, 0.004]} /><M c="#C9A86A" /></mesh>{[-1, 1].map((sd) => <Box key={sd} p={[sd * 0.1, 0.07, 0]} s={[0.025, 0.012, 0.025]} c="#333" />)}<group position={[0, 0.13, 0]}><Steam h={0.22} n={2} /></group></group>);
const Pitcher: React.FC = () => (<group><mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.055, 0.07, 0.2, 18, 1, true]} /><meshStandardMaterial color="#E8F6FF" transparent opacity={0.35} roughness={0.05} side={THREE.DoubleSide} /></mesh><Cyl p={[0, 0.07, 0]} r={0.062} h={0.13} c="#CFEAFF" /><mesh position={[0.08, 0.11, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.04, 0.008, 6, 14, Math.PI]} /><M c="#DDEFFF" /></mesh></group>);
const Laptop: React.FC = () => (<group><Box p={[0, 0.006, 0]} s={[0.32, 0.012, 0.22]} c="#BFC4CC" m={0.5} r={0.35} /><group position={[0, 0.012, -0.11]} rotation={[-0.3, 0, 0]}><Box p={[0, 0.11, 0]} s={[0.32, 0.22, 0.01]} c="#9CA2AB" m={0.5} r={0.35} /><mesh position={[0, 0.11, 0.006]}><planeGeometry args={[0.29, 0.19]} /><M c="#2C5DA8" e="#4D8AE0" ei={0.5} /></mesh><BadgeDecal lit size={0.1} p={[0, 0.11, -0.0065]} r={[0, Math.PI, 0]} /></group></group>);
const Napkin: React.FC = () => <Box p={[0, 0.002, 0]} s={[0.1, 0.004, 0.1]} c="#F2D9D9" r={1} />;
const PlaceSetting: React.FC<{text?: string}> = ({text = 'adobo'}) => (<group>
  <Plate text={text} /><group position={[0.17, 0, 0.01]}><Spoon /></group><group position={[-0.17, 0, 0.01]}><Fork /></group><group position={[0.2, 0, -0.16]}><Glass /></group>
</group>);


// ---------- bahay (labas) ----------
const Win: React.FC<{p: V3; w?: number; h?: number; frame?: string; night?: boolean}> = ({p, w = 1.0, h = 1.1, frame = '#F4F4F2'}) => (
  <group position={p}>
    <Box p={[0, 0, 0]} s={[w + 0.12, h + 0.12, 0.06]} c={frame} />
    <mesh position={[0, 0, 0.035]}><planeGeometry args={[w, h]} /><M c="#2B3A4A" r={0.15} m={0.3} /></mesh>
    {Array.from({length: 5}).map((_, k) => <Box key={k} p={[0, -h / 2 + (k + 1) * (h / 6), 0.05]} s={[w, 0.02, 0.02]} c="#333" m={0.5} />)}
    {[-1, 0, 1].map((k) => <Box key={'v' + k} p={[k * w / 3, 0, 0.05]} s={[0.02, h, 0.02]} c="#333" m={0.5} />)}
  </group>
);
const House: React.FC<{color?: string; color2?: string; text?: string}> = ({color = '#EFE3C8', color2 = '#8B5A2B', text}) => (
  <group>
    {/* unang palapag: semento */}
    <Box p={[0, 1.5, 0]} s={[6, 3, 4]} map={T.paint(color, [3, 2])} />
    {/* ikalawang palapag: kahoy */}
    <Box p={[0, 4.4, -0.2]} s={[6.4, 2.8, 4.4]} map={T.woodPlanks(color2, [3, 2])} />
    <Box p={[0, 3.02, 0.05]} s={[6.5, 0.12, 4.5]} c="#D9D2C0" />
    {/* bubong na yero */}
    <mesh position={[0, 6.35, 0.95]} rotation={[0.55, 0, 0]} castShadow><boxGeometry args={[7, 0.05, 3.2]} /><M map={T.corrugated('#9A5A3A', [6, 1])} m={0.4} r={0.5} /></mesh>
    <mesh position={[0, 6.35, -1.35]} rotation={[-0.55, 0, 0]} castShadow><boxGeometry args={[7, 0.05, 3.2]} /><M map={T.corrugated('#9A5A3A', [6, 1])} m={0.4} r={0.5} /></mesh>
    {/* pinto at bintana */}
    <Box p={[-1.2, 1.05, 2.02]} s={[1.0, 2.1, 0.06]} map={T.woodPlanks('#6B4423', [1, 2])} />
    <mesh position={[-0.82, 1.0, 2.06]}><sphereGeometry args={[0.035, 10, 8]} /><M c="#C9A227" m={0.8} r={0.3} /></mesh>
    <Win p={[1.3, 1.5, 2.02]} w={1.6} />
    <Win p={[-1.4, 4.5, 2.02]} w={1.3} frame="#F2EADA" /><Win p={[1.4, 4.5, 2.02]} w={1.3} frame="#F2EADA" />
    {/* balkonahe at hagdan */}
    <Box p={[-1.2, 0.08, 2.5]} s={[1.6, 0.16, 1.0]} c="#BDB6A6" />
    <Box p={[0, 3.15, 2.35]} s={[6.4, 0.1, 0.5]} c="#D9D2C0" />
    {Array.from({length: 16}).map((_, i) => <Cyl key={i} p={[-3.0 + i * 0.4, 3.55, 2.55]} r={0.02} h={0.8} c="#F4F4F2" />)}
    <Box p={[0, 3.95, 2.55]} s={[6.4, 0.05, 0.05]} c="#F4F4F2" />
    {text && <mesh position={[1.3, 2.6, 2.04]}><planeGeometry args={[1.4, 0.3]} /><M map={T.poster(text, '#FFFFFF', '#1B1B1B')} /></mesh>}
  </group>
);
const Gate: React.FC<{color?: string; count?: number}> = ({color = '#2C3E50', count = 8}) => (
  <group>
    {[-1, 1].map((s) => <Box key={s} p={[s * (count * 0.15 + 0.2), 1.1, 0]} s={[0.4, 2.2, 0.4]} map={T.concrete('#D9D2C0', [1, 2])} />)}
    {Array.from({length: count * 2}).map((_, i) => <Cyl key={i} p={[-count * 0.15 + i * 0.15 + 0.075, 0.95, 0]} r={0.015} h={1.8} c={color} m={0.6} />)}
    <Box p={[0, 1.85, 0]} s={[count * 0.3, 0.06, 0.05]} c={color} m={0.6} /><Box p={[0, 0.1, 0]} s={[count * 0.3, 0.06, 0.05]} c={color} m={0.6} />
    {Array.from({length: count}).map((_, i) => <mesh key={'d' + i} position={[-count * 0.15 + i * 0.3 + 0.15, 1.45, 0]}><torusGeometry args={[0.1, 0.012, 6, 16]} /><M c={color} m={0.6} /></mesh>)}
  </group>
);
const Wall2: React.FC<{count?: number; color?: string}> = ({count = 6, color = '#E8E1D0'}) => (<group><Box p={[0, 0.9, 0]} s={[count, 1.8, 0.25]} map={T.concrete(color, [count / 2, 1])} /><Box p={[0, 1.83, 0]} s={[count + 0.05, 0.08, 0.3]} c="#CFC7B4" /></group>);
const Apartment: React.FC<{count?: number; color?: string}> = ({count = 4, color = '#E4D7C0'}) => (
  <group>
    {Array.from({length: count}).map((_, i) => (
      <group key={i} position={[(i - (count - 1) / 2) * 3.2, 0, 0]}>
        <Box p={[0, 1.5, 0]} s={[3.1, 3, 3]} map={T.paint(i % 2 ? color : '#D8E4E8', [2, 2])} />
        <Box p={[-0.7, 1.05, 1.52]} s={[0.9, 2.1, 0.05]} map={T.woodPlanks('#7A4A26', [1, 2])} />
        <Win p={[0.7, 1.6, 1.52]} w={1.0} h={1.0} />
        <mesh position={[-0.7, 2.35, 1.55]}><planeGeometry args={[0.35, 0.22]} /><M map={T.poster(`${i + 1}`, '#1E3A6E', '#FFFFFF')} /></mesh>
        <mesh position={[0, 3.2, 0.3]} rotation={[-0.25, 0, 0]}><boxGeometry args={[3.2, 0.05, 3.8]} /><M map={T.corrugated('#8E979E', [3, 1])} m={0.4} /></mesh>
      </group>
    ))}
  </group>
);
const Hedge: React.FC<{count?: number}> = ({count = 4}) => (<group>{Array.from({length: count}).map((_, i) => <mesh key={i} position={[(i - (count - 1) / 2) * 0.55, 0.35, 0]} castShadow><sphereGeometry args={[0.38, 12, 10]} /><M c={i % 2 ? '#3E8A45' : '#2F7A3A'} /></mesh>)}</group>);
const Mailbox: React.FC = () => (<group><Cyl p={[0, 0.5, 0]} r={0.03} h={1} c="#555" /><Box p={[0, 1.08, 0]} s={[0.3, 0.2, 0.2]} c="#C0392B" /></group>);


// ---------- dagdag na detalye sa bahay ----------
const Mirror: React.FC = () => (<group><Box p={[0, 0, 0]} s={[0.6, 0.9, 0.04]} c="#8B5A2B" /><mesh position={[0, 0, 0.025]}><planeGeometry args={[0.5, 0.8]} /><meshStandardMaterial color="#CFE3EE" metalness={0.9} roughness={0.05} /></mesh></group>);
const Mosquitonet: React.FC = () => (<mesh position={[0, 1.2, 0]}><boxGeometry args={[1.55, 1.4, 2.05]} /><meshStandardMaterial color="#F4F4FA" transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} /></mesh>);
const ShoeRack: React.FC = () => (<group><Box p={[0, 0.25, 0]} s={[0.9, 0.5, 0.3]} c="#8B5A2B" />{['#E8505B', '#2C5DA8', '#222', '#F2C230'].map((c, i) => <mesh key={i} position={[-0.3 + i * 0.2, 0.06, 0.25]} scale={[1, 0.6, 1.8]}><sphereGeometry args={[0.06, 10, 8]} /><M c={c} /></mesh>)}</group>);
const WallClockFamily: React.FC = () => (<group>{[[-0.5, 0.2], [0.1, 0.35], [0.6, 0.1], [-0.2, -0.3], [0.45, -0.35]].map(([x, y], i) => <group key={i} position={[x, y, 0]}><Box p={[0, 0, 0]} s={[0.34, 0.26, 0.03]} c={i % 2 ? '#5B3A1E' : '#2B2B2B'} /><mesh position={[0, 0, 0.017]}><planeGeometry args={[0.28, 0.2]} /><M map={T.daySky()} /></mesh></group>)}</group>);
const Cabinet2: React.FC = () => (<group><Box p={[0, 0.9, 0]} s={[1.4, 1.8, 0.45]} map={T.woodPlanks('#6B4423', [1, 2])} /><Box p={[0, 1.35, 0.23]} s={[1.2, 0.8, 0.01]} c="#BFE3F2" r={0.1} />{Array.from({length: 6}).map((_, i) => <mesh key={i} position={[-0.45 + (i % 3) * 0.45, 1.2 + Math.floor(i / 3) * 0.35, 0.1]}><cylinderGeometry args={[0.07, 0.07, 0.015, 16]} /><M c="#F7F2EA" /></mesh>)}</group>);

export const KIT: Record<string, React.FC<any>> = {
  mirror: Mirror, mosquitoNet: Mosquitonet, shoeRack: ShoeRack, photoWall: WallClockFamily, cabinet2: Cabinet2,
  house: House, gate: Gate, wall2: Wall2, apartment: Apartment, hedge: Hedge, mailbox: Mailbox,
  plate: Plate, spoon: Spoon, fork: Fork, glass: Glass, bowl: Bowl, servingPlate: ServingPlate, ricePot: RicePot, pitcher: Pitcher, laptop: Laptop, napkin: Napkin, placeSetting: PlaceSetting, foodHeap: FoodHeap,
  building: Building, schoolGate: SchoolGate, guardHouse: GuardHouse, fishballCart: FishballCart, church: Church, barangayHall: BarangayHall,
  beachUmbrella: BeachUmbrella, sea: Sea, computerRow: ComputerRow, carinderiaCounter: CarinderiaCounter,
  gatasCan: GatasCan, coins: Coins, parcel: Parcel, envelope: Envelope, money: Money, phone: Phone3D,
  car: Car, taxi: Taxi, bus: Bus, motorcycle: Motorcycle, tricycle: Tricycle, bicycle: Bicycle, pedicab: Pedicab,
  kaldero: Kaldero, galon: Galon, monoblocTable: MonoblocTable, speaker: Speaker, guitar: Guitar, computerDesk: ComputerDesk, whiteboard: Whiteboard,
  balloons: Balloons, cake: Cake, gift: Gift, xmasTree: XmasTree, tarpaulin: Tarpaulin, trafficLight: TrafficLight, streetSign: StreetSign,
  dog: Dog, cat: Cat, chicken: Chicken, plantPot: PlantPot, trashBags: TrashBags,
  electricFan: ElectricFan, wallCalendar: WallCalendar, framedPhoto: FramedPhoto, riceCooker: RiceCooker, curtain: Curtain, rug: Rug,
  jeepney: Jeepney, basketballHoop: BasketballHoop, clothesline: Clothesline, stall: Stall, bahayKubo: BahayKubo, coconutTree: CoconutTree,
  lamppost: Lamppost, fence: Fence, crates: Crates, sacks: Sacks, altar: Altar,
  banderitas: Banderitas, bulletinBoard: BulletinBoard, waterBottle: WaterBottle, pencilCase: PencilCase, papers: Papers, openBook: OpenBook,
  ruler: Ruler, bag: Bag, lunchbox: Lunchbox, brandPoster: BrandPoster, academyPoster: AcademyPoster, academyBanner: AcademyBanner, mug: Mug, notebook: Notebook, studentTable: StudentTable, sunBeams: DustBeams,
  schoolDesk: SchoolDesk, teacherDesk: TeacherDesk, chair: Chair, table: Table, plates: Plates, bench: Bench,
  blackboard: Blackboard, bookshelf: Bookshelf, cabinet: Cabinet, bed: Bed, sofa: Sofa, tv: TV,
  counter: Counter, sink: Sink, stove: Stove, fridge: Fridge, ceilingFan: CeilingFan, ceilingLight: CeilingLight,
  lamp: Lamp, clock: Clock, poster: Poster, plant: Plant, flag: Flag, bars: Bars, parol: Parol,
  stringLights: StringLights, trashBin: TrashBin, cot: Cot, locker: Locker, store: Store, tree: Tree,
};

export const Item: React.FC<{spec: ItemSpec}> = ({spec}) => {
  const C = KIT[spec.type];
  if (!C) return null;
  return (
    <group position={[spec.at[0], spec.y ?? 0, spec.at[1]]} rotation={[0, ((spec.rot ?? 0) * Math.PI) / 180, 0]} scale={[(spec.scale ?? 1) * (spec.sx ?? 1), spec.scale ?? 1, spec.scale ?? 1]}>
      <C color={spec.color} c={spec.color} text={spec.text} count={spec.count} n={spec.count} />
    </group>
  );
};
