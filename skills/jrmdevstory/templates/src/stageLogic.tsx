// Pure stage logic (walang Remotion hooks): ginagamit ng Remotion (Stage3D) at ng mabilis na renderer (fast/)
import React from 'react';
import * as THREE from 'three';
import {roomDepth, CamOverride} from './rooms/Room3D';
import {PRESETS} from './rooms/presets';
import {personalItems, sharedItems, TABLE_INFO} from './rooms/tableLayout';
import {Item, ItemSpec, CLOCK} from './rooms/kit';
import {WritingPaper} from './rooms/writing';
import {Character3D, Pose3D} from './characters/Character3D';
import type {StyleDef} from './styles';
import type {Shot, StoryData, ShotChar} from './Story';

const idxSeed = (k: string) => k.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
const HEAD = (sitting: boolean) => (sitting ? 0.48 : 0.42) + 0.6 + 0.28;

// h = taas ng ibabaw ng upuan; dz = layo ng balakang mula sa gitna ng upuan (pasulong); recline = sandal
const SEAT3D: Record<string, {type: string; color?: string; rot: number; h: number; dz: number; recline: number; shared?: boolean; perSeat?: number}> = {
  schoolChair: {type: 'schoolDesk', rot: 180, h: 0.47, dz: 0.02, recline: 0}, chair: {type: 'chair', rot: 180, h: 0.47, dz: 0.03, recline: 0.04},
  monobloc: {type: 'chair', color: '#EDEDED', rot: 180, h: 0.47, dz: 0.03, recline: 0.06}, stool: {type: 'chair', rot: 180, h: 0.47, dz: 0.0, recline: 0},
  bench: {type: 'bench', rot: 0, h: 0.475, dz: 0.0, recline: 0, shared: true, perSeat: 0.55}, sofa: {type: 'sofa', rot: 0, h: 0.56, dz: 0.08, recline: 0.12, shared: true, perSeat: 0.62},
};
const FRONT3D: Record<string, string> = {desk: 'table', table: 'table', teacherDesk: 'teacherDesk', counter: 'counter', podium: 'teacherDesk', studentTable: 'studentTable', bed: 'bed'};
const ITEM3D: Record<string, string> = {notebook: 'openBook', book: 'notebook', paper: 'papers', pencil: 'pencilCase', plate: 'plates', rice: 'plates', food: 'plates', cup: 'mug', bag: 'bag', lunchbox: 'lunchbox', laptop: 'tv'};

type Placed = {c: ShotChar & {at?: [number, number]; face?: number; moveTo?: [number, number]}; x: number; z: number; rot: number; sitting: boolean; pose: Pose3D};

