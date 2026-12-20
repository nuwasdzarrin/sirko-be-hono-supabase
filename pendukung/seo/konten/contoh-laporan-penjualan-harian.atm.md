# ATM — contoh-laporan-penjualan-harian

- Kata kunci fokus: **contoh laporan penjualan harian** (sekunder: laporan penjualan harian toko sembako, format laporan penjualan harian excel, rekap penjualan harian, cara membuat laporan penjualan harian)
- Terbit: 25 Des 2026 · kategori Keuangan Toko
- Niat pencari: informasional-praktis. Ingin **contoh format yang bisa ditiru** (tabel/template), rumus Excel, dan cara membuatnya. Konteks kita: warung/toko sembako dengan banyak transaksi kecil, kasbon, QRIS, dan PPOB.
- Kanibalisasi: `/blog/pembukuan-warung-sembako` membahas 5 catatan pembukuan + rekap laba bulanan. Artikel ini fokus pada **format laporan penjualan satu hari dan cara membacanya** (per transaksi, per barang, per metode bayar, PPOB, jam ramai, margin, rekap mingguan). Tautkan ke pembukuan untuk belanja stok, biaya, laba bulanan.

## Amati: 3 pesaing (SERP Google ID, dicek 20 Des 2026; dibaca via WebFetch)

| # | URL | ± Kata | Struktur H2 | Tabel / FAQ / gambar / data | Terbit / update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://niagawan.com/id/laporan-penjualan-harian/ | 3.000–3.500 | 11 H2: contoh warung makan sehari, template Excel/PDF, isi kolom demi kolom, tulis tangan vs Excel vs aplikasi, 5 langkah tutup toko, contoh sembako & toko baju (H3), rekap mingguan/bulanan, cara membaca (4 hal), kesalahan, penjualan ≠ laba, kapan manual tidak cukup, FAQ 12 | Banyak tabel (transaksi, 5 rumus Excel, kolom, perbandingan, rekap mingguan, kesalahan); 3 gambar; FAQ 12; template unduhan | Update 17 Sep 2026 | Paling lengkap; rumus SUMIF; cara membaca (laris, jam ramai, rata-rata, non-tunai); perbandingan 3 cara | Contoh harian = **warung makan**; sembako hanya ringkasan per kategori tanpa daftar transaksi; tanpa kolom satuan; kasbon cuma 1 baris + 1 FAQ; **tanpa rekap PPOB**; jam ramai dijelaskan tanpa contoh data; tanpa bayar campur (split); tanpa laba per barang |
| 2 | https://www.paper.id/blog/akuntansi/contoh-laporan-penjualan-harian/ | ±600 | Apa itu, contoh, mengapa penting, promosi Paper.id | 1 tabel (distributor air minum B2B, tempo/piutang); 1 gambar; tanpa FAQ/rumus | Terbit 30 Apr 2025 | Definisi rapi; contoh ringkasan total/dibayar/piutang konsisten | Contoh B2B distributor, bukan ritel; tanpa rumus, tanpa laba, tanpa rekonsiliasi kas, tanpa QRIS/kasbon; tipis; promosi |
| 3 | https://www.bee.id/blog/contoh-laporan-penjualan-harian-toko-sembako/ | 1.700–1.900 | Kenapa perlu (5 H3), isi laporan, cara membuat (5 H3), contoh laporan sembako, solusi pengganti Excel, jenis pembukuan (5 H3), kesimpulan | Tabel hanya berupa **gambar** Excel; tanpa FAQ; rumus hanya disebut (SUM, AVERAGE, Pivot) | 12 Feb 2025, tidak diperbarui | Sudut toko sembako; kolom HPP & keuntungan; analisis tunai vs digital | **Angka tidak konsisten** (laba "Rp15.000.000" dari total Rp104.700), typo "RpRp"; tanpa rumus siap salin; tanpa rekonsiliasi kas, kasbon, PPOB; basi |

(Cadangan ngulikdata.com tidak dipakai; tiga teratas bisa dibaca.)

## Tiru (subtopik wajib)

- Definisi & isi kolom laporan penjualan harian.
- Contoh tabel transaksi dan per barang (dengan HPP/laba).
- Template/rumus Excel.
- Langkah tutup toko & pencocokan kas.
- Rekap mingguan dari harian.
- Cara membaca laporan (laris, jam ramai, rata-rata, non-tunai).
- Kesalahan umum; manual vs Excel vs aplikasi; penjualan ≠ laba; FAQ.

## Modifikasi (celah yang kita isi)

