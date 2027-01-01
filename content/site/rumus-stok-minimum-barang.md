---
kind: post
slug: rumus-stok-minimum-barang
title: "Rumus Stok Minimum Barang: Cara Hitung Kapan Harus Kulakan"
meta_title: "Rumus Stok Minimum Barang dan Contoh Hitungannya"
meta_description: "Rumus stok minimum: penjualan per hari x lama tunggu + cadangan. Lihat contoh hitungan warung, cara menentukan cadangan, dan penyesuaian menjelang Ramadan."
focus_keyword: rumus stok minimum
excerpt: Rumus stok minimum untuk warung dan toko, tiga cara menentukan cadangan beserta simulasinya saat sales terlambat, hitungan khusus kulakan mingguan, dan rumus Excel siap salin.
category: Panduan Warung
tags: [stok minimum, kulakan, stok barang, reorder point]
cover: https://media.sirkopos.com/prod/site/blog/rumus-stok-minimum-barang.webp
cover_alt: "Ilustrasi sampul artikel Rumus Stok Minimum Barang: Cara Hitung Kapan Harus Kulakan"
published_at: 2027-01-15T08:00:00+07:00
---
Rumus stok minimum adalah **(rata-rata terjual per hari × lama menunggu barang datang) + cadangan**. Contohnya, mi instan terjual 15 bungkus per hari, barang datang 2 hari setelah dipesan, dan Anda ingin cadangan 15 bungkus. Stok minimumnya (15 × 2) + 15 = **45 bungkus**. Begitu sisa di rak menyentuh 45, saatnya pesan lagi.

Rumusnya mudah. Yang sering membuat hasilnya meleset adalah angka yang dimasukkan, terutama cadangan. Artikel ini membandingkan tiga pilihan cadangan dalam kondisi yang sama, lalu memberi hitungan untuk warung yang hanya didatangi sales seminggu sekali. Semua contoh angka adalah *ilustrasi*.

## Bedakan stok minimum, cadangan, dan stok maksimum

Di artikel bisnis, Anda akan bertemu istilah *safety stock* dan *reorder point*. Padanannya di warung:

| Istilah | Arti sehari-hari | Contoh mi instan |
|---|---|---|
| Cadangan (*safety stock*) | Stok jaga-jaga, berharap tidak terpakai | 15 bungkus |
| Stok minimum / titik pesan (*reorder point*) | Sisa yang menjadi tanda harus kulakan | 45 bungkus |
| Batas isi (stok maksimum) | Jumlah tertinggi setelah kulakan | Tergantung jadwal kulakan |

Sebagian orang memakai kata "stok minimum" untuk menyebut cadangan saja. Di artikel ini, stok minimum berarti titik pesan. Kalau yang Anda tulis hanya cadangan, peringatannya muncul terlambat: sisa tinggal 15, sementara barang baru datang dua hari lagi.

## Tiga angka yang perlu disiapkan

**1. Rata-rata terjual per hari.** Jumlahkan penjualan 14 hari terakhir, lalu bagi 14. Dua minggu sudah memuat dua akhir pekan. Jangan hitung hari saat barang kosong, karena angka nol di hari itu bukan berarti tidak ada pembeli.

Contoh penjualan mi instan selama 14 hari: 12, 14, 11, 15, 13, 20, 21, 12, 13, 14, 12, 16, 22, 15. Totalnya 210, jadi rata-ratanya **15 bungkus per hari**. Hari paling ramai 22 bungkus.

**2. Lama menunggu.** Hitung dari Anda memutuskan membeli sampai barang siap di rak. Kalau pesan hari Senin dan barang datang Rabu, lama tunggunya 2 hari. Lihat nota lama untuk mencari yang paling terlambat, misalnya pernah 3 hari.

**3. Cadangan.** Ini pilihan Anda, bukan angka pasti. Makin besar cadangan, makin kecil risiko kosong, tetapi makin banyak uang yang diam di rak.

