/**
 * Grafik artikel blog: `pendukung/seo/konten/grafik/<slug>.json` → `<dir>/<slug>-grafik.webp` (1200×675).
 * Satu seri (warna merek), batang tegak (`bar`) atau mendatar (`hbar`), label nilai langsung,
 * `highlight` = batang aksen oranye. Format JSON: lihat pendukung/seo/konten/BRIEF-DESEMBER.md.
 *   npx tsx scripts/site-charts.ts [--dir ~/.sirko-sampul] [slug ...]
 * Lalu unggah dari server: scripts/site-media-to-r2.ts --dir <folder>.
 */
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { homedir } from 'node:os';
import sharp from 'sharp';

interface Chart {
  slug: string;
  type: 'bar' | 'hbar';
  title: string;
  subtitle?: string;
  unit?: 'Rp' | '%' | '';
  labels: string[];
  values: number[];
  highlight?: number;
  note?: string;
}

const args = process.argv.slice(2);
const di = args.indexOf('--dir');
const DIR = di >= 0 ? args.splice(di, 2)[1]! : join(homedir(), '.sirko-sampul');
const SRC = 'pendukung/seo/konten/grafik';
const only = args;

const W = 1200, H = 675;
const C = { bg: '#FFFBF3', ink: '#1F2A24', ink2: '#55625B', muted: '#8A958F', grid: '#E7E1D3', bar: '#0F7B5F', accent: '#E8890C' };
const FONT = "font-family=\"'Segoe UI', Roboto, Arial, sans-serif\"";
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function fmt(v: number, unit: Chart['unit'], exact = false): string {
  const n = (x: number, d = 0) => x.toLocaleString('id-ID', { maximumFractionDigits: d });
  if (unit === '%') return `${n(v, 1)}%`;
  if (unit === 'Rp') {
    const a = Math.abs(v);
    if (exact) return `Rp${n(v)}`;
    if (a >= 1e9) return `Rp${n(v / 1e9, 2)} M`;
    if (a >= 1e6) return `Rp${n(v / 1e6, a >= 1e8 ? 1 : 2)} jt`;
    if (a >= 1e4) return `Rp${n(v / 1e3, 0)} rb`;
    return `Rp${n(v)}`;
  }
  return n(v, 1);
}

/** Pecah teks jadi ≤ `max` karakter per baris (maks 2 baris). */
function wrap(s: string, max: number): string[] {
  const words = s.split(' ');
  const lines: string[] = [''];
  for (const w of words) {
    const cur = lines[lines.length - 1]!;
    if ((cur + ' ' + w).trim().length > max && cur) lines.push(w);
    else lines[lines.length - 1] = (cur + ' ' + w).trim();
  }
  if (lines.length > 2) return [lines[0]!, `${lines.slice(1).join(' ').slice(0, max - 1)}…`];
  return lines;
}

/** Sumbu: langkah 1/2/5×10^k, maks 5 garis → angka sumbu selalu bulat. */
function niceAxis(v: number): { max: number; ticks: number } {
  if (v <= 0) return { max: 1, ticks: 1 };
  for (let p = 10 ** Math.floor(Math.log10(v / 5)); ; p *= 10)
    for (const m of [1, 2, 5]) {
      const step = m * p;
      const k = Math.ceil(v / step);
      if (k <= 5) return { max: k * step, ticks: k };
    }
}

