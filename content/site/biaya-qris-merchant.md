---
kind: post
slug: biaya-qris-merchant
title: "Biaya QRIS Merchant Terbaru: Tarif MDR dan Hitungan untuk Warung"
meta_title: "Biaya QRIS Merchant: Tarif MDR dan Contoh Hitungan"
meta_description: "Biaya QRIS merchant yang berlaku sejak 1 Oktober 2026: tarif MDR usaha mikro dan kecil, tabel potongan per nominal, simulasi sebulan, dan biaya pencairan."
focus_keyword: biaya qris merchant
excerpt: Tarif MDR QRIS terbaru untuk usaha mikro dan kecil, tabel potongan per nominal belanja, simulasi sebulan untuk warung, serta biaya pencairan yang sering luput dihitung.
category: Keuangan Toko
tags: [qris, mdr, biaya usaha, warung]
cover: https://media.sirkopos.com/prod/site/blog/biaya-qris-merchant.webp
cover_alt: "Ilustrasi sampul artikel Biaya QRIS Merchant Terbaru: Tarif MDR dan Hitungan untuk Warung"
published_at: 2027-01-11T08:00:00+07:00
---
Biaya QRIS merchant untuk usaha mikro adalah 0% bila belanjanya sampai Rp500.000, dan 0,3% bila lebih dari itu. Untuk usaha kecil, menengah, dan besar, potongannya 0% sampai Rp100.000 dan 0,7% di atasnya. Tarif ini berlaku sejak 1 Oktober 2026 dan ditanggung penjual, bukan pembeli.

Artinya, warung yang belanjanya kebanyakan di bawah Rp100.000 hampir tidak membayar apa-apa. Yang perlu diperhatikan justru dua hal lain: di kategori mana warung Anda dicatat, dan berapa biaya mencairkan uangnya.

## Tarif MDR QRIS yang berlaku sekarang