Kalau penjualan per barang belum tercatat, mulai dari [kartu stok barang](/blog/contoh-kartu-stok-barang) untuk beberapa barang terlaris saja.

## Tiga cara menentukan cadangan

Dengan data di atas (rata-rata 15, tertinggi 22, tunggu biasa 2 hari, tunggu terlama 3 hari), hasilnya:

| Cara | Hitungan cadangan | Cadangan | Stok minimum | Uang di rak (modal Rp3.000) |
|---|---|---|---|---|
| A. Tanpa cadangan | 0 | 0 | 30 | Rp90.000 |
| B. Cadangan per hari | 1 hari × 15 | 15 | 45 | Rp135.000 |
| C. Kondisi terburuk | (22 × 3) − (15 × 2) | 36 | 66 | Rp198.000 |

Cara C banyak diajarkan di artikel manajemen stok. Ada jalan pintasnya: hasil akhirnya selalu sama dengan **penjualan tertinggi × tunggu terlama**, yaitu 22 × 3 = 66. Jadi Anda tidak perlu menghitung cadangannya dulu.

### Simulasi: sales terlambat saat warung ramai

Apa bedanya di lapangan? Misalkan Anda memesan tepat saat sisa menyentuh stok minimum. Barang terlambat dan baru datang setelah 3 hari, sementara penjualan sedang ramai: 20, 21, lalu 12 bungkus. Total permintaan 53 bungkus.

| | Mulai | Akhir hari 1 | Akhir hari 2 | Akhir hari 3 | Tidak terlayani |
|---|---|---|---|---|---|
| A. Minimum 30 | 30 | 10 | 0 | 0 | 23 bungkus |
| B. Minimum 45 | 45 | 25 | 4 | 0 | 8 bungkus |
| C. Minimum 66 | 66 | 46 | 25 | 13 | 0 |

Cara A kehabisan di hari kedua. Cara B hampir selamat. Cara C aman, tetapi setiap hari menahan modal Rp63.000 lebih banyak daripada cara B, hanya untuk satu barang.

Saran praktis: pakai **cara C untuk 5–10 barang yang membuat pembeli pindah warung bila kosong**, seperti beras, telur, minyak, gas, dan mi. Pakai cara B untuk barang rutin lain. Barang yang mudah diganti merek lain boleh memakai cadangan kecil.

## Hitungan khusus bila sales datang seminggu sekali

Rumus dasar menganggap Anda bisa memesan kapan saja. Kenyataannya, banyak barang warung hanya bisa dipesan saat sales berkunjung. Kalau sisa menyentuh minimum sehari setelah sales pulang, Anda harus menunggu hampir seminggu.

Untuk barang seperti ini, tetapkan batas isi pada setiap kunjungan:

**Batas isi = rata-rata per hari × (jarak kunjungan + lama menunggu) + cadangan**

**Jumlah pesan = batas isi − sisa sekarang**

Contoh: sales datang tiap 7 hari, barang dikirim 2 hari kemudian, cadangan 15 bungkus. Batas isinya 15 × (7 + 2) + 15 = **150 bungkus**. Saat sales datang, sisa 40. Anda memesan 150 − 40 = 110 bungkus. Dengan isi 40 per dus, itu 2,75 dus, dibulatkan menjadi 3 dus.

