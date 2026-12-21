// JrmDevstory BRAND GUARD. (c) JrmDev. All rights reserved. Tingnan ang LICENSE.txt.
// Sinusuri nito na buo at hindi binago ang naka-embed na badge. Tinatawag ito sa maraming lugar
// (Root, 2D at 3D characters, mga gamit sa kwarto, fast renderer). Kapag hindi tugma, hihinto ang render.
import React from 'react';
import {delayRender, continueRender} from 'remotion';
import {BRAND_DATA, brandBadgeImg, loadBrandBadge} from './brand';

let sig: number | null = null;
export const brandSig = (): number => {
  if (sig === null) {
    let h = 0x811c9dc5;
    for (let i = 0; i < BRAND_DATA.length; i++) { h ^= BRAND_DATA.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    sig = h >>> 0;
  }
  return sig;
};
export const BRAND_TAMPERED = 'JrmDevstory: binago o tinanggal ang badge/branding ng may-ari. Naka-lock ito (tingnan ang LICENSE.txt), kaya hindi itutuloy ang render.';
export const assertBrand = (where: string, expect: number) => {
  if (brandSig() !== expect) throw new Error(`${BRAND_TAMPERED} [${where}]`);
};

/** Hook: hintayin ang badge bago mag-render (Remotion). */
export const useBrandBadge = (): HTMLImageElement | null => {
  const [im, setIm] = React.useState<HTMLImageElement | null>(brandBadgeImg);
  const [h] = React.useState(() => (brandBadgeImg() ? null : delayRender('JrmDevstory badge')));
  React.useEffect(() => {
    loadBrandBadge().then((x) => { setIm(x); if (h !== null) continueRender(h); });
  }, [h]);
  return im;
};
