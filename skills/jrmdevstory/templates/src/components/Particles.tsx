import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, random} from 'remotion';

// Seeded particles: confetti | papers | dust | snow | petals
export type ParticleType = 'confetti' | 'papers' | 'dust' | 'snow' | 'petals' | 'rain';
export const Particles: React.FC<{type: ParticleType; count?: number; seed?: string}> = ({type, count, seed = 'p'}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const n = count ?? {confetti: 90, papers: 14, dust: 60, snow: 80, petals: 40, rain: 140}[type];
  const cols = ['#F2C14E', '#E8283C', '#3FC1C9', '#8BC34A', '#E86AA6', '#5C7CFA', '#F28C28'];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height}>
        {Array.from({length: n}).map((_, i) => {
          const r = (k: string) => random(seed + type + i + k);
          const speed = type === 'dust' ? 0.3 + r('s') * 0.4 : type === 'papers' ? 2 + r('s') * 2 : 3 + r('s') * 4;
          const y0 = r('y') * height * 1.2 - height * 0.2;
          const y = type === 'dust' ? y0 + Math.sin((f + i * 20) / 60) * 30 : ((y0 + f * speed) % (height * 1.2)) - height * 0.1;
          const x = r('x') * width + Math.sin((f + i * 13) / (type === 'papers' ? 25 : 12)) * (type === 'papers' ? 60 : 20);
          const rot = f * (r('r') - 0.5) * (type === 'papers' ? 4 : 12) + r('r0') * 360;
          if (type === 'rain') { const ry = ((r('y') * height + f * (38 + r('s') * 20)) % (height * 1.1)) - 40; const rx = r('x') * width + ry * 0.12; return <line key={i} x1={rx} y1={ry} x2={rx + 6} y2={ry + 46} stroke="rgba(200,220,255,0.45)" strokeWidth={2} />; }
          if (type === 'dust') return <circle key={i} cx={x} cy={y} r={1.5 + r('z') * 2.5} fill="#FFE8B0" opacity={0.25 + 0.35 * Math.abs(Math.sin((f + i * 7) / 30))} />;
          if (type === 'snow') return <circle key={i} cx={x} cy={y} r={3 + r('z') * 5} fill="#fff" opacity={0.85} />;
          if (type === 'papers') return <g key={i} transform={`translate(${x},${y}) rotate(${rot}) scale(${1 + r('z')},${Math.cos((f + i * 9) / 10) * (1 + r('z'))})`}><rect x={-30} y={-40} width={60} height={80} fill="#FBFBF7" stroke="#ccc" strokeWidth={1} />{[0, 1, 2, 3, 4].map((k) => <line key={k} x1={-22} y1={-28 + k * 12} x2={18} y2={-28 + k * 12} stroke="#9bb" strokeWidth={2} />)}</g>;
          if (type === 'petals') return <ellipse key={i} cx={x} cy={y} rx={8} ry={4} transform={`rotate(${rot} ${x} ${y})`} fill="#F7A8C4" />;
          return <rect key={i} x={x} y={y} width={12 + r('w') * 10} height={7 + r('h') * 6} transform={`rotate(${rot} ${x} ${y}) scale(1,${Math.cos((f + i * 5) / 6)})`} fill={cols[i % cols.length]} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
