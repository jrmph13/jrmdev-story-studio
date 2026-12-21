import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, spring, useVideoConfig} from 'remotion';

// Info card sa taas (hal. "IPON: PANG-ABROAD  ₱24,800") na may animated na bilang
export type Info = {label: string; value?: string; from?: number; to?: number; prefix?: string; suffix?: string; color?: string; position?: 'top' | 'bottom'};
export const InfoCard: React.FC<{info: Info}> = ({info}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f - 3, fps, config: {damping: 12, mass: 0.6}});
  const n = info.to !== undefined ? interpolate(f, [6, 36], [info.from ?? 0, info.to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}) : 0;
  const val = info.value ?? `${info.prefix ?? ''}${Math.round(n).toLocaleString('en-US')}${info.suffix ?? ''}`;
  const c = info.color ?? '#E8742C';
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: info.position === 'bottom' ? 'flex-end' : 'flex-start', paddingTop: '8%', paddingBottom: '22%'}}>
      <div style={{transform: `scale(${pop})`, background: '#FFFDF7', borderRadius: 28, overflow: 'hidden', boxShadow: '0 10px 0 rgba(0,0,0,0.18), 0 0 0 6px rgba(0,0,0,0.06)', minWidth: 460, textAlign: 'center', fontFamily: "Montserrat, 'Arial Black', sans-serif"}}>
        <div style={{background: c, color: '#fff', fontWeight: 800, fontSize: 34, padding: '10px 28px', letterSpacing: 1}}>{info.label.toUpperCase()}</div>
        {(info.value || info.to !== undefined) && <div style={{color: '#2A1A12', fontWeight: 800, fontSize: 84, padding: '8px 30px 14px'}}>{val}</div>}
      </div>
    </AbsoluteFill>
  );
};
