# ATM — contoh-kartu-stok-barang

- Kata kunci fokus: **kartu stok barang** (sekunder: contoh kartu stok, format kartu stok barang, kartu stok manual, kartu persediaan)
- Terbit: 3 Jan 2027 · kategori Panduan Warung
- Niat pencari: ingin **melihat contoh kartu terisi dan format kosong** yang bisa langsung ditiru.
- Kanibalisasi: `/blog/cara-mencatat-stok-barang` = kebiasaan mencatat harian + satu contoh kartu; artikel ini = ragam format menurut jenis barang, cek hitungan, dan koreksi. `/alat/template-stok-barang-excel` = unduh berkas, ditautkan.

## Amati: 3 pesaing (dibuka lewat WebFetch 1 Jan 2027)

| # | URL | ± Kata | Struktur H2 | Tabel / FAQ / Data | Terbit / update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://www.jurnal.id/id/blog/contoh-laporan-stok-barang-gudang/ | 1.400–1.600 | Definisi; fungsi; tujuan; persiapan opname; contoh laporan di Excel; promosi | 1 tabel (3 barang ATK: awal, masuk, keluar, akhir, lokasi; hitungan benar); tanpa FAQ | – / 30 Apr 2026 | Ada tabel contoh dan langkah Excel | Itu laporan, bukan kartu per barang; rumus sisa tidak ditulis; sudut gudang |
| 2 | https://majoo.id/solusi/detail/kartu-stok | 1.100–1.200 | Kartu stok adalah; manfaat; fungsi; cara mengisi; penutup | Hanya daftar 7 kolom kepala (campur bahasa Inggris); tanpa FAQ | 18 Mar 2022 / – | Membahas kekurangan kartu stok; menyebut stok minimum/maksimum | Bagian "cara mengisi" tidak memberi contoh pergerakan atau rumus; 2022 |
| 3 | https://accurate.id/marketing-manajemen/pengertian-kartu-stok/ | 1.100–1.300 | Pengertian; fungsi (6); manfaat (8); penutup | Tanpa tabel, FAQ, rumus | 3 Jun 2024 / 11 Agu 2025 | Definisi jelas, daftar fungsi lengkap | Teori saja, tidak ada satu pun contoh kartu |

Juga dibuka: https://programexcel.id/stok-barang (ada di SERP brief) → halaman penjualan program Excel, bukan artikel, jadi tidak dihitung sebagai pesaing. Artikel medium.com di brief tidak dibuka.

## Tiru

Definisi, isi/kolom kartu, fungsi kolom keterangan, contoh tabel, cara membuat di Excel, manual vs digital.

## Celah yang kita isi (Modifikasi)

1. **Yang tidak ada di ketiganya: empat kartu terisi menurut jenis barang** (sederhana, modal rata-rata, barang ecer + susut, dua tanggal kedaluwarsa), semua sisa berjalan bisa dicek.
2. Tabel pemilih format.
3. Format kosong siap salin + rumus sisa berjalan Excel.
4. Cek kartu 30 detik dan cara membetulkan kartu yang salah (baris koreksi).
5. Beda kartu, buku, dan laporan stok. FAQ 5.

## Outline

Jawaban langsung → pilih format → format 1–4 (grafik di format 3) → format kosong → cek 30 detik → koreksi → kartu vs buku vs laporan → Sirko → tanya jawab.

## Grafik

`grafik/contoh-kartu-stok-barang.json`: isi 1 karung beras 50 kg (45 terjual, 3 dipakai, 1 susut, 1 sisa) = tabel Format 3.

## Tautan internal

`/alat/template-stok-barang-excel`, `/aplikasi-kasir-warung`, `/blog/cara-menghitung-hpp-toko-kelontong`, `/blog/cara-mengelola-barang-kadaluarsa`, `/blog/cara-stok-opname-toko-kelontong`, `/blog/cara-mencatat-stok-barang`, CTA `/app/daftar`.

## Fakta Sirko (dicek di `web-app/src/pages/produk.tsx`)

Arus stok per produk menampilkan waktu, jenis, catatan, perubahan, dan sisa sesudahnya. Stok angka bulat; satu tanggal kedaluwarsa per produk (BRIEF).

## Prompt sampul

SAMPUL: Flat warm vector illustration, 1200x630, cream background. Inside a small Indonesian warung, a middle-aged Indonesian man shop owner in a simple short-sleeved batik shirt hangs a blank paper stock card on a small hook at the front of a wooden shelf filled with sugar packs and bottles of cooking oil, a pencil tucked behind his ear, an open sack of rice with a metal scoop on the floor beside him. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. The card shows only faint blank lines. No text, no letters, no numbers, no logos anywhere.
