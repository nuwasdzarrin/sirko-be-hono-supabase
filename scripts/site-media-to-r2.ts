/**
 * Unggah gambar isi artikel (grafik) ke R2: `<dir>/<slug>-grafik.webp` → `site/blog/<slug>-grafik.webp`
 * (cache 1 tahun) lalu cek bisa diunduh publik. Aman diulang. Jalankan DI SERVER (kredensial R2):
 *   node --env-file=.env --import tsx scripts/site-media-to-r2.ts [--dir /tmp/sirko-grafik] [slug ...]
 * Buat file-nya di laptop dulu: npx tsx scripts/site-charts.ts.
 */
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { putSiteObject } from '../src/services/site.service.js';

const args = process.argv.slice(2);
const di = args.indexOf('--dir');
const DIR = di >= 0 ? args.splice(di, 2)[1]! : '/tmp/sirko-grafik';
const only = args;

let n = 0;
for (const f of (await readdir(DIR)).filter((f) => /^[a-z0-9-]+-grafik\.webp$/.test(f))) {
  const slug = f.replace(/-grafik\.webp$/, '');
  if (only.length && !only.includes(slug)) continue;
  const url = await putSiteObject(`site/blog/${f}`, 'image/webp', await readFile(join(DIR, f)));
  const res = await fetch(url, { method: 'HEAD' });
  if (!res.ok) throw new Error(`Tak bisa diunduh publik: ${url} (HTTP ${res.status})`);
  n++;
  console.log(`✓ ${url}`);
}
console.log(`Selesai: ${n} grafik di R2.`);
process.exit(0);
