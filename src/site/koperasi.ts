import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { escAttr, escHtml } from './markdown.js';
import { breadcrumbsHtml, ORG_ID, renderPage, signupUrl, siteHost, siteUrl, waDisplay, waHref, type Crumb } from './layout.js';

/**
 * Halaman perkenalan Sirko untuk pengurus koperasi/toko + brosur PDF 1 halaman A4.
 * Teks keduanya dari konstanta yang sama. Setelah mengubah teks, harga, atau gambar di sini,
 * buat ulang PDF-nya: `node --import tsx scripts/brosur-koperasi.ts` (lihat catatan di skrip itu).
 * Tangkapan layar berasal dari toko contoh, bukan data pelanggan.
 */
export const KOPERASI_PATH = '/aplikasi-kasir-koperasi';
export const KOPERASI_PDF = '/unduh/sirko-untuk-koperasi.pdf';

const JUDUL = 'Kasbon, stok, dan laba koperasi dalam satu aplikasi';
const PENGANTAR =
  'Sirko adalah aplikasi kasir untuk toko koperasi. Petugas mencatat penjualan dari HP atau laptop, lalu pengurus bisa melihat siapa yang masih berutang, barang apa yang hampir habis, dan berapa labanya.';

const BANDING: Array<[string, string, string]> = [
  ['Kasbon anggota', 'Buka buku, lalu jumlahkan sendiri', 'Sisa utang dan riwayat bayar tampil per orang'],
  ['Stok barang', 'Ketahuan habis saat rak kosong', 'Berkurang sendiri, yang hampir habis ditandai'],
  ['Laba', 'Yang terlihat hanya uang masuk', 'Omzet, modal, dan laba kotor dihitung otomatis'],
  ['Laporan pengurus', 'Direkap ulang setiap akhir bulan', 'Pilih tanggal, lalu unduh ke Excel atau PDF'],
  ['Pergantian petugas', 'Sulit tahu siapa yang mencatat', 'Tiap petugas punya PIN dan hak akses sendiri'],
];

const LAIN: Array<[string, string]> = [
  ['Tetap jalan tanpa internet', 'Penjualan tersimpan di perangkat, lalu dicadangkan ke cloud saat internet kembali.'],
  ['Sampai 3 toko dalam satu akun', 'Misalnya toko pusat dan dua cabangnya. Laporannya bisa dilihat gabungan.'],
  ['Impor barang dari Excel', 'Daftar barang masuk sekaligus, lengkap dengan harga modal dan harga jual.'],
];

const HARGA = {
  nama: 'Paket Juragan',
  bulan: 'Rp49.000',
  tahun: 'Rp499.000',
  isi: 'Sudah termasuk akun petugas, unduh laporan, dan sampai 3 toko.',
  catatan: 'Ada biaya admin di bawah Rp1.000 per pembayaran.',
  gratis: 'Mau mencoba dulu? Paket Warung gratis untuk 1 toko dengan 1 pengguna.',
};
const BATAS = 'Sirko mengurus toko koperasi. Simpan pinjam dan perhitungan SHU tidak termasuk.';

const TANYA: Array<[string, string]> = [
  ['Apakah Sirko bisa untuk simpan pinjam?', 'Tidak. Sirko dipakai untuk unit toko: penjualan, stok, kasbon belanja, dan laporan laba. Simpan pinjam dan perhitungan SHU tetap memakai pencatatan koperasi Anda.'],
  ['Perlu membeli alat khusus?', 'Tidak. Sirko dibuka lewat browser di HP, tablet, atau laptop yang sudah ada. Barcode bisa dipindai dengan kamera.'],
  ['Apakah petugas bisa melihat laba?', 'Tergantung hak akses yang Anda beri. Kasir bisa dibatasi untuk berjualan saja, tanpa melihat harga modal dan laba.'],
  ['Bagaimana kalau internet mati?', 'Kasir, stok, dan kasbon tetap bisa dipakai. Internet dibutuhkan saat pertama kali masuk, saat mencadangkan data, dan untuk menjual pulsa atau token listrik.'],
  ['Kalau HP atau laptopnya rusak?', 'Masuk dengan akun yang sama di perangkat lain. Data yang sudah dicadangkan ke cloud akan kembali.'],
];

