---
kind: post
slug: cara-mencatat-stok-barang
title: Cara Mencatat Stok Barang Warung, Contoh Kartu Stok dan Rumus Excel
meta_title: Cara Mencatat Stok Barang + Contoh Kartu Stok & Excel
meta_description: "Cara mencatat stok barang warung yang rapi: contoh kartu stok, format Excel stok masuk-keluar dengan rumus, cara menentukan stok minimum, dan kesalahan umum."
focus_keyword: cara mencatat stok barang
excerpt: Panduan mencatat stok barang masuk dan keluar untuk warung dan toko kelontong, lengkap dengan contoh kartu stok, format Excel beserta rumusnya, cara menentukan stok minimum, dan perbandingan buku, Excel, dan aplikasi.
category: Panduan Warung
tags: [stok barang, kartu stok, excel, toko kelontong, warung]
cover: https://media.sirkopos.com/prod/site/blog/cara-mencatat-stok-barang.webp
cover_alt: Pemilik toko kelontong menulis di buku catatan di samping tumpukan dus mi instan yang baru datang
published_at: 2026-12-23T08:00:00+07:00
---
Cara mencatat stok barang yang paling sederhana adalah memakai rumus **sisa = stok awal + barang masuk − barang keluar** untuk setiap barang. Catat barang masuk saat kulakan datang, catat barang keluar setiap hari (terjual, dipakai sendiri, rusak), lalu bandingkan sisanya dengan batas stok minimum agar Anda tahu kapan harus kulakan. Panduan ini memberi contoh kartu stok manual, format Excel lengkap dengan rumus, cara menentukan stok minimum, dan kesalahan yang sering terjadi di warung.

## Pencatatan stok vs stok opname: apa bedanya?

Keduanya sering tertukar, padahal fungsinya berbeda dan saling melengkapi.

- **Pencatatan stok** dilakukan **setiap ada barang masuk atau keluar**. Hasilnya adalah sisa stok "menurut catatan" yang selalu berjalan.
- **Stok opname** dilakukan **berkala**, misalnya sebulan sekali. Anda menghitung barang fisik di rak, lalu mencocokkannya dengan catatan. Selisihnya ditelusuri dan catatan dibetulkan.

Tanpa pencatatan harian, opname tidak punya pembanding. Tanpa opname, catatan bisa meleset pelan-pelan tanpa ketahuan. Langkah lengkap menghitung fisik ada di [cara stok opname toko kelontong](/blog/cara-stok-opname-toko-kelontong). Artikel ini fokus pada pencatatan sehari-hari.

## Data yang perlu dicatat untuk setiap barang

Anda tidak perlu banyak kolom. Yang penting, kolom ini selalu ada:

| Data | Contoh | Gunanya |
|---|---|---|
| Nama barang + ukuran | Mi instan goreng 85 g | Satu barang satu nama, agar tidak tertukar |
| Satuan | bungkus | Semua angka memakai satuan yang sama |
| Stok awal | 60 bungkus | Titik mulai, dari hasil hitung pertama |
| Barang masuk | 80 bungkus (2 dus) | Kulakan, retur dari pembeli |
| Barang keluar | 14 bungkus | Terjual, dipakai sendiri, rusak, kedaluwarsa, retur ke supplier |
| Sisa | 46 bungkus | Stok menurut catatan |
| Stok minimum | 36 bungkus | Batas untuk kulakan lagi |
| Harga modal per satuan | Rp3.000 | Menghitung nilai uang yang tertahan di stok |

Kolom harga modal opsional di kartu stok harian, tetapi penting saat Anda ingin tahu berapa modal yang "parkir" di rak. Cara menghitung modal per satuan dibahas di [cara menghitung HPP toko kelontong](/blog/cara-menghitung-hpp-toko-kelontong).

## Cara mencatat stok barang langkah demi langkah

1. **Tentukan satuan terkecil yang dijual.** Mi dijual per bungkus, jadi catat per bungkus walaupun kulakan per dus. Saat 1 dus berisi 40 bungkus datang, tulis masuk 40, bukan 1.
2. **Buat daftar barang.** Mulai dari barang yang paling laku dan paling mahal: beras, minyak goreng, gula, telur, mi instan, rokok, gas. Barang kecil bisa menyusul.
3. **Hitung stok awal.** Pilih satu hari, hitung semua barang di daftar sebelum toko buka, lalu tulis sebagai stok awal.
4. **Catat setiap barang masuk saat datang.** Hitung barangnya, cocokkan dengan nota sales atau agen, baru tulis. Simpan notanya.
5. **Catat barang keluar setiap hari.** Penjualan bisa dijumlah di akhir hari. Barang yang dipakai sendiri, rusak, atau dibuang dicatat terpisah dengan keterangan.
6. **Hitung sisa dan bandingkan dengan stok minimum.** Bila sisa sama atau di bawah stok minimum, masukkan ke daftar kulakan.
7. **Cocokkan dengan hitung fisik secara berkala.** Seminggu sekali untuk beberapa barang laris, sebulan sekali untuk semua barang.

