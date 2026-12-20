# Brief penulisan batch Desember 2026 (20–31 Des)

Tambahan atas `BRIEF.md` (tetap berlaku seluruhnya, kecuali bagian **Grafik** di bawah yang menggantikan
aturan "gambar di isi: jangan"). Metode: ATM — baca 3 artikel teratas Google, lalu tulis yang lebih baik.

## Alur kerja per artikel

1. **Baca 3 artikel teratas yang relevan** dari daftar SERP di bawah (dicek di Google hl=id gl=id,
   20 Des 2026). Lewati hasil yang tidak relevan/tidak bisa dibaca (Instagram, TikTok, Facebook, Scribd,
   YouTube, Play Store) dan ambil hasil organik berikutnya. Baca halamannya sungguhan (WebFetch), jangan
   menebak dari judul.
2. **Tulis analisis** di `pendukung/seo/konten/<slug>.atm.md` (contoh format: `cara-menagih-hutang-pelanggan.atm.md`):
   tabel 3 pesaing (URL, perkiraan jumlah kata, struktur H2, ada tabel/FAQ/gambar/data, tanggal terbit/update,
   kekuatan, kelemahan), "celah yang kita isi", outline kita, dan **prompt sampul** (bahasa Inggris, gaya di BRIEF.md).
3. **Tulis artikel** `content/site/<slug>.md` (format frontmatter persis BRIEF.md; `published_at` sesuai jadwal,
   jam 08.00 WIB). Target **1.600–2.300 kata**, lebih lengkap dari ketiganya. Wajib:
   - kata kunci fokus di paragraf pertama, di judul, di meta_title, di minimal satu `##`;
   - **minimal 2 tabel** (perbandingan/ringkasan/contoh format) yang benar-benar membantu;
   - **1 grafik** (lihat bawah);
   - contoh angka/ilustrasi warung yang realistis — tandai sebagai *ilustrasi* bila bukan data nyata;
   - fakta eksternal terkini (aturan, harga, data BPS dsb.) diberi sumber tautan + "(dicek Desember 2026)";
     cek lewat WebSearch/WebFetch, jangan dari ingatan. Kalau tidak yakin, jangan tulis angkanya;
   - `## Tanya jawab` 3–5 `###` (jadi FAQ schema otomatis);
   - penutup + ajakan ke web app (`/app/daftar`), sebut fitur Sirko yang relevan secara jujur;
   - tautan internal: 1 halaman fitur + ≥2 artikel, **hanya** URL di daftar "Sudah tayang" atau artikel batch
     ini yang jadwalnya **lebih awal** dari artikel yang sedang ditulis.
4. Batas meta (divalidasi test): `meta_title` ≤60 karakter, `meta_description` 120–160 karakter
   (beri tanda kutip bila memuat titik dua), kata pertama focus_keyword harus muncul di title/meta_description.

## Grafik (1 per artikel)

Tulis data grafik di `pendukung/seo/konten/grafik/<slug>.json` — gambar dibuat otomatis dari file ini
(1200×675 WebP, diunggah ke R2). Format:

```json
{
  "slug": "<slug>",
  "type": "bar",            // "bar" (batang tegak, ≤8 label) atau "hbar" (batang mendatar, label panjang, ≤10)
  "title": "Judul grafik singkat (≤60 karakter)",
  "subtitle": "Keterangan satu baris (≤90 karakter)",
  "unit": "Rp",             // "Rp" | "%" | "" — format angka di label batang
  "labels": ["…", "…"],
  "values": [123, 456],
  "highlight": 2,           // opsional: indeks batang yang diberi warna aksen
  "note": "Sumber: … / Ilustrasi warung contoh, bukan data nyata."
}
```

Sisipkan di artikel (di bagian yang membahas datanya), tepat seperti ini, lalu satu baris keterangan miring:

```md
![<alt deskriptif, sebut isi grafik>](https://media.sirkopos.com/prod/site/blog/<slug>-grafik.webp#w=1200&h=675)

*Grafik: <keterangan singkat>. <Sumber atau "ilustrasi">.*
```

