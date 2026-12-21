// JrmDevstory HIDDEN MARK. (c) JrmDev. All rights reserved. Tingnan ang LICENSE.txt.
// Hindi nakikitang tatak sa bawat frame ng video: mahinang pattern ng liwanag na galing sa susi na
// "JrmDevstory". Laging JrmDevstory ito (hindi sumusunod sa story.watermark). Mababasa ito ulit ng
// `node verify-mark.mjs video.mp4`. HUWAG tanggalin o baguhin.
import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';

export const MARK_KEY = 'JrmDevstory';
export const MARK_COLS = 48;
export const MARK_ALPHA = 0.055;   // soft-light: halos walang epekto sa madilim at maliwanag, kaya hindi halata
export const markRows = (w: number, h: number) => Math.max(8, Math.round((MARK_COLS * h) / w));

const fnv = (s: string) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };
/** ±1 na pattern (rows × MARK_COLS), pareho sa verify-mark.mjs */
export const markPattern = (rows: number): number[] => {
  let a = fnv(MARK_KEY + ':' + rows);
  const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Array.from({length: rows * MARK_COLS}, () => (rnd() < 0.5 ? -1 : 1));
};

export const HiddenMark: React.FC = () => {
  const {width, height} = useVideoConfig();
  const rows = markRows(width, height);
  const url = React.useMemo(() => {
    // makinis (bilinear) para walang nakikitang gilid ng mga kahon
    const U = 8, cw = MARK_COLS * U, ch = rows * U, pat = markPattern(rows);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d')!; const im = g.createImageData(cw, ch);
    const at = (r: number, k: number) => pat[Math.min(rows - 1, Math.max(0, r)) * MARK_COLS + Math.min(MARK_COLS - 1, Math.max(0, k))];
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const fy = (y + 0.5) / U - 0.5, fx = (x + 0.5) / U - 0.5, r0 = Math.floor(fy), k0 = Math.floor(fx), ty = fy - r0, tx = fx - k0;
      const v = (at(r0, k0) * (1 - tx) + at(r0, k0 + 1) * tx) * (1 - ty) + (at(r0 + 1, k0) * (1 - tx) + at(r0 + 1, k0 + 1) * tx) * ty;
      const i = (y * cw + x) * 4, k = v > 0 ? 255 : 0;
      im.data[i] = k; im.data[i + 1] = k; im.data[i + 2] = k; im.data[i + 3] = Math.round(Math.abs(v) * MARK_ALPHA * 255);
    }
    g.putImageData(im, 0, 0); return c.toDataURL('image/png');
  }, [rows]);
  return <AbsoluteFill style={{pointerEvents: 'none'}}><img src={url} style={{width: '100%', height: '100%', mixBlendMode: 'soft-light'}} /></AbsoluteFill>;
};
