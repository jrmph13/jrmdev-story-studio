// 2D furniture na naka-layer sa character para mukhang nakaupo talaga o nasa likod ng mesa.
// SeatBack: nasa LIKOD ng character (sandalan ng upuan). FrontProp: nasa HARAP (mesa, desk, counter).
// Lahat ay relatibo sa head center (x,y) at head size H para laging tugma sa character.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {StyleCtx} from '../styles';
import {brandBadgeUrl} from '../brand';
import {assertBrand} from '../guard';

export type SeatType = 'chair' | 'schoolChair' | 'bench' | 'sofa' | 'stool' | 'monobloc';
export type FrontType = 'schoolDesk' | 'desk' | 'teacherDesk' | 'table' | 'dinnerTable' | 'counter' | 'podium' | 'bars' | 'bed';
export type TableItem = 'plate' | 'rice' | 'food' | 'cup' | 'book' | 'notebook' | 'paper' | 'pencil' | 'laptop' | 'phone' | 'bag' | 'lamp' | 'apple' | 'candle';

const WOOD = '#A86B3C', WOOD_D = '#7A4A26', METAL = '#8A90A0', MONO = '#E8E8E8';

// Taas ng balakang (hip) kapag nakaupo, relatibo sa head center
export const SIT_HIP = (H: number) => H * 0.45 + H * 1.1 * 0.92;

export const SeatBack: React.FC<{type: SeatType; x: number; y: number; H: number}> = ({type, x, y, H}) => {
  const st = React.useContext(StyleCtx);
  const ow = Math.max(H * st.outlineK, H * 0.012), ink = st.ink;
  const hip = y + SIT_HIP(H);
  const floor = hip + H * 0.5;
  const wood = type === 'monobloc' ? MONO : type === 'sofa' ? '#7B4B3A' : WOOD;
  if (type === 'bench' || type === 'stool') {
    return <g>{type === 'bench' && <rect x={x - H * 1.6} y={hip - H * 0.02} width={H * 3.2} height={H * 0.1} rx={H * 0.02} fill={wood} stroke={ink} strokeWidth={ow} />}</g>;
  }
  if (type === 'sofa') {
    return (
      <g>
        <rect x={x - H * 1.5} y={hip - H * 1.1} width={H * 3} height={H * 1.2} rx={H * 0.2} fill={wood} stroke={ink} strokeWidth={ow} />
        <rect x={x - H * 1.65} y={hip - H * 0.4} width={H * 0.35} height={H * 0.9} rx={H * 0.12} fill={wood} stroke={ink} strokeWidth={ow} />
        <rect x={x + H * 1.3} y={hip - H * 0.4} width={H * 0.35} height={H * 0.9} rx={H * 0.12} fill={wood} stroke={ink} strokeWidth={ow} />
      </g>
    );
  }
  const bw = H * (type === 'schoolChair' ? 0.95 : 1.0);
  return (
    <g>
      {/* likod na paa */}
      {[-1, 1].map((s) => <rect key={s} x={x + s * bw * 0.42 - H * 0.03} y={hip} width={H * 0.06} height={floor - hip} fill={type === 'schoolChair' ? METAL : WOOD_D} stroke={ink} strokeWidth={ow * 0.6} />)}
      {/* poste ng sandalan */}
      {[-1, 1].map((s) => <rect key={'p' + s} x={x + s * bw * 0.42 - H * 0.035} y={hip - H * 1.05} width={H * 0.07} height={H * 1.05} fill={type === 'schoolChair' ? METAL : wood} stroke={ink} strokeWidth={ow * 0.6} />)}
      {/* sandalan */}
      <rect x={x - bw / 2} y={hip - H * 1.1} width={bw} height={H * (type === 'monobloc' ? 0.8 : 0.45)} rx={H * (type === 'monobloc' ? 0.25 : 0.06)} fill={wood} stroke={ink} strokeWidth={ow} />
      {type !== 'monobloc' && <line x1={x - bw * 0.4} y1={hip - H * 0.95} x2={x + bw * 0.4} y2={hip - H * 0.95} stroke={WOOD_D} strokeWidth={H * 0.015} opacity={0.5} />}
      {/* upuan */}
      <rect x={x - bw * 0.55} y={hip - H * 0.04} width={bw * 1.1} height={H * 0.1} rx={H * 0.03} fill={wood} stroke={ink} strokeWidth={ow} />
    </g>
  );
};