export function computeStage(shot: Shot, story: StoryData, f: number, dur: number, aspect: number, st: StyleDef, speaking: boolean, badgeImg: HTMLImageElement | null): {cam: CamOverride; actors: React.ReactNode; blurMul: number; background: React.ReactNode} {
  CLOCK.f = f;
  const D = roomDepth(shot.room, story.rooms);
  const toWorldZ = (zRoom: number) => zRoom - D + 3;
  const chars = shot.chars ?? [];
  const n = chars.length;
  const t = Math.min(1, f / Math.max(1, dur));

  const placed: Placed[] = chars.map((c0, i) => {
    const c = c0 as Placed['c'];
    const sitting = !!c.seat || (c.pose ?? '').startsWith('sit');
    const pose = (sitting && !(c.pose ?? '').startsWith('sit') ? 'sit' : c.pose ?? 'idle') as Pose3D;
    // >3 na tao: dalawang hanay (likod at harap) para kasya sa 9:16
    const rows = n > 3 && !sitting ? 2 : 1;
    const perRow = Math.ceil(n / rows), row = rows === 2 ? (i % 2) : 0, col = rows === 2 ? Math.floor(i / 2) : i;
    const inRow = rows === 2 ? (row === 0 ? Math.ceil(n / 2) : Math.floor(n / 2)) : n;
    const shared = c.seat && SEAT3D[c.seat]?.shared;
    const nShared = shared ? chars.filter((o) => o.seat === c.seat).length : 0;
    const iShared = shared ? chars.filter((o, j) => j < i && o.seat === c.seat).length : 0;
    let x = c.at ? c.at[0] : shared ? (iShared - (nShared - 1) / 2) * SEAT3D[c.seat!].perSeat! + (n > nShared ? -0.6 : 0) : (col - (inRow - 1) / 2) * (sitting ? 1.0 : rows === 2 ? 0.72 : 0.82) + (row === 1 ? 0.36 : 0);
    let zr = c.at ? c.at[1] : 5.0 - row * 0.9;
    void perRow;
    if (c.moveTo) { const e = t * t * (3 - 2 * t); x = x + (c.moveTo[0] - x) * e; zr = zr + (c.moveTo[1] - zr) * e; }
    const rot = ((c.face ?? 0) * Math.PI) / 180;
    return {c, x, z: toWorldZ(zr), rot, sitting, pose: c.moveTo && t < 0.98 ? 'walk' : pose};
  });

  // usapan: kapag OTS/POV/profile at 2 tao na walang `face`, magkaharap sila
  const ang0 = shot.angle ?? '';
  if (['ots', 'otsR', 'pov', 'profileL', 'profileR'].includes(ang0) && placed.length === 2) {
    const [a, b] = placed;
    // profile: diretsong magkaharap; OTS/POV: "cheat to camera" (≈55°) para kita ang mukha ng kausap
    const k = ang0.startsWith('profile') ? 1 : 0.6;
    if ((a.c as {face?: number}).face === undefined) a.rot = Math.atan2(b.x - a.x, b.z - a.z) * k;
    if ((b.c as {face?: number}).face === undefined) b.rot = Math.atan2(a.x - b.x, a.z - b.z) * k;
  }
  placed.forEach((p) => { if (p.pose === 'sitWrite' && !(p.c as {hold?: string}).hold) (p.c as {hold?: string}).hold = 'pencil'; });
  // may laptop sa harap: mga kamay sa keyboard (nagta-type)
  placed.forEach((p) => { if ((p.pose === 'sitHandsOnTable' || p.pose === 'sit') && (p.c.items ?? []).includes('laptop')) p.pose = 'sitType' as Pose3D; });

  // furniture na kasama ng characters
  const props: ItemSpec[] = [];
  const sharedDone = new Set<string>();
  placed.forEach((p) => {
    const fwd = new THREE.Vector3(Math.sin(p.rot), 0, Math.cos(p.rot));
    const deg = (p.rot * 180) / Math.PI;
    const sd = p.c.seat ? SEAT3D[p.c.seat] : undefined;
    if (sd?.shared) {
      if (!sharedDone.has(p.c.seat!)) {
        sharedDone.add(p.c.seat!);
        const group = placed.filter((o) => o.c.seat === p.c.seat);
        const gx = group.reduce((a, o) => a + o.x, 0) / group.length;
        const len = Math.max(1, (group.length * sd.perSeat! + 0.5) / (sd.type === 'sofa' ? 2 : 1.6));
        props.push({type: sd.type, color: sd.color, at: [gx, p.z - sd.dz], rot: sd.rot + deg, scale: 1, sx: len} as ItemSpec);
      }
    } else if (sd) props.push({type: sd.type, color: sd.color, at: [p.x, p.z - sd.dz], rot: sd.rot + deg});
    else if (p.sitting) props.push({type: 'chair', at: [p.x, p.z], rot: 180 + deg});
    const front = p.c.front && FRONT3D[p.c.front];
    if (front) {
      const info = TABLE_INFO[front] ?? TABLE_INFO.table;
      // mesa sa harap: ang malapit na gilid ay ~0.12m mula sa tuhod
      const tp = new THREE.Vector3(p.x, 0, p.z).addScaledVector(fwd, (p.sitting ? 0.42 : 0.3) + info.d / 2);
      props.push({type: front, at: [tp.x, tp.z], rot: deg + (front === 'teacherDesk' ? 180 : 0), text: front === 'studentTable' ? 'empty' : undefined});
      props.push(...personalItems(p.c.items ?? [], front, tp, new THREE.Vector3(p.x, 0, p.z), deg, false, (p.c as {dish?: string}).dish ?? 'adobo'));
    }
  });
  if (shot.front && placed.length) {
    const cx = placed.reduce((a, p) => a + p.x, 0) / placed.length, cz = placed.reduce((a, p) => a + p.z, 0) / placed.length;
    const ttype = shot.front.type === 'dinnerTable' ? 'table' : FRONT3D[shot.front.type] ?? 'table';
    const cloth = shot.front.type === 'dinnerTable';
    const info = TABLE_INFO[ttype] ?? TABLE_INFO.table;
    const xs = placed.map((p) => p.x);
    const span = Math.max(...xs) - Math.min(...xs);
    const width = Math.max(info.w, span + 1.3);
    const anyFace = placed[0] ? (placed[0].rot * 180) / Math.PI : 0;
    const center = new THREE.Vector3(cx, 0, cz + 0.42 + info.d / 2);
    // lapad lang ang hinahaba (sx), hindi ang taas
    props.push({type: ttype, at: [center.x, center.z], sx: width / info.w, text: cloth ? 'cloth' : undefined});
    const shared = (shot.front.items ?? []).filter((i) => !['plate', 'placeSetting'].includes(i));
    // bawat nakaupo: sariling place setting kapag may pagkain sa mesa
    const eating = (shot.front.items ?? []).some((i) => ['rice', 'food', 'ulam', 'plate', 'adobo', 'sinigang', 'prito', 'pansit', 'gulay'].includes(i));
    placed.forEach((p) => { if (p.sitting && eating) props.push(...personalItems(['plate', ...((p.c.items ?? []).filter((i) => i !== 'plate'))], ttype, center, new THREE.Vector3(p.x, 0, p.z), anyFace, cloth, (p.c as {dish?: string}).dish ?? (shot.front as {dish?: string}).dish ?? 'adobo', width)); });
    props.push(...sharedItems(shared, ttype, center, width, anyFace, cloth, placed.map((p) => p.x)));
  }

  // close-up ng gamit (walang tao)
  let objTarget: THREE.Vector3 | null = null;
  let writing: {pos: THREE.Vector3; text: string} | null = null;
  if (shot.object) {
    const oz = toWorldZ(5.0), onTable = (shot.object.on ?? 'table') === 'table', oy = onTable ? 0.8 : 0;
    if (onTable) props.push({type: 'table', at: [0, oz], text: 'cloth'});
    if (shot.object.type !== 'writing') props.push({type: shot.object.type, at: [0, oz], y: oy + (shot.object.type === 'gatasCan' ? 0.13 : 0), text: shot.object.text, color: shot.object.color, count: shot.object.count, rot: 0});
    else writing = {pos: new THREE.Vector3(0, oy + 0.01, oz), text: shot.object.text ?? ''};
    (shot.object.extra ?? []).forEach((t, k) => props.push({type: t, at: [(k % 2 ? 1 : -1) * (0.22 + k * 0.05), oz + 0.08], y: oy, rot: k * 25}));
    objTarget = new THREE.Vector3(0, oy + 0.12, oz);
  }

  // camera framing
  const cx = placed.length ? placed.reduce((a, p) => a + p.x, 0) / placed.length : 0;
  const cz = placed.length ? placed.reduce((a, p) => a + p.z, 0) / placed.length : 0;
  const hy = placed.length ? Math.max(...placed.map((p) => HEAD(p.sitting))) : 1.4;
  const spread = placed.length > 1 ? Math.max(...placed.map((p) => p.x)) - Math.min(...placed.map((p) => p.x)) : 0;
  const size = shot.shot;
  const hf = Math.atan(Math.tan((19 * Math.PI) / 180) * Math.min(1, aspect));
  const fitDist = (spread / 2 + 1.0) / Math.tan(hf);
  const outdoorK = (story.rooms?.[shot.room]?.outdoor ?? PRESETS[shot.room]?.outdoor) ? ({CU: 1, MS: 1.1, FS: 1.35, WS: 1.7} as Record<string, number>)[size] : 1;
  const baseDist = Math.max({CU: 1.9, MS: 3.0, FS: 4.4, WS: 4.4}[size], size === 'WS' || size === 'FS' ? fitDist : 0) * outdoorK;
  const ty = {CU: hy - 0.05, MS: hy - 0.3, FS: hy * 0.6, WS: hy * 0.7}[size];
  const angle = shot.angle ?? (shot.object ? 'high' : size === 'WS' && n > 3 ? 'high' : size === 'WS' || size === 'FS' ? 'wide' : 'front');
  const dirs: Record<string, [number, number, number]> = {
    front: [0, 0.06, 1], left: [-0.6, 0.08, 0.8], right: [0.6, 0.08, 0.8], wide: [0, 0.18, 1], low: [0, -0.3, 1],
    high: [0, 0.65, 0.76], top: [0.05, 1, 0.12], dutch: [-0.35, -0.32, 1],
    profileL: [-1, 0.06, 0.05], profileR: [1, 0.06, 0.05], back: [0.15, 0.2, -1], establishing: [0.1, 0.38, 1], hands: [0, 0.9, 0.55],
  };
  const move = shot.move ?? (size === 'WS' && angle === 'establishing' ? 'crane' : 'pushIn');
  let dv = new THREE.Vector3(...(dirs[angle] ?? dirs.front)).normalize();
  if ((angle === 'profileL' || angle === 'profileR') && placed.length === 2) {
    // magkaharap ang dalawa: ang camera ay patayo sa linya nila para kita ang tagilid ng parehong mukha
    const ax = new THREE.Vector3(placed[1].x - placed[0].x, 0, placed[1].z - placed[0].z).normalize();
    const perp = new THREE.Vector3(-ax.z, 0, ax.x); if (perp.z < 0) perp.negate();
    dv = perp.add(new THREE.Vector3(angle === 'profileL' ? -0.15 : 0.15, 0.06, 0)).normalize();
  }
  if (move === 'orbit') dv.applyAxisAngle(new THREE.Vector3(0, 1, 0), (t - 0.5) * 0.6);
  const horiz = Math.max(0.5, Math.hypot(dv.x, dv.z));
  const moveK = move === 'pushIn' ? 1 - 0.08 * t : move === 'pullOut' ? 0.88 + 0.18 * t : 1;
  const dist = baseDist * (angle === 'top' ? 1.25 : angle === 'establishing' ? 2.0 : 1) * (size === 'WS' || size === 'FS' || angle === 'establishing' ? 1 / horiz : 1) * moveK;
  let target = new THREE.Vector3(cx, angle === 'low' || angle === 'dutch' ? ty + 0.25 : angle === 'top' ? 0.6 : ty, cz);
  let dist2 = dist;
  if (objTarget) { target = objTarget; dist2 = (shot.object?.type === 'writing' ? {CU: 0.55, MS: 0.8, FS: 1.4, WS: 2.0} : {CU: 1.0, MS: 1.4, FS: 2.0, WS: 2.6})[size] * moveK; }
  if (angle === 'hands' && placed[0]) {
    const p0 = placed[0], fw = new THREE.Vector3(Math.sin(p0.rot), 0, Math.cos(p0.rot));
    target = new THREE.Vector3(p0.x, (p0.sitting ? 0.76 : 0.85), p0.z).addScaledVector(fw, 0.45);
    dist2 = 0.95 * moveK; dv = new THREE.Vector3(fw.x * 0.9 + 0.2, 0.75, fw.z * 0.9).normalize();
  }
  if (move === 'pan') target.x += (t - 0.5) * 0.7;
  if (move === 'track') target.x += (t - 0.5) * 1.2;
  let camPos = target.clone().addScaledVector(dv, dist2);
  if (move === 'track') camPos.x += 0;
  if (move === 'crane') { camPos.y += (1 - t) * -0.4 + t * 0.7; }
  // over-the-shoulder at POV: nasa likod ng balikat ng una, nakatingin sa mukha ng pangalawa
  let fov = angle === 'top' || angle === 'dutch' ? 55 : angle === 'establishing' ? 48 : 38;
  if ((angle === 'ots' || angle === 'otsR' || angle === 'pov') && placed.length >= 2) {
    // ots: mula sa likod ng una papunta sa pangalawa; otsR: reverse shot (mula sa likod ng pangalawa)
    const [a, b] = angle === 'otsR' ? [placed[1], placed[0]] : placed;
    const ha = new THREE.Vector3(a.x, HEAD(a.sitting), a.z), hb = new THREE.Vector3(b.x, HEAD(b.sitting), b.z);
    const d = ha.clone().sub(hb).setY(0).normalize();
    let rgt = new THREE.Vector3(d.z, 0, -d.x);
    if (rgt.z < 0) rgt.negate();   // laging sa panig ng camera/harap ng room
    if (angle === 'pov') { camPos = ha.clone().addScaledVector(d, 0.35).add(new THREE.Vector3(0, -0.02, 0)); fov = 62; }
    else { camPos = ha.clone().addScaledVector(d, 0.8 * moveK).addScaledVector(rgt, 0.75).add(new THREE.Vector3(0, -0.08, 0)); fov = 36; }
    target = hb.clone().add(new THREE.Vector3(0, -0.05, 0));
    dist2 = camPos.distanceTo(target);
  }
  camPos.y = Math.max(0.35, angle === 'top' || angle === 'establishing' || move === 'crane' ? camPos.y : Math.min(2.85, camPos.y));
  const cam: CamOverride = {pos: [camPos.x, camPos.y, camPos.z], look: [target.x, target.y, target.z], fov, roll: angle === 'dutch' ? 0.16 : 0, focus: dist2};

  // mga extra na tao sa likod (ambience): shot.extras = bilang
  const extras: React.ReactNode[] = [];
  const nx = (shot as {extras?: number}).extras ?? 0;
  const SK = ['#F1E2DA', '#E8C4A8', '#D9A578', '#C98A55', '#B87A48', '#A86E40', '#8A5530'];
  const HC = ['#141218', '#2A1A12', '#4A2E1C', '#6B3E26', '#9A9A9A'];
  const HS = ['short', 'sidePart', 'buzz', 'messy', 'bob', 'ponytail', 'bun', 'long', 'curtains', 'crewCut'];
  const OF = ['tshirt', 'tshirt', 'sando', 'dress', 'jacket', 'plain', 'barong', 'apron'];
  const OC = ['#E8505B', '#2E9E6A', '#2C5DA8', '#F2C230', '#8E5AA8', '#E8742C', '#5A6E8C', '#F28CB1'];
  for (let i = 0; i < nx; i++) {
    const r = (k: string) => { const x = Math.sin(i * 127.1 + k.length * 311.7 + idxSeed(k)) * 43758.5453; return x - Math.floor(x); };
    const dir = r('dir') > 0.5 ? 1 : -1, speed = 0.012 + r('sp') * 0.01;
    const zr = 1.6 + r('z') * 2.2, span = 9;
    const x = ((r('x') * span + dir * f * speed + span * 10) % span) - span / 2;
    const walking = r('walk') > 0.3;
    extras.push(<Character3D key={'x' + i} id={'extra' + i} frame={f + i * 13} pos={[x, 0, toWorldZ(zr)]} rotY={walking ? dir * Math.PI / 2 : r('rot') * 1.2 - 0.6} pose={walking ? 'walk' : r('p') > 0.5 ? 'idle' : 'crossArms'}
      hair={HS[Math.floor(r('h') * HS.length)] as never} hairColor={HC[Math.floor(r('hc') * HC.length)]} skin={SK[Math.floor(r('sk') * SK.length)]} outfit={OF[Math.floor(r('o') * OF.length)] as never} outfitColor={OC[Math.floor(r('oc') * OC.length)]}
      expression={(['neutral', 'happy', 'neutral', 'smug'] as const)[Math.floor(r('e') * 4)]} ink={st.ink} face={st.face} headK={st.headK} faceStyle="simple" hairDetail="simple" />);
  }

  const actors = (
    <>
      {props.map((it, i) => <Item key={'p' + i} spec={it} />)}
      {writing && <WritingPaper pos={writing.pos} text={writing.text} progress={t} f={f} />}
      {placed.map((p, i) => {
        if (angle === 'pov' && i === 0) return null;  // POV: mata ng una ang camera, kaya hindi siya ipinapakita
        const base = story.cast[p.c.id] ?? {};
        return <Character3D key={p.c.id + i} {...(base as object)} {...p.c} id={p.c.id} frame={f + i * 7} pos={[p.x, 0, p.z]} rotY={p.rot} pose={p.pose}
          badgeImg={badgeImg} seatH={p.c.seat ? SEAT3D[p.c.seat]?.h : undefined} recline={p.c.seat ? SEAT3D[p.c.seat]?.recline : undefined}
          talking={!!p.c.talking && speaking} ink={st.ink} face={st.face} headK={st.headK} faceStyle={(p.c as {faceStyle?: 'simple' | 'detailed'}).faceStyle ?? (base as {faceStyle?: 'simple' | 'detailed'}).faceStyle ?? st.faceStyle} />;
      })}
    </>
  );
  return {cam, actors, blurMul: size === 'CU' ? 1.4 : 1, background: <>{extras}</>};
}
