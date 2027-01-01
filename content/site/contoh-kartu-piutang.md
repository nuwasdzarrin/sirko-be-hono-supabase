---
kind: post
slug: contoh-kartu-piutang
title: "Contoh Kartu Piutang Pelanggan: Format, Cara Mengisi, Rumus Excel"
meta_title: "Contoh Kartu Piutang: Format, Cara Isi, Rumus Excel"
meta_description: "Contoh kartu piutang pelanggan toko yang sudah terisi: kolom yang dipakai, cara mencatat cicilan dan retur, menghitung umur piutang, serta rumus Excel-nya."
focus_keyword: kartu piutang
excerpt: Contoh kartu piutang satu pelanggan dari saldo awal sampai sisa akhir, cara membagi pembayaran ke nota tertua, menghitung umur piutang, dan rumus Excel yang bisa disalin untuk toko dan warung.
category: Keuangan Toko
tags: [kartu piutang, piutang, kasbon, excel]
cover: https://media.sirkopos.com/prod/site/blog/contoh-kartu-piutang.webp
cover_alt: "Ilustrasi sampul artikel Contoh Kartu Piutang Pelanggan: Format, Cara Mengisi, Rumus Excel"
published_at: 2027-01-26T08:00:00+07:00
---
Kartu piutang adalah catatan hutang satu pelanggan kepada toko Anda: satu pelanggan, satu kartu. Kolomnya tanggal, nomor bukti, keterangan, **tambah** (debit), **kurang** (kredit), dan **sisa** (saldo). Sisa dihitung dengan rumus sisa sebelumnya + tambah − kurang, lalu dicek umurnya agar Anda tahu nota mana yang harus ditagih lebih dulu.

Semua nama dan angka di artikel ini adalah *ilustrasi*.

## Contoh kartu piutang yang sudah terisi

> **KARTU PIUTANG** · Toko Sumber Rejeki<br>
> Nama: Bu Ratna (warung nasi) · No. kartu: P-007 · HP: 08xx-xxxx-xxxx<br>
> Batas hutang: Rp500.000 · Tempo: 14 hari sejak tanggal nota

| Tanggal | No. bukti | Keterangan | Tambah (debit) | Kurang (kredit) | Sisa (saldo) |
|---|---|---|---|---|---|
| 1 Des | K-088 | Pindahan, nota 20 Nov | | | Rp120.000 |
| 4 Des | K-101 | Beras, minyak goreng | Rp185.000 | | Rp305.000 |
| 12 Des | T-031 | Bayar tunai | | Rp150.000 | Rp155.000 |
| 18 Des | K-117 | Telur, gula | Rp140.000 | | Rp295.000 |
| 24 Des | R-004 | Retur telur pecah, nota K-117 | | Rp20.000 | Rp275.000 |
| 8 Jan | K-139 | Beras, kecap | Rp160.000 | | Rp435.000 |
| 15 Jan | T-046 | Transfer | | Rp200.000 | Rp235.000 |
| 22 Jan | K-152 | Minyak goreng, tepung | Rp95.000 | | Rp330.000 |

Kode K untuk nota kasbon, T untuk tanda terima uang, R untuk retur. Kode ini bebas, yang penting setiap baris punya bukti kertas yang bisa dicari.

Cara memeriksanya: saldo awal Rp120.000 + semua tambahan Rp580.000 − semua pengurangan Rp370.000 = **Rp330.000**. Angka itu harus sama dengan baris terakhir.

## Transaksi apa masuk ke kolom mana?

Istilah debit dan kredit sering membingungkan. Di kartu piutang artinya sederhana: debit menambah hutang pelanggan, kredit menguranginya.

| Kejadian | Kolom | Buktinya |
|---|---|---|
| Pelanggan belanja dan belum membayar | Tambah (debit) | Nota penjualan |
| Pelanggan membayar sebagian di kasir | Tambah sebesar yang **belum** dibayar | Nota penjualan |
| Pelanggan mencicil atau melunasi | Kurang (kredit) | Tanda terima atau bukti transfer |
| Barang dikembalikan | Kurang (kredit) | Nota retur |
| Anda memberi potongan setelah nota dibuat | Kurang (kredit) | Catatan potongan, diparaf |
| Salah tulis di baris sebelumnya | Baris koreksi baru | Keterangan "koreksi baris tanggal …" |
| Hutang direlakan | Kurang (kredit) | Catatan "dihapus", tanggal, dan alasannya |

