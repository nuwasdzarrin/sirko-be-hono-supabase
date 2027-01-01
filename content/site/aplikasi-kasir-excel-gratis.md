---
kind: post
slug: aplikasi-kasir-excel-gratis
title: Aplikasi Kasir Excel Gratis, Buat Sendiri Tanpa Makro
meta_title: Aplikasi Kasir Excel Gratis Tanpa Makro + Rumusnya
meta_description: "Buat aplikasi kasir Excel gratis tanpa makro: 4 lembar kerja, rumus siap salin, hitung kembalian, stok, dan laba otomatis, plus cara mencegah harga berubah."
focus_keyword: aplikasi kasir excel gratis
excerpt: Panduan membuat kasir Excel dengan empat lembar tanpa makro, lengkap dengan rumus total nota, kembalian, sisa stok, dan laba harian, serta tanda kapan file Excel sudah tidak sanggup.
category: Tips Sirko
tags: [excel, aplikasi kasir, rumus excel, laptop, toko]
cover: https://media.sirkopos.com/prod/site/blog/aplikasi-kasir-excel-gratis.webp
cover_alt: "Ilustrasi sampul artikel Aplikasi Kasir Excel Gratis, Buat Sendiri Tanpa Makro"
published_at: 2027-01-24T08:00:00+07:00
---
Aplikasi kasir Excel gratis bisa Anda buat sendiri dengan empat lembar kerja: Produk, Penjualan, Kasir, dan Rekap. Anda cukup mengetik nomor nota, kode barang, dan jumlah. Nama, harga, total, kembalian, sisa stok, dan laba dihitung rumus, tanpa makro. Cara ini cocok untuk satu kasir di satu laptop dengan transaksi yang belum terlalu ramai.

Semua rumus di bawah bisa disalin. Siapkan waktu sekitar satu jam, lalu coba dengan tiga barang dulu sebelum memasukkan seluruh isi toko.

## Unduh file jadi atau membuat sendiri?

Banyak file "kasir Excel full version" beredar di internet, dan banyak yang memakai makro (berakhiran .xlsm). Ada dua hal yang perlu diketahui sebelum mengunduhnya.

Pertama, Excel di Windows kini memblokir makro dari file yang berasal dari internet. Microsoft menjelaskan bahwa makro sering dipakai untuk menyebarkan malware dan ransomware ([Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-365-apps/security/internet-macros-blocked), dicek Januari 2027). Jangan membuka blokir hanya karena petunjuk di blog menyuruhnya, kecuali Anda kenal dan percaya pembuatnya.

Kedua, sebagian file jadi dikunci password. Saat rumusnya salah atau ingin diubah, Anda tidak bisa memperbaikinya.

Membuat sendiri lebih lambat satu jam di awal, tetapi Anda paham setiap rumusnya. Bila yang Anda cari hanya pencatatan stok, tidak perlu membuat dari nol: unduh [template stok barang Excel](/alat/template-stok-barang-excel) yang tidak memakai makro.