MDR (*Merchant Discount Rate*) adalah persentase yang dipotong dari pembayaran sebelum uangnya masuk ke penjual. Menurut [Bank Indonesia](https://www.bi.go.id/id/publikasi/ruang-media/cerita-bi/Pages/mdr-qris.aspx), seluruhnya menjadi bagian industri pembayaran; BI tidak mengambil bagian.

| Kategori merchant | Nominal per transaksi | MDR |
|---|---|---|
| Usaha mikro | Sampai Rp500.000 | 0% |
| Usaha mikro | Di atas Rp500.000 | 0,3% |
| Usaha kecil, menengah, besar | Sampai Rp100.000 | 0% |
| Usaha kecil, menengah, besar | Di atas Rp100.000 | 0,7% |
| Pendidikan | Di atas Rp100.000 | 0,6% |
| SPBU | Di atas Rp100.000 | 0,4% |

*Sumber: Bank Indonesia, mengacu siaran pers 17 Agustus 2026. Dicek Januari 2027.*

### Kenapa angka di internet berbeda-beda?

Karena tarifnya sudah beberapa kali berubah, sedangkan artikel lama masih muncul di hasil pencarian.

- **1 Juli 2023:** usaha mikro 0,3% dan transaksi lainnya 0,7% ([Indonesiabaik.id](https://indonesiabaik.id/infografis/tarif-qris-tak-lagi-gratis)).
- **1 Desember 2024:** usaha mikro menjadi 0% sampai Rp500.000, tetap 0,3% di atasnya ([BCA](https://bca.co.id/en/informasi/news-and-features/2023/11/01/08/42/informasi-perubahan-mdr-qris-usaha-mikro-umi)).
- **1 Oktober 2026:** semua kategori mendapat 0% sampai Rp100.000, dan keringanan usaha mikro diteruskan ([siaran pers BI](https://www.bi.go.id/id/publikasi/ruang-media/news-release/Pages/sp_2815926.aspx)).

Jadi, bila Anda membaca "semua QRIS dipotong 0,7%", itu aturan lama.

## Cara menghitung biaya QRIS merchant per transaksi

Rumusnya satu baris:

**Potongan = nominal belanja × tarif MDR**

Yang mudah keliru: begitu nominal melewati batas, tarif dikalikan dengan **seluruh** belanja, bukan hanya kelebihannya. Contoh resmi [BCA](https://www.bca.co.id/id/bisnis/produk/penerimaan-bisnis/qris-bisnis) untuk usaha kecil: pembayaran Rp150.000 masuk ke rekening Rp148.950. Potongannya Rp1.050, yaitu 0,7% dari Rp150.000 penuh.

Akibatnya ada "lompatan" tepat di atas batas. Lihat baris Rp100.000 dan Rp101.000, lalu Rp500.000 dan Rp501.000:

| Belanja pembeli | Potongan usaha mikro | Potongan usaha kecil |
|---|---|---|
| Rp25.000 | Rp0 | Rp0 |
| Rp100.000 | Rp0 | Rp0 |
| Rp101.000 | Rp0 | Rp707 |
| Rp150.000 | Rp0 | Rp1.050 |
| Rp250.000 | Rp0 | Rp1.750 |
| Rp500.000 | Rp0 | Rp3.500 |
| Rp501.000 | Rp1.503 | Rp3.507 |
| Rp750.000 | Rp2.250 | Rp5.250 |
| Rp1.000.000 | Rp3.000 | Rp7.000 |

Mau menghitung sendiri di Excel? Tulis nominal di A2, lalu pakai salah satu rumus ini:

- Usaha mikro: `=IF(A2>500000;A2*0,3%;0)`
- Usaha kecil: `=IF(A2>100000;A2*0,7%;0)`

Bila rumus ditolak, ganti titik koma dengan koma dan koma desimal dengan titik. Pembulatan rupiah mengikuti penyedia, jadi selisih satu rupiah wajar.

## Warung Anda masuk usaha mikro atau kecil?

Ini pertanyaan yang nilainya paling besar, karena menentukan batas Rp500.000 atau Rp100.000. Sayangnya, ada dua patokan yang beredar.

| Patokan | Usaha mikro bila | Setara per bulan |
|---|---|---|
| [PP 7 Tahun 2021](https://www.hukumonline.com/klinik/a/kriteria-umkm-terbaru-lt697a59963bdc9/) (kriteria UMKM) | Penjualan setahun sampai Rp2 miliar | Sekitar Rp167 juta |
| [Dokumen Bank Sampoerna](https://www.banksampoerna.com/uploads/img/upload/files/SMM-id.pdf) yang mengutip spesifikasi QRIS | Omzet sampai Rp300 juta | Rp25 juta |

Dokumen kedua tidak bertanggal dan masih memuat tarif lama, jadi kami tidak bisa memastikan batas itu masih dipakai semua penyedia. Halaman tarif BI sendiri tidak menulis batas omzetnya.

Dampaknya nyata. Warung beromzet Rp1 juta sehari menjual sekitar Rp365 juta setahun. Menurut patokan pertama warung itu mikro, tetapi menurut patokan kedua sudah kecil. Belum tahu omzet setahun Anda? Mulai dari [cara menghitung omzet warung per hari](/blog/omzet-warung-sembako-per-hari).

**Jangan menebak.** Buka data usaha di aplikasi merchant, atau kirim pesan berikut ke layanan pelanggan penyedia QRIS:

> Selamat pagi. Saya merchant atas nama [nama usaha], NMID [nomor di kode QRIS]. Mohon info: (1) kategori usaha saya tercatat mikro atau kecil, (2) tarif MDR yang dipakai untuk transaksi di atas dan di bawah batas, (3) biaya dan jadwal pencairan ke rekening saya. Bila kategorinya tidak sesuai, apa syarat untuk memperbaikinya? Terima kasih.

Cara lain adalah melihat bukti: cari satu pembayaran bernilai antara Rp100.000 dan Rp500.000 di riwayat. Bila uangnya utuh, perlakuannya sama dengan usaha mikro. Bila terpotong 0,7%, Anda tercatat di kategori lain.

## Simulasi biaya QRIS sebulan untuk warung sembako

*Ilustrasi:* sebuah warung menerima 404 pembayaran QRIS dalam sebulan, total Rp19.700.000.

| Kelompok belanja | Jumlah | Total penjualan | Potongan bila mikro | Potongan bila kecil |
|---|---|---|---|---|
| Rata-rata Rp25.000 | 300 | Rp7.500.000 | Rp0 | Rp0 |
| Rata-rata Rp70.000 | 80 | Rp5.600.000 | Rp0 | Rp0 |
| Masing-masing Rp200.000 | 20 | Rp4.000.000 | Rp0 | Rp28.000 |
| Masing-masing Rp650.000 | 4 | Rp2.600.000 | Rp7.800 | Rp18.200 |
| **Total** | **404** | **Rp19.700.000** | **Rp7.800** | **Rp46.200** |

(Semua belanja di dua kelompok pertama dianggap tidak lebih dari Rp100.000.)

Dibandingkan seluruh penjualan QRIS, potongannya hanya sekitar 0,04% untuk mikro dan 0,23% untuk kecil. Dengan aturan sebelum Oktober 2026, usaha kecil terkena 0,7% dari semua transaksi, yaitu Rp137.900. Jadi, kebijakan baru menghemat Rp91.700 sebulan pada contoh ini.

![Grafik batang mendatar potongan MDR sebulan dari penjualan QRIS Rp19,7 juta: usaha mikro Rp7.800, usaha kecil Rp46.200, dan usaha kecil dengan aturan lama Rp137.900](https://media.sirkopos.com/prod/site/blog/biaya-qris-merchant-grafik.webp#w=1200&h=675)

*Grafik: potongan MDR sebulan untuk penjualan QRIS yang sama. Ilustrasi, dihitung dari tarif Bank Indonesia.*

## Jangan lupa biaya pencairan

MDR bukan satu-satunya biaya. Sebagian penyedia juga mengenakan biaya setiap kali uang dipindahkan ke rekening Anda. Contoh yang tertulis di [halaman biaya QRIS InterActive](https://qris.interactive.co.id/homepage/qris-fee.php) (dicek Januari 2027): Rp3.000 per pencairan ke BCA, Mandiri, BNI, atau BRI, dan Rp5.900 ke bank lain.

Mari bandingkan dengan simulasi tadi. Bila dicairkan setiap hari kerja, anggap 22 kali sebulan:

- 22 × Rp3.000 = **Rp66.000**
- MDR untuk usaha mikro = **Rp7.800**

Biaya mencairkan bisa lebih dari delapan kali MDR-nya. Penyedia lain bisa berbeda. GoPay Merchant, misalnya, menulis penarikan ke bank tanpa biaya transfer di [halaman aplikasinya](https://apps.apple.com/id/app/gopay-merchant-qris/id6459830060). Maka saat membandingkan penyedia, tanyakan empat hal:

1. Berapa biaya sekali cair, dan apakah berbeda untuk bank lain?
2. Cair otomatis atau harus ditekan sendiri?
3. Berapa kali sehari, dan bagaimana pada hari libur?
4. Adakah biaya bulanan, sewa alat, atau langganan pengeras suara notifikasi?

Bila kena biaya per pencairan dan uangnya belum dibutuhkan, cairkan beberapa hari sekali, misalnya menjelang jadwal kulakan. Cara memilih penyedia dan mendaftarnya ada di [cara membuat QRIS untuk warung](/blog/cara-membuat-qris-untuk-warung).

## Apakah biaya QRIS menggerus laba?

Persentase kecil dari penjualan bisa terasa lebih besar bila dibandingkan dengan laba, apalagi untuk barang bermargin tipis.

*Ilustrasi* untuk usaha kecil: pembeli membayar belanja Rp150.000, laba kotornya 10% atau Rp15.000. Potongan QRIS Rp1.050, sehingga laba tersisa Rp13.950. Potongan itu setara 7% dari laba transaksi tersebut.

Untuk usaha mikro, belanja yang sama tidak terpotong sama sekali. Jadi, menaikkan harga semua barang "karena QRIS" biasanya tidak perlu. Bila Anda sering melayani belanja besar, masukkan potongan ini saat menetapkan untung barang berat seperti beras dan gula. Patokan per kelompok barang ada di [margin keuntungan warung sembako](/blog/margin-keuntungan-warung-sembako).

## Yang tidak boleh: membebankan biaya ke pembeli

Menambah Rp1.000 "biaya QRIS" ke total belanja sama dengan memindahkan MDR ke pembeli, dan itu dilarang. Bank Indonesia menyatakan pedagang yang melanggar bisa dihentikan kerja samanya oleh penyedia, bahkan masuk daftar hitam ([Katadata, Oktober 2024](https://katadata.co.id/amp/finansial/makro/6710a9787ef30/bank-indonesia-larang-pedagang-bebankan-biaya-qris-ke-konsumen-ini-sanksinya/)).

Yang masih bisa dilakukan dengan wajar:

- Tetap menerima tunai, tanpa membedakan harga.
- Meninjau harga jual barang untuk **semua** pembeli bila biaya usaha memang naik.
- Memastikan kategori usaha Anda benar, karena di situlah penghematan terbesarnya.

Meminta pembeli memecah belanja Rp600.000 menjadi dua kali bayar juga tidak sepadan. Untuk usaha mikro, yang dihemat hanya Rp1.800, sedangkan antrean bertambah panjang dan catatan jadi membingungkan.

## Mencatat potongan QRIS di pembukuan

Catat penjualan sebesar harga penuh, lalu catat potongan sebagai biaya. Jangan langsung menulis angka yang masuk ke rekening, karena omzet akan terlihat lebih kecil dan nota tidak cocok dengan catatan.

*Ilustrasi:* penjualan QRIS Rp650.000, kategori mikro. Tulis penjualan Rp650.000 dan biaya QRIS Rp1.950. Uang yang masuk rekening Rp648.050.

Cukup jumlahkan potongannya sekali sebulan dari laporan di aplikasi merchant. Di Sirko, pembayaran QRIS dicatat sebagai cara bayar, lalu potongannya bisa Anda masukkan sendiri sebagai uang keluar di Kas & dompet. Sirko tidak menghitung MDR otomatis dan tidak memotong apa pun dari penjualan Anda, karena pembayarannya tidak lewat Sirko. Pencatatan ini termasuk di [aplikasi kasir gratis](/aplikasi-kasir-gratis) untuk satu toko.

## Tanya jawab

### Apakah QRIS gratis untuk usaha mikro?

Gratis MDR untuk setiap pembayaran sampai Rp500.000. Di atas itu potongannya 0,3% dari seluruh nominal. Biaya pencairan, bila ada, mengikuti penyedia masing-masing.

### Berapa biaya QRIS untuk transaksi Rp1 juta?

Usaha mikro dipotong Rp3.000, sehingga menerima Rp997.000. Usaha kecil, menengah, dan besar dipotong Rp7.000, sehingga menerima Rp993.000.

### Siapa yang membayar MDR QRIS?

Penjual. Pembeli membayar sesuai harga barang dan tidak boleh diminta menanggung potongan QRIS.

### Apakah batas Rp500.000 dihitung per hari?

Bukan. Batasnya dihitung per transaksi. Sepuluh pembayaran Rp100.000 dalam sehari tetap 0% untuk usaha mikro, walaupun jumlahnya Rp1 juta.

### Kenapa uang QRIS yang masuk lebih kecil dari penjualan?

Kemungkinannya ada potongan MDR, biaya pencairan, atau sebagian transaksi belum cair. Cocokkan laporan di aplikasi merchant dengan catatan penjualan, lalu lihat kolom potongannya.

Ingin tahu berapa penjualan yang masuk lewat QRIS dan berapa yang tunai setiap hari? [Catat di Sirko, gratis di browser](/app/daftar), lalu cocokkan dengan laporan penyedia QRIS Anda.
