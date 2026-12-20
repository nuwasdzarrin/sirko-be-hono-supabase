# ATM — cara-mencatat-stok-barang

- Kata kunci fokus: **cara mencatat stok barang** (sekunder: kartu stok, buku stok barang masuk dan keluar, format stok barang Excel, rumus stok barang, stok minimum warung)
- Terbit: 23 Des 2026 · kategori Panduan Warung
- Niat pencari: informasional-praktis. Ingin **format yang bisa langsung ditiru** (buku atau Excel) dan cara menghitung sisa stok. Sebagian juga menimbang perlu aplikasi atau tidak.
- Kanibalisasi: `/blog/cara-stok-opname-toko-kelontong` membahas **hitung fisik berkala & selisih**. Artikel ini membahas **pencatatan harian** (kartu stok, masuk/keluar, sisa, stok minimum). Opname hanya disebut sebagai cara mencocokkan, lalu ditautkan. `/blog/cara-menghitung-hpp-toko-kelontong` untuk nilai modal, tautkan saat membahas nilai stok.

## Amati: 3 pesaing (SERP Google ID, 20 Des 2026; dibaca 20 Des 2026)

| # | URL | ± Kata | Struktur H2 | Tabel / FAQ / Gambar / Data | Terbit / update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://www.mekari.com/blog/contoh-pembukuan-stok-barang-masuk-dan-keluar/ | 1.700–2.000 | Pengertian; tahapan pengelolaan persediaan; cara mengelola stok di gudang (fisik gudang, SOP, jadwal opname); contoh pembukuan untuk PPIC; manual; software; tujuan; manfaat; automasi software | 2 tabel (contoh stok buah: awal, masuk, keluar, akhir); tanpa FAQ; gambar banner promosi; tanpa rumus Excel (hanya menyebut VLOOKUP) | 14 Feb 2023 / 29 Sep 2025 | Ada tabel contoh masuk-keluar; menyinggung barang dekat kedaluwarsa & opname awal | Sudut gudang/industri (PPIC, bahan baku); tanpa rumus sisa stok; tanpa stok minimum; tanpa nilai stok; banyak salah ketik; tanpa FAQ |
| 2 | https://www.ecount.com/id/ecount/trial/manajemen-stok-barang | 2.000–2.300 | Apa itu manajemen stok; jenis (bahan baku, setengah jadi, barang jadi, dagangan); langkah; manfaat; contoh kasus (5); manajemen efektif (catat akurat, level min-maks, metode, penyimpanan, opname, analisa demand); ERP; kesimpulan | Tanpa tabel; tanpa FAQ; gambar placeholder; 1 contoh angka (50 tercatat vs 45 fisik) | Tidak tercantum | Contoh kasus masalah→penyebab→solusi; menyebut stok minimum/maksimum dan FIFO/FEFO | Bukan panduan mencatat; tanpa format/template; tanpa rumus safety stock; istilah teknis (WIP, MRP, lead time) tanpa penjelasan; mengarah ke ERP |
| 3 | https://www.foliopos.com/blog/detail/cara-membuat-buku-stok-barang-dan-contohnya-agar-mudah-dipantau | 1.100–1.300 | Kenapa buku stok penting; metode manual vs digital; cara membuat buku stok dengan aplikasi kasir; langkah di Folio; ajakan; FAQ | Tanpa tabel; 4 FAQ; 5 gambar (tangkapan layar produk); 2 data riset akurasi stok | 17 Sep 2024 / 10 Sep 2026 | Perbandingan manual vs digital; FAQ; ada sumber riset | Judul janji "contoh" tapi tidak ada contoh tabel buku stok; tanpa rumus Excel; tanpa stok minimum; tidak menyebut warung; dominan promosi |

Cadangan yang sempat dipertimbangkan: boxhero.io (Excel), rapihin.id (pembukuan toko kelontong) — tidak dipakai karena tiga teratas sudah bisa dibaca.

## Tiru (subtopik wajib)

- Pengertian pencatatan/buku stok dan manfaatnya.
- Komponen catatan: stok awal, masuk, keluar, sisa (stok akhir).
- Contoh tabel masuk-keluar.
- Manual vs digital (Excel/aplikasi), kelebihan & kekurangan.
- Stok minimum/maksimum, FIFO saat menyimpan, opname rutin sebagai pencocokan.
- FAQ.

## Celah yang kita isi (Modifikasi)

