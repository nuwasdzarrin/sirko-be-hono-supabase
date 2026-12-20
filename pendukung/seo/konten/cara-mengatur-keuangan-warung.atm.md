# ATM — cara-mengatur-keuangan-warung

- Kata kunci fokus: **cara mengatur keuangan warung** (sekunder: cara mengelola keuangan warung, gaji pemilik warung, memisahkan uang pribadi dan usaha, dana darurat usaha)
- Terbit: 24 Des 2026 · kategori Keuangan Toko
- Niat pencari: informasional-praktis. Pemilik warung merasa "jualan laris tapi uang tidak pernah ada" dan ingin sistem sederhana untuk membagi uang.
- Anti-kanibal: `/blog/pembukuan-warung-sembako` = **format catatan** (5 catatan, tabel harian, rekap laba bulanan). Artikel ini = **kebiasaan & sistem uang** (pemisahan, gaji pemilik, pos-pos uang, dana darurat, aturan kasbon, alat). Disebut eksplisit di paragraf kedua + ditautkan.

## Amati: 3 pesaing (Google hl=id gl=id, dicek 20 Des 2026)

| # | URL | ± kata | Struktur H2/H3 | Tabel/FAQ/gambar/data | Terbit/update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://pnm.co.id/berita/9-cara-mengelola-keuangan-warung-dengan-baik | 1.200–1.400 | 1 H2 + 9 H3: pisah uang pribadi, pantau pemasukan/pengeluaran, batasi kasbon, kelola stok, FIFO, pembagian laba, upah pemilik, dana cadangan, evaluasi | Tanpa tabel, tanpa FAQ, 1 gambar header. Angka: pembagian laba 10:10:20:30:30, cadangan 10–20% modal awal | 10 Jun 2026 | Paling relevan untuk warung; menyebut upah pemilik & kasbon | Tanpa contoh rupiah; rasio pembagian laba tanpa dasar & tidak jelas dari laba atau omzet; aturan kasbon hanya "hentikan"; promosi PNM di akhir |
| 2 | https://www.uam.ac.id/2025/12/09/7-cara-mengatur-keuangan-usaha-kecil-agar-tidak-boncos-dan-cepat-balik-modal/ | 1.000–1.100 | 7 H2: rekening terpisah, catat transaksi, gaji diri, anggaran, reinvest, dana darurat, audit; FAQ 3 | Tanpa tabel; FAQ ada; angka umum (dana darurat ≥10% laba, 3–6 bulan) | 9 Des 2025 | Ada FAQ; gaji diri & dana darurat dibahas | Usaha kecil umum, bukan warung (iklan, kemasan, tim); tanpa contoh perhitungan; tanpa kasbon; promosi kampus |
| 3 | https://www.bankmandiri.co.id/livin-merchant/cara-efektif-mengelola-keuangan-usaha-anda | ±200 | Tanpa H2; 4 poin tebal: stok, rencana keuangan/BEP, bayar biaya & hutang, dana pengembangan | 5 gambar, tanpa tabel/FAQ/angka | Tidak ada tanggal | Ringkas; menyinggung hutang & BEP | Sangat tipis; tidak ada pemisahan uang, pencatatan, dana darurat; tanpa contoh |

(Cadangan bukuwarung.com/tips-mengelola-keuangan-usaha-kecil/ tidak dipakai karena 3 teratas bisa dibaca.)

## Tiru (subtopik wajib)

- Pisahkan uang pribadi & usaha (ketiga pesaing/2 dari 3).
- Gaji/upah pemilik.
- Catat & evaluasi rutin.
- Batasi kasbon.
- Dana darurat/cadangan.
- Pembagian laba / dana pengembangan (reinvest).
- Hutang & biaya operasional.

## Modifikasi (celah yang kita isi)

