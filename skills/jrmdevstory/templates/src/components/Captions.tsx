import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import '@fontsource/montserrat/800.css';
import {StyleCtx} from '../styles';

export type Word = {w: string; s: number; e: number};
type Group = {words: Word[]; s: number; e: number};

// Hanggang 3 salita o 16 na letra; hihinto sa . , ? !
export function groupWords(words: Word[], maxWords = 3, maxChars = 16): Group[] {
  const groups: Group[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) groups.push({words: cur, s: cur[0].s, e: cur[cur.length - 1].e}); cur = []; };
  for (const w of words) {
    const len = cur.map((x) => x.w).join(' ').length + w.w.length;
    if (cur.length >= maxWords || len > maxChars) flush();
    cur.push(w);
    if (/[.,!?;:]$/.test(w.w)) flush();
  }
  flush();
  for (let i = 0; i < groups.length - 1; i++) groups[i].e = Math.max(groups[i].e, groups[i + 1].s - 1);
  return groups;
}

export const Captions: React.FC<{words: Word[]; watermark: string}> = ({words, watermark}) => {
  const st = React.useContext(StyleCtx);
  const c = st.caption;
  const f = useCurrentFrame();
  const groups = React.useMemo(() => groupWords(words, c.mode === 'typewriter' ? 5 : 3, c.mode === 'typewriter' ? 28 : 16), [words, c.mode]);
  const g = groups.find((x) => f >= x.s && f <= x.e);
  const pop = g ? interpolate(f - g.s, [0, 4], [0.9, 1], {extrapolateRight: 'clamp'}) : 1;
  const tx = (t: string) => (c.upper ? t.toUpperCase() : t);

  const base: React.CSSProperties = {fontFamily: c.font, fontWeight: 800, fontSize: c.size, color: c.color, lineHeight: 1.15};
  const stroke: React.CSSProperties = {WebkitTextStroke: `${Math.round(c.size * 0.27)}px ${c.stroke}`, paintOrder: 'stroke fill', textShadow: '0 4px 8px rgba(0,0,0,.6)'};

  let body: React.ReactNode = null;
  if (g) {
    if (c.mode === 'stroke') body = <span style={{...base, ...stroke}}>{tx(g.words.map((w) => w.w).join(' '))}</span>;
    if (c.mode === 'highlight')
      body = g.words.map((w, i) => {
        const on = f >= w.s && f <= w.e + 2;
        return <span key={i} style={{...base, ...stroke, color: on ? c.accent : c.color, display: 'inline-block', transform: `scale(${on ? 1.1 : 1})`, margin: '0 8px'}}>{tx(w.w)}</span>;
      });
    if (c.mode === 'box')
      body = <span style={{...base, background: c.bg, padding: '14px 28px', border: `6px solid ${c.stroke}`, boxShadow: `8px 8px 0 ${c.stroke}`, display: 'inline-block', transform: `rotate(-2deg) scale(${pop})`}}>{tx(g.words.map((w) => w.w).join(' '))}</span>;
    if (c.mode === 'bubble')
      body = <span style={{...base, background: c.bg, padding: '16px 34px', borderRadius: 60, border: `5px solid ${c.stroke}`, display: 'inline-block', boxShadow: '0 6px 0 rgba(0,0,0,.15)'}}>{tx(g.words.map((w) => w.w).join(' '))}</span>;
    if (c.mode === 'typewriter') {
      const full = tx(g.words.map((w) => w.w).join(' '));
      const n = Math.floor(interpolate(f - g.s, [0, Math.max(6, full.length * 1.2)], [0, full.length], {extrapolateRight: 'clamp'}));
      body = <span style={{...base, ...stroke, fontWeight: 400, fontStyle: 'italic'}}>{full.slice(0, n)}<span style={{opacity: f % 16 < 8 ? 1 : 0}}>|</span></span>;
    }
  }
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: `${(c.top - 0.05) * 100}%`, width: '100%', textAlign: 'center', fontFamily: "Montserrat, sans-serif", fontSize: 22, fontWeight: 800, color: 'rgba(255,255,255,0.4)'}}>{watermark}</div>
      {g && <div style={{position: 'absolute', top: `${c.top * 100}%`, width: '100%', padding: '0 70px', boxSizing: 'border-box', textAlign: 'center', transform: c.mode === 'box' ? undefined : `scale(${pop})`}}>{body}</div>}
    </AbsoluteFill>
  );
};
