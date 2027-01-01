# ATM — parcel-lebaran-sembako

- Kata kunci fokus: **parcel lebaran sembako** (sekunder: isi parcel sembako, tabungan paket Lebaran)
- Terbit: 21 Jan 2027 · kategori Panduan Warung · halaman: /aplikasi-kasbon
- Niat pencari: campuran, mencari ide isi & harga (pembeli dan calon penjual).
- Kanibalisasi: `paket-sembako-ramadhan` (7 Jan) = donasi massal; artikel ini = bingkisan, kemasan, tabungan paket. Dibedakan dan ditautkan.

## Amati: 3 pesaing (SERP 1 Jan 2027, dibaca lewat WebFetch 1 Jan 2027; jumlah kata perkiraan)

| # | URL | ± Kata | Struktur | Tabel / FAQ / Harga | Terbit | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://www.lalamove.com/id/blog/parcel-sembako-sederhana/ | 800–900 | 5 contoh parcel; tips packing; promosi kirim | Tanpa tabel & FAQ; hanya "mulai dari Rp50.000" | Tidak tercantum | Contoh dari mini sampai lengkap; tips packing | Dua dari lima contoh tanpa isi; tanpa harga per barang; telur dan jamu tanpa catatan daya simpan |
| 2 | https://parselmart.com/parcel/parcel-sembako (halaman produk) | ± 600 | Daftar produk; ketentuan pesan; kemasan | Harga Rp69.000–408.500; tanpa FAQ | Tidak tercantum (judul 2027) | Harga nyata, minimal pesan, pilihan kemasan | Isi paket tidak dijelaskan; untuk pesanan kantor |
| 3 | https://www.sayurbox.com/blog/isi-parcel-lebaran-yang-bermanfaat | ± 850 | 11 kelompok isi | Tanpa tabel, FAQ, harga | Tidak tercantum | Alasan kegunaan tiap isi | Sembako hanya satu dari 11; tanpa harga dan kedaluwarsa |

## Celah yang kita isi

1. **Yang tidak ada di ketiganya: sistem tabungan parcel (kartu siap tiru, setoran per pekan, 7 aturan, grafik uang titipan sebagai hutang barang).**
2. Tiga parcel dengan modal per barang, kemasan, dan upah merangkai.
3. Aturan cek kedaluwarsa dengan temuan BPOM Desember 2026.
4. Perbandingan uang muka, tabungan, kasbon; tanggal THR.

## Outline

Tiga contoh (daftar per parcel + ringkasan) → beda parcel/hampers/paket → merangkai → kedaluwarsa → cara bayar → tabungan + grafik → jadwal → Sirko → Tanya jawab (4) → ajakan.

## Sumber fakta (dibuka 1 Jan 2027)

- BPOM: 274.332 produk, 123.353 kedaluwarsa (45%), penjual parsel termasuk sasaran; Koran Jakarta 21 Des 2026 (pernyataan Kepala BPOM)
- Setkab (Permenaker 6/2016, THR paling lambat H-7); Setneg (SKB 3 Menteri 2027)
- ANTARA 29 Apr 2025 (kasus Purwakarta; kerugian Rp1.027.150.000 adalah gabungan arisan, investasi, dan tabungan paket)
- ParselMart (kisaran harga)

Fakta Sirko dicek di `web-app/src/pages/kas.tsx`: dompet baru bebas dinamai, uang masuk/keluar punya catatan. Tidak ada fitur tabungan paket; ditulis terus terang.

## Kenapa lebih baik

Membahas jualan parcel dari sisi warung sampai pengelolaan uang pelanggan, termasuk risikonya.

## Prompt sampul

SAMPUL: Flat warm vector illustration, 1200x630, cream background. Inside a cozy Indonesian warung, a smiling Indonesian shop owner woman in her 30s wearing a hijab ties an orange ribbon on a woven basket hamper filled with a syrup bottle, biscuit tin, cooking oil and sugar on a wooden counter; two finished hampers wrapped in clear film stand beside her, rolls of ribbon and scissors on the counter, woven ketupat decorations hanging above, shelves of groceries behind. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere.
