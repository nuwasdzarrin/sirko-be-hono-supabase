# ATM — contoh-nota-penjualan

- Kata kunci fokus: **contoh nota penjualan** (sekunder: nota kontan, nota kasbon, nota DP, nota retur, beda nota dan kuitansi, meterai nota)
- Terbit: 12 Jan 2027 · kategori Keuangan Toko
- Niat pencari: ingin melihat nota yang **sudah terisi** dan menirunya, lalu memastikan isinya benar.
- Kanibalisasi: `contoh-laporan-penjualan-harian` = laporan harian; `contoh-buku-hutang-warung` = catatan hutang. Artikel ini = dokumen per transaksi.

## Amati: 3 pesaing (SERP 1 Jan 2027; dibuka lewat WebFetch 1 Jan 2027)

Hasil teratas canva.com/id_id/faktur/contoh/ menolak akses (HTTP 403), sehingga diganti cadangan kasirxpert.com. Jumlah kata adalah perkiraan.

| # | URL | ± Kata | Struktur H2 | Tabel / FAQ / Gambar / Data | Terbit / update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://accountingplus.id/blog/contoh-nota-penjualan/ | 650 | Apa itu; fungsi; komponen wajib; contoh; cara membuat; kesimpulan | Tanpa tabel & FAQ; contoh nota berupa gambar (sumber Scribd) | 18 Mei 2026 | Daftar 12 komponen ringkas | Contoh dan beda dokumen hanya gambar; tanpa angka; meterai tidak dibahas |
| 2 | https://www.hashmicro.com/id/blog/template-nota-kosong/ | 1.500–1.800 | Fungsi; beda nota/invoice/faktur pajak; komponen; jenis; unduh template; kapan digital; kesimpulan; FAQ | 1 tabel; 3 FAQ; unduhan Word/Excel | 7 Nov 2024 / 6 Okt 2026 | Template unduhan; jenis nota lengkap | Tidak ada nota terisi; sudut perusahaan; tanpa DP, kasbon, meterai |
| 3 | https://kasirxpert.com/blog/contoh-nota-penjualan | 3.000 | Definisi; fungsi; isi wajib; contoh per usaha; beda dokumen; kertas vs digital; printer; arsip; retur; DP; nomor; kewajiban; tips; kesalahan; FAQ | 7 tabel; 5 FAQ; 2 gambar | 6 Nov 2026 | Empat contoh nota terisi, termasuk kasbon | DP dan retur hanya dijelaskan tanpa contoh; meterai tidak dibahas; rekap nota ke kas tidak dicontohkan; panjang |

## Tiru

Isi wajib, contoh nota terisi, beda dokumen, nomor urut, retur, DP, kasbon, FAQ.

## Celah yang kita isi

1. Contoh terisi untuk lima keadaan, termasuk **DP dan retur** yang tidak dicontohkan pesaing.
2. Tabel "akibat bila terlewat", dipisah nota tunai dan belum lunas.
3. Aturan meterai dari UU 10/2020: nilai > Rp5 juta **dan** ada penerimaan uang.
4. Batasan fitur Sirko ditulis terbuka.

**Satu hal yang tidak ada di ketiga pesaing:** simulasi rekap tujuh nota (tunai, QRIS, kasbon, grosir, DP, retur) sampai angka yang seharusnya ada di laci.

## Outline

Contoh tunai → isi & akibat → grosir/kasbon/DP/retur → beda dokumen → meterai → nomor → rekap + grafik → daftar periksa → Sirko → Tanya jawab (5) → penutup.

## Sumber fakta (dibuka 1 Jan 2027)

- UU 10/2020 Pasal 3 ayat (2) huruf g, Pasal 5, Pasal 9: https://id.wikisource.org/wiki/Undang-Undang_Republik_Indonesia_Nomor_10_Tahun_2020
- Penegasan DJP (16 Nov 2022) lewat DDTCNews: https://news.ddtc.co.id/berita/nasional/43500/dokumen-yang-nyatakan-sejumlah-uang-kena-bea-meterai-asalkan
- Sirko: `web-app/src/pos/receipt.tsx`, `pages/transaksi.tsx`, `pos/repo.ts` (nomor nota).

## Tautan internal

`/aplikasi-kasir-gratis`, `/blog/contoh-buku-hutang-warung`, `/blog/contoh-laporan-penjualan-harian`, `/app/daftar`

## Prompt sampul

SAMPUL: Flat warm vector illustration, 1200x630, cream background. At the wooden counter of a small Indonesian sembako shop, a smiling Indonesian man in his 40s wearing a green polo shirt tears a blank slip from a carbon-copy receipt pad and hands it to an Indonesian woman customer in a hijab, who carries a sack of rice and a bottle of cooking oil. An open cash drawer and a small tray of eggs sit on the counter, shelves of noodles and sugar packs behind. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere.
