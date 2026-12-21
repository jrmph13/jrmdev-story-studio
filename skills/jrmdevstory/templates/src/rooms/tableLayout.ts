// Maayos na paglalagay ng gamit at pagkain sa mesa (3D).
// Lahat ng item ay nasa ibabaw mismo ng mesa, hindi nagpapatong, at nakaharap sa taong gagamit.
import * as THREE from 'three';
import type {ItemSpec} from './kit';

// taas ng ibabaw at laki (lapad × lalim, metro) ng bawat uri ng mesa sa kit
export const TABLE_INFO: Record<string, {top: number; w: number; d: number; round?: boolean}> = {
  table: {top: 0.785, w: 1.6, d: 0.9}, tableCloth: {top: 0.796, w: 1.6, d: 0.9}, teacherDesk: {top: 0.785, w: 1.4, d: 0.7},
  studentTable: {top: 0.762, w: 1.1, d: 0.55}, counter: {top: 0.915, w: 2.4, d: 0.6}, monoblocTable: {top: 0.742, w: 0.9, d: 0.9, round: true},
  computerDesk: {top: 0.785, w: 1.4, d: 0.7}, bed: {top: 0.55, w: 1.45, d: 1.95},
};

// mapa ng hiling na item -> uri ng gamit
const PERSONAL: Record<string, string> = {plate: 'placeSetting', rice: 'placeSetting', food: 'placeSetting', ulam: 'placeSetting', notebook: 'openBook', book: 'notebook', paper: 'papers', pencil: 'pencilCase', cup: 'glass', glass: 'glass', laptop: 'laptop', phone: 'phone', bag: 'bag', lunchbox: 'lunchbox', apple: 'foodHeap', candle: 'cake', lamp: 'lamp'};
const SHARED: Record<string, {type: string; text?: string}> = {rice: {type: 'ricePot'}, food: {type: 'servingPlate', text: 'prito'}, ulam: {type: 'bowl', text: 'adobo'}, adobo: {type: 'bowl', text: 'adobo'},
  sinigang: {type: 'bowl', text: 'sinigang'}, prito: {type: 'servingPlate', text: 'prito'}, gulay: {type: 'bowl', text: 'gulay'}, pansit: {type: 'servingPlate', text: 'pansit'}, cup: {type: 'pitcher'}, pitcher: {type: 'pitcher'},
  cake: {type: 'cake'}, plate: {type: 'servingPlate', text: 'prito'}, tinapay: {type: 'servingPlate', text: 'tinapay'}, book: {type: 'openBook'}, laptop: {type: 'laptop'}, phone: {type: 'phone'}, candle: {type: 'cake'}};

const rotY = (deg: number) => (deg * Math.PI) / 180;

/** Gamit ng isang tao sa harap niya. tableCenter = gitna ng mesa; faceDeg = direksyong tinitingnan ng tao (0 = +z). */
export function personalItems(items: string[], tableType: string, tableCenter: THREE.Vector3, personX: THREE.Vector3, faceDeg: number, cloth = false, dish = 'adobo', tableWidth?: number): ItemSpec[] {
  const info = TABLE_INFO[cloth ? 'tableCloth' : tableType] ?? TABLE_INFO.table;
  const fwd = new THREE.Vector3(Math.sin(rotY(faceDeg)), 0, Math.cos(rotY(faceDeg)));
  const right = new THREE.Vector3(fwd.z, 0, -fwd.x);
  // malapit na gilid ng mesa sa tao, sa tapat ng tao
  const lateral = personX.clone().sub(tableCenter).dot(right);
  const half = (tableWidth ?? info.w) / 2 - 0.2;
  const base = tableCenter.clone().addScaledVector(right, Math.max(-half, Math.min(half, lateral))).addScaledVector(fwd, -(info.d / 2 - 0.2));
  const out: ItemSpec[] = [];
  const used = new Set<string>();
  const slots = [0, 0.3, -0.3, 0.45, -0.45];
  let si = 0;
  items.forEach((it) => {
    const ty = PERSONAL[it] ?? it;
    if (ty === 'placeSetting') { if (used.has('ps')) return; used.add('ps'); out.push({type: 'placeSetting', at: [base.x, base.z], y: info.top, rot: faceDeg + 180, text: dish}); si = Math.max(si, 1); return; }
    // ibang gamit: sa kanan o kaliwa ng plato o sa gitna kung walang plato
    const off = used.has('ps') ? [0.32, -0.32, 0.42][si - 1] ?? 0.42 : slots[si];
    si++;
    const p = base.clone().addScaledVector(right, off).addScaledVector(fwd, ty === 'glass' ? 0.12 : 0.03);
    out.push({type: ty, at: [p.x, p.z], y: info.top, rot: faceDeg + (ty === 'openBook' || ty === 'laptop' ? 180 : 180), count: 1, text: ty === 'foodHeap' ? 'tinapay' : undefined});
  });
  return out;
}

/** Pinagsasaluhang pagkain sa gitna ng mesa, magkakalayo at nasa loob ng mesa. */
export function sharedItems(items: string[], tableType: string, center: THREE.Vector3, tableWidth: number, faceDeg: number, cloth = false, people: number[] = []): ItemSpec[] {
  const info = TABLE_INFO[cloth ? 'tableCloth' : tableType] ?? TABLE_INFO.table;
  const list = items.map((i) => SHARED[i] ?? {type: i}).filter((x, i, a) => a.findIndex((y) => y.type === x.type && y.text === x.text) === i);
  const fwd = new THREE.Vector3(Math.sin(rotY(faceDeg)), 0, Math.cos(rotY(faceDeg)));
  const right = new THREE.Vector3(fwd.z, 0, -fwd.x);
  const usable = Math.max(0.3, tableWidth - 0.3);
  const n = list.length;
  // mga puwesto sa kahabaan ng mesa na pinakamalayo sa harap ng bawat tao (para hindi matakpan ang tao)
  const pl = people.map((px) => new THREE.Vector3(px, 0, 0).sub(new THREE.Vector3(center.x, 0, 0)).x);
  const cands: number[] = [];
  for (let u = -usable / 2; u <= usable / 2 + 1e-6; u += 0.1) cands.push(u);
  const score = (u: number, taken: number[]) => Math.min(...pl.map((q) => Math.abs(u - q)), ...taken.map((q) => Math.abs(u - q) * 1.4), 9);
  const chosen: number[] = [];
  for (let k = 0; k < n; k++) { let best = cands[0], bs = -1; for (const u of cands) { const sc = score(u, chosen); if (sc > bs) { bs = sc; best = u; } } chosen.push(best); }
  chosen.sort((a, b) => a - b);
  return list.map((x, k) => {
    const u = pl.length ? chosen[k] : n === 1 ? 0 : (k / (n - 1) - 0.5) * usable;
    // bahagyang zigzag para natural, pero sa gitnang linya ng mesa (malayo sa plato ng tao)
    const p = center.clone().addScaledVector(right, u).addScaledVector(fwd, (k % 2 ? 0.06 : -0.02) + 0.06);
    return {type: x.type, text: x.text, at: [p.x, p.z] as [number, number], y: info.top, rot: faceDeg + k * 17};
  });
}