1. **Contoh alokasi omzet harian berangka** (*ilustrasi*) dalam tabel + grafik: omzet Rp1.500.000 → kulakan 85%, biaya, gaji, tambah modal, tabungan, darurat; dijumlahkan per bulan dan konsisten dengan laba bersih. Tidak ada pesaing yang memberi contoh rupiah.
2. **Tabel pos-pos uang** (guna + patokan awal) — menjelaskan bahwa "uang kulakan" dihitung dari harga modal barang terjual, bukan rasio laba karangan.
3. **Cara menentukan gaji pemilik** langkah demi langkah (dari laba bersih rata-rata, ±setengah, ambil sekali).
4. **Aturan kasbon dalam tabel** (batas total, per pelanggan, waktu, siapa, sanksi) — pesaing hanya bilang "batasi".
5. **Perbandingan amplop vs buku vs aplikasi** (tabel).
6. **Hutang supplier & cicilan pinjaman disisihkan harian**, kesalahan umum, 5 FAQ, rutinitas harian/mingguan/bulanan.
7. Pembeda eksplisit dari pembukuan.

## Outline kita

- Pembuka (jawaban langsung + kata kunci) + paragraf pembeda dari pembukuan
- ## Kenapa warung ramai bisa tetap kehabisan modal
- ## Cara mengatur keuangan warung dalam 7 langkah
  - ### 1 Pisahkan uang · ### 2 Gaji diri · ### 3 Pos-pos uang (tabel) · ### 4 Dana darurat · ### 5 Aturan kasbon (tabel) · ### 6 Hutang supplier & pinjaman · ### 7 Evaluasi rutin
- ## Contoh alokasi omzet harian warung (tabel + grafik)
- ## Amplop, buku, atau aplikasi (tabel)
- ## Kesalahan umum
- ## Bantuan dari aplikasi kasir (Sirko: laporan laba, kas & dompet nama bebas + kategori, kasbon, shift)
- ## Tanya jawab (5)
- Penutup + CTA `/app/daftar`

## Tautan internal

- Fitur: `/aplikasi-kasir-warung`
- Artikel: `/blog/pembukuan-warung-sembako`, `/blog/cara-menghitung-laba-toko-kelontong`, `/blog/cara-menentukan-harga-jual-barang-warung`, `/blog/cara-menagih-hutang-pelanggan` (22 Des, lebih awal)
- CTA: `/app/daftar`

## Fakta Sirko yang dipakai (dicek di `web-app/src/pages/kas.tsx`)

- Dompet bernama bebas (placeholder "mis. Laci kasir, BCA, DANA"), jenis tunai/bank/e-wallet, saldo awal; uang masuk/keluar dengan kategori opsional (modal, operasional, gaji, belanja, prive, lainnya); transfer antar-dompet.
- Laporan laba = harga jual − modal per barang; shift kasir kas seharusnya vs fisik; kasbon + cicilan. Semua Paket Warung (gratis).

## Grafik

`grafik/cara-mengatur-keuangan-warung.json` — hbar 6 pos, angka sama dengan tabel artikel (total Rp1.500.000).

## Kenapa artikel kita lebih baik

- Satu-satunya dengan contoh alokasi omzet berangka (harian & bulanan) yang dijumlahkan dengan benar, plus grafik.
- Menjelaskan konsep paling penting yang dilewatkan semua pesaing: sebagian besar uang laci adalah uang kulakan.
- Gaji pemilik dan dana darurat diberi cara menghitung, bukan sekadar anjuran.
- Aturan kasbon konkret dalam tabel; khusus warung (barang dipakai di rumah, QRIS, sales tempo).
- Tiga tabel + perbandingan alat + kesalahan umum + 5 FAQ; ±2.000 kata vs 200–1.400 kata pesaing.

## Prompt sampul (Gemini)

```
Flat warm vector illustration, 1200x630, cream background. Inside a small Indonesian warung at closing time, a calm Indonesian woman shop owner in her late 30s wearing a simple hijab sits at the wooden counter, neatly sorting banknotes into several plain colored envelopes and a small cash box, with an Android phone and a calculator beside her. Shelves behind her hold rice sacks, cooking oil bottles, instant noodles and hanging sachet strips. Orderly, reassuring mood. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere, blank envelopes and blank screen.
```
