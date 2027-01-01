# ATM — printer-kasir-bluetooth

- Kata kunci fokus: **printer kasir bluetooth** (sekunder: printer thermal 58 mm, printer struk bluetooth, kertas struk)
- Terbit: 20 Jan 2027 · kategori Tips Sirko
- Niat pencari: hendak membeli; ingin daftar model, harga, dan kepastian bisa dipakai dari HP.
- Kanibalisasi: `/aplikasi-kasir-laptop` = halaman jualan; `contoh-nota-penjualan` = isi nota. Artikel ini = alat cetaknya.

## Amati: 3 pesaing (SERP 1 Jan 2027; dibuka lewat WebFetch 1 Jan 2027)

Hasil pertama, monotaro.id/spc/perbandingan-produk/printer-bluetooth-terbaik.html, tidak merespons (waktu habis, WebFetch dan curl), sehingga diganti cadangan post.app. Jumlah kata adalah perkiraan.

| # | URL | ± Kata | Struktur H2 | Tabel / FAQ / Gambar | Terbit / update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://id.my-best.com/138073 | 3.000 | Cara memilih; peringkat 10 produk; perlu tinta?; rekomendasi lain | Tabel perbandingan; gambar produk | 28 Nov 2026 | Harga dan spesifikasi berdampingan; menjelaskan 58 vs 80 mm | Campur printer label; spesifikasi tabel dan deskripsi tidak selalu sama; kecocokan dengan aplikasi tidak dibahas |
| 2 | https://www.ireappos.com/news/id/printer-bluetooth-cetak-struk/ | 1.400–1.600 | Daftar 15 printer; kesimpulan | Tanpa tabel & FAQ | 24 Apr 2024 / 16 Okt 2026 | Model yang benar-benar untuk struk | Tanpa harga; terikat aplikasi iReap; ada model LAN saja |
| 3 | https://post.app/blog/printer-terbaik/ | 500–600 | Lima printer | Tanpa tabel & FAQ | 4 Jan 2021 | Singkat | Lama; tanpa harga dan spesifikasi |

## Tiru

Kriteria memilih, lebar kertas, contoh model, baterai, kecepatan, harga.

## Celah yang kita isi

1. Matriks kecocokan perangkat × cara aplikasi mencetak (langsung vs menu cetak).
2. Pesan siap kirim ke penjual, termasuk syarat retur.
3. Kecepatan diterjemahkan ke detik per struk.
4. Cara memasang dan tabel gejala.
5. Batasan Sirko ditulis terbuka: tidak ada cetak bluetooth langsung dari web app.

**Satu hal yang tidak ada di ketiga pesaing:** hitungan biaya kertas per struk dan per bulan.

## Cek hitungan

- 24.900 / 10 = 2.490 per gulung; 8 m / 10 cm = 80 struk; 2.490 / 80 = 31,1
- 600/80 = 7,5 → 8 × 2.490 = 19.920; 1.500/80 = 18,75 → 19 → 47.310; 3.000/80 = 37,5 → 38 → 94.620; 4.500/80 = 56,25 → 57 → 141.930
- Hemat: 141.930 − 19.920 = 122.010

## Outline

Jawaban → kecocokan → pesan ke penjual → 58/80 → contoh model + kecepatan + baterai → biaya kertas + grafik → pemasangan → gejala → Sirko → Tanya jawab (5) → penutup.

## Sumber fakta (dibuka 1 Jan 2027)

- mybest, iReap, Lazada (harga dan spesifikasi); Ruparupa (kertas); HPRT dan Epson (lebar cetak, karakter per baris); Apple (AirPrint); Microsoft (pasang printer); ZiiCloud (PIN); Ricoh (penyimpanan kertas); forum Frappe (cetak dari Chrome): tautan di artikel.
- Panjang gulungan 8 meter adalah anggapan, ditandai di artikel.
- Sirko: `web-app/src/pos/receipt.tsx` (dialog cetak browser; lebar bawaan 58 mm, belum ada pilihan lebar kertas di layar web app).

## Tautan internal

`/aplikasi-kasir-laptop`, `/tutorial-penggunaan`, `/blog/contoh-nota-penjualan` (12 Jan), `/app/daftar`

## Prompt sampul

SAMPUL: Flat warm vector illustration, 1200x630, cream background. At the counter of a small Indonesian sembako shop, a smiling young Indonesian man shopkeeper in an orange apron tears a blank paper receipt from a small green portable receipt printer, with a phone and an open laptop showing blank screens beside it. Behind him, shelves with noodle packs, sugar bags and cooking oil bottles. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere.