Angka di grafik harus sama dengan angka di teks/tabel artikel.

## Fakta Sirko tambahan (dicek di kode web app, 20 Des 2026)

- Produk bisa diberi **stok minimum** → Beranda menampilkan "Stok menipis"; filter produk: menipis, kedaluwarsa.
- Produk bisa diberi **tanggal kedaluwarsa** (satu tanggal per produk) → tanda "hampir kedaluwarsa" 30 hari
  sebelumnya dan "kedaluwarsa". (Jangan klaim per-batch/FEFO otomatis.)
- **Stok masuk** (scan beruntun), **pembelian dari supplier** + hutang supplier, **stok opname**.
- **Shift kasir**: kas awal, kas seharusnya (dihitung sistem), kas fisik → selisih terlihat.
- **Karyawan dengan PIN & hak akses** dan ringkasan per karyawan = paket **Juragan**.
  Ekspor Excel/PDF = Juragan. Laporan penjualan & laba di layar = gratis.
- Kas & dompet (laci, rekening/e-wallet) dengan transfer antar-dompet; laporan arus kas.
- Batasan klaim lain: lihat BRIEF.md "JANGAN klaim".

## Sudah tayang (boleh ditautkan)

Halaman: /aplikasi-kasir-warung, /aplikasi-kasir-offline, /aplikasi-kasir-gratis, /aplikasi-kasir-grosir,
/aplikasi-kasir-online, /aplikasi-kasir-laptop, /aplikasi-kasir-iphone, /aplikasi-kasbon,
/jualan-pulsa-token-listrik, /pengganti-mitra-tokopedia, /alat/template-buku-hutang, /alat/kalkulator-laba-warung.

Blog (/blog/…): barang-terlaris-warung-sembako, cara-menghitung-hpp-toko-kelontong, aplikasi-kasir-toko-sembako,
apa-itu-ppob, cara-stok-opname-toko-kelontong, pengganti-bukukas-dan-alternatif-bukuwarung, qasir-vs-kasir-pintar,
cara-jualan-pulsa-di-warung, contoh-buku-hutang-warung, pembukuan-warung-sembako, cara-pasang-sirko-tanpa-play-store,
cara-menentukan-harga-jual-barang-warung, modal-buka-warung-sembako, untung-jualan-token-listrik-di-warung,
cara-menghitung-laba-toko-kelontong, cara-mencatat-hutang-pelanggan-warung; 22 Des: cara-menagih-hutang-pelanggan.

## Jadwal batch (1 artikel/hari, 08.00 WIB)