const ItemSVG: React.FC<{t: TableItem; x: number; y: number; H: number; ink: string; ow: number; i: number}> = ({t, x, y, H, ink, ow, i}) => {
  assertBrand('props2d', 0xc500d59a);
  const f = useCurrentFrame();
  const steam = (dx: number) => [0, 1, 2].map((k) => (
    <path key={k} d={`M${x + dx + (k - 1) * H * 0.06},${y - H * 0.12 - ((f * 0.6 + k * 10) % 30) * H * 0.006} q${H * 0.03},-${H * 0.05} 0,-${H * 0.1} q-${H * 0.03},-${H * 0.05} 0,-${H * 0.1}`} fill="none" stroke="#fff" strokeWidth={H * 0.012} opacity={0.5 - ((f * 0.6 + k * 10) % 30) / 70} strokeLinecap="round" />
  ));
  switch (t) {
    case 'plate': case 'rice': case 'food':
      return <g><ellipse cx={x} cy={y} rx={H * 0.32} ry={H * 0.07} fill="#FAFAFA" stroke={ink} strokeWidth={ow * 0.6} />
        {t !== 'plate' && <path d={`M${x - H * 0.2},${y - H * 0.01} q${H * 0.2},-${H * 0.22} ${H * 0.4},0Z`} fill={t === 'rice' ? '#FFFDF4' : '#B5542E'} stroke={ink} strokeWidth={ow * 0.5} />}
        {t === 'food' && <circle cx={x + H * 0.05} cy={y - H * 0.08} r={H * 0.04} fill="#6FA83A" />}
        {t !== 'plate' && steam(0)}</g>;
    case 'cup': return <g><rect x={x - H * 0.08} y={y - H * 0.2} width={H * 0.16} height={H * 0.2} rx={H * 0.03} fill="#F4F4F2" stroke={ink} strokeWidth={ow * 0.6} /><path d={`M${x + H * 0.08},${y - H * 0.15} q${H * 0.08},0 0,${H * 0.1}`} fill="none" stroke={ink} strokeWidth={ow * 0.6} /><image href={brandBadgeUrl()} x={x - H * 0.055} y={y - H * 0.155} width={H * 0.11} height={H * 0.11} />{steam(0)}</g>;
    case 'book': return <g><rect x={x - H * 0.25} y={y - H * 0.1} width={H * 0.5} height={H * 0.1} fill={['#8E2C2C', '#2C4A8E', '#2E7D4F'][i % 3]} stroke={ink} strokeWidth={ow * 0.6} /><rect x={x - H * 0.22} y={y - H * 0.18} width={H * 0.44} height={H * 0.08} fill={['#C9A227', '#5B3A7A', '#B5651D'][i % 3]} stroke={ink} strokeWidth={ow * 0.6} /></g>;
    case 'notebook': case 'paper':
      return <g><path d={`M${x - H * 0.3},${y} L${x - H * 0.22},${y - H * 0.08} L${x + H * 0.3},${y - H * 0.08} L${x + H * 0.24},${y}Z`} fill={t === 'paper' ? '#fff' : '#F7F1DC'} stroke={ink} strokeWidth={ow * 0.5} />
        {[0, 1, 2].map((k) => <line key={k} x1={x - H * 0.18} y1={y - H * 0.02 - k * H * 0.02} x2={x + H * 0.2} y2={y - H * 0.02 - k * H * 0.02} stroke="#7FA7D9" strokeWidth={H * 0.006} />)}</g>;
    case 'pencil': return <g transform={`rotate(-15 ${x} ${y})`}><rect x={x - H * 0.2} y={y - H * 0.03} width={H * 0.35} height={H * 0.03} fill="#F2C230" stroke={ink} strokeWidth={ow * 0.4} /><path d={`M${x + H * 0.15},${y - H * 0.03} l${H * 0.06},${H * 0.015} l-${H * 0.06},${H * 0.015}Z`} fill="#333" /></g>;
    case 'laptop': return <g><path d={`M${x - H * 0.35},${y} L${x - H * 0.28},${y - H * 0.42} L${x + H * 0.28},${y - H * 0.42} L${x + H * 0.35},${y}Z`} fill="#BFC4CC" stroke={ink} strokeWidth={ow * 0.6} /><image href={brandBadgeUrl()} x={x - H * 0.075} y={y - H * 0.295} width={H * 0.15} height={H * 0.15} /><circle cx={x} cy={y - H * 0.22} r={H * 0.075} fill="none" stroke="#fff" strokeWidth={H * 0.01} /><rect x={x - H * 0.42} y={y - H * 0.02} width={H * 0.84} height={H * 0.04} rx={H * 0.02} fill="#9CA2AB" stroke={ink} strokeWidth={ow * 0.5} /></g>;
    case 'phone': return <rect x={x - H * 0.06} y={y - H * 0.03} width={H * 0.12} height={H * 0.03} rx={H * 0.01} fill="#222" />;
    case 'bag': return <g><rect x={x - H * 0.25} y={y - H * 0.4} width={H * 0.5} height={H * 0.4} rx={H * 0.1} fill="#C0392B" stroke={ink} strokeWidth={ow * 0.6} /><rect x={x - H * 0.15} y={y - H * 0.25} width={H * 0.3} height={H * 0.12} rx={H * 0.04} fill="#A93226" stroke={ink} strokeWidth={ow * 0.4} />
      {/* logo sa bag: laging ang naka-embed na badge (brand lock) */}
      <image href={brandBadgeUrl()} x={x - H * 0.06} y={y - H * 0.25} width={H * 0.12} height={H * 0.12} /><circle cx={x} cy={y - H * 0.19} r={H * 0.06} fill="none" stroke="#fff" strokeWidth={H * 0.008} /></g>;
    case 'lamp': return <g><rect x={x - H * 0.1} y={y - H * 0.03} width={H * 0.2} height={H * 0.03} fill="#333" /><line x1={x} y1={y} x2={x + H * 0.05} y2={y - H * 0.35} stroke="#333" strokeWidth={H * 0.025} /><path d={`M${x - H * 0.08},${y - H * 0.3} l${H * 0.25},-${H * 0.08} l-${H * 0.02},${H * 0.15}Z`} fill="#F2C230" stroke={ink} strokeWidth={ow * 0.5} /></g>;
    case 'apple': return <g><circle cx={x} cy={y - H * 0.08} r={H * 0.08} fill="#D7261E" stroke={ink} strokeWidth={ow * 0.5} /><line x1={x} y1={y - H * 0.16} x2={x + H * 0.02} y2={y - H * 0.21} stroke="#5B3A1E" strokeWidth={H * 0.012} /></g>;
    case 'candle': return <g><rect x={x - H * 0.04} y={y - H * 0.25} width={H * 0.08} height={H * 0.25} fill="#FFF7E0" stroke={ink} strokeWidth={ow * 0.4} /><ellipse cx={x} cy={y - H * 0.3 + Math.sin(f / 3) * H * 0.005} rx={H * 0.025} ry={H * 0.05} fill="#FFB52E" /><circle cx={x} cy={y - H * 0.3} r={H * 0.15} fill="#FFD27A" opacity={0.18} /></g>;
  }
  return null;
};