Belanja yang langsung lunas tidak perlu masuk kartu piutang. Nota yang belum lunas sebaiknya sudah memuat nomor, sisa, dan jatuh tempo, seperti di [contoh nota penjualan](/blog/contoh-nota-penjualan).

## Cara mengisi kartu piutang

1. **Buat kartu untuk pelanggan yang masih punya hutang.** Tidak perlu untuk semua pembeli.
2. **Tulis saldo awal.** Sebutkan nota asalnya, seperti "nota 20 Nov" di contoh. Tanpa itu, umur hutangnya tidak bisa dihitung.
3. **Satu kejadian, satu baris.** Jangan menggabungkan belanja dan pembayaran di hari yang sama.
4. **Hitung sisa saat itu juga**, lalu sebutkan ke pelanggan.
5. **Cocokkan seminggu sekali.** Jumlah sisa semua kartu harus sama dengan angka di daftar rekap piutang.

## Pembayaran Rp150.000 itu untuk nota yang mana?

Ini bagian yang jarang dijelaskan. Kartu menunjukkan Bu Ratna berhutang Rp330.000, tetapi tidak langsung menunjukkan *nota mana* yang belum lunas. Aturan yang paling mudah: **bayar nota tertua dulu**, kecuali pelanggan meminta lain.

| Nota | Nilai | Bayar 12 Des (Rp150.000) | Retur 24 Des | Bayar 15 Jan (Rp200.000) | Sisa |
|---|---|---|---|---|---|
| K-088 | Rp120.000 | Rp120.000 | | | Rp0 |
| K-101 | Rp185.000 | Rp30.000 | | Rp155.000 | Rp0 |
| K-117 | Rp140.000 | | Rp20.000 | Rp45.000 | Rp75.000 |
| K-139 | Rp160.000 | | | | Rp160.000 |
| K-152 | Rp95.000 | | | | Rp95.000 |
| **Jumlah** | **Rp700.000** | **Rp150.000** | **Rp20.000** | **Rp200.000** | **Rp330.000** |

Sekarang jelas bahwa dua nota lama sudah lunas dan yang tersisa tiga. Jumlahnya tetap Rp330.000, sama dengan kartu.

## Menghitung umur piutang dari kartu

Umur piutang adalah jumlah hari sejak tanggal nota sampai hari ini. Dengan tempo 14 hari, keadaan Bu Ratna per 26 Januari 2027 adalah:

| Nota | Tanggal nota | Umur | Jatuh tempo | Keadaan | Sisa |
|---|---|---|---|---|---|
| K-117 | 18 Des | 39 hari | 1 Jan | Lewat 25 hari | Rp75.000 |
| K-139 | 8 Jan | 18 hari | 22 Jan | Lewat 4 hari | Rp160.000 |
| K-152 | 22 Jan | 4 hari | 5 Feb | Belum jatuh tempo | Rp95.000 |

Jadi yang pantas ditagih hari ini Rp235.000, bukan Rp330.000. Meminta seluruhnya akan terasa tidak adil, karena nota 22 Januari masih dalam tempo yang Anda janjikan.

### Rekap semua kartu

Lakukan hal yang sama untuk setiap pelanggan, lalu kumpulkan di satu lembar:

| Pelanggan | 0–14 hari | 15–30 hari | 31–60 hari | Lebih dari 60 hari | Jumlah |
|---|---|---|---|---|---|
| Bu Ratna | Rp95.000 | Rp160.000 | Rp75.000 | | Rp330.000 |
| Pak Joko | Rp60.000 | | | Rp210.000 | Rp270.000 |
| Mbak Lina | Rp145.000 | | | | Rp145.000 |
| Pak Umar | Rp80.000 | Rp120.000 | Rp90.000 | | Rp290.000 |
| Bu Yanti | | Rp55.000 | Rp110.000 | | Rp165.000 |
| **Jumlah** | **Rp380.000** | **Rp335.000** | **Rp275.000** | **Rp210.000** | **Rp1.200.000** |