1. **Satu toko sembako, satu hari, angka saling cocok** dari Format 1 → 4 → grafik → rekap mingguan (*ilustrasi*), termasuk satuan (sak, kg, renceng).
2. **Rekap per metode bayar** lengkap: tunai/QRIS/transfer/kasbon + pembayaran kasbon lama (bukan omzet) + uang keluar laci → kas seharusnya vs fisik. Bayar campur ditulis rinci.
3. **Rekap PPOB terpisah** (pulsa/data/token) + cocokkan saldo deposit — tidak ada di pesaing.
4. **Rumus Excel lebih lengkap (11)**: SUMIF per metode, COUNTIFS/SUMIFS jam ramai dengan TIME, INDEX/MATCH barang teratas, margin, selisih kas; catatan pemisah `;` dan validasi data.
5. **Cara membaca dengan data**: laris menurut qty vs omzet vs laba (air mineral > beras), grafik jam ramai, rata-rata belanja, porsi kasbon, margin.
6. Fakta eksternal terkini: **MDR QRIS 0% usaha mikro s.d. Rp500.000, 0,3% di atasnya, efektif 1 Okt 2026** (Antara 17 Agu 2026).
7. Tabel kesalahan umum khas warung (kasbon dobel, split, PPOB dicampur) + FAQ 5.

## Kerangka akhir

- Pembuka (jawab langsung + kata kunci; satu toko contoh, ilustrasi)
- ## Apa saja isi laporan penjualan harian? (tabel kolom wajib/dianjurkan)
- ## Contoh laporan penjualan harian toko sembako (4 format)
  - ### Format 1: per transaksi (tabel 8 nota, kasbon & bayar campur)
  - ### Format 2: per barang (tabel omzet + modal + laba)
  - ### Format 3: rekap harian per metode bayar (tabel + kas seharusnya; MDR QRIS)
  - ### Format 4: rekap PPOB (tabel + saldo deposit)
- ## Rumus Excel untuk laporan penjualan harian (tabel 11 rumus)
- ## Cara membaca laporan penjualan harian (laris, jam ramai + **grafik** + tabel per jam, rata-rata & kasbon, margin)
- ## Contoh rekap mingguan dari laporan harian (tabel 7 hari)
- ## Manual, Excel, atau aplikasi kasir? (tabel)
- ## Kesalahan umum (tabel)
- ## Membuat laporan penjualan harian otomatis di Sirko
- ## Tanya jawab (5)
- Penutup + CTA

## Angka ilustrasi (harus konsisten)

- Penjualan barang Rp2.350.000 + PPOB Rp180.000 = Rp2.530.000; 72 transaksi; rata-rata ±Rp35.100.
- Metode: tunai 1.560.000, QRIS 420.000, transfer 300.000, kasbon 250.000 (±10%).
- Kas: 300.000 + 1.560.000 + 100.000 − 25.000 = 1.935.000; fisik 1.930.000; selisih −5.000.
- Laba barang 310.500 (margin 13,2%) + PPOB 12.000 = 322.500.
- Per jam (grafik): 310/420/260/180/230/520/450/160 ribu; transaksi 9/12/8/6/7/14/11/5.
- Mingguan: 433 transaksi, Rp13.900.000, laba Rp1.791.500; Sabtu+Minggu ±35%.

## Tautan internal

- Fitur: `/aplikasi-kasir-warung`
- Artikel: `/blog/pembukuan-warung-sembako`, `/blog/barang-terlaris-warung-sembako`, `/blog/cara-menghitung-laba-toko-kelontong`, `/blog/apa-itu-ppob`
- CTA: `/app/daftar`

## Fakta Sirko yang dipakai (dicek di `web-app/src/pages/laporan.tsx`, `ppob.tsx`, `shift.tsx`)

- Laporan tab Penjualan: jumlah transaksi, unit terjual, omzet, rata-rata/transaksi, lunas/sebagian/kredit, belum tertagih.
- Tab Laba (izin lihat laba): pendapatan setelah diskon, HPP, laba kotor, margin.
- Tab Arus Kas: penjualan per metode bayar + pelunasan hutang. Tab Produk: qty, omzet, laba.
- Riwayat PPOB terpisah; shift: kas awal, kas seharusnya, kas fisik → selisih.
- Ekspor Excel/PDF = Juragan (Rp49.000/bln). Tidak diklaim: laporan per jam.

## Kenapa artikel kita lebih baik

- Satu-satunya dengan contoh **toko sembako sehari penuh yang angkanya cocok** dari nota sampai rekap mingguan (bee.id angkanya salah, niagawan contohnya warung makan).
- Satu-satunya yang membahas **kasbon + pembayaran kasbon lama + bayar campur + PPOB** di laporan harian.
- Rumus Excel terbanyak dan siap salin, termasuk jam ramai dan selisih kas.
- Cara membaca laporan dengan contoh angka dan grafik jam ramai.
- Fakta MDR QRIS terbaru (Okt 2026), tabel kesalahan khas warung, FAQ.

## Prompt sampul (Gemini)

```
Flat warm vector illustration, 1200x630, cream background. Late afternoon inside a small Indonesian grocery shop (toko sembako): a middle-aged Indonesian woman shop owner in a simple hijab sits behind the wooden counter, calmly counting banknotes from an open cash drawer while glancing at an Android phone showing an abstract bar chart and simple list rows. A small notebook and calculator lie beside her. Shelves behind her hold rice sacks, cooking oil pouches, egg trays, instant noodle packs and sachet strips. Calm, organized end-of-day mood. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere.
```