## Contoh kartu stok manual

Kartu stok adalah satu halaman (atau satu kartu) untuk satu barang. Anda bisa memakai buku tulis bergaris: satu barang satu halaman. Berikut contoh kartu stok mi instan goreng selama seminggu (*ilustrasi*, angka hanya contoh):

**Barang:** Mi instan goreng · **Satuan:** bungkus · **Stok minimum:** 36

| Tanggal | Keterangan | Masuk | Keluar | Sisa |
|---|---|---|---|---|
| 1 Des | Stok awal | | | 60 |
| 1 Des | Terjual | | 14 | 46 |
| 2 Des | Terjual | | 12 | 34 |
| 3 Des | Kulakan agen (2 dus × 40) | 80 | | 114 |
| 3 Des | Terjual | | 11 | 103 |
| 4 Des | Terjual | | 13 | 90 |
| 5 Des | Dipakai sendiri | | 2 | 88 |
| 5 Des | Terjual | | 15 | 73 |
| 6 Des | Terjual | | 18 | 55 |
| 7 Des | Terjual | | 13 | 42 |

Cara membacanya: sisa setiap baris = sisa baris sebelumnya + masuk − keluar. Dalam seminggu, total masuk 80 dan total keluar 98, jadi 60 + 80 − 98 = 42 bungkus. Angka ini harus sama dengan baris terakhir. Kalau berbeda, ada salah hitung di salah satu baris.

