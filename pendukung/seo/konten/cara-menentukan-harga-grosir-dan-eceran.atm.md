# ATM — cara-menentukan-harga-grosir-dan-eceran

- Kata kunci fokus: **cara menentukan harga grosir dan eceran** (sekunder: rumus harga grosir, harga grosir bertingkat, minimal pembelian grosir)
- Terbit: 13 Jan 2027 · kategori Keuangan Toko
- Niat pencari: praktis. Penjual ingin angka potongan dan jumlah minimal yang tidak bikin rugi.
- Kanibalisasi: `cara-menentukan-harga-jual-barang-warung` = harga satuan (markup, pembulatan). `/aplikasi-kasir-grosir` = fitur. Artikel ini = merancang dan menguji tingkat harga grosir.

## Amati: 3 pesaing (SERP Google ID 1 Jan 2027; dibaca lewat WebFetch 1 Jan 2027)

| # | URL | ± Kata | Struktur | Tabel / FAQ / Data | Terbit / update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://majoo.id/solusi/detail/cara-menentukan-harga-grosir-dan-eceran | 900 | Pengertian; 5 cara (harga pasar, tenaga kerja, produksi, break even, biaya plus) | Tanpa tabel, FAQ, dan contoh angka | 4 Apr 2023 | Judul persis niat pencari; mulai dari harga pasar | Sudut produsen; tidak ada rumus lengkap atau contoh; tidak membahas jumlah minimal |
| 2 | https://www.shopify.com/id-id/blog/penetapan-harga-produk | 2.300 | Pengertian; cara hitung 5 langkah; keystone, absorpsi, terdiferensiasi; tips; FAQ | Tanpa tabel; 5 FAQ; contoh baju renang | 5 Jan 2026 | Lengkap, ada contoh rupiah, margin grosir vs pengecer | Untuk merek/produsen; margin 50% tidak cocok untuk sembako; tanpa contoh tingkat jumlah |
| 3 | https://labamu.co.id/article/harga-grosir-pengertian-cara-menentukan-hingga-metode-perhitungannya/ | 2.000 | Pengertian; 5 komponen; 5 metode; risiko; tata kelola; FAQ | 1 tabel distributor/grosir/ritel; FAQ; contoh kaos dan biskuit | 31 Des 2025 / 5 Nov 2026 | Punya contoh harga bertingkat dan risiko piutang | Keystone dijelaskan tidak konsisten; tingkat harga tidak diuji dampaknya ke untung; kisaran margin tanpa sumber |

## Tiru

Pengertian dan beda; modal + biaya; harga pasar; cost-plus, keystone, tiered; jumlah minimal; tempo; FAQ.

## Modifikasi: celah yang kita isi

1. **Hal yang tidak ada di ketiganya: uji untung per nota di batas tingkat** (11 botol vs 12 botol, grafik) dan **tabel berapa kali lipat penjualan harus naik** per potongan.
2. Harga lantai dan batas atas (dihitung mundur dari margin pembeli yang menjual lagi).
3. Satu barang sembako dihitung dari awal sampai akhir; daftar harga empat barang siap salin.
4. Penjelasan kenapa keystone tidak cocok untuk sembako.
5. Batas HET (Minyakita).

## Outline

Jawaban → beda grosir/eceran → 5 langkah → uji per nota + grafik → tabel potongan → daftar harga → metode kurang cocok → aturan main → di kasir → tanya jawab.

## Tautan & sumber

- Internal: `/aplikasi-kasir-grosir`; blog: cara-menghitung-hpp, cara-menentukan-harga-jual, margin-keuntungan-warung-sembako (5 Jan); CTA `/app/daftar`.
- Eksternal (dibuka 1 Jan 2027): rctiplus/IDX Channel 20 Jun 2026 (HET & rantai harga Minyakita). Pernyataan bahwa HET masih Rp15.700 dicek silang ke CNBC Indonesia 23 Nov 2026.
- Fitur Sirko dicek di kode `web-app/src/pos/calc.ts` (tierForQty: seluruh jumlah memakai harga tingkat, per barang) dan `manage/repo.ts` (minimal ≥2).

## Kenapa lebih baik

Pesaing berhenti di rumus untuk produsen. Artikel ini memakai barang sembako dan menunjukkan kapan potongan merugikan.

## Prompt sampul

SAMPUL: Flat warm vector illustration, 1200x630, cream background. At the front of an Indonesian grosir sembako shop, a smiling Indonesian woman shopkeeper in her 40s wearing a hijab hands one plain cardboard box of cooking oil bottles to an Indonesian man customer with a small handcart, while on the counter beside them stands one single bottle of cooking oil for a retail buyer. Behind them are stacked plain boxes and rice sacks. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere.
