# ATM — cara-membuat-barcode-barang-toko

- Kata kunci fokus: **cara membuat barcode barang toko** (sekunder: membuat barcode sendiri, barcode Google Sheets/Excel, ukuran label barcode, GS1)
- Terbit: 23 Jan 2027 · kategori Panduan Warung
- Niat pencari: ingin langsung membuat dan mencetak barcode untuk barang tanpa kode, kalau bisa gratis.

## Amati: 3 pesaing (dibaca lewat WebFetch, 1 Jan 2027)

| # | URL | ± Kata | Struktur H2 | Tabel / FAQ / Gambar / Data | Terbit | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://blog.dealpos.com/cara-mudah-membuat-barcode-untuk-toko-retail/ | 550–650 | Pengertian; cara lewat PC; cara lewat smartphone | Tanpa tabel & FAQ; ±8 gambar tangkapan layar | Tidak tercantum (gambar 2021–2022) | Langkah bergambar, menyebut ukuran label 33 × 15 mm | Satu per satu lewat situs generator; tanpa GS1, uji scan, atau cara menyusun nomor |
| 2 | https://erafone.com/artikel/post/sejumlah-cara-membuat-barcode-sendiri-tanpa-download-aplikasi | 900–1.000 | Apa itu; jenis; website generator; Canva; ME-QR | Tanpa tabel & FAQ; gambar utama foto ponsel | 11 Jan 2026 | Tiga alat, beda 1D dan 2D | Bukan untuk toko; fokus QR; tanpa cetak, ukuran, kasir |
| 3 | https://relasi.id/blog/cara-membuat-barcode-produk/ | 1.800–2.000 | Mengapa perlu; jenis; struktur SKU; 5 langkah; tips tempel; FAQ | 1 tabel jenis barcode; 4 FAQ | 17 Nov 2026 | Paling lengkap: SKU, media cetak, uji pindai, GS1 | Langkah "generate" bergantung aplikasi; tanpa cara teknis gratis; tanpa hitungan lebar |

## Tiru

Jenis barcode, struktur kode, media cetak, tips tempel, uji scan, GS1, scan tanpa scanner khusus.

## Hal yang tidak ada di ketiganya

1. **Cara massal gratis di Google Sheets** dengan rumus siap salin dan contoh tabel (pembeda utama).
2. **Hitungan lebar barcode per jenis** (grafik) dan tabel ukuran huruf → lebar → label yang cocok.
3. Lembar kasir untuk barang curah, tabel barang yang perlu/tidak perlu, tabel gejala-perbaikan.
4. Peringatan nomor 899 karangan dan syarat nonkomersial TEC-IT.

## Outline kita

Jawaban langsung → barang yang perlu → susun nomor → jenis & lebar (grafik) → Google Sheets → cetak & uji → daftar ke kasir → GS1 → tabel gejala → tanya jawab.

## Cek hitungan

- Modul: Code 128 angka genap = 11 + 11×(n/2) + 11 + 13; 4 angka 57, 6 angka 68; ruang kosong 10+10. EAN-8 67+7+7; EAN-13 95+11+7. Code 39 rasio 1:3 (sama dengan Libre Barcode 39) = 16×(n+2) − 1; 4 angka 95, 6 angka 127; ruang kosong 10+10.
- × 0,33 mm: 25,4 · 26,7 · 29,0 · 37,3 · 38,0 · 48,5.
- Libre Barcode 39: lebar tiap karakter 0,48 em (dibaca dari berkas font), garis terkecil 0,03 em. `*1001*` = 2,88 em → 24 pt 24,4 mm; 30 pt 30,5 mm; 36 pt 36,6 mm (termasuk jarak akhir; garisnya saja 24,1 / 30,2 / 36,2). Dengan 20 modul ruang kosong: 29,2 / 36,5 / 43,8 mm.
- Gambar `*1001*` 24 pt pada 203, 300, 600 dpi terbaca sebagai 1001 (Code 39) oleh pustaka ZXing, pustaka cadangan scanner web app. Uji digital, bukan cetakan; tidak diklaim di artikel.

## Sumber & fakta

- GS1 Swedia (ukuran 0,33 / 0,264 mm), activebarcode.com (899 = Indonesia), Libre Barcode (Code 39 perlu bintang, lisensi OFL), TEC-IT (gratis nonkomersial), UKM Indonesia 30 Sep 2022 (±Rp5,37 juta). gs1id.org dan gs1.org tidak bisa dibaca, jadi tidak ditautkan.
- Sirko: tidak bisa cetak label; scanner membaca code_39, code_128, ean_13 (`web-app/src/ui/scanner.tsx`); kolom Barcode & impor (`pages/produk.tsx`, `import/plan.ts`).

## Tautan internal

/aplikasi-kasir-laptop · /alat/template-stok-barang-excel · printer-kasir-bluetooth (20 Jan) · /app/daftar

## Prompt sampul

SAMPUL: Flat warm vector illustration, 1200x630, cream background. At a wooden counter in an Indonesian toko kelontong, a young Indonesian male shop owner carefully sticks a small white label with plain abstract vertical black stripes onto a clear plastic pack of sugar. Beside him are more repacked bags of sugar and peanuts, a sheet of blank-striped stickers, an open laptop showing only a simple abstract table grid, and a handheld scanner. Shelves with groceries and a basket of eggs behind him. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere.
