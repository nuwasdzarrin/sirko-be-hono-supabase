"""Buat ulang template impor barang & pelanggan: python scripts/template_impor.py  (butuh openpyxl)"""
from datetime import date
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

KOLOM = [('Nama Barang', 32), ('Harga Jual', 14), ('Harga Modal', 14), ('Stok', 10), ('Stok Minimum', 14), ('Kategori', 18), ('Satuan', 12), ('Barcode', 20)]
CONTOH = [
    ('Indomie Goreng', 3500, 2800, 40, 10, 'Makanan', 'pcs', '089686010947'),
    ('Beras 5 kg', 83000, 74500, 12, 3, 'Sembako', 'karung', None),
    ('Es Teh Manis', 5000, 2000, 9999, None, 'Minuman', 'gelas', None),
]
PETUNJUK = [
    'Cara mengisi',
    '1. Isi daftar barang di lembar "Barang", satu baris untuk satu barang.',
    '2. Yang wajib hanya Nama Barang. Kolom lain boleh dikosongkan.',
    '3. Barang tanpa harga jual atau stok tetap masuk, tetapi belum bisa dijual di Kasir.',
    '4. Stok maksimal 999.999. Untuk minuman seduh yang sulit dihitung, isi angka besar, misalnya 9999.',
    '5. Barang yang namanya sudah ada di toko akan dilewati, tidak ditimpa.',
    '6. Simpan sebagai .xlsx, lalu unggah di Sirko: Produk > Impor.',
]
wb = Workbook()
def lembar(ws, baris):
    for c, (h, w) in enumerate(KOLOM, 1):
        x = ws.cell(1, c, h)
        x.font = Font(bold=True, color='FFFFFF'); x.fill = PatternFill('solid', fgColor='0F7B5F'); x.alignment = Alignment(horizontal='center')
        ws.column_dimensions[x.column_letter].width = w
        # Format per kolom: barcode = Teks (nol di depan & angka panjang tetap utuh).
        ws.column_dimensions[x.column_letter].number_format = '@' if h == 'Barcode' else 'General'
    for r, row in enumerate(baris, 2):
        for c, v in enumerate(row, 1): ws.cell(r, c, v)
    for r in range(2, 502 if not baris else len(baris) + 2):
        ws.cell(r, 8).number_format = '@'
        for c in (2, 3, 4, 5): ws.cell(r, c).number_format = '#,##0'
    ws.freeze_panes = 'B2'
ws = wb.active; ws.title = 'Barang'; lembar(ws, [])
for rng, maks in (('B2:C5001', 1_000_000_000), ('D2:E5001', 999_999)):
    dv = DataValidation(type='whole', operator='between', formula1='0', formula2=str(maks), allow_blank=True, showErrorMessage=True, errorTitle='Angka', error='Isi angka bulat tanpa Rp.')
    ws.add_data_validation(dv); dv.add(rng)
lembar(wb.create_sheet('Contoh'), CONTOH)
p = wb.create_sheet('Petunjuk'); p.column_dimensions['A'].width = 100
for r, t in enumerate(PETUNJUK, 1): p.cell(r, 1, t).font = Font(bold=r == 1, size=13 if r == 1 else 11)
OUT = Path(__file__).parent.parent / 'src/import'
wb.save(OUT / 'template-impor-barang.xlsx')

# ── Pelanggan ──
KOLOM = [('Nama Pelanggan', 30), ('No. HP', 18), ('Alamat', 38), ('Tanggal Lahir', 16), ('Catatan', 30)]
CONTOH = [
    ('Budi Santoso', '081234567890', 'Jl. Melati No. 5', date(1990, 8, 17), 'Langganan galon'),
    ('Siti Aminah', '085712345678', None, None, None),
    ('Warung Bu Tini', None, 'Pasar Kidul blok B', None, 'Ambil grosir'),
]
PETUNJUK = [
    'Cara mengisi',
    '1. Isi daftar pelanggan di lembar "Pelanggan", satu baris untuk satu orang.',
    '2. Yang wajib hanya Nama Pelanggan. Kolom lain boleh dikosongkan.',
    '3. Tanggal lahir ditulis tanggal/bulan/tahun, misalnya 17/08/1990.',
    '4. Pelanggan yang nomor HP atau namanya sudah ada akan dilewati, tidak ditimpa.',
    '5. Hutang tidak diimpor. Hutang di Sirko dicatat dari nota kasbon di Kasir.',
    '6. Simpan sebagai .xlsx, lalu unggah di Sirko: Pelanggan > Impor.',
]
wb = Workbook()
def pelanggan(ws, baris):
    for c, (h, w) in enumerate(KOLOM, 1):
        x = ws.cell(1, c, h)
        x.font = Font(bold=True, color='FFFFFF'); x.fill = PatternFill('solid', fgColor='0F7B5F'); x.alignment = Alignment(horizontal='center')
        ws.column_dimensions[x.column_letter].width = w
    for r in range(2, 502 if not baris else len(baris) + 2):
        for c, v in enumerate(baris[r - 2] if baris else (), 1): ws.cell(r, c, v)
        ws.cell(r, 2).number_format = '@'  # Teks: nol di depan nomor HP tetap utuh.
        ws.cell(r, 4).number_format = 'dd/mm/yyyy'
    ws.freeze_panes = 'B2'
ws = wb.active; ws.title = 'Pelanggan'; pelanggan(ws, [])
pelanggan(wb.create_sheet('Contoh'), CONTOH)
p = wb.create_sheet('Petunjuk'); p.column_dimensions['A'].width = 100
for r, t in enumerate(PETUNJUK, 1): p.cell(r, 1, t).font = Font(bold=r == 1, size=13 if r == 1 else 11)
wb.save(OUT / 'template-impor-pelanggan.xlsx')