Belum punya Excel? [Excel untuk web](https://www.microsoft.com/id-id/microsoft-365/free-office-online-for-the-web) bisa dipakai gratis dengan akun Microsoft, dengan penyimpanan 5 GB (dicek Januari 2027). Google Spreadsheet juga bisa.

## Lembar 1: Produk

Buat lembar bernama `Produk`. Kolom A sampai F dan I diketik, sisanya rumus (*ilustrasi harga*):

| A: Barcode | B: Nama Barang | C: Harga Jual | D: Harga Modal | E: Stok Awal | F: Masuk | G: Terjual | H: Sisa | I: Stok Minimum | J: Status |
|---|---|---|---|---|---|---|---|---|---|
| B001 | Mi instan goreng | 3.500 | 2.800 | 80 | 0 | 8 | 72 | 40 | Aman |
| B002 | Minyak goreng 1 L | 19.500 | 17.500 | 24 | 0 | 1 | 23 | 12 | Aman |
| B003 | Gula pasir 1 kg | 18.500 | 16.500 | 10 | 0 | 2 | 8 | 8 | KULAKAN |

Sebelum mengisi, blok kolom A lalu ubah formatnya menjadi **Text**. Ini penting untuk barcode. Dalam format General, Excel menampilkan angka 12 digit atau lebih sebagai notasi ilmiah ([Microsoft](https://support.microsoft.com/en-us/office/display-numbers-in-scientific-exponential-notation-f85a96c0-18a1-4249-81c3-e934cd2aae25)), padahal barcode kemasan umumnya 13 digit. Angka nol di depan juga hilang.

Rumus baris 2, salin ke bawah:

- **G2 (Terjual):** `=SUMIF(Penjualan!$C$2:$C$6000;A2;Penjualan!$D$2:$D$6000)`
- **H2 (Sisa):** `=E2+F2-G2`
- **J2 (Status):** `=IF(H2<=I2;"KULAKAN";"Aman")`

Barang tanpa barcode, seperti telur atau gula yang dikemas sendiri, diberi kode pendek buatan Anda. Cara menyusun kodenya ada di [cara membuat barcode barang toko](/blog/cara-membuat-barcode-barang-toko).

## Lembar 2: Penjualan, tempat mengetik setiap hari

Inilah inti kasirnya. Satu baris untuk satu jenis barang di satu nota. Yang diketik hanya empat kolom pertama:

| A: Tanggal | B: Nota | C: Barcode | D: Jumlah | E: Nama | F: Harga | G: Subtotal | H: Modal | I: Laba |
|---|---|---|---|---|---|---|---|---|
| 24/01/2027 | 1 | B001 | 5 | Mi instan goreng | 3.500 | 17.500 | 2.800 | 3.500 |
| 24/01/2027 | 1 | B002 | 1 | Minyak goreng 1 L | 19.500 | 19.500 | 17.500 | 2.000 |
| 24/01/2027 | 2 | B003 | 2 | Gula pasir 1 kg | 18.500 | 37.000 | 16.500 | 4.000 |
| 24/01/2027 | 2 | B001 | 3 | Mi instan goreng | 3.500 | 10.500 | 2.800 | 2.100 |

Format kolom C di sini juga **Text**, sama seperti di lembar Produk. Bila yang satu teks dan yang lain angka, VLOOKUP tidak menemukan barangnya.

- **E2:** `=IF(C2="";"";IFERROR(VLOOKUP(C2;Produk!$A$2:$D$501;2;FALSE);"TIDAK ADA"))`
- **F2:** `=IF(C2="";"";IFERROR(VLOOKUP(C2;Produk!$A$2:$D$501;3;FALSE);0))`
- **G2:** `=IF(C2="";"";D2*F2)`
- **H2:** `=IF(C2="";"";IFERROR(VLOOKUP(C2;Produk!$A$2:$D$501;4;FALSE);0))`
- **I2:** `=IF(C2="";"";G2-D2*H2)`

Salin kelima rumus itu sampai baris yang dibutuhkan. Nomor nota dimulai dari 1 setiap hari. Untuk tanggal hari ini, tekan **Ctrl + ;** di Excel desktop.

Punya scanner barcode USB? Klik sel di kolom C, lalu scan. Scanner bekerja seperti keyboard: kode langsung terketik di sel itu.

## Lembar 3: Kasir, untuk total dan kembalian

Lembar ini hanya lima sel. Anda mengisi nomor nota dan uang yang diterima.

| Sel | Isi | Hasil untuk nota 1 |
|---|---|---|
| B1 Tanggal | `=TODAY()` | 24/01/2027 |
| B2 Nomor nota | diketik | 1 |
| B3 Total | `=SUMIFS(Penjualan!$G$2:$G$6000;Penjualan!$A$2:$A$6000;B1;Penjualan!$B$2:$B$6000;B2)` | Rp37.000 |
| B4 Uang diterima | diketik | Rp50.000 |
| B5 Kembalian | `=IF(B4="";"";B4-B3)` | Rp13.000 |

Periksa: 17.500 + 19.500 = 37.000, lalu 50.000 − 37.000 = 13.000. Untuk nota 2, totalnya 37.000 + 10.500 = 47.500.

Supaya tidak bolak-balik lembar, buka **View → New Window** di Excel desktop. Letakkan lembar Penjualan di kiri dan Kasir di kanan. Kalau pembeli minta bukti belanja, tulis di nota kertas dulu. Susunan isinya bisa meniru [contoh nota penjualan](/blog/contoh-nota-penjualan).

## Lembar 4: Rekap harian

Ketik tanggal di kolom A, lalu rumus menjumlahkan sisanya:

| A: Tanggal | B: Jumlah nota | C: Omzet | D: Laba kotor |
|---|---|---|---|
| 24/01/2027 | 2 | 84.500 | 11.600 |

- **B2:** `=MAXIFS(Penjualan!$B$2:$B$6000;Penjualan!$A$2:$A$6000;A2)`
- **C2:** `=SUMIF(Penjualan!$A$2:$A$6000;A2;Penjualan!$G$2:$G$6000)`
- **D2:** `=SUMIF(Penjualan!$A$2:$A$6000;A2;Penjualan!$I$2:$I$6000)`

MAXIFS mengambil nomor nota terbesar hari itu, jadi benar selama nomornya urut dari 1 tanpa lompat. Fungsi ini tersedia mulai [Excel 2019](https://support.microsoft.com/en-us/office/maxifs-function-dfd611e6-da2c-488a-919b-9b6376b28883). Di versi yang lebih lama, ketik saja jumlah notanya.

Laba di sini masih laba kotor, belum dikurangi listrik, plastik, atau sewa. Cara membaca angkanya dibahas di [contoh laporan penjualan harian](/blog/contoh-laporan-penjualan-harian).

Jika Excel menolak titik koma (`;`), ganti dengan koma (`,`). Itu tergantung pengaturan wilayah komputer.

## Jebakan: harga naik, laporan lama ikut berubah

Ini kesalahan kasir Excel yang paling merugikan. Kolom F dan H mengambil harga dari lembar Produk **setiap saat**, bukan hanya ketika barang terjual. Begitu harga mi Anda naikkan dari 3.500 menjadi 3.700, penjualan kemarin ikut dihitung 3.700.

Pada contoh di atas, mi terjual 8 bungkus. Omzet tanggal 24 akan berubah dari Rp84.500 menjadi Rp86.100, padahal uang di laci tidak bertambah.

Cara mencegahnya, lakukan setiap tutup toko:

1. Blok kolom E sampai I untuk baris hari itu.
2. Tekan **Ctrl + C**.
3. Klik kanan, pilih **Paste Special → Values**.

Rumus berubah menjadi angka tetap. Setelah itu baru aman mengganti harga di lembar Produk.

## Seberapa cepat file menjadi berat?

Satu lembar Excel sanggup memuat [1.048.576 baris](https://support.microsoft.com/en-us/office/excel-specifications-and-limits-1672b34d-7043-467e-8e27-269d656771c3). Jadi bukan jumlah baris yang membuat kasir melambat, melainkan rumus yang dihitung ulang.

Misalkan ada 60 nota per hari dengan rata-rata 3 jenis barang (*ilustrasi*). Itu 180 baris per hari, atau 5.400 baris dalam 30 hari. Setiap baris berisi 5 rumus, jadi sebulan ada 27.000 rumus. Dalam setahun, dengan 12 bulan × 5.400, barisnya menjadi 64.800.

![Grafik batang jumlah baris penjualan yang menumpuk di satu file: 1 bulan 5.400, 2 bulan 10.800, 3 bulan 16.200, 6 bulan 32.400, 12 bulan 64.800](https://media.sirkopos.com/prod/site/blog/aplikasi-kasir-excel-gratis-grafik.webp#w=1200&h=675)

*Grafik: baris penjualan yang menumpuk bila satu file dipakai terus, dengan 60 nota per hari dan 3 jenis barang per nota. Ilustrasi.*

Solusinya, **buat satu file per bulan**. Itu sebabnya rumus di atas berhenti di baris 6000. Sebelum mulai dipakai, simpan satu file induk yang rumusnya masih utuh dan lembar Penjualannya kosong. Di awal bulan:

1. Salin file induk dan beri nama bulan baru.
2. Salin kolom A sampai D serta Stok Minimum dari file bulan lalu, karena harga dan daftar barang mungkin sudah berubah.
3. Salin kolom Sisa bulan lalu ke Stok Awal dengan **Paste Special → Values**.
4. Biarkan kolom Masuk nol.

File induk ini wajib ada, sebab rumus di file lama sudah menjadi angka setiap kali Anda mengunci harga.

Jika baris Anda lebih banyak dari 6.000 sebulan, ubah angka itu di semua rumus.

Simpan juga salinan file di tempat lain setiap malam, misalnya di OneDrive atau Google Drive. Laptop yang rusak membawa serta semua catatan di dalamnya.

## Kapan kasir Excel sudah tidak cukup

Excel gratis dan bebas diubah. Batasnya baru terasa saat toko ramai. Pertimbangkan pindah bila dua atau lebih keadaan ini terjadi:

- Pembeli menunggu karena Anda masih mengetik nota sebelumnya.
- Ada dua orang yang melayani, atau Anda ingin melihat penjualan dari HP.
- Anda sering lupa mengunci harga atau mencadangkan file.
- Kasbon mulai banyak dan dicatat di tempat lain.
- Anda perlu struk tercetak untuk setiap pembeli.

Data yang sudah rapi di lembar Produk tidak terbuang. Sirko bisa mengimpor barang dari Excel atau CSV, termasuk harga jual, harga modal, stok, stok minimum, dan barcode. Saat mencocokkan kolom, pilih **Sisa** sebagai stok, bukan Stok Awal. Riwayat penjualan lama tidak ikut, jadi simpan file Excel-nya sebagai arsip.

Di Sirko, harga tersimpan di setiap transaksi, sehingga laporan lama tidak berubah saat harga naik. Kasir tetap jalan tanpa internet setelah masuk pertama kali. Pemakaiannya di komputer, termasuk tombol pintas dan scanner USB, dijelaskan di halaman [aplikasi kasir laptop](/aplikasi-kasir-laptop). Paket Warung gratis untuk satu toko. Kekurangannya dibanding Excel: Anda tidak bisa menambah kolom atau rumus sendiri, dan ekspor laporan ke Excel ada di paket Juragan.

## Tanya jawab

### Apakah bisa membuat aplikasi kasir di Excel tanpa makro?

Bisa. Rumus SUMIF, SUMIFS, VLOOKUP, dan IF cukup untuk menghitung total, kembalian, stok, dan laba. Makro hanya diperlukan bila Anda ingin tombol, misalnya tombol simpan atau cetak struk otomatis.

### Apakah kasir Excel bisa memakai scanner barcode?

Bisa. Scanner USB mengetik kode ke sel yang sedang dipilih. Pastikan kolom barcode di lembar Produk dan Penjualan sama-sama berformat Text.

### Bisakah kasir Excel dipakai di HP?

File bisa dibuka di Excel untuk HP atau Google Spreadsheet, tetapi mengetik nota di sel yang kecil lambat. Untuk melayani pembeli dari HP, aplikasi kasir lebih nyaman.

### Apakah dua kasir bisa memakai satu file Excel?

File yang tersimpan di satu laptop tidak cocok untuk dua kasir. File di OneDrive atau Google Drive bisa dibuka bersama, tetapi nomor nota mudah bentrok dan keduanya bergantung pada internet.

### Bagaimana mencetak struk dari Excel?

Anda bisa membuat lembar khusus selebar kertas struk lalu mencetaknya lewat menu Print, asalkan printer sudah terpasang di komputer. Pengaturan ukurannya perlu dicoba beberapa kali.

Lembar Produk Anda sudah rapi? [Daftar Sirko gratis di browser](/app/daftar), impor daftarnya, dan layani pembeli berikutnya tanpa menyalin rumus.