const GAMBAR = {
  kasir: { f: 'koperasi-kasir', w: 1600, h: 1000, k: 800, judul: 'Kasir', alt: 'Layar kasir Sirko di laptop: daftar barang, stok, dan keranjang belanja dengan total Rp138.000' },
  kasbon: { f: 'koperasi-kasbon', w: 720, h: 1403, k: 360, judul: 'Kasbon', alt: 'Daftar pelanggan di Sirko dengan total piutang dan sisa utang tiap orang' },
  laba: { f: 'koperasi-laba', w: 720, h: 1403, k: 360, judul: 'Laba', alt: 'Laporan laba 30 hari di Sirko: pendapatan, modal barang terjual, laba kotor, dan margin' },
} as const;
type Gambar = (typeof GAMBAR)[keyof typeof GAMBAR];

const WA_PESAN = 'Halo Admin Sirko, saya mau tanya tentang Sirko untuk koperasi: ';

const CSS = `
.kop section{padding:64px 0}
.kop .kop-hero{padding:28px 0 64px}
.kop-hero h1{font-size:clamp(34px,5.2vw,58px);font-weight:800;max-width:17ch;margin:22px 0 18px;text-wrap:balance}
.kop-hero .lead{max-width:62ch;margin:0}
.kop .aksi{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.kop-shots{display:grid;grid-template-columns:minmax(0,2.9fr) minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:end;margin-top:44px}
.kop-shots figure{margin:0}
.kop-shots img{width:100%;height:auto;border-radius:14px;border:1px solid var(--line);box-shadow:var(--shadow)}
.kop-shots figcaption{margin-top:10px;font-weight:700;font-size:15px}
.kop-kecil{font-size:14px;color:var(--mut);margin:14px 0 0}
.kop-banding{background:var(--sunk)}
.kop-tabel{width:100%;border-collapse:collapse;margin-top:28px;font-size:17px;line-height:1.5}
.kop-tabel th,.kop-tabel td{text-align:left;vertical-align:top;padding:16px 20px 16px 0;border-bottom:1px solid var(--line)}
.kop-tabel thead th{font-size:15px;color:var(--mut);font-weight:700;padding-bottom:10px}
.kop-tabel thead th:last-child{color:var(--green-tx)}
.kop-tabel tbody th{font-weight:800;width:21%}
.kop-tabel td{width:37%;color:var(--mut)}
.kop-tabel td:last-child{color:var(--ink);font-weight:600}
.kop-lain{display:grid;grid-template-columns:repeat(3,1fr);gap:32px;margin:0}
.kop-lain dt{font-weight:800;font-size:19px;line-height:1.3}
.kop-lain dd{margin:8px 0 0;color:var(--mut)}
.kop .kop-harga{padding:0 0 64px}
.kop-harga .kotak{background:#0A5A45;color:#fff;border-radius:24px;padding:36px;display:grid;grid-template-columns:1.25fr 1fr;gap:36px;align-items:center}
.kop-harga h2{font-size:24px}
.kop-harga .angka{font-size:clamp(34px,4.6vw,48px);font-weight:800;letter-spacing:-.03em;line-height:1.15;margin:8px 0 0}
.kop-harga .angka small{font-size:18px;font-weight:600;letter-spacing:0}
.kop-harga p{margin:10px 0 0;color:#E3F1EC}
.kop-harga .aksi{margin:0;flex-direction:column}
.kop-harga .btn-primary{background:var(--mango);color:#14213D;box-shadow:none}
.kop-harga .btn-ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}
.kop-tanya{background:var(--sunk)}
.kop-tanya dl{max-width:760px;margin:26px 0 0}
.kop-tanya dt{font-weight:800;font-size:18px;margin-top:24px}
.kop-tanya dd{margin:6px 0 0;color:var(--mut)}
@media (max-width:860px){
  .kop section{padding:48px 0}
  .kop-shots{grid-template-columns:1fr 1fr}
  .kop-shots figure:first-child{grid-column:1/-1}
  .kop-lain{grid-template-columns:1fr;gap:22px}
  .kop-harga .kotak{grid-template-columns:1fr;padding:28px 24px}
}
@media (max-width:640px){
  .kop .aksi .btn{width:100%}
  .kop-tabel thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .kop-tabel,.kop-tabel tbody,.kop-tabel tr,.kop-tabel th,.kop-tabel td{display:block;width:auto}
  .kop-tabel tr{padding:16px 0;border-bottom:1px solid var(--line)}
  .kop-tabel tbody th,.kop-tabel td{border:0;padding:0;width:auto}
  .kop-tabel td{margin-top:6px}
  .kop-tabel td::before{content:attr(data-l) ": ";font-weight:700}
}
`;

