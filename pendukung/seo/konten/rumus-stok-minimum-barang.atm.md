# ATM — rumus-stok-minimum-barang

- Kata kunci fokus: **rumus stok minimum** (sekunder: reorder point, safety stock, stok maksimum, rumus Excel stok minimum)
- Terbit: 15 Jan 2027 · kategori Panduan Warung
- Niat pencari: ingin rumus + contoh hitungan yang bisa langsung dipakai; sebagian bingung beda safety stock dan reorder point.
- Kanibalisasi: `/blog/cara-mencatat-stok-barang` hanya punya satu bagian pendek rumus dasar. Artikel ini membahas cara memilih cadangan, kulakan mingguan, dan penyesuaian musim.

## Amati: 3 pesaing (hasil pencarian "rumus stok minimum barang reorder point toko", dibuka lewat WebFetch 1 Jan 2027)

| # | URL | ± Kata | Struktur H2 | Tabel / FAQ / Data | Terbit / update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://pegadaian.co.id/artikel/wirausaha/reorder-point-adalah | 1.000–1.100 | Pengertian; waktu terbaik; masalah; manfaat; komponen; cara menghitung | Tanpa tabel/FAQ; 1 contoh (20×5)+30 = 130, benar | 30 Jul 2026 | Bahasa mudah; kapan harus dihitung ulang | Cadangan 30 muncul begitu saja tanpa cara menentukannya; promosi gadai |
| 2 | https://www.jurnal.id/id/blog/contoh-cara-menghitung-reorder-point/ | 1.000–1.200 | Apa itu ROP; manfaat; rumus (lead time, permintaan, safety stock); cara menghitung; kesimpulan | Tanpa tabel/FAQ; contoh baju, kerudung, parfum (1.200 botol), benar | – / 29 Jun 2026 | Komponen dijelaskan satu per satu | Contoh impor/produksi; tidak membandingkan pilihan cadangan |
| 3 | https://www.credor.id/bisnis/rumus-safety-stock/ (alihan dari online-pajak.com/bisnis/rumus-safety-stock/) | 850–900 | Jawaban cepat; contoh; lead time; dampak ke modal kerja; pembiayaan; FAQ; penutup | 1 tabel; 4 FAQ; contoh semen 260 sak, benar | 15 Jul 2026 / 10 Nov 2026 | Rumus maks–rata-rata; mengaitkan cadangan dengan modal | Hanya safety stock, bukan titik pesan; mengarah ke pembiayaan |

Juga dibuka: https://accurate.id/marketing-manajemen/reorder-point/ (contoh tas impor, ROP 1.080, benar).

## Tiru

Arti ketiga istilah, tiga komponen, rumus dasar dan rumus maks–rata-rata, contoh, faktor musim, kaitan dengan modal.

## Celah yang kita isi (Modifikasi)

1. **Yang tidak ada di ketiganya: simulasi tiga pilihan cadangan dalam kejadian yang sama** (sales telat 3 hari, permintaan 53 bungkus → tak terlayani 23, 8, 0), plus biayanya dalam rupiah.
2. **Rumus untuk sales mingguan** (batas isi dan jumlah pesan), karena rumus umum menganggap bisa pesan kapan saja.
3. Jalan pintas: kondisi terburuk = penjualan tertinggi × tunggu terlama.
4. Tabel tujuh barang warung + total modal yang tertahan.
5. Penyesuaian Ramadan 2027, rumus Excel, FAQ 5.

## Outline

Jawaban langsung → istilah → tiga angka → tiga cara + simulasi → sales mingguan (grafik) → tujuh barang → Ramadan → Excel → tanda perlu diubah → Sirko → tanya jawab.

## Grafik

`grafik/rumus-stok-minimum-barang.json`: 30, 45, 66, 150 bungkus = angka tabel tiga cara + hitungan batas isi.

## Sumber luar

- https://www.antaranews.com/berita/5748000/muhammadiyah-tetapkan-1-ramadan-1448-h-pada-8-februari-2027 (18 Sep 2026): 1 Ramadan 1448 H versi Muhammadiyah 8 Feb 2027; pemerintah menunggu sidang isbat.

## Tautan internal

`/alat/template-stok-barang-excel`, `/aplikasi-kasir-gratis`, `/blog/contoh-kartu-stok-barang`, `/blog/cara-mencari-supplier-sembako`, `/blog/jualan-laris-bulan-ramadhan-di-warung`, `/blog/cara-stok-opname-toko-kelontong`, CTA `/app/daftar`.

## Fakta Sirko (dicek di `beranda.tsx`, `produk.tsx`, `laporan.tsx`)

Stok minimum per produk, peringatan saat stok ≤ minimum, varian memakai satu batas, laporan Produk menampilkan jumlah terjual per rentang tanggal. Tidak ada hitung otomatis atau pesan otomatis.

## Prompt sampul

SAMPUL: Flat warm vector illustration, 1200x630, cream background. Inside a small Indonesian warung, an Indonesian woman shop owner in her 40s wearing a simple hijab and apron looks at a wooden shelf where only a few instant noodle packs remain next to fuller shelves of rice and cooking oil, holding a smartphone in one hand to order more, an empty cardboard box at her feet. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. Packaging and phone screen are plain. No text, no letters, no numbers, no logos anywhere.