1. **Sudut warung/toko kelontong**: satuan bungkus vs dus, penjualan eceran yang tidak sempat dicatat, barang dipakai sendiri, kulakan dari agen/sales.
2. **Kartu stok manual lengkap dengan angka** (*ilustrasi*), sisa berjalan, dan grafik sisa stok harian vs stok minimum.
3. **Format Excel dua lembar dengan rumus siap salin** (`SUMIFS`, sisa, status kulakan, nilai stok) + catatan pemisah `;`/`,`. Tidak ada pesaing yang memberi rumus.
4. **Cara menghitung stok minimum** dengan rumus sederhana dan tabel contoh 4 barang.
5. **Tabel perbandingan buku vs Excel vs aplikasi** dari sisi warung (biaya, waktu, risiko).
6. **Kesalahan umum** + **FAQ 5**.
7. Pembeda tegas dengan stok opname (tautan).

## Outline kita

- Pembuka (jawab langsung + kata kunci)
- ## Pencatatan stok vs stok opname: apa bedanya?
- ## Data yang perlu dicatat untuk setiap barang
- ## Cara mencatat stok barang langkah demi langkah (7 langkah)
- ## Contoh kartu stok manual (tabel + grafik)
- ## Contoh format stok barang di Excel dengan rumus (2 tabel lembar + rumus)
- ## Cara menentukan stok minimum (rumus + tabel)
- ## Buku, Excel, atau aplikasi kasir: mana yang cocok? (tabel)
- ## Trik mencatat penjualan eceran saat warung ramai
- ## Kesalahan umum saat mencatat stok
- ## Mencatat stok barang di Sirko
- ## Tanya jawab (5)
- Penutup + CTA

## Grafik

`grafik/cara-mencatat-stok-barang.json` — batang tegak sisa stok mi goreng per hari 1–7 Des (kartu stok contoh), batang 2 Des di bawah stok minimum 36 diberi aksen. Angka sama dengan tabel kartu stok.

## Tautan internal

- Fitur: `/aplikasi-kasir-warung`
- Artikel: `/blog/cara-stok-opname-toko-kelontong`, `/blog/cara-menghitung-hpp-toko-kelontong`, `/blog/pembukuan-warung-sembako`
- CTA: `/app/daftar`

## Fakta Sirko yang dipakai (BRIEF + dicek di `web-app/src/pages/produk.tsx`, `beranda.tsx`, `manage/repo.ts`)

- Stok berkurang otomatis saat terjual lewat kasir, bertambah lewat stok masuk (scan beruntun) & pembelian dari supplier.
- Field **Stok minimum** per produk → Beranda "Stok menipis", filter produk "Stok menipis" (stok ≤ minimum).
- **Sesuaikan stok**: isi jumlah fisik, selisih dicatat sebagai "Penyesuaian" dengan catatan opsional (mis. rusak, hilang) dan tampil di arus stok.
- Satuan hanya label (tidak ada konversi dus → pcs otomatis) → artikel menyarankan mencatat dalam satuan terkecil.
- Stok opname tersedia; Paket Warung Rp0 untuk 1 toko.

## Kenapa artikel kita lebih baik

- Satu-satunya yang memberi **kartu stok berangka + format Excel dengan rumus siap salin**; pesaing #1 hanya tabel tanpa rumus, #3 tanpa contoh tabel sama sekali.
- Membahas **stok minimum dengan rumus dan contoh**, yang tidak dijelaskan ketiganya.
- Konteks **warung** (satuan eceran, ramai pembeli, barang dipakai sendiri), bukan gudang/PPIC/ERP.
- Tabel perbandingan buku vs Excel vs aplikasi yang jujur, kesalahan umum, FAQ, grafik.
- Membedakan jelas dari stok opname dan mengarahkan ke panduannya.

## Prompt sampul (Gemini)

```
Flat warm vector illustration, 1200x630, cream background. Inside a small Indonesian toko kelontong: a focused Indonesian woman shop owner in her 30s wearing a simple hijab stands beside a shelf, writing in an open ledger notebook on the counter, while a stack of cardboard boxes of instant noodles and a crate of bottled cooking oil has just been delivered next to her. An Android phone lies on the counter beside the notebook. Shelves behind with rice sacks, sugar packs, snacks and sachet strips, neatly arranged. Calm, organized mood. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere, the notebook pages show only abstract lines.
```
