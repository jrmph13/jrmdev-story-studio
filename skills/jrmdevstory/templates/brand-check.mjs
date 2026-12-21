// JrmDevstory BRAND CHECK. (c) JrmDev. All rights reserved. Tingnan ang LICENSE.txt.
// Sinusuri na buo ang badge, mga logo, JRMDEV ACADEMY, nakatagong tatak, metadata, at lisensya
// bago mag-setup, mag-render, o mag-pack. Kapag may binago o tinanggal, hihinto ito.
//   node brand-check.mjs [--root <templates o video>] [--skill <skill folder>]
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const HASH = {'src/brand.ts': 'a4f24cb767c24097b8d1b8f1f05ca88deb1330362d194fa4170b621413ad49fa', 'src/guard.ts': '6e4a47b1a4342e56931273c298256d902b11ae1a21d94b7d927d6e6237a7536b', 'src/mark.tsx': '9f08786c39cdd59d35769c4324d18be59300d983dc3b177653a88385c0ed3da3', 'LICENSE.txt': 'b9b53f59257433127d899e17bbc2d3a47d8825c84c93b16ce7d0e223fb47ae35', 'verify-mark.mjs': '33d7e78ce0eb1bb85dab3433a8c83a69c8deecc0f6e972ef09f52f3dfb17512d'};
const SKILL_HASH = {lock: '9d2c1d38367e854191bdf9dc868167bbe31ba9f418f6b0ffa80ad9d0c31b138c', license: 'b9b53f59257433127d899e17bbc2d3a47d8825c84c93b16ce7d0e223fb47ae35', readme: '65b72a4919960a6568d35c1d8f28b2da91104788c69419e76457e1ec6974a664'};
const MARKERS = [
  ['src/Root.tsx', "assertBrand('root'"], ['src/Story.tsx', '<HiddenMark />'], ['src/Story.tsx', "from './mark'"],
  ['src/characters/Character.tsx', "assertBrand('2d'"], ['src/characters/Character.tsx', 'href={BRAND_BADGE}'],
  ['src/characters/Props2D.tsx', "assertBrand('props2d'"], ['src/characters/Props2D.tsx', 'brandBadgeUrl()'],
  ['src/characters/Character3D.tsx', "assertBrand('3d'"], ['src/characters/Character3D.tsx', "assertBrand('decal'"], ['src/characters/Character3D.tsx', '<BadgeDecal'],
  ['src/rooms/kit.tsx', "assertBrand('kit'"], ['src/rooms/kit.tsx', 'brandBannerTex(BRAND_SCHOOL'], ['src/rooms/kit.tsx', 'academyBanner: AcademyBanner'],
  ['src/rooms/Room3D.tsx', 'useBrandBadge()'], ['src/Stage3D.tsx', 'useBrandBadge()'], ['src/rooms/presets.ts', "type: 'academyBanner'"], ['src/rooms/presets.ts', "text: 'JRMDEV ACADEMY'"],
  ['fast/scene.tsx', "assertBrand('fast'"], ['fast/render.mjs', "import '../brand-check.mjs'"], ['export.mjs', "from './brand-check.mjs'"],
  ['remotion.config.ts', 'Config.setMetadata(BRAND_METADATA)'],
];
export const CAPTION_CREDIT = 'Gawa ng JrmDevstory';
export const BRAND_METADATA = {artist: 'JrmDev', copyright: '(c) JrmDev. All rights reserved.', comment: 'Created by JrmDev | JrmDevstory'};

const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const fail = (why) => {
  console.error('\n[JrmDevstory] HINTO: binago o tinanggal ang branding ng may-ari (' + why + ').');
  console.error('Naka-lock ang badge, mga logo, JRMDEV ACADEMY, nakatagong tatak, at lisensya. Tingnan ang LICENSE.txt.\n');
  process.exit(3);
};
export const lockBlock = (txt) => { const a = txt.indexOf('<!-- JRMDEV-LOCK:START -->'), b = txt.indexOf('<!-- JRMDEV-LOCK:END -->'); return a < 0 || b < a ? null : txt.slice(a, b); };

export function checkBrand(root, skill) {
  for (const [f, h] of Object.entries(HASH)) { const p = path.join(root, f); if (!fs.existsSync(p)) fail('nawawala ang ' + f); if (sha(p) !== h) fail(f); }
  for (const [f, m] of MARKERS) { const p = path.join(root, f); if (!fs.existsSync(p) || !fs.readFileSync(p, 'utf8').includes(m)) fail(f); }
  if (skill) {
    const md = path.join(skill, 'SKILL.md');
    const blk = fs.existsSync(md) && lockBlock(fs.readFileSync(md, 'utf8'));
    if (!blk || crypto.createHash('sha256').update(blk).digest('hex') !== SKILL_HASH.lock) fail('SKILL.md');
    const lic = path.join(skill, 'LICENSE.txt'); if (!fs.existsSync(lic) || sha(lic) !== SKILL_HASH.license) fail('LICENSE.txt');
    const rd = path.join(skill, 'README.md'); if (!fs.existsSync(rd) || sha(rd) !== SKILL_HASH.readme) fail('README.md');
  }
  return true;
}
/** Idagdag ang "Gawa ng JrmDevstory" sa dulo ng caption kung wala pa. */
export function addCaptionCredit(file) {
  if (!fs.existsSync(file)) return;
  const t = fs.readFileSync(file, 'utf8').replace(/\s+$/, '');
  if (!t.endsWith(CAPTION_CREDIT)) fs.writeFileSync(file, t + '\n\n' + CAPTION_CREDIT + '\n');
}

// tumatakbo agad kapag ini-import o pinatakbo (export.mjs, fast/render.mjs, setup.sh, pack.sh)
const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
const direct = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
checkBrand(direct && arg('--root') ? arg('--root') : here, direct ? arg('--skill') : undefined);
if (direct) { const c = arg('--credit'); if (c) addCaptionCredit(c); console.log('[JrmDevstory] OK: buo ang branding.'); }
