import React from 'react';
import {AbsoluteFill, useCurrentFrame, random} from 'remotion';
import {StyleCtx} from '../styles';

// Color grade + overlays ayon sa style
export const Post: React.FC<{children: React.ReactNode}> = ({children}) => {
  const st = React.useContext(StyleCtx);
  const f = useCurrentFrame();
  const g = st.grade;
  const flick = st.overlay.includes('flicker') ? 0.85 + random('fl' + Math.floor(f / 2)) * 0.2 : 1;
  const filter = `saturate(${g.saturate}) contrast(${g.contrast}) brightness(${g.brightness * flick}) grayscale(${g.grayscale ?? 0}) sepia(${g.sepia ?? 0})`;
  const chroma = st.overlay.includes('chroma');
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter}}>
        {chroma ? (
          <>
            <AbsoluteFill style={{transform: 'translateX(-4px)', mixBlendMode: 'screen', filter: 'url(#onlyR)'}}>{children}</AbsoluteFill>
            <AbsoluteFill style={{transform: 'translateX(4px)', mixBlendMode: 'screen', filter: 'url(#onlyGB)'}}>{children}</AbsoluteFill>
            <svg width="0" height="0"><filter id="onlyR"><feColorMatrix values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter><filter id="onlyGB"><feColorMatrix values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter></svg>
          </>
        ) : children}
      </AbsoluteFill>
      {st.overlay.includes('bloom') && <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 40% at 50% 30%, rgba(255,240,220,0.12), transparent 70%)', mixBlendMode: 'screen'}} />}
      {g.tintAlpha > 0 && <AbsoluteFill style={{background: g.tint, opacity: g.tintAlpha, mixBlendMode: 'multiply'}} />}
      {st.overlay.includes('halftone') && <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(0,0,0,0.18) 1.6px, transparent 2px)', backgroundSize: '9px 9px', mixBlendMode: 'multiply'}} />}
      {st.overlay.includes('scanlines') && <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 5px)', backgroundPositionY: `${f % 5}px`}} />}
      {(st.overlay.includes('grain') || st.overlay.includes('paper')) && (
        <AbsoluteFill style={{opacity: st.overlay.includes('paper') ? 0.35 : 0.22, mixBlendMode: 'overlay'}}>
          <svg width="100%" height="100%">
            <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency={st.overlay.includes('paper') ? 0.035 : 0.9} numOctaves={st.overlay.includes('paper') ? 4 : 2} seed={st.overlay.includes('paper') ? 3 : f % 30} /><feColorMatrix type="saturate" values="0" /></filter>
            <rect width="100%" height="100%" filter="url(#grain)" />
          </svg>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 65% at 50% 45%, transparent 45%, rgba(0,0,0,${g.vignette}) 100%)`}} />
    </AbsoluteFill>
  );
};
