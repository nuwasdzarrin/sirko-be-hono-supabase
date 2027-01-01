# ATM — sistem-titip-jual-di-warung

- Kata kunci fokus: **sistem titip jual di warung** (sekunder: konsinyasi, titip jual, bagi hasil titip jual, nota titip jual)
- Terbit: 18 Jan 2027 · kategori Panduan Warung
- Niat pencari: praktis. Pemilik warung atau penitip ingin tahu cara bagi hasil, cara mencatat, dan siapa menanggung sisa.
- Sudut kita: pemilik warung sebagai penerima titipan.

## Amati: 3 pesaing (dibaca lewat WebFetch, 1 Jan 2027)

| # | URL | ± Kata | Struktur H2 | Tabel / FAQ / Gambar / Data | Terbit | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://kasiryuk.com/id/blog/sistem-titip-jual-di-warung | 550–600 | 6 langkah (aturan bagi hasil, catat setoran, hitung laku, sisa & rusak, jadwal bayar, pisahkan stok); kapan pindah ke aplikasi | Tanpa tabel; tanpa FAQ; 1 foto; 1 contoh (30 keripik, sisa 8, setor Rp4.000 → Rp88.000) | 1 Des 2026 | Paling pas dengan niat pencari; singkat, rumus jelas | Tanpa contoh nota/kesepakatan; model persen tanpa angka; barang hilang dan beli putus tidak dibahas |
| 2 | https://yapos.id/wawasan/konsinyasi-titip-jual/ | 1.600 | Definisi; bagi hasil; modal tertahan; pilih distro; menambah toko; kesalahan; ringkasan; FAQ | Tanpa tabel; 4 FAQ; contoh kaos komisi 25% | 12 Nov 2026 | Rumus modal tertahan, contoh bertahap | Sudut pemilik merek kaos, bukan warung; tanpa catatan harian; tanpa contoh perjanjian |
| 3 | https://firstjournal.id/blog/cara-mencatat-transaksi-penjualan-konsinyasi-pembukuan-umkm | 2.300–2.600 | Jurnal sisi penitip; jurnal sisi penerima; biaya tambahan; 5 kesalahan; FAQ | 9 tabel jurnal; 5 FAQ; komisi 15–35% tanpa sumber | 4 Jul 2026 | Lengkap untuk akuntansi, angka konsisten | Bahasa debit-kredit, berat untuk warung; kerusakan/kehilangan tidak dibahas; tanpa templat laporan |

## Tiru

Dua model bagi hasil, rumus laku = titip − sisa, aturan sisa/rusak, jadwal bayar, pemisahan dari stok sendiri, kesalahan pencatatan, FAQ komisi wajar.

## Hal yang tidak ada di ketiganya

1. **Tabel titik impas titip jual vs beli putus** (30 donat: impas di 27 buah) + rumusnya. Ini pembeda utama.
2. **Teks kesepakatan siap salin** dan contoh nota titipan terisi.
3. Rekap setoran empat penitip dalam satu tabel, dengan pemisahan uang penitip dan uang warung.

## Outline kita

Jawaban langsung → harga setor vs persen → lima kesepakatan + teks siap salin → contoh nota → rekap harian + grafik → titip jual vs beli putus → memilih titipan → bila Anda penitip → cara manual di Sirko → tanya jawab.

## Cek hitungan

- Donat 24×2.000=48.000; 24×500=12.000. Gorengan 45×1.200=54.000; 45×300=13.500. Nasi 13×6.500=84.500; 13×1.500=19.500. Keripik 8×4.000=32.000; 8×1.000=8.000. Total 218.500 + 53.000 = 271.500.
- Beli putus: 2.500x − 54.000 = 500x → x = 27.

## Sumber & fakta

- Simulasi gorengan Mojok (27 Okt 2026): jual Rp1.000, setor Rp800, sisa ditanggung penitip. Ditulis jelas sebagai simulasi.
- Kisaran komisi 15–35% dari FirstJournal **tidak dipakai** karena tanpa sumber.
- Sirko tidak punya modul konsinyasi (BRIEF-JANUARI). Langkah manual dicek di `web-app/src/pages/laporan.tsx` (tab Produk: terjual, omzet, laba), `manage/repo.ts` (stockIn, adjustStock), `pages/kas.tsx`.

## Tautan internal

/aplikasi-kasir-warung · margin-keuntungan-warung-sembako (5 Jan) · cara-mengatur-keuangan-warung · cara-mengelola-barang-kadaluarsa · /app/daftar

## Prompt sampul

SAMPUL: Flat warm vector illustration, 1200x630, cream background. Early morning at a small Indonesian neighborhood warung: a middle-aged Indonesian woman home baker in a simple hijab and apron hands over a tray of sugar donuts and fried snacks to the warung owner, an Indonesian man in a polo shirt who is counting them and writing in an open notebook on top of a glass display case. Inside the case are wrapped rice parcels and bags of chips; shelves with groceries behind them. Friendly, trusting mood. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere.
