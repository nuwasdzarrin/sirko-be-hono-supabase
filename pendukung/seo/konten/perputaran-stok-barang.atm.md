# ATM — perputaran-stok-barang

- Kata kunci fokus: **perputaran stok barang** (sekunder: rasio perputaran persediaan, inventory turnover, lama stok mengendap, barang slow moving)
- Terbit: 30 Jan 2027 · kategori Keuangan Toko
- Niat pencari: rumus + contoh, lalu "angka saya bagus atau tidak, dan harus apa".
- Kanibalisasi: `/blog/cara-menghitung-hpp-toko-kelontong` = menghitung HPP (ditautkan); `/blog/barang-terlaris-warung-sembako` = daftar barang laris.

## Amati: 3 pesaing (hasil pencarian "cara menghitung perputaran stok barang persediaan toko", dibuka lewat WebFetch 1 Jan 2027)

| # | URL | ± Kata | Struktur H2 | Tabel / FAQ / Data | Terbit / update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://www.jurnal.id/id/blog/rasio-perputaran-persediaan | 1.800–2.000 | Pengertian; kenapa diukur; rumus; cara meningkatkan (5); dalam laporan keuangan; kesimpulan | Tanpa tabel/FAQ; 1 contoh | – / 13 Apr 2026 | Cara meningkatkan cukup lengkap | **Contoh salah**: 100 jt ÷ 250 jt ditulis 0,6 (seharusnya 0,4); rumus memakai penjualan padahal definisinya HPP |
| 2 | https://accurate.id/marketing-manajemen/rasio-perputaran-persediaan/ | 1.000–1.200 | Apa itu; manfaat; cara menghitung; tips (5); penutup | Tanpa tabel/FAQ; 1 contoh | 30 Jan 2023 / 11 Agu 2025 | Penjelasan kenapa memakai rata-rata | **Kesalahan contoh yang sama** (0,6); HPP dan penjualan tercampur; tidak diubah ke hari |
| 3 | https://ukmindonesia.id/baca-deskripsi-posts/inventory-turnover | 500–600 | H3: pengertian; cara perhitungan; kelebihan | Tanpa tabel, FAQ, dan contoh angka | 18 Jun 2022 | Singkat; memberi rumus hari (DSI) | Memakai "harga pokok produksi"; tanpa contoh; tanpa tindak lanjut |

Kesalahan 0,6 di #1 dan #2 dicek langsung di teks halaman (Rp100.000.000 ÷ ((Rp300.000.000 + Rp200.000.000) ÷ 2)). Di artikel disebut tanpa nama merek.

## Tiru

Pengertian, rumus, rata-rata persediaan, rumus hari, arti tinggi/rendah, cara meningkatkan, perbandingan hanya dengan usaha sejenis.

## Celah yang kita isi (Modifikasi)

1. **Yang tidak ada di ketiganya: tabel per kategori warung yang diubah menjadi rupiah modal yang bisa dicairkan** (Rp1.950.000).
2. Cara cepat per barang tanpa HPP ("cukup untuk berapa hari").
3. Koreksi dua kesalahan hitung yang umum.
4. Perputaran × untung (beras vs mainan), konversi bulan/tahun/hari.
5. Pembanding nyata bersumber (pengelola Alfamart) dengan peringatan agar tidak dijadikan target; kapan angkanya menipu; FAQ 5.

## Outline

Jawaban langsung → rumus + contoh → dua kesalahan → per kategori (grafik) + modal cair → cara cepat per barang → angka ideal + konversi → untung × putaran → cara mempercepat → kapan menipu → data dari Sirko → tanya jawab.

## Grafik

`grafik/perputaran-stok-barang.json`: lama stok per kategori 10, 15, 20, 30, 45, 60 hari = kolom tabel kategori.

## Sumber luar

- https://stockanalysis.com/quote/idx/AMRT/financials/ratios/ : inventory turnover AMRT FY2025 = 7,88. Dihitung ulang dari situs yang sama: modal penjualan Rp98,98 T (pendapatan − laba kotor) ÷ rata-rata persediaan (Rp11,77 T + Rp13,35 T) ÷ 2 = 7,88. 365 ÷ 7,88 = 46 hari. Sumber sekunder; laporan keuangan resmi tidak dibuka.

## Tautan internal

`/alat/template-stok-barang-excel`, `/aplikasi-kasir-warung`, `/blog/cara-menghitung-hpp-toko-kelontong`, `/blog/rumus-stok-minimum-barang` (15 Jan), `/blog/margin-keuntungan-warung-sembako` (5 Jan), `/blog/sistem-titip-jual-di-warung` (18 Jan), `/blog/cara-stok-opname-toko-kelontong`, CTA `/app/daftar`.

## Fakta Sirko (dicek di `laporan.tsx`)

Laporan Laba menampilkan "Modal barang terjual (HPP)"; laporan Produk menampilkan jumlah terjual. Tidak ada rasio perputaran, jadi ditulis apa adanya.

## Prompt sampul

SAMPUL: Flat warm vector illustration, 1200x630, cream background. Inside an Indonesian toko kelontong, an Indonesian man shop owner in his 40s wearing a polo shirt stands on a small step stool and lifts a dusty cardboard box of unsold toys and pens down from the top shelf, small dust puffs around it, while the shelves beside him hold neat, freshly stocked rice sacks and instant noodle packs. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. All packaging is plain. No text, no letters, no numbers, no logos anywhere.
