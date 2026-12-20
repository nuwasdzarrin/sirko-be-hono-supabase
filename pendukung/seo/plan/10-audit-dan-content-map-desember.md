# 10 · Audit SEO & content map 20–31 Desember 2026

Dicek 20 Desember 2026, 4 minggu setelah situs tayang dan mulai mendapat impresi di GSC.
Brief penulisan batch ini: `pendukung/seo/konten/BRIEF-DESEMBER.md`.

## 1. Ringkasan: kurang apa?

| # | Area | Temuan | Dampak | Status |
|---|---|---|---|---|
| 1 | Teknis | `http://sirkopos.com/…` menjawab **200** (tidak dialihkan ke https) → dua versi setiap URL | Konten ganda, sinyal kanonik terpecah | **Diperbaiki** (301 di aplikasi, branch ini). Tetap nyalakan *Always Use HTTPS* di Cloudflare sebagai lapis kedua |
| 2 | Teknis | Artikel terjadwal: `dateModified` (tanggal dibuat, mis. 23 Nov) **lebih awal** dari `datePublished` (13 Des); `lastmod` sitemap ikut lama | Schema tidak konsisten; crawler bisa menganggap URL tidak berubah | **Diperbaiki** (`modifiedOf` = maks(diubah, terbit)) |
| 3 | Data | GSC dibaca lewat akun pemilik di Chrome (lihat §1b) | — | Selesai |
| 4 | Konten | 16 artikel + 12 halaman fitur; klaster **Stok**, **Keuangan harian**, **Operasional/karyawan**, **Pemasok** masih tipis | Otoritas topikal kurang; tautan internal antarartikel sedikit | Batch Desember mengisi 4 klaster ini |
| 5 | Konten | Artikel lama tidak punya grafik/data visual; pesaing atas juga jarang | Peluang beda: grafik + tabel = lebih mudah dikutip (termasuk AI Overview) | Mulai batch ini: 1 grafik/artikel (`scripts/site-charts.ts`) |
| 6 | Tautan internal | Beranda hanya menautkan 3 artikel; indeks blog 12/halaman → artikel lama makin dalam | Artikel lama sulit dirayapi & kehilangan PageRank internal | Bulan 2: halaman hub per klaster (mis. `/panduan/stok-barang`) + blok "artikel pilar" di beranda |
| 7 | E-E-A-T | Penulis = Organisasi "Tim Sirko"; belum ada profil penulis/peninjau | Topik keuangan (YMYL ringan) lebih dipercaya bila ada orang nyata | Pemilik: tentukan 1 nama penulis/peninjau + halaman profil singkat |
| 8 | Off-page | Belum ada tautan balik berarti; profil merek di luar situs minim | Kueri komersial ("aplikasi kasir gratis") mustahil naik tanpa otoritas | Bulan 2: Google Business Profile, direktori aplikasi Indonesia, video tutorial YouTube, kalkulator/template sebagai magnet tautan |
| 9 | Komersial | Kueri besar dikuasai listicle vendor (lihat 08) | Konversi dari kueri informasional harus kuat | Setiap artikel menutup dengan ajakan ke `/app/daftar` + tautan halaman fitur relevan |

Yang **sudah baik** (jangan diubah): robots & sitemap (gambar ikut), kanonik, www→apex 301, slash akhir 301,
huruf besar 301, 404 benar, HSTS, schema BlogPosting + Breadcrumb + FAQ otomatis, Organization, feed `/feed.xml`,
`llms.txt`, IndexNow saat artikel terjadwal tayang, sampul WebP ≤100 KB di R2 dengan srcset, waktu respons
beranda ±0,23 dtk.

## 1b. Data Search Console (11 Nov – 18 Des 2026, Web)

**Total: 15 klik · 307 impresi · CTR 4,9% · posisi rata-rata 13,7.** Indeks: **34 halaman terindeks** (target bulan 1 ≥30 ✔),
15 tidak terindeks: 7 `/app/daftar?dari=…` (noindex, memang disengaja), 3 kanonik alternatif, 2 redirect,
1 404 (`media.sirkopos.com/` — akar domain R2, abaikan), 2 *crawled – currently not indexed*
(`/blog/contoh-buku-hutang-warung`, `/feed.xml`). `http://sirkopos.com/` sempat terindeks → kini 301.

Kueri yang terlihat (sisanya dianonimkan Google karena volume kecil):

| Kueri | Imp | Posisi | Halaman / tindakan |
|---|---|---|---|
| sirko | 10 | 5,4 | merek — wajar |
| aplikasi kasbon · kasbonan | 4 · 1 | 40,8 · 1,0 | `/aplikasi-kasbon` → judul kini diawali "Aplikasi Kasbon Gratis" |
| aplikasi kasir (untuk) toko sembako · toko kelontong · aplikasi toko kelontong · software warung sembako gratis | 3+2+2+1+1 | 20–99 | `/blog/aplikasi-kasir-toko-sembako`, `/aplikasi-kasir-warung` — perkuat bulan 2 (tautan internal, data) |
| aplikasi kasir untuk pc · software kasir gratis untuk pc · download software kasir gratis untuk pc · free download aplikasi kasir offline pc · aplikasi kasir pc free · download aplikasi kasir (toko) gratis (pc) · software kasir pc · aplikasi toko gratis untuk pc | 15 total | 14–98 | **Permintaan "PC" nyata** → `/aplikasi-kasir-laptop` kini diarahkan ke "PC & laptop, tanpa download" (judul, H2, FAQ download & offline) |
| ppob · warung pulsa | 2 · 1 | 120 · 58 | kata umum, belum target |
| harga token listrik di warung | 1 | 1,0 | `/blog/untung-jualan-token-listrik-di-warung` |
| cara menampilkan web di layar utama hp | 1 | 10 | `/blog/cara-pasang-sirko-tanpa-play-store` → meta_title kini memuat "HP Android & iPhone" |
| pembiayaan modal kerja persediaan barang warung sembako | 1 | 57 | `/blog/modal-buka-warung-sembako` |

