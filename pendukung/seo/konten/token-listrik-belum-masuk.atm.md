# ATM — token-listrik-belum-masuk

- Kata kunci fokus: **token listrik belum masuk** (sekunder: token listrik tidak keluar, token listrik pending, sudah bayar token belum masuk, token listrik gagal)
- Terbit: 4 Jan 2027 · kategori Pulsa & PPOB
- Niat pencari: mendesak. Sudah bayar, listrik hampir/sudah mati, ingin tahu harus menunggu, membeli ulang, atau menghubungi siapa.
- Kanibalisasi: `/blog/untung-jualan-token-listrik-di-warung` = hitungan untung. Artikel ini = penanganan masalah. Risiko hanya disinggung lalu ditautkan.

## Amati: 3 pesaing (dibaca lewat WebFetch, 1 Jan 2027)

| # | URL | ± Kata | Struktur | Tabel / FAQ / Data | Terbit | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://yipy.id/bantuan-penghuni/token-listrik/apa-yang-harus-dilakukan-jika-token-tidak-muncul-setelah-pembayaran/ | 50 | Satu halaman bantuan, 4 langkah | Tanpa tabel, FAQ, data | Tidak tercantum | Tepat menjawab "token tidak muncul setelah bayar"; langkahnya jelas | Hanya untuk penghuni yang memakai aplikasi Yipy; tidak menjelaskan status, uang kembali, atau meteran menolak |
| 2 | https://www.banksinarmas.com/id/artikel/token-listrik-gagal-terus | 850 | 7 penyebab; 6 cara mengatasi | Tanpa tabel/FAQ; kode 20 digit, PLN 123 | 3 Des 2024 | Daftar penyebab lengkap di sisi meteran | Hampir tidak membahas kode yang belum keluar; langkah reset dan restart tumpang tindih; promosi aplikasi bank |
| 3 | https://finance.detik.com/berita-ekonomi-bisnis/d-7042768/kenapa-token-listrik-gagal-padahal-sudah-benar-ini-penjelasan-dan-solusinya | 550 | 4 penyebab; 4 cara mengatasi | Tanpa tabel/FAQ; peringatan maks. 3 kali input | 18 Nov 2023 | Cara lapor PLN Mobile jelas | Hanya sudut pelanggan; "pembayaran belum berhasil" disebut sekilas; tidak ada sudut penjual |

Catatan: hasil teratas di brief, `megasyariah.co.id/.../token-listrik-gagal`, menolak WebFetch ("URL was rejected"), jadi **tidak terbaca** dan diganti detikFinance (hasil organik yang muncul di pencarian topik yang sama). Bantuan Tokopedia dan FAQ Blibli juga gagal dibuka, tidak dipakai.

## Tiru

- Cek pembayaran dan riwayat; salah ketik; salah nomor meter; gangguan server; "Periksa"; kontak PLN 123 dan PLN Mobile; batas mencoba.

## Celah yang kita isi

1. Memisahkan "kode belum keluar" (urusan penjual) dari "meteran menolak" (urusan PLN) lewat tabel.
2. Sudut **penjual**: tabel status → boleh kirim ulang atau tidak, uang pembeli, kalimat yang diucapkan.
3. Tabel lokasi kode per tempat membeli.

**Satu hal yang tidak ada di ketiga pesaing:** hitungan rugi token terkirim dua kali (berapa penjualan untuk menutupnya) + tiga contoh pesan komplain siap salin.

## Outline kita

Jawaban langsung → tabel diagnosis → langkah pembeli + lokasi kode → tabel status penjual → rugi kirim dobel (tabel + grafik) → pesan siap salin → meteran menolak → salah nomor → kebiasaan pencegahan → Sirko → Tanya jawab (5).

## Sumber yang dibuka

- Okezone 5 Apr 2026 (mengutip PLN): lokasi kode, tidak ada refund salah ID, kemungkinan kode pengganti.
- Metro TV News 31 Agu 2026 (mengutip akun resmi PLN): token tidak kedaluwarsa. Metro TV News 7 Apr 2026: salah ID tidak dikembalikan.
- Telkomsel: kembali ke toko dengan nomor meter. detikFinance 18 Nov 2023: maks. 3 kali input.
- Tidak ditulis karena tidak ada sumber yang kuat: lama tunggu dalam menit, token hangus setelah sekian transaksi, angka batas kWh.

## Fakta Sirko (dicek di `web-app/src/pages/ppob.tsx` dan `kasir.tsx`)

- Riwayat PPOB: status Berhasil/Diproses/Gagal, tombol "Cek status", "SN/Token", "Poin dikembalikan".
- Nomor yang masih diproses ditolak; item gagal keluar dari nota.

## Kenapa artikel kita lebih baik

Menjawab kondisi sebenarnya dari kata kunci (sudah bayar, kode belum ada), berguna bagi pembeli dan penjual, dan memberi alat langsung pakai, bukan sekadar daftar penyebab.

## Prompt sampul (Gemini)

SAMPUL: Flat warm vector illustration, 1200x630, cream background. Early evening at a small Indonesian warung: a calm middle-aged Indonesian woman shop owner stands behind a wooden counter looking at an Android phone in one hand while raising her other palm in a gentle reassuring "please wait" gesture to an Indonesian male customer in a sarong and t-shirt who holds an unlit flashlight. A prepaid electricity meter box with a small blank screen hangs on the wall beside them, a hanging bulb glows warmly above, shelves with sachet strips and bottled drinks behind. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere.
