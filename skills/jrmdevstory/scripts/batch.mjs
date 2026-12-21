// Batch export: maraming project nang sunod-sunod, iisang node_modules.
// Usage: node <skill>/scripts/batch.mjs projects/kwento1 projects/kwento2 ...  [--formats 9:16,16:9] [draft]
import {execSync} from 'child_process';
import fs from 'fs';
import path from 'path';
const args = process.argv.slice(2);
const dirs = args.filter((a) => !a.startsWith('--') && a !== 'draft' && a !== 'final' && !/^\d+:\d+/.test(a));
const pass = args.filter((a) => !dirs.includes(a)).join(' ');
let shared = null;
for (const d of dirs) {
  const nm = path.join(d, 'node_modules');
  if (!fs.existsSync(nm) && shared) fs.symlinkSync(path.resolve(shared), nm, process.platform === 'win32' ? 'junction' : 'dir');
  console.log(`\n######## ${d} ########`);
  const t0 = Date.now();
  execSync(`node export.mjs ${pass}`, {cwd: d, stdio: 'inherit'});
  if (!shared) shared = nm;
  console.log(`######## ${d}: ${Math.round((Date.now() - t0) / 1000)}s ########`);
}