export function svg(ch: Chart): string {
  if (ch.labels.length !== ch.values.length || !ch.labels.length) throw new Error(`${ch.slug}: labels/values tidak cocok`);
  const unit = ch.unit ?? '';
  const { max, ticks } = niceAxis(Math.max(...ch.values));
  const hi = Math.max(...ch.values), lo = Math.min(...ch.values);
  // Nilai berdekatan (selisih < 15%) → tulis angka lengkap agar perbedaannya terbaca.
  const exact = unit === 'Rp' && ch.values.length > 1 && (hi - lo) / hi < 0.15;
  const label = (v: number) => fmt(v, unit, exact);
  const out: string[] = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
  out.push(`<rect width="${W}" height="${H}" fill="${C.bg}"/>`);
  out.push(`<text x="56" y="72" ${FONT} font-size="34" font-weight="700" fill="${C.ink}">${esc(ch.title)}</text>`);
  if (ch.subtitle) out.push(`<text x="56" y="110" ${FONT} font-size="21" fill="${C.ink2}">${esc(ch.subtitle)}</text>`);
  const top = 150, bottom = H - 70;
  const color = (i: number) => (i === ch.highlight ? C.accent : C.bar);
  if (ch.type === 'hbar') {
    const left = 360, right = W - 150;
    const n = ch.values.length;
    const band = (bottom - top) / n;
    const bh = Math.min(38, band * 0.62);
    for (let g = 0; g <= ticks; g++) {
      const x = left + ((right - left) * g) / ticks;
      out.push(`<line x1="${x}" y1="${top - 6}" x2="${x}" y2="${bottom}" stroke="${C.grid}" stroke-width="1"/>`);
    }
    ch.values.forEach((v, i) => {
      const y = top + band * i + (band - bh) / 2;
      const w = Math.max(4, ((right - left) * v) / max);
      const lines = wrap(ch.labels[i]!, 30);
      lines.forEach((l, k) => out.push(`<text x="${left - 16}" y="${y + bh / 2 + 7 - (lines.length - 1) * 11 + k * 22}" text-anchor="end" ${FONT} font-size="19" fill="${C.ink}">${esc(l)}</text>`));
      out.push(`<rect x="${left}" y="${y}" width="${w}" height="${bh}" rx="4" fill="${color(i)}"/>`);
      out.push(`<text x="${left + w + 10}" y="${y + bh / 2 + 7}" ${FONT} font-size="19" font-weight="600" fill="${C.ink}">${esc(label(v))}</text>`);
    });
  } else {
    const left = 120, right = W - 56;
    const chartBottom = bottom - 50;
    for (let g = 0; g <= ticks; g++) {
      const y = chartBottom - ((chartBottom - top) * g) / ticks;
      out.push(`<line x1="${left}" y1="${y}" x2="${right}" y2="${y}" stroke="${C.grid}" stroke-width="1"/>`);
      out.push(`<text x="${left - 12}" y="${y + 6}" text-anchor="end" ${FONT} font-size="16" fill="${C.muted}">${esc(fmt((max * g) / ticks, unit))}</text>`);
    }
    const n = ch.values.length;
    const band = (right - left) / n;
    const bw = Math.min(90, band * 0.56);
    ch.values.forEach((v, i) => {
      const x = left + band * i + (band - bw) / 2;
      const h = Math.max(4, ((chartBottom - top) * v) / max);
      const y = chartBottom - h;
      out.push(`<path d="M${x},${chartBottom} V${y + 4} Q${x},${y} ${x + 4},${y} H${x + bw - 4} Q${x + bw},${y} ${x + bw},${y + 4} V${chartBottom} Z" fill="${color(i)}"/>`);
      out.push(`<text x="${x + bw / 2}" y="${y - 10}" text-anchor="middle" ${FONT} font-size="18" font-weight="600" fill="${C.ink}">${esc(label(v))}</text>`);
      wrap(ch.labels[i]!, Math.max(8, Math.floor(band / 10))).forEach((l, k) =>
        out.push(`<text x="${x + bw / 2}" y="${chartBottom + 28 + k * 21}" text-anchor="middle" ${FONT} font-size="17" fill="${C.ink}">${esc(l)}</text>`),
      );
    });
    out.push(`<line x1="${left}" y1="${chartBottom}" x2="${right}" y2="${chartBottom}" stroke="${C.muted}" stroke-width="1.5"/>`);
  }
  if (ch.note) out.push(`<text x="56" y="${H - 28}" ${FONT} font-size="16" fill="${C.muted}">${esc(ch.note.slice(0, 130))}</text>`);
  out.push(`<text x="${W - 56}" y="${H - 28}" text-anchor="end" ${FONT} font-size="16" font-weight="700" fill="${C.bar}">sirkopos.com</text>`);
  out.push('</svg>');
  return out.join('\n');
}

if (process.argv[1]?.endsWith('site-charts.ts')) {
  await mkdir(DIR, { recursive: true });
  for (const f of (await readdir(SRC)).filter((f) => f.endsWith('.json'))) {
    const ch = JSON.parse(await readFile(join(SRC, f), 'utf8')) as Chart;
    if (only.length && !only.includes(ch.slug)) continue;
    const s = svg(ch);
    const webp = await sharp(Buffer.from(s)).webp({ quality: 88 }).toBuffer();
    await writeFile(join(DIR, `${ch.slug}-grafik.webp`), webp);
    await writeFile(join(DIR, `${ch.slug}-grafik.png`), await sharp(Buffer.from(s)).png().toBuffer());
    console.log(`${ch.slug}-grafik.webp ${Math.round(webp.length / 1024)}KB`);
  }
}
