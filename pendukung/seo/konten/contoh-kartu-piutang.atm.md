# ATM — contoh-kartu-piutang

- Kata kunci fokus: **kartu piutang** (sekunder: contoh kartu piutang, format kartu piutang Excel, umur piutang, buku pembantu piutang)
- Terbit: 26 Jan 2027 · kategori Keuangan Toko
- Niat pencari: melihat format dan contoh isi. Sebagian pelajar akuntansi, sebagian pemilik usaha.
- Kanibalisasi: `contoh-buku-hutang-warung` = format buku kasbon harian. Artikel ini = kartu dengan nomor bukti, alokasi ke nota, umur piutang, rumus Excel.

## Amati: 3 pesaing (dibuka lewat WebFetch 1 Jan 2027)

Dari tiga teratas di brief hanya bee.id yang terbaca. tanyasparta.com mengembalikan HTTP 410, dan ruangguru.com kosong lewat WebFetch. HTML ruangguru.com diunduh terpisah sebagai bacaan tambahan: materi SMK, contoh PT Nusantara Rp2.200.000 dan PD Jaya Motor Rp5.500.000, kartunya gambar. Dua pengganti diambil dari pencarian "contoh kartu piutang". Jumlah kata adalah perkiraan.

| # | URL | ± Kata | Struktur H2 | Tabel / FAQ / Gambar / Data | Terbit / update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://www.bee.id/blog/cara-membuat-kartu-piutang/ | 1.500–1.800 | Pengertian; fungsi; dokumen pendukung; format; cara membuat; contoh | Tanpa tabel & FAQ; 6 gambar; contoh PT Maju Bersama, saldo akhir Rp2.500.000 | 17 Okt 2022 / 10 Jul 2025 | Dokumen pendukung lengkap; contoh memuat retur | Kartu contoh berupa gambar; umur piutang tidak dihitung; tidak menjelaskan pembayaran untuk nota mana; BKM ditulis tidak konsisten |
| 2 | https://www.jurnal.id/id/blog/buku-besar-pembantu-piutang/ | 1.200–1.400 | Pengertian; komponen; manfaat; cara membuat (8 langkah); contoh; kesimpulan | 1 tabel contoh 4 baris; tanpa FAQ | update 28 Jul 2026 | Langkah rapi; ada pencocokan dengan buku besar | Rumus saldo disebut tetapi tidak ditulis; umur piutang disebut tanpa cara; istilah 3/10, n/30 tidak dijelaskan |
| 3 | https://majoo.id/solusi/detail/laporan-piutang | 1.000–1.100 | Pengertian laporan piutang; contoh; cara membuat; langkah | Tanpa tabel data & FAQ; contoh berupa gambar | 25 Mar 2022 | Menyebut kelompok umur 0–30, 31–60, 61–90, >90 | Jurnal contoh tidak seimbang; tanpa tabel umur terisi; rumus tidak diberikan; dominan promosi |

## Tiru

Pengertian, kolom debit/kredit/saldo, dokumen bukti, langkah mengisi, contoh dengan retur, pencocokan dengan rekap, umur piutang.

## Celah yang kita isi

1. Kartu terisi berupa tabel dengan debit/kredit yang diterjemahkan menjadi tambah/kurang.
2. Umur piutang dihitung per nota dan per pelanggan, lalu dipakai menentukan urutan menagih.
3. Rumus Excel dua lembar: sisa berjalan, sisa per nota, umur, kelompok.
4. Perbandingan kartu piutang, buku hutang, kartu hutang.

**Satu hal yang tidak ada di ketiga pesaing:** tabel alokasi pembayaran ke nota tertua, sehingga saldo kartu Rp330.000 terurai menjadi tiga nota dan umurnya bisa dihitung.

## Outline

Kartu terisi → kejadian & kolom → cara mengisi → alokasi ke nota → umur piutang + rekap + grafik → Excel → perbandingan → kesalahan → Sirko → Tanya jawab (5) → penutup.

## Sumber fakta

- Tidak ada angka eksternal; semua angka ilustrasi.
- Sirko: `web-app/src/pages/pelanggan.tsx` ("Dialokasikan ke nota kasbon tertua dulu", status cicilan), `finance/receivables-pdf.ts` (kolom "Nota tertua"). Hutang lama tidak ikut impor: BRIEF-JANUARI.

## Tautan internal

`/aplikasi-kasbon`, `/alat/template-buku-hutang`, `/blog/contoh-nota-penjualan` (12 Jan), `/blog/contoh-surat-tagihan-hutang` (19 Jan), `/blog/cara-menagih-hutang-pelanggan`, `/app/daftar`

## Prompt sampul

SAMPUL: Flat warm vector illustration, 1200x630, cream background. In a tidy Indonesian toko kelontong, an Indonesian man in his 50s with short grey hair, wearing glasses and an orange batik shirt, lifts one blank index card out of a small green wooden card box on the counter and studies it. A pen and a neat stack of blank slips held by a clip lie beside the box; shelves of rice sacks, egg trays and cooking oil behind him. Focused, orderly mood. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere.
