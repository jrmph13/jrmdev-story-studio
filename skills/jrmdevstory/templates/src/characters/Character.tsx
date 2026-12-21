import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate, random} from 'remotion';
import {StyleCtx} from '../styles';
import {skinOf, hairOf} from './palette';
import {brandBadgeUrl} from '../brand';
import {assertBrand} from '../guard';

export type Expression = 'neutral' | 'happy' | 'smug' | 'sad' | 'worried' | 'crying' | 'angry' | 'shocked'
  | 'sobbing' | 'teary' | 'laughing' | 'shout' | 'scared' | 'love' | 'embarrassed' | 'sleepy' | 'disgust' | 'thinking' | 'proud' | 'relieved';
export type HoldName = 'book' | 'phone' | 'umbrella' | 'pencil' | 'flower' | 'spoon' | 'cup' | 'bag' | 'broom' | 'letter' | 'microphone' | 'ball';
export type CharProps = {
  hair: 'bun' | 'bob' | 'sidePart' | 'short' | 'oldSide' | 'messy' | 'spiky' | 'braids' | 'buzz' | 'ponytail'
    | 'curly' | 'afro' | 'long' | 'pigtails' | 'mohawk' | 'bald' | 'bowl' | 'topknot' | 'curtains' | 'wavy' | 'sideSwept' | 'halfUp' | 'hime' | 'pixie' | 'curlyLong' | 'undercut' | 'quiff' | 'slickBack' | 'manBun' | 'fade' | 'wavyMen' | 'crewCut';
  facial?: 'moustache' | 'thickMoustache' | 'pencilMoustache' | 'goatee' | 'beard' | 'fullBeard' | 'stubble';
  skin?: string;          // kulay ng mukha (hal. #C98A55 morena)
  headband?: string;      // kulay ng headband
  idName?: string;        // pangalan sa school ID
  hairColor?: string;
  outfit: 'polkaRed' | 'labCoat' | 'greenShirt' | 'navyToga' | 'navySuit' | 'apron' | 'plain' | 'schoolBoy' | 'schoolGirl' | 'pe' | 'tshirt' | 'dress' | 'jacket' | 'barong' | 'pajamas' | 'sando' | 'police' | 'chef';
  outfitColor?: string;
  expression: Expression;
  talking?: boolean; glasses?: boolean; gradCap?: boolean; medal?: boolean; sweat?: boolean; tears?: boolean;
  facing?: 'front' | 'left' | 'right';
  pose?: 'idle' | 'point' | 'handsOnHips' | 'shrug' | 'holdItem' | 'leanForward' | 'wave' | 'raiseHand' | 'crossArms'
    | 'wipeTears' | 'coverFace' | 'hug' | 'facepalm' | 'clap' | 'cheer' | 'bow' | 'run' | 'jump' | 'pray' | 'phoneCall' | 'scratchHead' | 'thumbsUp' | 'handOnChest' | 'shiver' | 'reach' | 'sitCry' | 'sitPhone'
    | 'sit' | 'sitWrite' | 'sitHandsOnTable' | 'sitType' | 'sitEat' | 'sitSleep' | 'sitThink' | 'sitRaiseHand';
  x: number; y: number; size: number; seed?: string; phase?: number;
  hold?: HoldName;     // hawak sa kamay (book, phone, cup, bag, umbrella, letter, flower, microphone, ball, pencil, spoon, broom)
};

const EAR = '#C79A6B', TEAR = '#6EC6FF';

const OUTFIT: Record<string, {fill: string; extra?: string}> = {
  polkaRed: {fill: '#D7261E', extra: 'polka'}, labCoat: {fill: '#F7F7F7', extra: 'coat'},
  greenShirt: {fill: '#2E9E6A'}, navyToga: {fill: '#1E2A5A', extra: 'belt'},
  navySuit: {fill: '#1B1F33', extra: 'buttons'}, schoolBoy: {fill: '#FAFAF7', extra: 'uniform'}, schoolGirl: {fill: '#FAFAF7', extra: 'uniformG'}, pe: {fill: '#2C5DA8', extra: 'pe'}, tshirt: {fill: '#E8505B'}, dress: {fill: '#F28CB1'}, jacket: {fill: '#3B4A63', extra: 'coat'}, barong: {fill: '#F3EBD8', extra: 'buttons'}, pajamas: {fill: '#9EC5F0'}, sando: {fill: '#F4F4F2'}, police: {fill: '#2E3D63', extra: 'buttons'}, chef: {fill: '#FFFFFF', extra: 'buttons'}, apron: {fill: '#E8E1D4', extra: 'apron'}, plain: {fill: '#888'},
};

