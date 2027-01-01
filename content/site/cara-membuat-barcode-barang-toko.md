---
kind: post
slug: cara-membuat-barcode-barang-toko
title: Cara Membuat Barcode Barang Toko Sendiri dengan Google Sheets
meta_title: Cara Membuat Barcode Barang Toko Sendiri, Gratis
meta_description: "Cara membuat barcode barang toko sendiri di Google Sheets: susun nomor, rumus siap salin, ukuran label, cara cetak, dan kapan perlu daftar ke GS1."
focus_keyword: cara membuat barcode barang toko
excerpt: Panduan membuat barcode untuk barang yang tidak punya kode pabrik, seperti gula kiloan dan telur. Mulai dari memilih barang, menyusun nomor, rumus Google Sheets, ukuran label yang muat, sampai mendaftarkannya ke kasir.
category: Panduan Warung
tags: [barcode, label harga, google sheets, toko kelontong, kasir]
cover: https://media.sirkopos.com/prod/site/blog/cara-membuat-barcode-barang-toko.webp
cover_alt: "Ilustrasi sampul artikel Cara Membuat Barcode Barang Toko Sendiri dengan Google Sheets"
published_at: 2027-01-23T08:00:00+07:00
---
Cara membuat barcode barang toko yang paling murah: beri setiap barang nomor unik, misalnya 1001, ubah nomor itu menjadi garis dengan font barcode gratis di Google Sheets, lalu cetak di kertas stiker. Setelah nomor yang sama diisi di data barang aplikasi kasir, label itu bisa langsung di-scan. Untuk dipakai di toko sendiri, Anda tidak perlu mendaftarkan nomornya ke mana pun.

Satu hal yang sering disalahpahami: barcode **tidak menyimpan nama atau harga**. Isinya hanya nomor. Nama dan harga muncul karena aplikasi kasir mencari nomor itu di daftar barang. Jadi, saat harga naik, labelnya tidak perlu dicetak ulang, kecuali Anda ikut menulis harga di situ.

## Barang mana yang perlu dibuatkan barcode?

Jangan melabeli semuanya. Mi instan, sabun, dan susu kemasan sudah punya barcode dari pabrik, jadi cukup scan kode yang ada.

| Barang | Perlu barcode sendiri? | Alasan |
|---|---|---|
| Mi, sabun, minuman kemasan | Tidak | Sudah ada barcode pabrik |
| Gula, tepung, kacang yang dikemas ulang | Ya | Dikemas sendiri, tanpa kode |
| Telur, beras literan, bawang | Ya, di satu lembar dekat kasir | Kemasannya sulit ditempeli stiker |
| Baut, pipa potong, alat tulis satuan | Ya, di laci atau lembar kasir | Terlalu kecil untuk stiker |
| Rokok batangan, permen satuan | Lembar kasir | Barcode di bungkus milik kemasan utuhnya |
| Barang yang kodenya rusak atau terlipat | Ya | Mengganti kode yang tidak terbaca |

**Lembar kasir** adalah satu kertas berlaminasi berisi belasan barcode barang curah, ditempel di dekat meja kasir. Pembeli mengambil telur, Anda scan barcode "Telur" di lembar itu. Cara ini menghemat ratusan stiker.

## Langkah 1: susun nomor yang rapi

Pakai **empat angka** dan mulai dari 1001. Empat angka menghasilkan garis yang pendek, mudah diketik saat stiker sobek, dan tidak diawali nol (Excel dan Google Sheets suka membuang angka nol di depan).

Kelompokkan agar mudah diingat:

- **1001–1999**: bahan pokok kemas ulang, seperti gula dan tepung
- **2001–2999**: camilan kiloan
- **3001–3999**: barang curah di lembar kasir, seperti telur dan bawang
- **4001–4999**: barang lain tanpa kode

Aturan yang menghindarkan masalah:

