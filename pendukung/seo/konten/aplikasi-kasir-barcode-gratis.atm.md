# ATM: aplikasi-kasir-barcode-gratis

- Kata kunci fokus: **aplikasi kasir barcode gratis**
- Terbit: 31 Jan 2027 · kategori Tips Sirko
- Niat pencari: ingin kasir gratis yang bisa scan, sebagian besar memakai HP dan belum punya alat scanner.
- Kanibalisasi: `/blog/cara-membuat-barcode-barang-toko` membahas pembuatan label; `/aplikasi-kasir-iphone` halaman solusi. Keduanya ditautkan.

## Amati: 3 pesaing (dibaca lewat WebFetch, 1 Jan 2027)

dewakasir.com ada di daftar SERP tetapi domainnya tidak bisa dibuka (DNS gagal), jadi diganti hasil berikutnya, kasirtoko.com. Dua dari tiga hasil adalah halaman produk, bukan artikel. Jumlah kata adalah perkiraan alat pembaca.

| # | URL | ± Kata | Struktur | Tabel / FAQ | Terbit / update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://www.bee.id/blog/rekomendasi-software-kasir-barcode/ | 1.800 | 7 software dengan fitur, kelebihan, kekurangan | Tanpa tabel; tanpa FAQ | 26 Okt 2021 / 14 Agu 2025 | Kelebihan dan kekurangan per aplikasi | Cara scan hampir tidak dibahas; empat dari tujuh aplikasi tanpa keterangan scan |
| 2 | https://loyverse.com/id | 1.500 | Halaman produk: 8 bagian fitur, testimoni, FAQ | FAQ 4 | Tidak tercantum | Produk matang, banyak perangkat | Scan barang hanya disinggung; harga add-on di halaman lain |
| 3 | https://kasirtoko.com/id/index.html | 550 | Halaman produk: stok, laba, barcode, backup, printer | Tanpa tabel; tanpa FAQ | © 2016 | Jelas menyebut kamera Android dan alat scanner | Singkat, tidak ada panduan atau batasan rinci |

## Tiru

Daftar aplikasi, dukungan kamera dan alat scanner, hubungan dengan stok.

## Celah yang kita isi

1. Tabel cara scan, perangkat, dan batas gratis dengan sumber.
2. Kamera dibanding webcam dibanding alat scanner, termasuk hitungan waktu (ilustrasi).
3. Harga referensi scanner bersumber dan hal yang perlu dicek sebelum membeli.
4. Dus, renceng, dan barang tanpa barcode.

**Hal unik:** tabel pemecahan masalah barcode tidak terbaca (7 gejala) dan simulasi waktu scan per hari. Tidak ada di ketiga pesaing.

## Outline

Perbandingan aplikasi → cara kerja → kamera atau scanner (tabel, hitungan waktu) → harga (grafik) → barcode tidak terbaca → dus, renceng, tanpa barcode → mulai satu sore → Sirko → Tanya jawab (5)

## Sumber fakta (dibuka 1 Jan 2027)

- Loyverse scan kamera, layar tetap aktif: https://help.loyverse.com/help/barcodes-scanning-built-device
- Loyverse 31 hari dan add-on: https://loyverse.com/id/pricing
- Kasir Toko: https://kasirtoko.com/id/index.html
- Beefree: scan kamera dari artikel Bee.id (pemilik produknya), batas dari https://www.bee.id/beefree/
- Kasir Pintar Free: https://kasirpintar.co.id/harga
- Harga scanner: https://id.my-best.com/40891 (update 28 Nov 2025)
- Prefiks 899 bukan penanda asal: https://www.activebarcode.com/codes/gs1-prefixes/ (gs1.org menolak akses, jadi memakai sumber sekunder)
- Perilaku scan Sirko dicek di `web-app/src/ui/scanner.tsx`, `pages/kasir.tsx`, `pages/produk.tsx`, `public/sw.js`.

## Tautan internal

`/aplikasi-kasir-iphone`, `/blog/printer-kasir-bluetooth`, `/blog/cara-membuat-barcode-barang-toko`, `/blog/cara-stok-opname-toko-kelontong`, `/app/daftar`

## Prompt sampul

SAMPUL: Flat warm vector illustration, 1200x630, cream background. At the counter of a small Indonesian warung, a young Indonesian man shopkeeper points the back camera of his phone at a plain instant noodle packet held in his other hand, the packet shows only a small pattern of simple vertical stripes, an Indonesian woman customer with a shopping bag waits on the other side of the counter, hanging sachet strips and snack jars around them. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere.