| Tgl | Slug | Kata kunci fokus | Kategori | 3 teratas Google (20 Des, sebelum disaring) |
|---|---|---|---|---|
| 20 | barang-terlaris-warung-sembako | (sudah tayang) | | |
| 21 | omzet-warung-sembako-per-hari | omzet warung sembako per hari | Keuangan Toko | kiosbank.id/usaha-toko-kelontong/ · paxel.co/id/berita-dan-promo/berapa-rincian-modal-usaha-sembako-kecil-kecilan-di-rumah · ugm.ac.id/id/berita/22879-usaha-toko-kelontong-granita-elsara-raup-omset-380-juta-per-bulan/ (sisanya FB/IG — SERP lemah) |
| 22 | cara-menagih-hutang-pelanggan | (sudah terjadwal) | | |
| 23 | cara-mencatat-stok-barang | cara mencatat stok barang | Panduan Warung | mekari.com/blog/contoh-pembukuan-stok-barang-masuk-dan-keluar/ · www.ecount.com/id/ecount/trial/manajemen-stok-barang · www.foliopos.com/blog/detail/cara-membuat-buku-stok-barang-dan-contohnya-agar-mudah-dipantau · (cadangan: boxhero.io/id/blog/cara-mencatat-stok-barang-di-excel-panduan-rumus-dan-batasannya, rapihin.id/pembukuan-toko-kelontong/) |
| 24 | cara-mengatur-keuangan-warung | cara mengatur keuangan warung | Keuangan Toko | pnm.co.id/berita/9-cara-mengelola-keuangan-warung-dengan-baik · www.uam.ac.id/2025/12/09/7-cara-mengatur-keuangan-usaha-kecil-agar-tidak-boncos-dan-cepat-balik-modal/ · www.bankmandiri.co.id/livin-merchant/cara-efektif-mengelola-keuangan-usaha-anda · (cadangan: bukuwarung.com/tips-mengelola-keuangan-usaha-kecil/) |
| 25 | contoh-laporan-penjualan-harian | contoh laporan penjualan harian | Keuangan Toko | niagawan.com/id/laporan-penjualan-harian/ · www.paper.id/blog/akuntansi/contoh-laporan-penjualan-harian/ · www.bee.id/blog/contoh-laporan-penjualan-harian-toko-sembako/ · (cadangan: ngulikdata.com/blog/laporan-penjualan-toko-sembako) |
| 26 | tutup-buku-akhir-tahun-warung | tutup buku akhir tahun | Keuangan Toko | www.pnm.co.id/berita/7-cara-tutup-buku-akhir-tahun-untuk-umkm-&-contoh-lengkapnya · estabiz.xlsmart.co.id/id/blogs/checklist-tutup-buku-akhir-tahun-untuk-usaha-kecil · monitpay.com/id/blog/checklist-tutup-buku-akhir-tahun-year-end-closing · (cadangan: loonas.id/blog/tutup-buku-akhir-tahun-umkm/) |
| 27 | cara-mengelola-barang-kadaluarsa | cara mengelola barang kadaluarsa | Panduan Warung | cooca.id/blog/cara-mengelola-barang-kedaluwarsa · ihwan.id/kasirpos/barang-kedaluwarsa-di-toko · turboly.com/blog/2018/07/mengelola-barang-kadaluwarsa/ · (cadangan: foliopos.com/blog/detail/cara-mengurangi-barang-kedaluwarsa-di-minimarket) |
| 28 | cara-menjadi-agen-ppob | cara menjadi agen ppob | Pulsa & PPOB | kiosbank.id/cara-bisnis-ppob/ · www.fastpay.co.id/blog/daftar-ppob-resmi-terbaru.html · mpstore.co.id/ppob · (cadangan: fazz.com/id/newsroom/billfazz/mitra-ppob/) |
| 29 | cara-agar-warung-ramai-pembeli | cara agar warung ramai pembeli | Panduan Warung | www.fastpay.co.id/blog/12-tips-membuat-warung-ramai-pembeli.html · ukmindonesia.id/baca-deskripsi-posts/12-tips-agar-warung-sembako-ramai-pembeli-mana-yang-sudah-diterapkan · www.reklamekita.com/tips-marketing/tips-agar-warung-ramai-pembeli/ |
| 30 | cara-mencari-supplier-sembako | cara mencari supplier sembako | Panduan Warung | www.bukuwarung.com/inspirasi/usaha-warung-sembako/ · ketoko.co.id/blog/read/cara-memulai-usaha-grosir-sembako-dari-nol-hingga-menemukan-supplier-terbaik · www.cimbniaga.co.id/id/inspirasi/bisnis/usaha-sembako · (SERP lemah: Quora/FB) |
| 31 | cara-mencegah-kecurangan-karyawan-toko | cara mencegah kecurangan karyawan | Panduan Warung | posretail.id/artikel/cara-mencegah-kecurangan-kasir-toko-retail · rebill-pos.com/id/blog/mencegah-kecurangan-karyawan-di-kasir · pos.mekari.com/blog/cara-mencegah-kecurangan-karyawan-di-kasir · (cadangan: kasflo.id/cara-mencegah-kecurangan-karyawan-toko/) |

Catatan kanibalisasi: 24 (mengatur keuangan = kebiasaan & pemisahan uang) ≠ pembukuan-warung-sembako
(format catatan); 25 (laporan penjualan harian = format laporan & cara membaca) tautkan ke pembukuan;
23 (pencatatan stok harian, kartu stok) tautkan ke stok opname (hitung fisik berkala).