1. Satu ukuran satu nomor. Gula 250 g dan gula 500 g adalah dua barang berbeda.
2. Nomor yang sudah dipakai tidak dipakai ulang untuk barang lain, walaupun barang lamanya berhenti dijual.
3. Jangan memasukkan harga ke dalam nomor.
4. **Jangan mengarang 13 angka berawalan 899.** Awalan itu dialokasikan untuk [GS1 Indonesia](https://www.activebarcode.com/codes/gs1-prefixes/), jadi nomor karangan Anda bisa sama dengan produk pabrik sungguhan.

## Langkah 2: pilih jenis barcode yang muat di label

Ada tiga jenis yang relevan untuk toko, dan ketiganya berbeda lebar.

| Jenis | Isi | Kelebihan | Kekurangan |
|---|---|---|---|
| Code 39 | Angka, huruf besar, beberapa simbol | Paling mudah dibuat di spreadsheet | Garisnya paling lebar |
| Code 128 | Angka dan huruf | Paling ringkas untuk angka | Perlu alat pembuat kode, karena ada karakter pemeriksa |
| EAN-13 | Tepat 13 angka | Standar barang pabrik | Lebar, dan nomornya seharusnya dari GS1 |

Lebarnya bisa dihitung dari jumlah garis. Pada ukuran standar ritel (garis terkecil 0,33 mm) dan sudah termasuk ruang kosong di kiri-kanan, kebutuhannya kira-kira begini:

![Grafik batang mendatar lebar barcode termasuk ruang kosong: Code 128 empat angka 25 mm, EAN-8 27 mm, Code 128 enam angka 29 mm, EAN-13 37 mm, Code 39 empat angka 38 mm, dan Code 39 enam angka 49 mm](https://media.sirkopos.com/prod/site/blog/cara-membuat-barcode-barang-toko-grafik.webp#w=1200&h=675)

*Grafik: perkiraan lebar barcode pada garis terkecil 0,33 mm. Hitungan dari jumlah modul tiap jenis, dibulatkan.*

Label kecil yang banyak dijual berukuran 33 × 15 mm. Dari grafik terlihat Code 128 muat, sedangkan Code 39 empat angka (38 mm) harus dikecilkan. Panduan ukuran [GS1 Swedia](https://gs1.se/en/guides/how-to-guides/size-guide/) menyebut 0,33 mm sebagai ukuran yang disarankan dan 0,264 mm sebagai batas bawah untuk EAN (dicek Januari 2027). Untuk pemakaian di toko sendiri, angka itu patokan yang baik: makin kecil garisnya, makin rewel saat di-scan.

## Langkah 3: cara membuat barcode barang toko di Google Sheets

Cara ini memakai font Libre Barcode 39, yang [berlisensi terbuka](https://github.com/graphicore/librebarcode) dan tersedia di Google Fonts. Kerjakan di laptop agar menu font-nya lengkap.

1. Buat tabel dengan kolom nomor, nama barang, dan harga.
2. Di kolom D, ketik rumus `="*"&A2&"*"`. [Tanda bintang wajib ada](https://graphicore.github.io/librebarcode/documentation/code39) di depan dan belakang sebagai tanda mulai dan selesai. Tanpa itu, garisnya tidak terbaca.
3. Blok kolom D, buka menu font, pilih **Font lainnya** (*More fonts*), lalu cari **Libre Barcode 39**.
4. Atur ukuran hurufnya, lalu salin rumus ke bawah.

Contoh isi yang bisa Anda salin (harga *ilustrasi*):

| A: Nomor | B: Nama barang | C: Harga | D: Rumus barcode | Hasil rumus |
|---|---|---|---|---|
| 1001 | Gula pasir 250 g | 4.750 | `="*"&A2&"*"` | \*1001\* |
| 1002 | Gula pasir 500 g | 9.250 | `="*"&A3&"*"` | \*1002\* |
| 2001 | Keripik singkong 100 g | 6.000 | `="*"&A4&"*"` | \*2001\* |
| 3001 | Telur ayam per butir | 2.200 | `="*"&A5&"*"` | \*3001\* |

Ukuran huruf menentukan lebar garis. Untuk nomor empat angka dengan font ini:

| Ukuran huruf | Lebar garis barcode | Dengan ruang kosong | Cocok untuk |
|---|---|---|---|
| 24 pt | sekitar 24 mm | sekitar 29 mm | Label 33 × 15 mm |
| 30 pt | sekitar 30 mm | sekitar 37 mm | Label 40 × 30 mm |
| 36 pt | sekitar 36 mm | sekitar 44 mm | Label 50 × 30 mm, lembar kasir |

Font versi **Libre Barcode 39 Text** menambahkan nomor di bawah garis. Ini berguna saat stiker lecet, karena nomornya masih bisa diketik.

Perlu barcode yang lebih ringkas? [Halaman Libre Barcode 128](https://graphicore.github.io/librebarcode/documentation/code128) menyediakan alat pengubah gratis: ketik nomor, salin hasilnya, lalu tempel dengan font Libre Barcode 128. Generator lain di internet juga bisa, tetapi baca dulu syaratnya. [TEC-IT](https://barcode.tec-it.com/), misalnya, membatasi versi gratisnya untuk pemakaian pribadi dan nonkomersial (dicek Januari 2027).

## Langkah 4: cetak, tempel, lalu uji

**Pilihan cetak:**

- **Printer biasa + kertas stiker A4.** Paling masuk akal untuk puluhan label. Cetak dengan skala 100%, jangan "sesuaikan halaman", agar ukurannya tidak berubah.
- **Printer label thermal.** Lebih cepat untuk ratusan label per minggu. Cetakannya bisa memudar bila kena panas dan matahari.
- **Printer struk thermal.** Bisa untuk lembar sementara, tetapi kertas struk biasa tidak berperekat. Untuk mencetak struknya sendiri, lihat panduan [printer kasir bluetooth](/blog/printer-kasir-bluetooth).

**Saat menempel:**

- Garis hitam di dasar putih. Hindari stiker mengilap dan warna gelap.
- Tempel di sisi yang rata, bukan di lipatan atau sambungan plastik.
- Sisakan bagian putih di kiri dan kanan garis.

**Cetak lima label dulu dan uji semuanya** dengan alat yang dipakai sehari-hari, baik kamera HP maupun scanner. Kalau ada yang gagal, perbesar ukuran huruf sebelum mencetak ratusan lembar.

## Langkah 5: daftarkan nomornya ke aplikasi kasir

Label belum berguna sebelum nomornya ada di data barang. Di Sirko ada dua cara:

- **Satu per satu:** buka Produk, pilih barang, lalu isi kolom Barcode dengan mengetik nomornya atau men-scan label yang baru dicetak.
- **Sekaligus:** impor dari Excel atau CSV di menu Produk. Siapkan kolom Nama Barang, Harga Jual, Harga Modal, Stok, dan Barcode. Formatnya sama dengan [template stok barang Excel](/alat/template-stok-barang-excel). Barang dengan nama yang sudah ada akan dilewati, jadi impor cocok untuk barang baru.

Setelah itu, scan dengan kamera HP, webcam laptop, atau scanner USB/bluetooth. Scanner USB bekerja seperti keyboard, jadi cukup dicolok ke [kasir di laptop](/aplikasi-kasir-laptop).

Dua batasan yang perlu Anda tahu: **Sirko belum bisa mencetak label barcode**, sehingga pembuatan labelnya tetap lewat Google Sheets seperti di atas. Sirko juga tidak mengubah satuan otomatis. Gula karung 50 kg yang Anda kemas ulang harus dicatat sebagai stok kemasan 250 g atau 500 g.

Untuk barang yang sudah punya barcode pabrik, scan saja. Katalog Umum Sirko berisi 2.000 lebih produk, jadi nama dan kategorinya sering langsung terisi.

## Kapan perlu daftar barcode resmi GS1?

Nomor buatan sendiri hanya berlaku di toko Anda. Begitu barang dijual di toko orang lain, nomor 1001 bisa bentrok dengan nomor 1001 milik mereka. Daftar ke GS1 Indonesia bila:

- Anda punya merek sendiri dan ingin masuk minimarket atau supermarket.
- Produk Anda dijual lewat banyak toko yang memakai scanner.

Pendaftaran berlaku per perusahaan, bukan per produk, dan ada biaya tahunan. [UKM Indonesia](https://ukmindonesia.id/baca-deskripsi-posts/barcode-gs1) pada 2022 memperkirakan total awal sekitar Rp5,4 juta untuk kategori modal terkecil. Angka itu sudah lama dan sebagian mengikuti kurs dolar, jadi tanyakan tarif terbaru langsung ke GS1 Indonesia (dicek Januari 2027).

## Kalau label tidak terbaca, cek ini

| Gejala | Kemungkinan penyebab | Perbaikan |
|---|---|---|
| Tidak terbaca sama sekali | Tanda bintang hilang | Periksa rumus `="*"&A2&"*"` |
| Terbaca di HP, tidak di scanner | Scanner belum mengaktifkan Code 39 | Cek buku panduan scanner |
| Kadang terbaca, kadang tidak | Garis terlalu kecil atau ruang putih kurang | Perbesar huruf atau label |
| Terbaca, tetapi "produk tidak ditemukan" | Nomor belum diisi di data barang | Isi kolom Barcode |
| Barang yang muncul salah | Satu nomor dipakai dua barang | Beri nomor baru, cetak ulang |

## Tanya jawab

### Apakah membuat barcode sendiri itu legal?

Ya, untuk pemakaian di dalam toko sendiri. Yang perlu dihindari adalah memakai nomor milik produk lain atau mengarang nomor berawalan 899, karena awalan itu dialokasikan untuk GS1 Indonesia.

### Bagaimana cara membuat barcode barang lewat HP?

Aplikasi pembuat barcode di HP bisa membuat satu per satu. Untuk banyak barang, lebih cepat memakai Google Sheets di laptop, lalu simpan sebagai PDF dan cetak di tempat fotokopi.

### Bisakah memakai QR Code untuk barang toko?

Bisa bila aplikasi dan scanner mendukungnya. Kamera HP umumnya membaca QR, tetapi banyak scanner garis model lama hanya membaca barcode garis. Untuk nomor pendek, barcode garis sudah cukup.

### Apakah harga harus dicetak di label?

Tidak harus. Harga diambil dari aplikasi kasir. Mencetaknya membantu pembeli, tetapi label perlu diganti setiap harga berubah. Pilihan tengahnya: tulis harga di label rak, bukan di setiap kemasan.

### Apakah harus punya scanner?

Tidak. Kamera HP sudah bisa men-scan. Scanner USB mulai terasa berguna saat antrean panjang dan satu pembeli membawa banyak barang.

Sudah punya lima label untuk diuji? [Buka Sirko gratis di browser](/app/daftar), isi nomornya di data barang, lalu scan dari layar kasir.
