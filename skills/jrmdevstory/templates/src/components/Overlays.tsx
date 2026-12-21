import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, random} from 'remotion';

const FONT = "Montserrat, 'Arial Black', sans-serif";

// ---------- FLASHBACK / ALAALA ----------
export type FlashbackKind = 'sepia' | 'bw' | 'dream' | 'vhs';
export const flashbackFilter = (k: FlashbackKind) =>
  k === 'bw' ? 'grayscale(1) contrast(1.15) brightness(0.95)'
  : k === 'dream' ? 'saturate(0.7) brightness(1.12) contrast(0.9) blur(0.6px)'
  : k === 'vhs' ? 'saturate(1.25) contrast(1.1) sepia(0.2)'
  : 'sepia(0.75) saturate(0.8) contrast(1.05) brightness(1.02)';

export const FlashbackFrame: React.FC<{kind: FlashbackKind; first: boolean; last: boolean; dur: number}> = ({kind, first, last, dur}) => {
  const f = useCurrentFrame();
  const inFlash = first ? interpolate(f, [0, 10], [1, 0], {extrapolateRight: 'clamp'}) : 0;
  const outFlash = last ? interpolate(f, [dur - 8, dur], [0, 1], {extrapolateLeft: 'clamp'}) : 0;
  const glow = kind === 'dream' ? 'radial-gradient(ellipse 60% 50% at 50% 45%, transparent 40%, rgba(255,255,255,0.75) 100%)' : 'radial-gradient(ellipse 65% 55% at 50% 45%, transparent 45%, rgba(40,25,10,0.7) 100%)';
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: glow}} />
      {/* grain + dust + gasgas */}
      <AbsoluteFill style={{opacity: 0.25, mixBlendMode: 'overlay'}}>
        <svg width="100%" height="100%"><filter id="fbg"><feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={f % 24} /></filter><rect width="100%" height="100%" filter="url(#fbg)" /></svg>
      </AbsoluteFill>
      {kind !== 'dream' && Array.from({length: 3}).map((_, i) => random(`sc${Math.floor(f / 3)}${i}`) > 0.6 && <div key={i} style={{position: 'absolute', left: `${random(`sx${Math.floor(f / 3)}${i}`) * 100}%`, top: 0, width: 2, height: '100%', background: 'rgba(255,240,210,0.35)'}} />)}
      {kind === 'vhs' && <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.2) 0 2px, transparent 2px 5px)'}} />}
      {/* puting ripple/flash papasok at palabas ng alaala */}
      <AbsoluteFill style={{background: '#fff', opacity: Math.max(inFlash, outFlash), filter: 'blur(20px)'}} />
    </AbsoluteFill>
  );
};

// ---------- time label chip ("10 taon ang nakaraan…") ----------
export const TimeLabel: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const n = Math.floor(interpolate(f, [4, 4 + text.length * 1.4], [0, text.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const op = interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: '9%'}}>
      <div style={{opacity: op, background: 'rgba(20,14,8,0.72)', color: '#FFF3D6', fontFamily: "Georgia, serif", fontStyle: 'italic', fontSize: 46, padding: '12px 30px', borderRadius: 14, letterSpacing: 1}}>
        {text.slice(0, n)}<span style={{opacity: f % 16 < 8 ? 1 : 0}}>|</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- chapter / title card ----------
export const TitleCard: React.FC<{title: string; subtitle?: string; color?: string}> = ({title, subtitle, color = '#14100C'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 4, fps, config: {damping: 14}});
  const line = interpolate(f, [8, 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: color, alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 80}}>
      {subtitle && <div style={{fontFamily: FONT, color: '#E8B04A', fontSize: 38, fontWeight: 800, letterSpacing: 6, opacity: s, marginBottom: 24}}>{subtitle.toUpperCase()}</div>}
      <div style={{fontFamily: FONT, color: '#FFF', fontSize: 96, fontWeight: 800, lineHeight: 1.05, transform: `translateY(${(1 - s) * 40}px)`, opacity: s}}>{title}</div>
      <div style={{height: 6, width: `${line * 360}px`, background: '#E8B04A', marginTop: 34, borderRadius: 3}} />
    </AbsoluteFill>
  );
};

// ---------- text message / chat sa phone ----------
export type ChatMsg = {from: 'me' | 'them'; text: string};
export const ChatOverlay: React.FC<{name: string; msgs: ChatMsg[]; dur: number}> = ({name, msgs, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const step = Math.max(14, Math.floor((dur - 10) / Math.max(1, msgs.length)));
  const rise = spring({frame: f, fps, config: {damping: 16}});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: `rgba(0,0,0,${0.35 * rise})`}}>
      <div style={{transform: `translateY(${(1 - rise) * 600}px)`, width: 640, height: 1120, borderRadius: 70, background: '#111', padding: 18, boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}>
        <div style={{width: '100%', height: '100%', borderRadius: 54, background: '#F2EDE4', overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
          <div style={{background: '#2C5DA8', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 34, padding: '50px 30px 22px', display: 'flex', alignItems: 'center', gap: 18}}>
            <div style={{width: 60, height: 60, borderRadius: 30, background: '#E8B04A'}} />{name}
          </div>
          <div style={{flex: 1, padding: 24, display: 'flex', flexDirection: 'column', gap: 16, justifyContent: 'flex-end'}}>
            {msgs.map((m, i) => {
              const t0 = 8 + i * step;
              if (f < t0) return null;
              const typing = f < t0 + 10 && m.from === 'them';
              const pop = spring({frame: f - t0, fps, config: {damping: 13}});
              return (
                <div key={i} style={{alignSelf: m.from === 'me' ? 'flex-end' : 'flex-start', maxWidth: '78%', transform: `scale(${pop})`, transformOrigin: m.from === 'me' ? 'right bottom' : 'left bottom',
                  background: m.from === 'me' ? '#2C5DA8' : '#FFFFFF', color: m.from === 'me' ? '#fff' : '#1A1A1A', fontFamily: FONT, fontWeight: 600, fontSize: 32, padding: '16px 24px',
                  borderRadius: 30, borderBottomRightRadius: m.from === 'me' ? 6 : 30, borderBottomLeftRadius: m.from === 'me' ? 30 : 6, boxShadow: '0 2px 4px rgba(0,0,0,0.1)'}}>
                  {typing ? '• • •' : m.text}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