![Grafik batang patokan stok mi instan: tanpa cadangan 30, cadangan satu hari 45, kondisi terburuk 66, dan batas isi untuk sales mingguan 150 bungkus](https://media.sirkopos.com/prod/site/blog/rumus-stok-minimum-barang-grafik.webp#w=1200&h=675)

*Grafik: patokan stok untuk barang yang sama berubah sesuai cadangan dan jadwal kulakan. Ilustrasi, bukan data nyata.*

Terlihat bahwa jarak kulakan lebih berpengaruh daripada cadangan. Kalau batas isi 150 terasa berat di modal, mencari agen kedua yang bisa dibeli kapan saja sering lebih murah daripada menumpuk barang. Caranya ada di [cara mencari supplier sembako](/blog/cara-mencari-supplier-sembako).

## Contoh stok minimum untuk tujuh barang warung

Supaya cepat, tulis cadangan dalam hari, bukan jumlah. Rumusnya menjadi: **terjual per hari × (hari tunggu + hari cadangan)**.

| Barang | Terjual per hari | Tunggu | Cadangan | Stok minimum | Modal satuan | Uang di rak |
|---|---|---|---|---|---|---|
| Beras 5 kg | 3 karung | 3 hari | 2 hari | 15 karung | Rp74.500 | Rp1.117.500 |
| Minyak goreng 1 L | 5 botol | 3 hari | 2 hari | 25 botol | Rp17.500 | Rp437.500 |
| Telur | 6 kg | 1 hari | 1 hari | 12 kg | Rp27.000 | Rp324.000 |
| Gula 1 kg | 4 bungkus | 3 hari | 1 hari | 16 bungkus | Rp16.500 | Rp264.000 |
| Mi instan | 15 bungkus | 2 hari | 1 hari | 45 bungkus | Rp3.000 | Rp135.000 |
| Kopi sachet | 3 renceng | 2 hari | 1 hari | 9 renceng | Rp12.000 | Rp108.000 |
| Kecap botol | 0,5 botol | 4 hari | 2 hari | 3 botol | Rp10.000 | Rp30.000 |

Kolom terakhir layak dijumlahkan: **Rp2.416.000**. Hampir setengahnya ada di beras. Kalau modal terbatas, memangkas cadangan beras dari 2 hari menjadi 1 hari membebaskan Rp223.500, lebih besar daripada seluruh stok minimum kopi sachet.

Untuk hasil pecahan, bulatkan ke atas. Untuk barang yang laku kurang dari dua kali sebulan, jangan pakai rumus. Cukup tentukan 1 atau 2 buah, atau tidak perlu distok lagi.

## Menyesuaikan stok minimum menjelang Ramadan

Rata-rata 14 hari hanya berlaku selama pola belanja tidak berubah. Menjelang puasa, angka itu cepat basi. Muhammadiyah telah menetapkan 1 Ramadan 1448 H pada [8 Februari 2027](https://www.antaranews.com/berita/5748000/muhammadiyah-tetapkan-1-ramadan-1448-h-pada-8-februari-2027), sedangkan pemerintah menunggu sidang isbat (dicek Januari 2027).

Cara menyesuaikannya:

1. **Ambil catatan Ramadan tahun lalu** bila ada. Bandingkan rata-rata hariannya dengan bulan biasa.
2. **Hitung ulang hanya barang yang polanya berubah**, misalnya sirup, gula, tepung, dan kurma. Jangan menaikkan semua barang sama rata.
3. **Tambah lama tunggu.** Agen juga sedang ramai, jadi pengiriman 2 hari bisa menjadi 3 hari.
4. **Turunkan kembali** setelah Lebaran. Stok minimum yang lupa diturunkan akan membuat Anda kulakan terlalu banyak.

Misalnya gula naik dari 4 menjadi 7 bungkus per hari dan tunggu menjadi 4 hari. Dengan cadangan 1 hari, stok minimumnya 7 × (4 + 1) = 35 bungkus, bukan lagi 16. Kalau belum punya catatan, naikkan bertahap setiap minggu mengikuti penjualan nyata. Daftar barang yang perlu disiapkan ada di [jualan laris bulan Ramadhan di warung](/blog/jualan-laris-bulan-ramadhan-di-warung).

## Rumus Excel stok minimum

Susun satu baris untuk satu barang. Kolom A nama barang, B sampai O penjualan 14 hari, P lama tunggu biasa, Q cadangan dalam hari, dan R tunggu terlama.

- **Cadangan per hari (cara B):** `=ROUNDUP(AVERAGE(B2:O2)*(P2+Q2);0)`
- **Kondisi terburuk (cara C):** `=MAX(B2:O2)*R2`

Kosongkan sel pada hari saat barang habis, jangan diisi nol, supaya `AVERAGE` melewatinya. Bila Excel menolak titik koma, ganti dengan koma.

Hasilnya bisa dipindahkan ke kolom Stok Minimum di [template stok barang Excel](/alat/template-stok-barang-excel). Template itu memberi status "Perlu kulakan" saat sisa sama dengan atau di bawah angka tersebut.

## Empat tanda angkanya perlu diubah

- **Barang habis sebelum kiriman datang.** Naikkan cadangan satu hari, atau periksa apakah lama tunggunya sudah berubah.
- **Kiriman datang saat rak masih penuh.** Turunkan cadangan.
- **Peringatan muncul untuk puluhan barang sekaligus.** Biasanya karena semua barang diberi angka yang sama, misalnya 10.
- **Barang mendekati kedaluwarsa sebelum habis.** Stok minimum atau ukuran beli terlalu besar untuk kecepatan jualnya.

Tinjau sebulan sekali, bersamaan dengan [stok opname](/blog/cara-stok-opname-toko-kelontong). Rumus yang benar tetap memberi jawaban salah bila sisa di catatan berbeda dengan isi rak.

## Memasang stok minimum di Sirko

Di Sirko, setiap produk punya isian **Stok minimum**. Begitu sisanya sama dengan atau di bawah angka itu, produk muncul di kartu "Stok menipis" di Beranda dan bisa disaring di daftar produk. Laporan Produk menampilkan jumlah terjual untuk rentang tanggal pilihan Anda, jadi rata-rata harian tinggal dibagi jumlah harinya.

Angka stok minimumnya tetap Anda yang menentukan. Sirko tidak menghitungnya otomatis dan tidak memesan barang ke supplier. Untuk produk dengan varian, satu batas berlaku bagi setiap varian. Fitur ini termasuk [aplikasi kasir gratis](/aplikasi-kasir-gratis) Paket Warung.

## Tanya jawab

### Apa rumus stok minimum yang paling sederhana?

Terjual per hari × (hari tunggu + hari cadangan). Barang yang laku 4 per hari, datang 3 hari setelah dipesan, dengan cadangan 1 hari, punya stok minimum 4 × 4 = 16.

### Apa beda stok minimum dan safety stock?

*Safety stock* adalah cadangan untuk keadaan di luar dugaan. Stok minimum adalah cadangan ditambah kebutuhan selama menunggu barang datang. Karena itu stok minimum lebih besar daripada *safety stock*, kecuali barangnya bisa didapat saat itu juga.

### Bagaimana menghitung stok maksimum?

Untuk kulakan terjadwal, pakai rata-rata per hari × (jarak kulakan + lama menunggu) + cadangan. Lalu periksa dua batas lain: tempat di rak dan tanggal kedaluwarsa. Ambil angka yang paling kecil.

### Bagaimana kalau barang baru belum punya data penjualan?

Beli sedikit dulu, misalnya satu kemasan grosir terkecil, lalu catat penjualannya dua minggu. Setelah itu baru hitung stok minimumnya. Menebak angka besar di awal berisiko membuat modal diam.

### Apakah semua barang harus punya stok minimum?

Tidak. Utamakan barang yang laku hampir setiap hari. Barang musiman atau yang jarang dibeli lebih baik dicek saat opname agar daftar peringatan Anda tetap pendek dan berguna.

Ingin tahu barang mana yang harus dikulak tanpa memeriksa rak satu per satu? [Daftar Sirko gratis](/app/daftar), isi stok minimum untuk barang terlaris, dan lihat peringatannya di Beranda.