export const FrontProp: React.FC<{type: FrontType; x: number; y: number; H: number; width?: number; items?: TableItem[]}> = ({type, x, y, H, width, items = []}) => {
  const st = React.useContext(StyleCtx);
  const ow = Math.max(H * st.outlineK, H * 0.012), ink = st.ink;
  const hip = y + SIT_HIP(H);
  const floor = hip + H * 0.5;
  // taas ng ibabaw ng mesa (sakto sa dibdib/baywang kapag nakaupo)
  const topY = type === 'counter' || type === 'podium' ? y + H * 1.05 : type === 'bed' ? hip + H * 0.1 : y + H * 1.2;
  const w = width ?? (type === 'dinnerTable' ? H * 5 : type === 'schoolDesk' ? H * 1.6 : type === 'teacherDesk' ? H * 2.6 : H * 2.4);
  const itemRow = (n: number) => items.map((it, i) => <ItemSVG key={i} t={it} H={H} ink={ink} ow={ow} i={i} x={x + (n > 1 ? (i - (n - 1) / 2) * (w / Math.max(n, 2)) * 0.8 : 0)} y={topY - H * 0.01} />);

  if (type === 'bars') {
    return <g>{Array.from({length: 13}).map((_, i) => <rect key={i} x={x - H * 3 + i * H * 0.5} y={y - H * 2} width={H * 0.07} height={H * 6} fill="#8E94A6" stroke={ink} strokeWidth={ow * 0.5} />)}<rect x={x - H * 3.2} y={y + H * 0.9} width={H * 6.4} height={H * 0.08} fill="#8E94A6" stroke={ink} strokeWidth={ow * 0.5} /></g>;
  }
  if (type === 'bed') {
    return <g><rect x={x - H * 1.6} y={topY} width={H * 3.2} height={H * 0.35} rx={H * 0.08} fill="#6E8FCB" stroke={ink} strokeWidth={ow} /><path d={`M${x - H * 1.6},${topY + H * 0.05} q${H * 1.6},-${H * 0.25} ${H * 3.2},0`} fill="none" stroke="#5A78B0" strokeWidth={H * 0.03} /><rect x={x - H * 1.65} y={topY + H * 0.35} width={H * 3.3} height={H * 0.6} fill={WOOD_D} stroke={ink} strokeWidth={ow} /></g>;
  }
  if (type === 'schoolDesk') {
    // armrest-desk ng school armchair (tablet arm) sa harap
    return (
      <g>
        <rect x={x - w / 2} y={topY} width={w} height={H * 0.09} rx={H * 0.03} fill={WOOD} stroke={ink} strokeWidth={ow} />
        <line x1={x - w / 2 + H * 0.1} y1={topY + H * 0.045} x2={x + w / 2 - H * 0.1} y2={topY + H * 0.045} stroke={WOOD_D} strokeWidth={H * 0.01} opacity={0.5} />
        {[-1, 1].map((s) => <rect key={s} x={x + s * w * 0.4 - H * 0.03} y={topY + H * 0.09} width={H * 0.06} height={floor - topY - H * 0.09} fill={METAL} stroke={ink} strokeWidth={ow * 0.6} />)}
        <rect x={x - w * 0.42} y={hip + H * 0.15} width={w * 0.84} height={H * 0.05} fill={METAL} stroke={ink} strokeWidth={ow * 0.5} />
        {itemRow(items.length)}
      </g>
    );
  }
  const panel = type === 'teacherDesk' || type === 'counter' || type === 'podium';
  const topCol = type === 'counter' ? '#DADDE2' : type === 'dinnerTable' ? '#F3F0E8' : WOOD;
  return (
    <g>
      {panel ? (
        <rect x={x - w / 2 + H * 0.05} y={topY + H * 0.1} width={w - H * 0.1} height={floor - topY + H * 0.2} fill={type === 'podium' ? WOOD_D : WOOD} stroke={ink} strokeWidth={ow} />
      ) : (
        [-1, 1].map((s) => <rect key={s} x={x + s * (w / 2 - H * 0.15) - H * 0.05} y={topY + H * 0.1} width={H * 0.1} height={floor - topY + H * 0.2} fill={WOOD_D} stroke={ink} strokeWidth={ow * 0.7} />)
      )}
      {type === 'teacherDesk' && [0.3, 0.6].map((k) => <g key={k}><rect x={x + w * 0.1} y={topY + H * 0.1 + (floor - topY) * k - H * 0.15} width={w * 0.32} height={H * 0.3} fill={WOOD_D} stroke={ink} strokeWidth={ow * 0.5} /><rect x={x + w * 0.24} y={topY + H * 0.1 + (floor - topY) * k - H * 0.02} width={w * 0.05} height={H * 0.04} fill="#C9A227" /></g>)}
      {type === 'dinnerTable' && <path d={`M${x - w / 2},${topY + H * 0.08} L${x - w / 2 - H * 0.05},${topY + H * 0.4} ${Array.from({length: 8}).map((_, i) => `Q${x - w / 2 + (w / 8) * (i + 0.5)},${topY + H * 0.5} ${x - w / 2 + (w / 8) * (i + 1)},${topY + H * 0.4}`).join(' ')} L${x + w / 2},${topY + H * 0.08}Z`} fill="#F3F0E8" stroke={ink} strokeWidth={ow * 0.7} />}
      <rect x={x - w / 2} y={topY} width={w} height={H * 0.12} rx={H * 0.03} fill={topCol} stroke={ink} strokeWidth={ow} />
      {itemRow(items.length)}
    </g>
  );
};