const figur = (g: Gambar, sizes: string, eager = false) =>
  `<figure><img src="/img/app/${g.f}.webp" srcset="/img/app/${g.f}-${g.k}.webp ${g.k}w, /img/app/${g.f}.webp ${g.w}w" sizes="${sizes}" width="${g.w}" height="${g.h}" alt="${escAttr(g.alt)}"${eager ? ' fetchpriority="high"' : ''} decoding="async"><figcaption>${g.judul}</figcaption></figure>`;

const tabel = () => `<table class="kop-tabel">
  <thead><tr><th scope="col">Yang diurus</th><th scope="col">Catat manual</th><th scope="col">Dengan Sirko</th></tr></thead>
  <tbody>${BANDING.map(([a, b, c]) => `<tr><th scope="row">${escHtml(a)}</th><td data-l="Catat manual">${escHtml(b)}</td><td data-l="Dengan Sirko">${escHtml(c)}</td></tr>`).join('')}</tbody>
</table>`;

const lain = () => `<dl class="kop-lain">${LAIN.map(([a, b]) => `<div><dt>${escHtml(a)}</dt><dd>${escHtml(b)}</dd></div>`).join('')}</dl>`;

export function renderKoperasi(): string {
  const crumbs: Crumb[] = [{ name: 'Beranda', path: '/' }, { name: 'Aplikasi kasir koperasi', path: KOPERASI_PATH }];
  const wa = waHref(WA_PESAN);
  const waBtn = wa ? `<a class="btn btn-primary" href="${escAttr(wa)}" target="_blank" rel="noopener">Tanya lewat WhatsApp</a>` : '';
  const pdf = (kelas: string) => `<a class="btn ${kelas}" href="${KOPERASI_PDF}" download>Unduh PDF 1 halaman</a>`;
  const body = `<main id="isi" class="kop">
<section class="kop-hero"><div class="wrap">
  ${breadcrumbsHtml(crumbs)}
  <h1>${JUDUL}</h1>
  <p class="lead">${PENGANTAR}</p>
  <div class="aksi"><a class="btn btn-primary" href="${signupUrl('koperasi')}">Coba gratis di browser</a>${pdf('btn-ghost')}</div>
  <div class="kop-shots">
    ${figur(GAMBAR.kasir, '(max-width:860px) 92vw, 640px', true)}
    ${figur(GAMBAR.kasbon, '(max-width:860px) 44vw, 220px')}
    ${figur(GAMBAR.laba, '(max-width:860px) 44vw, 220px')}
  </div>
  <p class="kop-kecil">Tampilan asli aplikasi, diisi data contoh.</p>
</div></section>
<section class="kop-banding"><div class="wrap">
  <h2>Yang berubah dibanding catat manual</h2>
  ${tabel()}
</div></section>
<section><div class="wrap">${lain()}</div></section>
<section class="kop-harga" id="harga"><div class="wrap"><div class="kotak">
  <div>
    <h2>${HARGA.nama}</h2>
    <p class="angka" style="color:#fff">${HARGA.bulan} <small>per bulan</small></p>
    <p>Atau ${HARGA.tahun} per tahun. ${HARGA.isi} ${HARGA.catatan}</p>
    <p>${HARGA.gratis}</p>
  </div>
  <div class="aksi">${waBtn}${pdf('btn-ghost')}</div>
</div></div></section>
<section class="kop-tanya"><div class="wrap">
  <h2>Pertanyaan dari pengurus</h2>
  <dl>${TANYA.map(([q, a]) => `<dt>${escHtml(q)}</dt><dd>${escHtml(a)}</dd>`).join('')}</dl>
</div></section>
</main>`;
  return renderPage({
    title: 'Aplikasi Kasir Koperasi: Kasbon, Stok & Laba | Sirko',
    description: 'Aplikasi kasir untuk toko koperasi: kasbon per anggota, stok otomatis, dan laporan laba. Bisa di HP dan laptop, tetap jalan offline. Unduh brosur PDF.',
    path: KOPERASI_PATH,
    body,
    crumbs,
    waAsk: 'Sirko untuk koperasi',
    extraHead: `<style>${CSS}</style>`,
    preload: `/img/app/${GAMBAR.kasir.f}.webp`,
    preloadSrcset: `/img/app/${GAMBAR.kasir.f}-800.webp 800w, /img/app/${GAMBAR.kasir.f}.webp 1600w`,
    preloadSizes: '(max-width:860px) 92vw, 640px',
    jsonLd: [
      {
        '@type': 'SoftwareApplication',
        name: 'Sirko',
        url: siteUrl(KOPERASI_PATH),
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        inLanguage: 'id-ID',
        description: PENGANTAR,
        publisher: { '@id': ORG_ID() },
        offers: [
          { '@type': 'Offer', name: 'Paket Warung', price: '0', priceCurrency: 'IDR' },
          { '@type': 'Offer', name: 'Paket Juragan (bulanan)', price: '49000', priceCurrency: 'IDR' },
          { '@type': 'Offer', name: 'Paket Juragan (tahunan)', price: '499000', priceCurrency: 'IDR' },
        ],
      },
      { '@type': 'FAQPage', mainEntity: TANYA.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  });
}

// ── Brosur PDF (A4, 1 halaman) ───────────────────────────────────────────────

const aset = (p: string, mime: string) =>
  `data:${mime};base64,${readFileSync(fileURLToPath(new URL(`../../public/site/${p}`, import.meta.url))).toString('base64')}`;

/** HTML mandiri (font & gambar tertanam) untuk dicetak jadi PDF oleh scripts/brosur-koperasi.ts. */
export function renderBrosurKoperasi(): string {
  const wa = waHref(WA_PESAN);
  const img = (g: Gambar) => `<figure class="${g.f}"><img src="${aset(`img/app/${g.f}.webp`, 'image/webp')}" alt="${escAttr(g.alt)}"><figcaption>${g.judul}</figcaption></figure>`;
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Sirko untuk koperasi</title><style>
@font-face{font-family:PJS;font-weight:400 800;src:url(${aset('fonts/plus-jakarta-sans-latin.woff2', 'font/woff2')}) format("woff2")}
@page{size:210mm 297mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{width:210mm;height:297mm;overflow:hidden;background:#FFFBF4;color:#14213D;font:400 9.6pt/1.45 PJS,sans-serif;display:flex;flex-direction:column;justify-content:space-between}
.isi{padding:11mm 15mm 0;flex:1;display:flex;flex-direction:column;justify-content:space-between;padding-bottom:7mm}
.merek{display:flex;align-items:center;gap:2.2mm;font-weight:800;font-size:15pt;letter-spacing:-.03em}
.merek img{width:8mm;height:8mm}
h1{font-size:27pt;line-height:1.12;letter-spacing:-.03em;font-weight:800;margin:5mm 0 3mm;max-width:165mm}
.lead{font-size:11pt;color:#3E475C;max-width:168mm}
.shots{display:flex;gap:5mm;align-items:flex-end}
.shots figure{flex:none}
.shots img{display:block;width:100%;border:.25mm solid #DAD4C6;border-radius:2mm}
.shots .koperasi-kasir{width:106mm}
.shots .koperasi-kasbon,.shots .koperasi-laba{width:32mm}
figcaption{font-weight:700;font-size:9pt;margin-top:1.4mm}
.kecil{font-size:8pt;color:#535C70;margin-top:1mm}
table{width:100%;border-collapse:collapse}
th,td{text-align:left;vertical-align:top;padding:2mm 4mm 2mm 0;border-bottom:.25mm solid #DDD6C7}
thead th{font-size:8.6pt;color:#535C70;padding-top:0}
thead th:last-child{color:#0F7B5F}
tbody th{width:37mm;font-weight:800}
td{width:60mm;color:#535C70}
td:last-child{width:auto;color:#14213D;font-weight:600;padding-right:0}
.kop-lain{display:grid;grid-template-columns:repeat(3,1fr);gap:7mm}
dt{font-weight:800;font-size:10pt;line-height:1.3}
dd{margin-top:1mm;color:#535C70;font-size:9pt}
.kaki{background:#0A5A45;color:#fff;padding:8mm 15mm 9mm;display:grid;grid-template-columns:1.35fr 1fr;gap:12mm;align-items:center}
.kaki b{font-size:10.5pt}
.angka{font-size:23pt;font-weight:800;letter-spacing:-.03em;line-height:1.2}
.angka small{font-size:10.5pt;font-weight:600;letter-spacing:0}
.kaki p{color:#E3F1EC;font-size:8.8pt;margin-top:1mm}
.kaki .angka{color:#fff;font-size:23pt}
.kontak{border-left:.25mm solid rgba(255,255,255,.35);padding-left:10mm}
.kontak a{display:block;color:#fff;text-decoration:none;font-weight:800;font-size:14pt;line-height:1.35}
.kontak span{color:#E3F1EC;font-size:8.8pt;display:block}
.kontak span+a{margin-bottom:2.5mm}
</style></head><body>
<div class="isi">
  <div>
    <div class="merek"><img src="${aset('img/logo-mark.svg', 'image/svg+xml')}" alt="">sirko</div>
    <h1>${JUDUL}</h1>
    <p class="lead">${PENGANTAR}</p>
  </div>
  <div><div class="shots">${img(GAMBAR.kasir)}${img(GAMBAR.kasbon)}${img(GAMBAR.laba)}</div><p class="kecil">Tampilan asli aplikasi, diisi data contoh.</p></div>
  ${tabel()}
  <div>${lain()}<p class="kecil" style="margin-top:4mm">${BATAS}</p></div>
</div>
<div class="kaki">
  <div><b>${HARGA.nama}</b><p class="angka">${HARGA.bulan} <small>per bulan</small></p><p>Atau ${HARGA.tahun} per tahun. ${HARGA.isi} ${HARGA.catatan}</p><p>${HARGA.gratis}</p></div>
  <div class="kontak">${wa ? `<span>Tanya admin lewat WhatsApp</span><a href="${escAttr(wa)}">${escHtml(waDisplay())}</a>` : ''}<span>Lihat dan coba di</span><a href="${escAttr(siteUrl(KOPERASI_PATH))}">${escHtml(siteHost())}</a></div>
</div>
</body></html>`;
}