Halaman dengan impresi tapi 0 klik di posisi 5–8 (kandidat perbaikan judul setelah datanya cukup, ±4 minggu lagi):
`/blog/cara-pasang-sirko-tanpa-play-store` (57 imp, pos 7,5), `/blog/untung-jualan-token-listrik-di-warung` (41, 5,6),
`/blog/cara-menentukan-harga-jual-barang-warung` (30, 6,2), `/blog/qasir-vs-kasir-pintar` (22, 7,0).
Klik datang dari beranda (9), `/aplikasi-kasir-laptop` (2), `/syarat-ketentuan` (2), `/aplikasi-kasir-gratis` (1), `/tentang` (1).

## 2. Strategi kata kunci batch Desember

Pola: kueri **informasional pemilik warung** yang (a) SERP-nya lemah (diisi Facebook/Instagram/Quora atau
artikel umum UMKM, bukan khusus warung), (b) dekat dengan fitur Sirko sehingga ajakan mendaftar terasa wajar,
(c) tidak memakan kata kunci artikel yang sudah ada. Musiman: **tutup buku akhir tahun** dijadwalkan 26 Des
(orang mencarinya pada minggu terakhir Desember, bukan tanggal 31).

| Tgl | Artikel | Kata kunci fokus | Klaster | Kekuatan SERP (20 Des) | Fitur Sirko yang dihubungkan |
|---|---|---|---|---|---|
| 20 | barang-terlaris-warung-sembako | (sudah tayang) | Stok | — | Laporan barang terlaris |
| 21 | omzet-warung-sembako-per-hari | omzet warung sembako per hari | Keuangan | **Lemah** (FB/IG, berita) | Laporan penjualan & laba |
| 22 | cara-menagih-hutang-pelanggan | (terjadwal sebelumnya) | Kasbon | — | Kasbon & cicilan |
| 23 | cara-mencatat-stok-barang | cara mencatat stok barang | Stok | Sedang (vendor POS) | Stok masuk, stok minimum |
| 24 | cara-mengatur-keuangan-warung | cara mengatur keuangan warung | Keuangan | Sedang (bank/PNM, umum UMKM) | Kas & dompet |
| 25 | contoh-laporan-penjualan-harian | contoh laporan penjualan harian | Keuangan | Sedang (template, Scribd) | Laporan harian |
| 26 | tutup-buku-akhir-tahun-warung | tutup buku akhir tahun | Keuangan | Sedang (umum UMKM, belum khusus warung) | Laporan, stok opname |
| 27 | cara-mengelola-barang-kadaluarsa | cara mengelola barang kadaluarsa | Stok | Lemah–sedang (blog POS kecil) | Tanggal kedaluwarsa + peringatan |
| 28 | cara-menjadi-agen-ppob | cara menjadi agen ppob | PPOB | Sedang (penyedia PPOB) | PPOB di kasir |
| 29 | cara-agar-warung-ramai-pembeli | cara agar warung ramai pembeli | Operasional | **Lemah** (TikTok/IG + 2 blog) | Laporan transaksi, PPOB, kasbon |
| 30 | cara-mencari-supplier-sembako | cara mencari supplier sembako | Pemasok | **Lemah** (Quora/FB) | Pembelian & hutang supplier |
| 31 | cara-mencegah-kecurangan-karyawan-toko | cara mencegah kecurangan karyawan | Operasional | Sedang (vendor POS) | Shift kasir, karyawan PIN (Juragan) |

Semua tayang 08.00 WIB (terjadwal lewat `published_at`; IndexNow otomatis saat tayang). Analisis 3 teratas per
kata kunci: `pendukung/seo/konten/<slug>.atm.md`. Data grafik: `pendukung/seo/konten/grafik/<slug>.json`.

## 3. Standar "lebih baik dari 3 teratas"

Setiap artikel batch ini wajib: 1.600–2.300 kata; ≥2 tabel (perbandingan/format siap tiru); 1 grafik;
contoh angka warung (ditandai ilustrasi); fakta eksternal bersumber + "(dicek Desember 2026)"; FAQ 3–5;
tautan internal 1 halaman fitur + ≥2 artikel; ajakan ke `/app/daftar`.

## 4. Pemantauan (setelah akses GSC tersedia)

- 27–28 Des: cek pengindeksan 10 URL baru (Inspeksi URL → minta pengindeksan bila belum).
- Awal Januari (laporan bulan 1, lihat 09): kueri posisi 8–30 → perbarui artikelnya dulu sebelum menulis baru.
- Target klaster: setiap klaster minimal 4 artikel saling bertaut sebelum membuat halaman hub.

## 5. Rencana bulan 2 (ringkas)

1. Halaman hub klaster (Stok, Keuangan, Kasbon, PPOB, Operasional) + tautan dari beranda.
2. Template unduhan "format excel stok barang" & "laporan penjualan harian" (kueri volume tinggi, pola menang SERP).
3. Halaman penulis/peninjau (E-E-A-T).
4. Off-page: Google Business Profile, 5 direktori aplikasi Indonesia, 3 video tutorial (YouTube) yang menautkan ke artikel.
5. Perbarui artikel lama dengan grafik (mulai dari yang impresinya tertinggi di GSC).