export const Character: React.FC<CharProps> = (p0) => {
  let p = p0;
  const MAP2D: Record<string, Expression> = {sobbing: 'crying', teary: 'sad', laughing: 'happy', shout: 'angry', scared: 'shocked', love: 'happy', embarrassed: 'worried', sleepy: 'neutral', disgust: 'angry', thinking: 'neutral', proud: 'smug', relieved: 'happy'};
  if (MAP2D[p.expression]) p = {...p, expression: MAP2D[p.expression], tears: p.tears || p.expression === 'teary'};
  assertBrand('2d', 0xc500d59a);
  const BRAND_BADGE = brandBadgeUrl();
  const st = React.useContext(StyleCtx);
  const INK = st.ink, FACE = skinOf(p.skin) ?? st.face;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame + (p.phase ?? 0);
  const H = p.size;
  const seed = p.seed ?? 'c';
  const ow = H * st.outlineK;
  const dir = p.facing === 'left' ? -1 : p.facing === 'right' ? 1 : 0;
  const fx = dir * H * 0.12;

  // idle
  const bodyY = Math.sin(f / 18) * 2;
  const headY = Math.sin((f - 4) / 18) * 2.5;
  const tilt = p.talking ? Math.sin(f / 22) * 2 : 0;
  // kurap (seeded)
  const period = 60 + Math.floor(random(seed) * 50);
  const bp = (f + Math.floor(random(seed + 'o') * 40)) % period;
  const blink = bp < 4 ? [1, 0.4, 0.1, 0.6][bp] : 1;
  // pop sa simula ng shot
  const pop = interpolate(frame, [0, 4, 8], [1, 1.06, 1], {extrapolateRight: 'clamp'});
  const g = spring({frame: frame - 6, fps, config: {damping: 14, mass: 0.6}});
  const mouthOpen = p.talking && Math.floor(frame / 4) % 2 === 0;

  // braso: anggulo mula sa balikat (deg, 0 = pababa)
  const pose = p.pose ?? 'idle';
  const sitting = pose.startsWith('sit');
  const cyc = (n: number) => (Math.sin(frame / n) + 1) / 2;
  const armL = ({wave: 12, raiseHand: 12, crossArms: 70, sit: 12, sitWrite: 22, sitHandsOnTable: 28, sitEat: 22, sitSleep: 70, sitThink: 22, sitRaiseHand: 18, idle: 12, point: 12, handsOnHips: 55, shrug: interpolate(g, [0, 1], [12, 120]), holdItem: interpolate(g, [0, 1], [12, 70]), leanForward: 18} as Record<string, number>)[pose] ?? 12;
  const armR = ({wave: interpolate(g, [0, 1], [-12, -150]) + Math.sin(frame / 3) * 18 * g, raiseHand: interpolate(g, [0, 1], [-12, -175]), crossArms: -70, sit: -15,
    sitWrite: -26 + Math.sin(frame / 2.5) * 5, sitHandsOnTable: -28, sitEat: -24 - cyc(9) * 110, sitSleep: -70, sitThink: -40 - interpolate(g, [0, 1], [0, 105]), sitRaiseHand: interpolate(g, [0, 1], [-15, -175]), idle: -12, point: interpolate(g, [0, 1], [-12, -115]), handsOnHips: -55, shrug: interpolate(g, [0, 1], [-12, -120]), holdItem: interpolate(g, [0, 1], [-12, -70]), leanForward: -18} as Record<string, number>)[pose] ?? -12;
  const sleepTilt = pose === 'sitSleep' ? 1 : 0;
  const lean = pose === 'leanForward' ? 8 * g * (dir || 1) : 0;
  const legL = sitting ? H * 0.42 : H * 0.8;

  const bodyW = H * 0.75, bodyH = H * 1.1, top = H * 0.45;
  const o = OUTFIT[p.outfit] ?? OUTFIT.plain;
  const fill = p.outfitColor ?? o.fill;
  const hairC = hairOf(p.hairColor) ?? (p.hair === 'oldSide' ? '#BDBDBD' : '#141218');

  // ---- mga kamay at hawak (2D) ----
  // target ng kamay (relatibo sa gitna ng ulo, sa H) para sa mga pose na hindi kaya ng simpleng anggulo
  const c2 = (n: number) => (Math.sin(frame / n) + 1) / 2;
  const T = (x: number, y: number) => ({x: x * H, y: y * H});
  const holdUp = !!p.hold && ['idle', 'holdItem', 'leanForward', 'sit'].includes(pose) && p.hold !== 'bag' && p.hold !== 'broom';
  const target = (side: 1 | -1): {x: number; y: number; front: boolean} | null => {
    const me = side === 1;   // aktibong kamay
    const tt = (cond: boolean, x: number, y: number, front = true) => (cond ? {...T(x, y), front} : null);
    switch (pose) {
      case 'phoneCall': case 'sitPhone': return tt(me, 0.56, 0.06, true);
      case 'facepalm': return tt(me, 0.1, -0.02);
      case 'wipeTears': return tt(me, 0.22, 0.1 + Math.sin(frame / 4) * 0.02);
      case 'coverFace': case 'sitCry': return {...T(side * 0.15, 0.06 + Math.sin(frame / 5 + side) * 0.01), front: true};
      case 'scratchHead': return tt(me, 0.4 + Math.sin(frame / 2) * 0.02, -0.38);
      case 'thumbsUp': return tt(me, 0.62, 0.62, false);
      case 'handOnChest': return tt(me, 0.06, 0.78);
      case 'clap': return {...T(side * (0.03 + c2(1.6) * 0.09), 0.78), front: true};
      case 'pray': return {...T(side * 0.03, 0.72), front: true};
      case 'hug': return {...T(side * 0.22, 0.82), front: true};
      case 'reach': return tt(me, 0.72, 0.68, false);
      case 'bow': return {...T(side * 0.12, 1.25), front: true};
      case 'sitType': return {...T(side * 0.12, 1.0 + (Math.max(0, Math.sin(frame / 1.7 + side)) * 0.02)), front: true};
    }
    if (me && holdUp) return {...T(p.hold === 'umbrella' ? 0.42 : p.hold === 'phone' ? 0.32 : 0.48, p.hold === 'umbrella' ? 0.85 : p.hold === 'phone' ? 0.72 : 0.82), front: p.hold === 'phone'};
    return null;
  };
  const extraAng = (side: 1 | -1): number | null => {
    switch (pose) {
      case 'cheer': return side * interpolate(g, [0, 1], [12, 168]) * (side === 1 ? -1 : 1) + (side === 1 ? -1 : 1) * Math.sin(frame / 4 + side) * 6 * g;
      case 'jump': return side === 1 ? -165 : 165;
      case 'shiver': return (side === 1 ? -70 : 70) + Math.sin(frame * 1.9) * 2;
      case 'run': return side === 1 ? -(20 + Math.sin(frame / 3) * 35) : 20 - Math.sin(frame / 3) * 35;
    }
    return null;
  };
  type HK = 'fist' | 'open' | 'point' | 'thumb' | 'flat';
  const handKind = (side: 1 | -1): HK => {
    if (side === 1 && p.hold) return 'fist';
    if (['wave', 'raiseHand', 'sitRaiseHand', 'cheer', 'reach', 'jump', 'shrug'].includes(pose)) return 'open';
    if (side === 1 && pose === 'point') return 'point';
    if (side === 1 && pose === 'thumbsUp') return 'thumb';
    if (['clap', 'pray', 'coverFace', 'sitCry', 'facepalm', 'handOnChest', 'sitHandsOnTable', 'sitType', 'hug'].includes(pose)) return 'flat';
    return 'fist';
  };
  const hand = (hx: number, hy: number, side: 1 | -1, ex: number, ey: number) => {
    const k = handKind(side), r = H * 0.05;
    const dx = hx - ex, dy = hy - ey, dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;   // direksyon ng bisig
    const inx = -side;   // papunta sa gitna
    return (
      <g>
        {k === 'open' && [-1, 0, 1].map((i) => { const a = Math.atan2(uy, ux) + i * 0.45; return <ellipse key={i} cx={hx + Math.cos(a) * r * 1.25} cy={hy + Math.sin(a) * r * 1.25} rx={r * 0.32} ry={r * 0.32} fill={INK} />; })}
        {k === 'flat' && <ellipse cx={hx + ux * r * 0.5} cy={hy + uy * r * 0.5} rx={r * 0.85} ry={r * 1.15} transform={`rotate(${(Math.atan2(uy, ux) * 180) / Math.PI - 90} ${hx + ux * r * 0.5} ${hy + uy * r * 0.5})`} fill={INK} />}
        <circle cx={hx} cy={hy} r={r} fill={INK} />
        {/* hinlalaki */}
        {k !== 'thumb' && k !== 'flat' && <ellipse cx={hx + inx * r * 0.85} cy={hy - r * 0.35} rx={r * 0.42} ry={r * 0.5} fill={INK} />}
        {k === 'thumb' && <rect x={hx - r * 0.28} y={hy - r * 2.1} width={r * 0.56} height={r * 1.4} rx={r * 0.28} fill={INK} />}
        {k === 'point' && <line x1={hx} y1={hy} x2={hx + ux * r * 2.2} y2={hy + uy * r * 2.2} stroke={INK} strokeWidth={r * 0.55} strokeLinecap="round" />}
      </g>
    );
  };
  // hawak sa kamay (2D)
  const holdItem = (hx: number, hy: number, side: 1 | -1) => {
    const t = p.hold; if (!t) return null;
    const inx = -side, s = H;
    const bd = (cx: number, cy: number, w: number) => <g><image href={BRAND_BADGE} x={cx - w / 2} y={cy - w / 2} width={w} height={w} /><circle cx={cx} cy={cy} r={w / 2} fill="none" stroke="#fff" strokeWidth={w * 0.07} /></g>;
    switch (t) {
      case 'phone': { const call = pose === 'phoneCall' || pose === 'sitPhone'; const px = hx + inx * s * (call ? 0.06 : 0.04), py = hy - s * (call ? 0.08 : 0.1);
        return <g><rect x={px - s * 0.06} y={py - s * 0.11} width={s * 0.12} height={s * 0.22} rx={s * 0.02} fill="#1E1E24" stroke={INK} strokeWidth={ow * 0.4} />{call ? bd(px, py - s * 0.03, s * 0.07) : <rect x={px - s * 0.048} y={py - s * 0.095} width={s * 0.096} height={s * 0.17} rx={s * 0.01} fill="#5B8EE0" />}</g>; }
      case 'cup': { const cx = hx + inx * s * 0.09, cy = hy - s * 0.04;
        return <g><rect x={cx - s * 0.075} y={cy - s * 0.1} width={s * 0.15} height={s * 0.18} rx={s * 0.025} fill="#F4F4F2" stroke={INK} strokeWidth={ow * 0.5} /><ellipse cx={cx} cy={cy - s * 0.1} rx={s * 0.07} ry={s * 0.02} fill="#6B3F22" />{bd(cx, cy - s * 0.01, s * 0.09)}</g>; }
      case 'book': case 'letter': { const cx = hx + inx * s * 0.12, cy = hy - s * 0.12, w = t === 'book' ? 0.26 : 0.24, h2 = t === 'book' ? 0.34 : 0.16;
        return <g><rect x={cx - s * w / 2} y={cy - s * h2 / 2} width={s * w} height={s * h2} rx={s * 0.015} fill={t === 'book' ? '#C0392B' : '#FFF7E6'} stroke={INK} strokeWidth={ow * 0.5} />{t === 'book' && bd(cx, cy - s * 0.03, s * 0.14)}</g>; }
      case 'bag': { const cx = hx, cy = hy + s * 0.26;
        return <g><path d={`M${hx - s * 0.08},${cy - s * 0.12} Q${hx},${hy - s * 0.06} ${hx + s * 0.08},${cy - s * 0.12}`} fill="none" stroke="#5A3519" strokeWidth={s * 0.025} /><rect x={cx - s * 0.17} y={cy - s * 0.13} width={s * 0.34} height={s * 0.26} rx={s * 0.04} fill="#8E5A2B" stroke={INK} strokeWidth={ow * 0.5} />{bd(cx, cy, s * 0.13)}</g>; }
      case 'umbrella': { const tx = side * s * 0.1, ty = -s * 0.98;
        return <g><line x1={hx} y1={hy + s * 0.06} x2={tx} y2={ty} stroke="#333" strokeWidth={s * 0.02} /><path d={`M${hx},${hy + s * 0.06} q0,${s * 0.06} ${inx * s * 0.05},${s * 0.05}`} fill="none" stroke="#333" strokeWidth={s * 0.02} />
          <path d={`M${tx - s * 0.75},${ty + s * 0.22} Q${tx},${ty - s * 0.32} ${tx + s * 0.75},${ty + s * 0.22} Q${tx + s * 0.5},${ty + s * 0.14} ${tx + s * 0.25},${ty + s * 0.22} Q${tx},${ty + s * 0.14} ${tx - s * 0.25},${ty + s * 0.22} Q${tx - s * 0.5},${ty + s * 0.14} ${tx - s * 0.75},${ty + s * 0.22}Z`} fill="#2C5DA8" stroke={INK} strokeWidth={ow * 0.6} />{bd(tx, ty + s * 0.02, s * 0.16)}</g>; }
      case 'flower': return <g><line x1={hx} y1={hy} x2={hx + inx * s * 0.04} y2={hy - s * 0.25} stroke="#2E7D3F" strokeWidth={s * 0.018} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={hx + inx * s * 0.04 + Math.cos(i * 1.26) * s * 0.045} cy={hy - s * 0.27 + Math.sin(i * 1.26) * s * 0.045} r={s * 0.035} fill="#E8283C" />)}<circle cx={hx + inx * s * 0.04} cy={hy - s * 0.27} r={s * 0.025} fill="#F2C230" /></g>;
      case 'microphone': return <g><line x1={hx} y1={hy + s * 0.05} x2={hx + inx * s * 0.02} y2={hy - s * 0.12} stroke="#222" strokeWidth={s * 0.035} strokeLinecap="round" /><circle cx={hx + inx * s * 0.02} cy={hy - s * 0.15} r={s * 0.045} fill="#888" stroke={INK} strokeWidth={ow * 0.4} /></g>;
      case 'ball': return <circle cx={hx + inx * s * 0.12} cy={hy - s * 0.1} r={s * 0.13} fill="#E8742C" stroke={INK} strokeWidth={ow * 0.5} />;
      case 'pencil': return <line x1={hx - s * 0.02} y1={hy + s * 0.05} x2={hx + inx * s * 0.08} y2={hy - s * 0.12} stroke="#F2C230" strokeWidth={s * 0.025} strokeLinecap="round" />;
      case 'spoon': return <g><line x1={hx} y1={hy + s * 0.04} x2={hx + inx * s * 0.06} y2={hy - s * 0.14} stroke="#C8CDD4" strokeWidth={s * 0.02} strokeLinecap="round" /><ellipse cx={hx + inx * s * 0.07} cy={hy - s * 0.17} rx={s * 0.03} ry={s * 0.045} fill="#C8CDD4" /></g>;
      case 'broom': return <g><line x1={hx - side * s * 0.05} y1={hy - s * 0.35} x2={hx + side * s * 0.1} y2={hy + s * 0.6} stroke="#8B5A2B" strokeWidth={s * 0.03} /><path d={`M${hx + side * s * 0.02},${hy + s * 0.55} l${side * s * 0.22},${s * 0.35} l${-side * s * 0.25},${s * 0.05}Z`} fill="#D9B860" stroke={INK} strokeWidth={ow * 0.4} /></g>;
    }
    return null;
  };
  const ik = (sx: number, sy: number, tx: number, ty: number, side: 1 | -1) => {
    const L = H * 0.35, dx = tx - sx, dy = ty - sy, d = Math.min(Math.hypot(dx, dy), 2 * L - 0.001) || 1;
    const mx = sx + (dx / Math.hypot(dx, dy || 0.001)) * d / 2, my = sy + (dy / Math.hypot(dx || 0.001, dy)) * d / 2;
    const hgt = Math.sqrt(Math.max(0, L * L - (d / 2) * (d / 2)));
    let nx = -dy / (Math.hypot(dx, dy) || 1), ny = dx / (Math.hypot(dx, dy) || 1);
    if (nx * side + ny * 0.6 < 0) { nx = -nx; ny = -ny; }   // siko palabas at pababa
    const ex = mx + nx * hgt, ey = my + ny * hgt;
    const far = Math.hypot(dx, dy) > 2 * L;
    return {ex, ey, hx: far ? sx + (dx / Math.hypot(dx, dy)) * 2 * L : tx, hy: far ? sy + (dy / Math.hypot(dx, dy)) * 2 * L : ty};
  };

  const arm = (side: 1 | -1, ang0: number) => {
    const sx = side * bodyW * 0.42, sy = top + H * 0.12;
    let ex: number, ey: number, hx: number, hy: number;
    const tg = target(side);
    const ang = extraAng(side) ?? (side === 1 && p.hold === 'bag' ? -8 : ang0);
    const raised = !tg && Math.abs(ang) > 150;
    const chin = !tg && ((pose === 'sitThink' && side === 1) || (pose === 'sitEat' && side === 1 && Math.abs(ang) > 100));
    if (tg) {
      ({ex, ey, hx, hy} = ik(sx, sy, tg.x, tg.y, side));
    } else if (raised) {
      // pataas at palabas, para hindi matakpan ng ulo
      const k = Math.min(1, (Math.abs(ang) - 150) / 25);
      ex = sx + side * H * 0.3; ey = sy - H * 0.25 * k;
      hx = ex + side * H * 0.08; hy = ey - H * 0.55 * k;
      hx += Math.sin(frame / 3) * H * 0.02 * (pose === 'wave' ? 1 : 0);
    } else if (chin) {
      // kamay sa baba (nag-iisip) o sa bibig (kumakain)
      const k = pose === 'sitEat' ? Math.min(1, (Math.abs(ang) - 100) / 30) : 1;
      ex = sx + side * H * 0.22; ey = sy + H * 0.28;
      hx = interpolate(k, [0, 1], [ex, side * H * 0.12]); hy = interpolate(k, [0, 1], [ey + H * 0.2, H * 0.32]);
    } else {
      const a = (ang * Math.PI) / 180, L = H * 0.35;
      ex = sx + Math.sin(a) * L; ey = sy + Math.cos(a) * L;
      const a2 = a + side * 0.25;
      hx = ex + Math.sin(a2) * L; hy = ey + Math.cos(a2) * L;
    }
    const holding = side === 1 && !!p.hold;
    return (
      <g key={side}>
        {holding && p.hold !== 'phone' && holdItem(hx, hy, side)}
        <polyline points={`${sx},${sy} ${ex},${ey} ${hx},${hy}`} fill="none" stroke={INK} strokeWidth={H * 0.045} strokeLinecap="round" strokeLinejoin="round" />
        {holding && p.hold === 'phone' && holdItem(hx, hy, side)}
        {hand(hx, hy, side, ex, ey)}
        {chin && pose === 'sitEat' && <path d={`M${hx},${hy} l${-side * H * 0.12},${-H * 0.02}`} stroke="#9AA0AA" strokeWidth={H * 0.02} strokeLinecap="round" />}
      </g>
    );
  };
  const front = (a: number, side: 1 | -1) => { const tg = target(side); if (tg) return tg.front; const ea = extraAng(side); return Math.abs(ea ?? a) > 150 || ((pose === 'sitThink' || pose === 'sitEat') && side === 1 && Math.abs(a) > 100); };

  const eyes = () => {
    const ex = H * 0.14, ey = -H * 0.02, r = H * 0.035;
    const e = p.expression;
    return [-1, 1].map((s) => {
      const cx = fx + s * ex;
      if (e === 'happy' || e === 'crying')
        return <path key={s} d={`M${cx - r * 1.4},${ey + r} Q${cx},${ey - r * 1.6} ${cx + r * 1.4},${ey + r}`} fill="none" stroke={INK} strokeWidth={H * 0.025} strokeLinecap="round" />;
      if (st.eye === 'anime' && e !== 'smug') {
        const ar = r * 2.1, h = ar * 1.25 * blink;
        return (
          <g key={s}>
            <ellipse cx={cx} cy={ey} rx={ar} ry={h} fill={INK} />
            <ellipse cx={cx} cy={ey + h * 0.25} rx={ar * 0.75} ry={h * 0.6} fill="#7A4BD1" />
            {blink > 0.5 && <><circle cx={cx + ar * 0.35} cy={ey - h * 0.4} r={ar * 0.32} fill="#fff" /><circle cx={cx - ar * 0.35} cy={ey + h * 0.45} r={ar * 0.14} fill="#fff" /></>}
          </g>
        );
      }
      if (st.eye === 'button' && e !== 'shocked' && e !== 'smug') {
        return <g key={s}><circle cx={cx} cy={ey} r={r * 1.1 * Math.max(blink, 0.15)} fill={INK} />{blink > 0.5 && <circle cx={cx + r * 0.35} cy={ey - r * 0.35} r={r * 0.3} fill="#fff" />}</g>;
      }
      const ry = (e === 'smug' ? r * 0.55 : e === 'shocked' ? r * 1.5 : r * 1.15) * blink;
      const rx = e === 'shocked' ? r * 1.5 : r;
      return (
        <g key={s}>
          {e === 'shocked' && <ellipse cx={cx} cy={ey} rx={rx} ry={ry} fill="#fff" stroke={INK} strokeWidth={H * 0.012} />}
          <ellipse cx={cx} cy={ey + (e === 'sad' ? r * 0.4 : 0)} rx={e === 'shocked' ? r * 0.6 : rx} ry={e === 'shocked' ? r * 0.6 * blink : ry} fill={INK} />
          {blink > 0.5 && <circle cx={cx + r * 0.35} cy={ey - r * 0.4} r={H * 0.012} fill="#fff" />}
        </g>
      );
    });
  };

  const brows = () => {
    const e = p.expression, y = -H * 0.13, w = H * 0.07;
    const tiltIn = e === 'sad' || e === 'worried' || e === 'crying' ? -1 : e === 'angry' ? 1 : 0;
    return [-1, 1].map((s) => {
      const cx = fx + s * H * 0.14;
      const raise = e === 'happy' || e === 'shocked' ? -H * 0.03 : e === 'smug' && s === 1 ? -H * 0.035 : 0;
      const inner = cx - s * w, outer = cx + s * w;
      return <line key={s} x1={inner} y1={y + raise + tiltIn * H * 0.025} x2={outer} y2={y + raise - tiltIn * H * 0.02} stroke={INK} strokeWidth={H * 0.032} strokeLinecap="round" />;
    });
  };

  const mouth = () => {
    const e = p.expression, cx = fx, cy = H * 0.17, w = H * 0.09, sw = H * 0.022;
    if (mouthOpen || e === 'shocked') return <ellipse cx={cx} cy={cy} rx={w * 0.6} ry={w * 0.55} fill="#5A0F14" stroke={INK} strokeWidth={sw * 0.6} />;
    switch (e) {
      case 'happy': return <path d={`M${cx - w},${cy - w * 0.2} Q${cx},${cy + w * 1.3} ${cx + w},${cy - w * 0.2} Z`} fill="#5A0F14" stroke={INK} strokeWidth={sw * 0.6} />;
      case 'smug': return <path d={`M${cx - w},${cy} Q${cx},${cy + w * 0.5} ${cx + w * 1.1},${cy - w * 0.4}`} fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
      case 'sad': return <path d={`M${cx - w * 0.7},${cy + w * 0.3} Q${cx},${cy - w * 0.5} ${cx + w * 0.7},${cy + w * 0.3}`} fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
      case 'crying': return <path d={`M${cx - w * 0.8},${cy + w * 0.4} Q${cx},${cy - w * 0.7} ${cx + w * 0.8},${cy + w * 0.4} Z`} fill="#5A0F14" stroke={INK} strokeWidth={sw * 0.6} />;
      case 'worried': return <path d={`M${cx - w * 0.7},${cy} q${w * 0.35},-${w * 0.25} ${w * 0.7},0 t${w * 0.7},0`} fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
      case 'angry': return <rect x={cx - w * 0.7} y={cy - w * 0.2} width={w * 1.4} height={w * 0.4} rx={w * 0.1} fill="#fff" stroke={INK} strokeWidth={sw * 0.6} />;
      default: return <line x1={cx - w * 0.5} y1={cy} x2={cx + w * 0.5} y2={cy} stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
    }
  };

  const hair = () => {
    const r = H / 2;
    const cap = `M${-r * 0.97},${-r * 0.3} A${r * 1.02},${r * 1.02} 0 0 1 ${r * 0.97},${-r * 0.3}`;
    switch (p.hair) {
      case 'bun': return <g><circle cx={0} cy={-r * 1.05} r={r * 0.3} fill={hairC} stroke={INK} strokeWidth={ow} /><path d={`${cap} Q${r * 0.2},${-r * 0.62} ${-r * 0.97},${-r * 0.3}Z`} fill={hairC} /></g>;
      case 'bob': return <path d={`${cap} L${r * 1.05},${r * 0.35} L${r * 0.85},${r * 0.35} Q${r * 0.5},${-r * 0.5} ${-r * 0.3},${-r * 0.45} L${-r * 0.85},${r * 0.35} L${-r * 1.05},${r * 0.35}Z`} fill={hairC} />;
      case 'sidePart': case 'oldSide': return <path d={`${cap} L${r * 1.02},${r * 0.1} Q${r * 0.6},${-r * 0.2} ${r * 0.3},${r * 0.35} Q${0},${-r * 0.55} ${-r * 0.95},${-r * 0.2}Z`} fill={hairC} />;
      case 'spiky': return <g><path d={`${cap} Q0,${-r * 0.6} ${-r * 0.97},${-r * 0.3}Z`} fill={hairC} />{[-0.35, 0, 0.35].map((k, i) => <path key={i} d={`M${r * (k - 0.18)},${-r * 0.92} L${r * k},${-r * (1.35 + (i === 1 ? 0.15 : 0))} L${r * (k + 0.18)},${-r * 0.92}Z`} fill={hairC} stroke={INK} strokeWidth={ow * 0.7} strokeLinejoin="round" />)}</g>;
      case 'buzz': return <path d={`${cap} Q0,${-r * 0.75} ${-r * 0.97},${-r * 0.3}Z`} fill={hairC} opacity={0.85} />;
      case 'braids': case 'ponytail': return <g>{(p.hair === 'braids' ? [-1, 1] : [1]).map((sd) => <g key={sd}>{[0, 1, 2, 3].map((k) => <ellipse key={k} cx={sd * r * (p.hair === 'braids' ? 0.95 : 0.9)} cy={-r * 0.1 + k * r * 0.22} rx={r * 0.11} ry={r * 0.13} fill={hairC} stroke={INK} strokeWidth={ow * 0.5} />)}<circle cx={sd * r * 0.95} cy={-r * 0.1 + 4 * r * 0.22} r={r * 0.06} fill="#E8283C" /></g>)}<path d={`${cap} Q0,${-r * 0.45} ${-r * 0.97},${-r * 0.3}Z`} fill={hairC} /></g>;
      case 'curly': return <g>{Array.from({length: 11}).map((_, i) => { const a = Math.PI * (1.05 + (i / 10) * 0.9); return <circle key={i} cx={Math.cos(a) * r * 0.92} cy={Math.sin(a) * r * 0.92} r={r * 0.24} fill={hairC} stroke={INK} strokeWidth={ow * 0.5} />; })}</g>;
      case 'afro': return <g><circle cx={0} cy={-r * 0.35} r={r * 1.35} fill={hairC} stroke={INK} strokeWidth={ow} /><circle cx={0} cy={r * 0.1} r={r * 0.85} fill={FACE} /></g>;
      case 'wavy': case 'sideSwept': case 'halfUp': case 'hime': case 'curlyLong':
      case 'long': return <g><path d={`M${-r * 1.02},${-r * 0.2} L${-r * 1.12},${r * 1.6} L${-r * 0.7},${r * 1.6} L${-r * 0.8},${r * 0.1}Z M${r * 1.02},${-r * 0.2} L${r * 1.12},${r * 1.6} L${r * 0.7},${r * 1.6} L${r * 0.8},${r * 0.1}Z`} fill={hairC} stroke={INK} strokeWidth={ow * 0.6} /><path d={`${cap} Q0,${-r * 0.45} ${-r * 0.97},${-r * 0.3}Z`} fill={hairC} /></g>;
      case 'pigtails': return <g>{[-1, 1].map((sd) => <circle key={sd} cx={sd * r * 1.15} cy={-r * 0.5} r={r * 0.32} fill={hairC} stroke={INK} strokeWidth={ow * 0.6} />)}<path d={`${cap} Q0,${-r * 0.5} ${-r * 0.97},${-r * 0.3}Z`} fill={hairC} /></g>;
      case 'pixie': case 'undercut': case 'fade': case 'crewCut': case 'wavyMen': return <path d={`${cap} Q0,${-r * 0.5} ${-r * 0.97},${-r * 0.3}Z`} fill={hairC} />;
      case 'quiff': case 'slickBack': case 'manBun': return <g><path d={`${cap} Q0,${-r * 0.65} ${-r * 0.97},${-r * 0.3}Z`} fill={hairC} /><path d={`M${-r * 0.5},${-r * 0.85} Q0,${-r * 1.35} ${r * 0.55},${-r * 0.9}`} fill={hairC} stroke={INK} strokeWidth={ow * 0.6} /></g>;
      case 'mohawk': return <g>{[-0.3, 0, 0.3].map((k, i) => <path key={i} d={`M${r * (k - 0.15)},${-r * 0.92} L${r * k},${-r * 1.45} L${r * (k + 0.15)},${-r * 0.92}Z`} fill={hairC} stroke={INK} strokeWidth={ow * 0.6} />)}</g>;
      case 'bald': return <ellipse cx={-r * 0.3} cy={-r * 0.6} rx={r * 0.18} ry={r * 0.1} fill="#fff" opacity={0.35} />;
      case 'bowl': return <path d={`M${-r * 1.03},${-r * 0.05} A${r * 1.03},${r * 1.03} 0 0 1 ${r * 1.03},${-r * 0.05} L${-r * 1.03},${-r * 0.05}Z`} fill={hairC} stroke={INK} strokeWidth={ow * 0.6} />;
      case 'topknot': return <g><circle cx={0} cy={-r * 1.1} r={r * 0.2} fill={hairC} stroke={INK} strokeWidth={ow * 0.6} /><path d={`${cap} Q0,${-r * 0.65} ${-r * 0.97},${-r * 0.3}Z`} fill={hairC} /></g>;
      case 'curtains': return <path d={`${cap} L${r * 0.97},${r * 0.05} Q${r * 0.4},${-r * 0.25} 0,${-r * 0.55} Q${-r * 0.4},${-r * 0.25} ${-r * 0.97},${r * 0.05}Z`} fill={hairC} />;
      case 'messy': return <path d={`${cap} L${r * 0.8},${-r * 0.3} L${r * 0.5},${-r * 0.55} L${r * 0.2},${-r * 0.35} L${-r * 0.2},${-r * 0.6} L${-r * 0.5},${-r * 0.35} L${-r * 0.85},${-r * 0.4}Z`} fill={hairC} />;
      default: return <path d={`${cap} Q0,${-r * 0.65} ${-r * 0.97},${-r * 0.3}Z`} fill={hairC} />;
    }
  };

  const drop = (x: number, y0: number, c: string, k: string) => {
    const t = (frame % 40);
    return <path key={k} d={`M${x},${y0 + t * 1.2 - H * 0.04} q${H * 0.03},${H * 0.05} 0,${H * 0.07} q-${H * 0.03},-${H * 0.02} 0,-${H * 0.07}Z`} fill={c} stroke={INK} strokeWidth={H * 0.008} opacity={t > 25 ? interpolate(t, [25, 40], [1, 0]) : 1} />;
  };

  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <defs><filter id={'ds' + seed} x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx={H * 0.03} dy={H * 0.04} stdDeviation={H * 0.03} floodOpacity={0.35} /></filter></defs>
      {st.shadowUnderChar && <ellipse cx={p.x} cy={p.y + H * 0.45 + H * 1.1 + (sitting ? H * 0.48 : H * 0.86)} rx={H * 0.55} ry={H * 0.09} fill="#000" opacity={0.25} />}
      <g transform={`translate(${p.x},${p.y}) scale(${pop}) rotate(${lean})`} filter={st.outlineK === 0 ? `url(#ds${seed})` : undefined}>
        {/* binti */}
        <g transform={`translate(0,${bodyY})`}>
          {[-1, 1].map((s) => (
            <g key={s}>
              {sitting ? (
                <polyline points={`${s * bodyW * 0.22},${top + bodyH * 0.9} ${s * bodyW * 0.3},${top + bodyH + H * 0.08} ${s * bodyW * 0.26},${top + bodyH + legL}`} fill="none" stroke={INK} strokeWidth={H * 0.05} strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <line x1={s * bodyW * 0.2} y1={top + bodyH * 0.9} x2={s * bodyW * 0.2} y2={top + bodyH + legL} stroke={INK} strokeWidth={H * 0.05} strokeLinecap="round" />
              )}
              <ellipse cx={s * bodyW * (sitting ? 0.26 : 0.2) + s * H * 0.05} cy={top + bodyH + legL + H * 0.02} rx={H * 0.11} ry={H * 0.045} fill={INK} />
            </g>
          ))}
          {/* katawan */}
          <rect x={-bodyW / 2} y={top} width={bodyW} height={bodyH} rx={H * 0.15} fill={fill} stroke={INK} strokeWidth={ow} />
          {o.extra === 'polka' && Array.from({length: 20}).map((_, i) => (
            <circle key={i} cx={-bodyW / 2 + H * 0.1 + (i % 4) * bodyW * 0.2 + (Math.floor(i / 4) % 2) * bodyW * 0.1} cy={top + H * 0.1 + Math.floor(i / 4) * bodyH * 0.2} r={H * 0.02} fill="#F2C14E" />
          ))}
          {o.extra === 'coat' && <g><path d={`M${-bodyW * 0.12},${top} L0,${top + H * 0.3} L${bodyW * 0.12},${top}`} fill="#1F5FBF" stroke={INK} strokeWidth={ow * 0.5} />{[0.45, 0.65, 0.85].map((k) => <circle key={k} cx={-bodyW * 0.15} cy={top + bodyH * k} r={H * 0.02} fill="none" stroke={INK} strokeWidth={ow * 0.4} />)}</g>}
          {(o.extra === 'belt' || o.extra === 'polka') && <rect x={-bodyW / 2} y={top + bodyH * 0.5} width={bodyW} height={H * 0.05} fill={o.extra === 'belt' ? '#E2B33C' : INK} />}
          {o.extra === 'buttons' && [0.3, 0.5, 0.7].map((k) => <circle key={k} cx={0} cy={top + bodyH * k} r={H * 0.022} fill="#444" />)}
          {o.extra === 'apron' && <rect x={-bodyW * 0.3} y={top + bodyH * 0.25} width={bodyW * 0.6} height={bodyH * 0.7} rx={H * 0.04} fill="#fff" stroke={INK} strokeWidth={ow * 0.5} />}
          {(o.extra === 'uniform' || o.extra === 'uniformG') && <g>
            {/* pantalon/palda */}
            {o.extra === 'uniform' ? <rect x={-bodyW / 2} y={top + bodyH * 0.62} width={bodyW} height={bodyH * 0.38} rx={H * 0.1} fill="#2A2420" stroke={INK} strokeWidth={ow} />
              : <path d={`M${-bodyW / 2},${top + bodyH * 0.6} L${-bodyW * 0.62},${top + bodyH * 1.05} L${bodyW * 0.62},${top + bodyH * 1.05} L${bodyW / 2},${top + bodyH * 0.6}Z`} fill="#1E3A6E" stroke={INK} strokeWidth={ow} />}
            <rect x={-bodyW / 2} y={top + bodyH * 0.6} width={bodyW} height={H * 0.05} fill="#1B1B1B" /><rect x={-H * 0.05} y={top + bodyH * 0.595} width={H * 0.1} height={H * 0.06} fill="#C9A227" stroke={INK} strokeWidth={ow * 0.3} />
            {/* kwelyo */}
            <path d={`M${-bodyW * 0.28},${top} L${-bodyW * 0.08},${top + H * 0.2} L0,${top + H * 0.08} L${bodyW * 0.08},${top + H * 0.2} L${bodyW * 0.28},${top}`} fill="#fff" stroke={INK} strokeWidth={ow * 0.6} strokeLinejoin="round" />
            {o.extra === 'uniformG' && <path d={`M${-bodyW * 0.08},${top + H * 0.18} l${bodyW * 0.08},${H * 0.12} l${bodyW * 0.08},-${H * 0.12}Z`} fill="#C8202A" />}
            {/* patch */}
            {/* badge: laging ang naka-embed na larawan (brand lock) */}
            <g><clipPath id={'bc' + seed}><circle cx={bodyW * 0.27} cy={top + bodyH * 0.25} r={H * 0.075} /></clipPath>
              <image href={BRAND_BADGE} x={bodyW * 0.27 - H * 0.075} y={top + bodyH * 0.25 - H * 0.075} width={H * 0.15} height={H * 0.15} clipPath={`url(#bc${seed})`} />
              <circle cx={bodyW * 0.27} cy={top + bodyH * 0.25} r={H * 0.075} fill="none" stroke="#fff" strokeWidth={H * 0.012} /></g>
            {/* ID lace + card */}
            <path d={`M${-bodyW * 0.22},${top + H * 0.02} L${-bodyW * 0.05},${top + bodyH * 0.33} M${bodyW * 0.2},${top + H * 0.02} L${-bodyW * 0.03},${top + bodyH * 0.33}`} stroke="#C8202A" strokeWidth={H * 0.022} fill="none" />
            <g transform={`translate(${-bodyW * 0.04},${top + bodyH * 0.33}) rotate(${Math.sin(f / 15) * 3})`}>
              <rect x={-H * 0.09} y={0} width={H * 0.18} height={H * 0.24} rx={H * 0.015} fill="#fff" stroke="#C8202A" strokeWidth={H * 0.012} />
              <rect x={-H * 0.09} y={0} width={H * 0.18} height={H * 0.04} fill="#C8202A" />
              <image href={BRAND_BADGE} x={-H * 0.045} y={H * 0.05} width={H * 0.09} height={H * 0.09} />
              <text x={0} y={H * 0.185} fontSize={H * 0.035} fontWeight={800} textAnchor="middle" fill="#111" fontFamily="Arial">{(p.idName ?? '').toUpperCase()}</text>
              {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={-H * 0.06 + k * H * 0.025} y={H * 0.2} width={H * 0.012} height={H * 0.025} fill="#111" />)}
            </g>
          </g>}
          {o.extra === 'pe' && <path d={`M${-bodyW / 2},${top + bodyH * 0.25} L${bodyW / 2},${top + bodyH * 0.25}`} stroke="#fff" strokeWidth={H * 0.04} />}
          {p.medal && <g><path d={`M${-bodyW * 0.2},${top} L0,${top + H * 0.35} L${bodyW * 0.2},${top}`} fill="none" stroke="#C8202A" strokeWidth={H * 0.04} /><circle cx={0} cy={top + H * 0.4} r={H * 0.07} fill="#F2C230" stroke={INK} strokeWidth={ow * 0.5} /></g>}
          {!front(armL, -1) && arm(-1, armL)}{!front(armR, 1) && arm(1, armR)}
        </g>
        {/* ulo */}
        <g transform={`translate(${sleepTilt * H * 0.15},${headY + bodyY - (st.headK - 1) * H * 0.4 + sleepTilt * H * 0.7}) rotate(${tilt + sleepTilt * 32}) scale(${st.headK})`}>
          {dir !== 0 && <circle cx={-dir * H * 0.48} cy={H * 0.04} r={H * 0.08} fill={EAR} stroke={INK} strokeWidth={ow * 0.6} />}
          <circle cx={0} cy={0} r={H / 2} fill={FACE} stroke={INK} strokeWidth={ow} />
          {hair()}
          <circle cx={0} cy={0} r={H / 2} fill="none" stroke={INK} strokeWidth={ow} />
          {st.blush && [-1, 1].map((s) => <ellipse key={'b' + s} cx={fx + s * H * 0.27} cy={H * 0.1} rx={H * 0.07} ry={H * 0.04} fill="#FF8FA3" opacity={0.55} />)}
          {p.headband && <path d={`M${-H * 0.49},${-H * 0.2} Q0,${-H * 0.33} ${H * 0.49},${-H * 0.2}`} stroke={p.headband} strokeWidth={H * 0.07} fill="none" />}
          {brows()}{eyes()}{mouth()}
          {p.facial && (() => { const fy = H * 0.12, w = H * 0.13; const fc = p.hairColor ?? INK; switch (p.facial) {
            case 'moustache': return <path d={`M${fx - w},${fy + H * 0.02} Q${fx - w * 0.5},${fy - H * 0.04} ${fx},${fy} Q${fx + w * 0.5},${fy - H * 0.04} ${fx + w},${fy + H * 0.02} Q${fx},${fy + H * 0.02} ${fx - w},${fy + H * 0.02}Z`} fill={fc} />;
            case 'thickMoustache': return <path d={`M${fx - w * 1.2},${fy + H * 0.05} Q${fx - w * 0.6},${fy - H * 0.06} ${fx},${fy - H * 0.01} Q${fx + w * 0.6},${fy - H * 0.06} ${fx + w * 1.2},${fy + H * 0.05} Q${fx},${fy + H * 0.03} ${fx - w * 1.2},${fy + H * 0.05}Z`} fill={fc} />;
            case 'pencilMoustache': return <line x1={fx - w * 0.8} y1={fy} x2={fx + w * 0.8} y2={fy} stroke={fc} strokeWidth={H * 0.012} strokeLinecap="round" />;
            case 'goatee': return <path d={`M${fx - H * 0.05},${H * 0.24} Q${fx},${H * 0.34} ${fx + H * 0.05},${H * 0.24}Z`} fill={fc} />;
            case 'stubble': return <ellipse cx={fx} cy={H * 0.22} rx={H * 0.3} ry={H * 0.15} fill={fc} opacity={0.15} />;
            default: return <path d={`M${fx - H * 0.4},${H * 0.05} Q${fx - H * 0.35},${H * 0.42} ${fx},${H * 0.44} Q${fx + H * 0.35},${H * 0.42} ${fx + H * 0.4},${H * 0.05} Q${fx + H * 0.2},${H * 0.28} ${fx},${H * 0.26} Q${fx - H * 0.2},${H * 0.28} ${fx - H * 0.4},${H * 0.05}Z`} fill={fc} opacity={p.facial === 'fullBeard' ? 1 : 0.85} />;
          } })()}
          {p.glasses && [-1, 1].map((s) => <circle key={s} cx={fx + s * H * 0.14} cy={-H * 0.02} r={H * 0.075} fill="none" stroke={INK} strokeWidth={H * 0.012} />)}
          {p.glasses && <line x1={fx - H * 0.065} y1={-H * 0.02} x2={fx + H * 0.065} y2={-H * 0.02} stroke={INK} strokeWidth={H * 0.012} />}
          {p.gradCap && <g><path d={`M${-H * 0.55},${-H * 0.42} L0,${-H * 0.6} L${H * 0.55},${-H * 0.42} L0,${-H * 0.26}Z`} fill="#1E2A5A" stroke={INK} strokeWidth={ow * 0.6} /><line x1={H * 0.4} y1={-H * 0.45} x2={H * 0.45} y2={-H * 0.2} stroke="#E2B33C" strokeWidth={H * 0.015} /></g>}
          {null}
          {sleepTilt > 0 && [0, 1, 2].map((k) => { const t = (frame + k * 15) % 45; return <text key={'z' + k} x={H * 0.45 + t * H * 0.006} y={-H * 0.5 - t * H * 0.012} fontSize={H * (0.12 + k * 0.04)} fontWeight={800} fill={INK} opacity={t < 35 ? 1 : (45 - t) / 10} fontFamily="Montserrat, sans-serif">z</text>; })}
          {(p.sweat || p.expression === 'worried') && drop(fx + H * 0.33, -H * 0.2, TEAR, 's')}
          {(p.tears || p.expression === 'crying') && [-1, 1].map((s) => drop(fx + s * H * 0.16, H * 0.05, TEAR, 't' + s))}
        </g>
        <g transform={`translate(0,${bodyY})`}>{front(armL, -1) && arm(-1, armL)}{front(armR, 1) && arm(1, armR)}</g>
      </g>
    </svg>
  );
};