![Grafik batang piutang toko menurut umurnya: 0–14 hari Rp380.000, 15–30 hari Rp335.000, 31–60 hari Rp275.000, dan lebih dari 60 hari Rp210.000](https://media.sirkopos.com/prod/site/blog/contoh-kartu-piutang-grafik.webp#w=1200&h=675)

*Grafik: piutang lima pelanggan contoh menurut umur nota per 26 Januari 2027. Ilustrasi, bukan data nyata.*

Apa yang terbaca dari rekap ini?

- **Urutan menagih berubah.** Hutang terbesar memang milik Bu Ratna, tetapi yang perlu didatangi lebih dulu adalah Pak Joko. Rp210.000 miliknya sudah lebih dari 60 hari.
- **Mbak Lina tidak perlu ditagih.** Semua hutangnya masih baru.
- **Modal tertahan terlihat.** Rp275.000 + Rp210.000 = Rp485.000, sekitar 40% dari seluruh piutang, sudah lebih dari 30 hari belum kembali menjadi barang.

Untuk yang masih bisa diajak bicara, pakai kalimat di [cara menagih hutang pelanggan](/blog/cara-menagih-hutang-pelanggan). Untuk yang nilainya besar dan sudah lama, kirim surat dengan rincian nota. Teksnya ada di [contoh surat tagihan hutang](/blog/contoh-surat-tagihan-hutang).

## Format kartu piutang di Excel dengan rumus

Jangan membuat satu lembar untuk setiap pelanggan. Cukup dua lembar untuk semuanya.

**Lembar `Mutasi`**, satu baris per kejadian:

| A: Tanggal | B: Pelanggan | C: No. nota | D: Keterangan | E: Tambah | F: Kurang | G: Sisa |
|---|---|---|---|---|---|---|
| 20/11/2026 | Bu Ratna | K-088 | Pindahan | 120000 | | 120000 |
| 04/12/2026 | Bu Ratna | K-101 | Beras, minyak | 185000 | | 305000 |
| 12/12/2026 | Bu Ratna | K-088 | Bayar tunai | | 120000 | 185000 |
| 12/12/2026 | Bu Ratna | K-101 | Bayar tunai | | 30000 | 155000 |

Perhatikan pembayaran Rp150.000 ditulis dua baris, karena dipakai untuk dua nota. Rumus sisa berjalan di G2, salin ke bawah:

`=SUMIFS(E$2:E2;B$2:B2;B2)-SUMIFS(F$2:F2;B$2:B2;B2)`

Rumus ini menghitung sisa per pelanggan walaupun barisnya bercampur dengan pelanggan lain.

**Lembar `Nota`**, satu baris per nota. Kolomnya A: No. nota, B: Pelanggan, C: Tanggal, D: Nilai, E: Sudah dikurangi, F: Sisa, G: Umur, H: Kelompok.

- **E2:** `=SUMIFS(Mutasi!F:F;Mutasi!C:C;A2)`
- **F2:** `=D2-E2`
- **G2:** `=IF(F2>0;TODAY()-C2;0)`
- **H2:** `=IF(F2<=0;"Lunas";IF(G2<=14;"0-14";IF(G2<=30;"15-30";IF(G2<=60;"31-60";"Di atas 60"))))`

Atur kolom G sebagai angka, bukan tanggal. Bila Excel menolak titik koma, ganti dengan koma. Untuk melihat kartu Bu Ratna saja, saring kolom B di lembar `Mutasi`.

Penjaganya satu: jumlah kolom F di lembar `Nota` harus sama dengan jumlah kolom E dikurangi kolom F di lembar `Mutasi`. Kalau berbeda, biasanya ada nomor nota yang salah ketik.

## Kartu piutang, buku hutang, dan kartu hutang

| | Kartu piutang | Buku hutang warung | Kartu hutang |
|---|---|---|---|
| Siapa yang berhutang | Pelanggan ke toko | Pelanggan ke toko | Toko ke supplier |
| Bentuk | Kartu atau lembar per pelanggan, memakai nomor bukti | Buku, satu halaman per pelanggan | Kartu per supplier |
| Kekuatan | Mudah dihitung umurnya dan dicocokkan | Cepat ditulis saat ramai | Mengingatkan kapan Anda harus membayar |
| Cocok untuk | Toko grosir, pelanggan tempo, tugas pembukuan | Kasbon harian tetangga | Kulakan tempo |

Jadi kartu piutang dan buku hutang mencatat hal yang sama dengan ketelitian berbeda. Bila kasbon Anda kecil dan pelanggannya sedikit, buku sudah cukup. Anda bisa mencetak lembarannya dari [template buku hutang gratis](/alat/template-buku-hutang).

## Kesalahan yang membuat kartu tidak bisa dipercaya

- **Saldo awal tanpa tanggal nota.** Hutang lama terlihat seperti hutang baru.
- **Mencatat nilai nota penuh padahal sudah dibayar sebagian.** Hutang pelanggan jadi lebih besar dari sebenarnya.
- **Retur hanya dicatat di stok.** Barang sudah kembali, tetapi hutangnya belum dikurangi.
- **Menghapus baris yang salah.** Lebih aman menambah baris koreksi, supaya riwayatnya tetap bisa dijelaskan.
- **Menjumlah piutang sebagai uang tunai.** Rp1.200.000 di kartu belum bisa dipakai kulakan.

## Kartu piutang di Sirko

Bila kasbon dicatat dari kasir Sirko, kartu per pelanggan terbentuk sendiri. Halaman pelanggan menampilkan sisa hutang, nota kasbon beserta sisa masing-masing, dan riwayat pembayarannya. Saat Anda menerima uang tanpa memilih nota, pembayaran dialokasikan ke **nota kasbon tertua dulu**, sama dengan aturan di atas. Anda juga bisa memilih nota tertentu atau membuat jadwal cicilan. Cicilan yang lewat tempo diberi tanda.

Yang belum ada: pengelompokan umur piutang 0–14, 15–30, dan seterusnya. Tanggal setiap nota terlihat, jadi pengelompokannya masih Anda lakukan sendiri. Hutang lama juga tidak ikut saat Anda mengimpor daftar pelanggan dari Excel.

Pencatatan kasbon termasuk Paket Warung yang gratis untuk satu toko. Rekap piutang semua pelanggan dalam bentuk PDF, lengkap dengan tanggal nota tertuanya, ada di Paket Juragan (Rp49.000 per bulan atau Rp499.000 per tahun). Lihat selengkapnya di halaman [aplikasi kasbon](/aplikasi-kasbon).

## Tanya jawab

### Apa itu kartu piutang?

Kartu piutang adalah catatan perubahan hutang satu pelanggan kepada toko, mulai dari saldo awal, penambahan karena belanja, pengurangan karena pembayaran atau retur, sampai sisa terakhir. Dalam pembukuan, kumpulan kartu ini disebut buku pembantu piutang.

### Apa saja kolom kartu piutang?

Kolom pokoknya adalah tanggal, nomor bukti, keterangan, debit atau tambah, kredit atau kurang, dan saldo atau sisa. Di bagian atas kartu, tulis nama pelanggan, nomor HP, batas hutang, dan lama tempo.

### Apa bedanya kartu piutang dengan kartu hutang?

Kartu piutang mencatat uang yang harus dibayar pelanggan kepada toko. Kartu hutang mencatat uang yang harus toko bayar kepada supplier. Jangan dicampur dalam satu kartu walaupun orangnya sama.

### Bagaimana cara menghitung umur piutang?

Kurangi tanggal hari ini dengan tanggal nota. Nota 18 Desember yang dilihat pada 26 Januari berumur 39 hari. Di Excel, rumusnya `=TODAY()-C2` dengan C2 berisi tanggal nota.

### Kapan kartu piutang harus diperbarui?

Setiap kali ada belanja yang belum lunas, pembayaran, atau retur, sebaiknya saat kejadiannya. Umur piutang cukup dihitung ulang seminggu sekali, misalnya sebelum Anda menentukan siapa yang perlu diingatkan.

Ingin sisa hutang dan nota tertua terhitung sendiri setiap ada pembayaran? [Coba Sirko gratis di browser](/app/daftar), lalu mulai dari satu pelanggan yang paling sering kasbon.
