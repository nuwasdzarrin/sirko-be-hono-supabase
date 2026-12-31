/**
 * Membuat ulang brosur PDF 1 halaman untuk halaman /aplikasi-kasir-koperasi.
 * Jalankan setelah mengubah teks/harga/gambar di src/site/koperasi.ts (butuh Chrome di komputer ini):
 *
 *   SITE_WHATSAPP=<nomor admin> node --env-file=.env --import tsx scripts/brosur-koperasi.ts
 *
 * Lokasi Chrome bisa diganti lewat env CHROME.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { env } from '../src/config/env.js';
import { KOPERASI_PDF, renderBrosurKoperasi } from '../src/site/koperasi.js';

if (!env.SITE_WHATSAPP) throw new Error('SITE_WHATSAPP kosong: brosur tanpa nomor admin tidak berguna.');
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = resolve('public/site', `.${KOPERASI_PDF}`);
const tmp = mkdtempSync(join(tmpdir(), 'brosur-'));
try {
  const src = join(tmp, 'brosur.html');
  writeFileSync(src, renderBrosurKoperasi());
  mkdirSync(dirname(out), { recursive: true });
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${join(tmp, 'profil')}`, `--print-to-pdf=${out}`, pathToFileURL(src).href], { stdio: 'ignore' });
  const hal = readFileSync(out, 'latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;
  if (hal !== 1) throw new Error(`Brosur jadi ${hal} halaman, seharusnya 1. Ringkas teks atau tata letaknya.`);
  console.log(out);
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
