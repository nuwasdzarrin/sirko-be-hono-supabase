# ATM — harga-jual-pulsa-di-konter

- Kata kunci fokus: **harga jual pulsa di konter** (sekunder: daftar harga pulsa konter, harga pulsa 10 ribu di konter, untung jual pulsa, harga modal pulsa)
- Terbit: 9 Jan 2027 · kategori Pulsa & PPOB
- Niat pencari: penjual ingin daftar harga yang bisa langsung dipakai dan tahu untung yang wajar. Sebagian pembeli ingin tahu harga pulsa di konter.
- Kanibalisasi: `/blog/cara-jualan-pulsa-di-warung` = cara mulai, saldo, risiko. Artikel ini = daftar harga, selisih modal, strategi untung.

## Amati: 3 pesaing (dibaca lewat WebFetch, 1 Jan 2027)

| # | URL | ± Kata | Struktur | Tabel / FAQ / Data | Terbit / update | Kekuatan | Kelemahan |
|---|---|---|---|---|---|---|---|
| 1 | https://portalpulsa.com/pulsa-reguler-murah/ | 1.400 (seluruh halaman) | Satu H2 per operator | Tabel harga modal; tanpa FAQ | Update 1 Jan 2027 | Harga modal terbaru, semua nominal | Tidak ada harga jual; untung hanya satu kalimat (1.000–2.000) |
| 2 | https://www.kiosbank.id/aplikasi-jual-pulsa/ | 900–1.000 | Keuntungan, cara transaksi, harga pulsa, harga token | 2 tabel (komisi PPOB, token); tanpa FAQ | 5 Apr 2026 | Ada simulasi komisi dan mark up agen | Harga pulsa hanya berupa gambar; tidak dibahas per operator; promosi aplikasi |
| 3 | https://konterkuota.com/harga/pulsa | 4.800 (seluruh halaman, sebagian besar daftar produk) | Daftar produk | 1 tabel besar, dua kolom harga tanpa label | Tidak tercantum | Nominal sangat lengkap | Tanpa penjelasan, tanpa harga jual, arti dua harga tidak jelas |

## Tiru

- Daftar harga per operator dan nominal; kisaran untung Rp1.000–Rp2.000; simulasi untung.

## Celah yang kita isi

1. Harga modal diterjemahkan menjadi **harga jual** yang sudah dibulatkan (dua versi: untung Rp2.000 dan Rp1.000).
2. Peringatan modal antar-operator tidak sama (grafik) dan antar-penyedia bisa berbeda ribuan rupiah (tabel).
3. Cara menyesuaikan harga dengan konter sekitar dan jadwal mengganti daftar harga.

**Satu hal yang tidak ada di ketiga pesaing:** daftar harga jual siap tempel + simulasi 300 transaksi untuk tiga cara memasang untung, termasuk titik impas bila pembeli berkurang.

## Outline kita

Jawaban langsung → modal per operator (tabel + grafik) → harga jual siap tempel (2 tabel + rumus) → beda antar-penyedia → tiga cara memasang untung → menyesuaikan dengan sekitar → kapan diganti → kesalahan → Sirko → Tanya jawab (5).

## Hitungan

- Harga jual = ceil((modal + untung)/500) × 500.
- Simulasi modal Telkomsel, transaksi 80/120/50/35/15. Untung per transaksi: rata 1.000 = 1.105/1.105/1.125/1.325/1.225 → 342.000; bertingkat = 1.105/1.105/1.625/2.325/2.225 → 417.000; rata 2.000 = 2.105/2.105/2.125/2.325/2.225 → 642.000. Impas: 300 × 342/642 ≈ 160.

## Fakta Sirko (dicek di `web-app/src/pages/ppob.tsx`)

- Untung per kategori, pembulatan 100/500/1.000, harga manual per produk, kolom Modal dan Harga jual.

## Kenapa artikel kita lebih baik

Pesaing memberi harga modal atau janji untung. Kita memberi harga jual yang tinggal ditempel, menunjukkan asal angkanya, dan membantu memilih besar untung dengan hitungan.

## Prompt sampul (Gemini)

SAMPUL: Flat warm vector illustration, 1200x630, cream background. A tiny Indonesian phone credit kiosk attached to the front of a neighborhood warung: a friendly young Indonesian man in a green polo shirt stands behind a glass counter, fixing a completely blank price board onto the kiosk wall with one hand while holding an Android phone in the other. An Indonesian teenage girl in a casual hijab waits at the counter holding her own phone and a folded banknote. Inside the glass case are plain SIM card packs and phone cables, with snack sachets hanging behind. Main colors deep green #0F7B5F and warm orange #FF9F1C, soft shadows. All people and objects on the right two-thirds; the left third is empty cream space. No text, no letters, no numbers, no logos anywhere.
