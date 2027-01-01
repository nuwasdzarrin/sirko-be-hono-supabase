# ATM: aplikasi-kasir-excel-gratis

- Kata kunci fokus: **aplikasi kasir excel gratis**
- Terbit: 24 Jan 2027 · kategori Tips Sirko
- Niat pencari: ingin file kasir Excel gratis atau cara membuatnya. Sebagian berharap unduhan "full version".
- Kanibalisasi: `/alat/template-stok-barang-excel` adalah unduhan stok, bukan kasir; `/aplikasi-kasir-laptop` adalah halaman solusi. Keduanya ditautkan.

## Amati: 3 pesaing (dibaca lewat WebFetch, 1 Jan 2027)

Jumlah kata adalah perkiraan alat pembaca.

| # | URL | ± Kata | Struktur | Tabel / FAQ | Terbit / update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://ngulikdata.com/blog/aplikasi-kasir-excel | 2.200–2.750 | 4 sheet; VLOOKUP; Data Form; rekap dan stok; contoh seminggu; kesalahan; FAQ | 3 tabel; FAQ 5 | 1 Sep 2025 | Paling lengkap; menyebut batas praktis Excel | Bergantung Data Form (tidak ada di Mac dan Sheets); tanpa laba per transaksi |
| 2 | https://pos.mekari.com/blog/cara-membuat-aplikasi-kasir-di-excel | 2.000–2.500 | 6 langkah; kesalahan; kapan beralih; FAQ | Tanpa tabel; FAQ 3 | 30 Jun 2026 | Rumus jelas, ada diskon dan PPN | Judul 7 cara, isi 6; tanpa kembalian dan laba; contoh kafe |
| 3 | https://www.jurnal.id/id/blog/aplikasi-kasir-excel-gratis-full-version/ | 1.000–1.200 | Daftar 7 file kasir Excel; promosi | Tanpa tabel; tanpa FAQ | Update 22 Jul 2026 | Sesuai pencari unduhan | Tanpa tautan unduh, pengembang, rumus, atau peringatan makro |

## Tiru

Struktur lembar, VLOOKUP, rekap, stok, kesalahan umum, kapan beralih, FAQ.

## Celah yang kita isi

1. Kasir tanpa makro dan tanpa Data Form: ketik langsung di log, total nota dipanggil dengan nomor nota lewat SUMIFS.
2. Laba per baris dan laba kotor harian.
3. Peringatan file .xlsm dari internet dengan sumber Microsoft.
4. Format Text untuk barcode, scanner USB di Excel.
5. Simulasi baris per bulan dan kebiasaan satu file per bulan.

**Hal unik:** rancangan kasir berbasis nomor nota yang siap salin, serta simulasi pertumbuhan baris (grafik) dan contoh angka jebakan perubahan harga.

Semua rumus dicoba di Excel desktop lewat buku kerja uji dengan angka contoh artikel (total nota 1 Rp37.000, kembalian Rp13.000, omzet Rp84.500, laba Rp11.600).

## Outline

Unduh atau buat sendiri → Produk → Penjualan → Kasir → Rekap → jebakan harga → file menjadi berat (grafik) → kapan tidak cukup → Tanya jawab (5)

## Sumber fakta (dibuka 1 Jan 2027)

- Makro dari internet diblokir: https://learn.microsoft.com/en-us/microsoft-365-apps/security/internet-macros-blocked
- Excel web gratis, 5 GB: https://www.microsoft.com/id-id/microsoft-365/free-office-online-for-the-web
- Notasi ilmiah untuk 12 digit atau lebih: https://support.microsoft.com/en-us/office/display-numbers-in-scientific-exponential-notation-f85a96c0-18a1-4249-81c3-e934cd2aae25
- 1.048.576 baris: https://support.microsoft.com/en-us/office/excel-specifications-and-limits-1672b34d-7043-467e-8e27-269d656771c3
- MAXIFS mulai Excel 2019: https://support.microsoft.com/en-us/office/maxifs-function-dfd611e6-da2c-488a-919b-9b6376b28883

## Tautan internal

`/aplikasi-kasir-laptop`, `/alat/template-stok-barang-excel`, `/blog/cara-membuat-barcode-barang-toko`, `/blog/contoh-nota-penjualan`, `/blog/contoh-laporan-penjualan-harian`, `/app/daftar`

## Prompt sampul

SAMPUL: Flat warm vector illustration, 1200x630, cream background. At the counter of a small Indonesian toko kelontong, an Indonesian woman shop owner in her 40s wearing a simple hijab types on an open laptop, the screen shows only an abstract grid of plain colored cells, a handheld barcode scanner and a tray of eggs rest beside the laptop, shelves of rice sacks and cooking oil bottles behind her. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere.