![Grafik batang sisa stok mi goreng per hari dari 1 sampai 7 Desember: 46, 34, 103, 90, 73, 55, dan 42 bungkus, dengan 2 Desember di bawah stok minimum 36](https://media.sirkopos.com/prod/site/blog/cara-mencatat-stok-barang-grafik.webp#w=1200&h=675)

*Grafik: sisa stok mi goreng di akhir setiap hari dari kartu stok contoh. Ilustrasi, bukan data nyata.*

Perhatikan tanggal 2 Des. Sisa 34 bungkus sudah di bawah stok minimum 36, jadi besoknya pemilik kulakan. Tanpa kartu stok, keputusan ini biasanya baru diambil saat rak sudah kosong dan pembeli pulang dengan tangan hampa.

## Contoh format stok barang di Excel dengan rumus

Kalau Anda punya laptop atau memakai Google Sheets di HP, format dua lembar ini lebih cepat daripada membuat satu kartu per barang.

**Lembar 1, beri nama `Transaksi`.** Isinya satu baris untuk setiap kejadian:

| A: Tanggal | B: Nama barang | C: Masuk | D: Keluar | E: Keterangan |
|---|---|---|---|---|
| 01/12/2026 | Mi instan goreng | 0 | 14 | Terjual |
| 03/12/2026 | Mi instan goreng | 80 | 0 | Kulakan agen |
| 03/12/2026 | Minyak goreng 1 L | 24 | 0 | Kulakan |
| 05/12/2026 | Mi instan goreng | 0 | 2 | Dipakai sendiri |

**Lembar 2, beri nama `Stok`.** Isinya satu baris per barang, dihitung otomatis dari lembar Transaksi (*ilustrasi* untuk seminggu):

| A: Barang | B: Stok awal | C: Masuk | D: Keluar | E: Sisa | F: Stok min | G: Status | H: Modal | I: Nilai stok |
|---|---|---|---|---|---|---|---|---|
| Mi instan goreng | 60 | 80 | 98 | 42 | 36 | Aman | Rp3.000 | Rp126.000 |
| Minyak goreng 1 L | 10 | 24 | 30 | 4 | 20 | KULAKAN | Rp17.000 | Rp68.000 |
| Gula pasir 1 kg | 40 | 0 | 22 | 18 | 16 | Aman | Rp16.500 | Rp297.000 |

Rumus untuk baris 2 lembar `Stok` (salin ke bawah untuk barang lain):

- **C2 (Masuk):** `=SUMIFS(Transaksi!C:C;Transaksi!B:B;A2)`
- **D2 (Keluar):** `=SUMIFS(Transaksi!D:D;Transaksi!B:B;A2)`
- **E2 (Sisa):** `=B2+C2-D2`
- **G2 (Status):** `=IF(E2<=F2;"KULAKAN";"Aman")`
- **I2 (Nilai stok):** `=E2*H2`

Catatan pemakaian:

- Pemisah rumus mengikuti pengaturan wilayah komputer. Bila Excel atau Google Sheets menolak tanda titik koma (`;`), ganti dengan koma (`,`).
- Nama barang di lembar Transaksi harus **persis sama** dengan di lembar Stok. Beda satu spasi saja, rumus tidak menghitungnya.
- Jumlahkan kolom I untuk melihat total modal yang tertahan di stok.
- Bila ingin kartu stok per barang di Excel, kolom sisa berjalan cukup memakai `=F2+C3-D3` di baris ketiga, lalu disalin ke bawah.

## Cara menentukan stok minimum

Stok minimum adalah jumlah terendah yang boleh tersisa sebelum Anda kulakan lagi. Rumus sederhana untuk warung:

**Stok minimum = rata-rata terjual per hari × lama menunggu kulakan (hari) + cadangan**

Lama menunggu kulakan adalah jarak antara Anda memesan atau berangkat belanja sampai barangnya ada di rak. Cadangan menutup hari yang lebih ramai dari biasa, misalnya akhir pekan atau tanggal gajian.

Pada kartu stok di atas, mi goreng terjual 96 bungkus dalam 7 hari, sekitar 14 bungkus per hari. Agen datang 2 hari setelah dipesan, dan cadangan ditetapkan 8 bungkus: 14 × 2 + 8 = 36 bungkus.

Contoh untuk beberapa barang (*ilustrasi*):

| Barang | Terjual per hari | Lama menunggu kulakan | Cadangan | Stok minimum |
|---|---|---|---|---|
| Mi instan goreng | 14 bungkus | 2 hari | 8 | 36 bungkus |
| Minyak goreng 1 L | 5 botol | 3 hari | 5 | 20 botol |
| Gula pasir 1 kg | 4 bungkus | 3 hari | 4 | 16 bungkus |
| Kopi sachet | 3 renceng | 7 hari (sales mingguan) | 3 | 24 renceng |

Tinjau angka ini sebulan sekali. Menjelang Lebaran atau musim hajatan, penjualan beberapa barang naik, jadi stok minimumnya ikut dinaikkan.

## Buku, Excel, atau aplikasi kasir: mana yang cocok?

Tidak ada satu cara yang paling benar untuk semua warung. Pilih yang sanggup Anda jalankan setiap hari.

| | Buku / kartu stok | Excel / Google Sheets | Aplikasi kasir |
|---|---|---|---|
| Biaya | Buku dan pulpen | Gratis bila sudah punya perangkat | Ada yang gratis, ada yang berlangganan |
| Mencatat penjualan | Manual, dijumlah tiap hari | Manual, diketik tiap hari | Otomatis saat transaksi di kasir |
| Menghitung sisa | Hitung sendiri, rawan salah | Otomatis dengan rumus | Otomatis |
| Tanda stok menipis | Harus dicek satu per satu | Dengan rumus status | Biasanya ada peringatan |
| Risiko | Buku hilang atau basah | Salah ketik nama, file tidak dicadangkan | Perlu perangkat dan kebiasaan memakai kasir |
| Cocok untuk | Barang sedikit, baru mulai | Barang puluhan, ada laptop | Barang ratusan atau sudah memakai kasir |

Banyak warung memakai campuran: buku untuk barang yang jarang keluar, aplikasi untuk penjualan harian. Yang penting, satu barang hanya dicatat di satu tempat agar angkanya tidak dobel.

## Trik mencatat penjualan eceran saat warung ramai

Masalah terbesar pencatatan stok di warung adalah penjualan kecil yang tidak sempat ditulis. Beberapa cara yang bisa dicoba:

- **Turus di kertas dekat kasir.** Tulis nama barang laris di satu lembar, beri garis setiap kali terjual, lalu pindahkan totalnya ke kartu stok saat tutup.
- **Hitung sisa untuk barang tertentu setiap malam.** Untuk rokok atau gas, lebih cepat menghitung sisa di rak lalu menghitung keluar = sisa kemarin + masuk − sisa hari ini.
- **Catat "dipakai sendiri" dengan jujur.** Mi atau telur yang diambil untuk dapur keluarga tetap barang keluar. Kalau tidak dicatat, akan muncul sebagai selisih saat opname.
- **Pisahkan barang rusak** ke satu kardus dan catat seminggu sekali sebagai barang keluar dengan keterangan "rusak".

## Kesalahan umum saat mencatat stok

- **Mencampur satuan**: kulakan dicatat per dus, penjualan per bungkus. Sisa jadi tidak masuk akal.
- **Mencatat kulakan dari nota tanpa menghitung barangnya.** Bila sales kurang mengirim, catatan Anda lebih besar dari isi rak.
- **Nama barang ganda**, misalnya "Minyak 1L" dan "Minyak goreng 1 liter" untuk barang yang sama.
- **Hanya mencatat penjualan**, lupa barang rusak, kedaluwarsa, dan pemakaian sendiri.
- **Menunda pencatatan beberapa hari**, lalu mengisi dari ingatan.
- **Tidak pernah mencocokkan dengan hitung fisik**, sehingga kesalahan kecil menumpuk berbulan-bulan.

Catatan stok juga menjadi bagian dari pembukuan toko. Bila Anda sedang merapikan catatan keuangan juga, baca [pembukuan warung sembako](/blog/pembukuan-warung-sembako).

## Mencatat stok barang di Sirko

Kalau penjualan Anda sudah lewat kasir Sirko, sebagian besar langkah di atas berjalan sendiri:

- **Stok berkurang otomatis** setiap barang terjual di kasir, jadi Anda tidak perlu menjumlah penjualan di akhir hari.
- **Stok masuk** bisa dicatat dengan scan barcode beruntun memakai kamera HP, atau lewat menu pembelian dari supplier (termasuk bila kulakan masih dihutang).
- **Stok minimum** bisa diisi per produk. Barang yang sisanya sama atau di bawah batas muncul sebagai "Stok menipis" di Beranda, dan bisa disaring di daftar produk.
- **Sesuaikan stok** untuk barang rusak, hilang, atau dipakai sendiri: isi jumlah fisik yang sebenarnya, beri catatan, dan selisihnya tercatat sebagai penyesuaian di arus stok.
- **Stok opname** tersedia untuk pencocokan bulanan.

Satu hal yang perlu diketahui: satuan di Sirko hanya label per produk, tidak ada konversi dus ke bungkus otomatis. Jadi, seperti di kartu stok manual, catat stok dalam satuan yang Anda jual, misalnya 1 dus mi masuk sebagai 40 bungkus.

Fitur stok ini termasuk Paket Warung yang gratis untuk satu toko. Lihat fitur lainnya di halaman [aplikasi kasir warung](/aplikasi-kasir-warung).

Lebih nyaman memakai Excel? Unduh [template stok barang Excel](/alat/template-stok-barang-excel) gratis. Stok akhir dan tanda perlu kulakan dihitung otomatis, dan isinya bisa dipindah ke Sirko kapan saja.

## Tanya jawab

### Apa rumus menghitung sisa stok barang?

Sisa stok = stok awal + barang masuk − barang keluar. Barang keluar mencakup barang terjual, dipakai sendiri, rusak, kedaluwarsa, dan retur ke supplier. Di Excel, rumusnya bisa ditulis `=B2+C2-D2`.

### Apa itu kartu stok?

Kartu stok adalah catatan untuk satu barang yang berisi tanggal, keterangan, jumlah masuk, jumlah keluar, dan sisa setelah setiap kejadian. Dengan kartu stok, Anda bisa melihat kapan barang masuk, seberapa cepat terjual, dan kapan perlu kulakan.

### Seberapa sering stok barang harus dicatat?

Barang masuk dicatat saat barang datang. Barang keluar sebaiknya dicatat setiap hari, paling lambat saat toko tutup. Lalu cocokkan dengan hitung fisik secara berkala melalui stok opname.

### Lebih baik mencatat stok di buku atau Excel?

Buku cukup untuk warung dengan sedikit jenis barang dan pemilik yang belum terbiasa dengan laptop. Excel atau Google Sheets lebih cocok bila barangnya puluhan karena sisa dan status kulakan terhitung otomatis. Bila penjualan sudah lewat aplikasi kasir, stok bisa berkurang otomatis tanpa dicatat ulang.

### Berapa stok minimum yang ideal untuk warung?

Tidak ada angka yang sama untuk semua barang. Hitung dengan rumus rata-rata terjual per hari × lama menunggu kulakan + cadangan, lalu tinjau setiap bulan dan naikkan menjelang hari besar.

Ingin stok berkurang sendiri setiap ada penjualan dan langsung tahu barang yang perlu dikulak? [Coba Sirko gratis di browser](/app/daftar), tanpa download.
