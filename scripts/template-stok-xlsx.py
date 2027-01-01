"""Buat public/site/unduh/template-stok-barang-sirko.xlsx (halaman /alat/template-stok-barang-excel).
Lembar "Barang" memakai judul kolom yang dikenali fitur impor barang web app (web-app/src/import/plan.ts).
Jalankan: python scripts/template-stok-xlsx.py"""
from datetime import date
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import FormulaRule
from openpyxl.worksheet.datavalidation import DataValidation

N_BARANG, N_MUTASI = 500, 2000
HEAD = PatternFill('solid', fgColor='0F7B5F'); AUTO = PatternFill('solid', fgColor='EEF6F2')
thin = Side(style='thin', color='D5DDD9'); BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
RP = '#,##0'

def sheet(wb, title, cols):
    ws = wb.create_sheet(title)
    for i, (h, w) in enumerate(cols, 1):
        c = ws.cell(1, i, h); c.font = Font(bold=True, color='FFFFFF'); c.fill = HEAD
        c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True); c.border = BOX
        ws.column_dimensions[c.column_letter].width = w
    ws.row_dimensions[1].height = 32; ws.freeze_panes = 'B2'
    return ws

wb = Workbook(); wb.remove(wb.active)
b = sheet(wb, 'Barang', [('Nama Barang', 30), ('Kategori', 16), ('Satuan', 10), ('Barcode', 18), ('Harga Modal', 14), ('Harga Jual', 14),
    ('Stok Awal', 11), ('Stok Minimum', 11), ('Total Masuk', 11), ('Total Keluar', 11), ('Stok Sekarang', 12), ('Status', 14), ('Nilai Stok (Rp)', 16)])
m = sheet(wb, 'Masuk-Keluar', [('Tanggal', 13), ('Nama Barang', 30), ('Masuk', 10), ('Keluar', 10), ('Keterangan', 34)])
barang = [('Beras 5 kg', 'Sembako', 'karung', 74500, 83000, 12, 3), ('Minyak goreng 1 liter', 'Sembako', 'pcs', 17500, 19500, 24, 12),
          ('Mi instan goreng', 'Makanan', 'pcs', 2800, 3500, 80, 40), ('Gula pasir 1 kg', 'Sembako', 'pcs', 16500, 18500, 10, 8)]
for i, (n, k, s, mo, j, st, mi) in enumerate(barang, 2):
    for c, v in zip('ABCEFGH', (n, k, s, mo, j, st, mi)): b[f'{c}{i}'] = v
for r in range(2, N_BARANG + 2):
    b[f'I{r}'] = f"=IF($A{r}=\"\",\"\",SUMIF('Masuk-Keluar'!$B$2:$B${N_MUTASI+1},$A{r},'Masuk-Keluar'!$C$2:$C${N_MUTASI+1}))"
    b[f'J{r}'] = f"=IF($A{r}=\"\",\"\",SUMIF('Masuk-Keluar'!$B$2:$B${N_MUTASI+1},$A{r},'Masuk-Keluar'!$D$2:$D${N_MUTASI+1}))"
    b[f'K{r}'] = f'=IF($A{r}="","",$G{r}+$I{r}-$J{r})'
    b[f'L{r}'] = f'=IF($A{r}="","",IF($K{r}<=0,"Habis",IF($K{r}<=$H{r},"Perlu kulakan","Aman")))'
    b[f'M{r}'] = f'=IF($A{r}="","",$K{r}*$E{r})'
    for c in 'EFM': b[f'{c}{r}'].number_format = RP
    b[f'D{r}'].number_format = '@'
    for c in 'IJKLM': b[f'{c}{r}'].fill = AUTO
last = N_BARANG + 1
b.conditional_formatting.add(f'L2:L{last}', FormulaRule(formula=['$L2="Habis"'], fill=PatternFill('solid', bgColor='F6C9C4')))
b.conditional_formatting.add(f'L2:L{last}', FormulaRule(formula=['$L2="Perlu kulakan"'], fill=PatternFill('solid', bgColor='FFE0A8')))
b.auto_filter.ref = f'A1:M{last}'
mut = [(date(2027, 1, 2), 'Mi instan goreng', None, 45, 'Terjual'), (date(2027, 1, 2), 'Gula pasir 1 kg', None, 10, 'Terjual'),
       (date(2027, 1, 3), 'Minyak goreng 1 liter', 12, None, 'Kulakan agen'), (date(2027, 1, 3), 'Beras 5 kg', None, 2, 'Terjual')]
for i, row in enumerate(mut, 2):
    for c, v in zip('ABCDE', row): m[f'{c}{i}'] = v
for r in range(2, N_MUTASI + 2): m[f'A{r}'].number_format = 'dd/mm/yyyy'
dv = DataValidation(type='list', formula1=f'=Barang!$A$2:$A${last}', allow_blank=True, showErrorMessage=True,
                    errorTitle='Nama tidak ada', error='Pilih nama yang sudah ada di lembar Barang.')
m.add_data_validation(dv); dv.add(f'B2:B{N_MUTASI+1}')

r = wb.create_sheet('Ringkasan'); r.column_dimensions['A'].width = 34; r.column_dimensions['B'].width = 20
r['A1'] = 'Ringkasan stok'; r['A1'].font = Font(bold=True, size=14, color='0F7B5F')
for i, (l, f, fmt) in enumerate([
    ('Jumlah jenis barang', f'=COUNTA(Barang!A2:A{last})', RP), ('Nilai stok (harga modal)', f'=SUM(Barang!M2:M{last})', '"Rp"#,##0'),
    ('Barang perlu kulakan', f'=COUNTIF(Barang!L2:L{last},"Perlu kulakan")', RP), ('Barang habis', f'=COUNTIF(Barang!L2:L{last},"Habis")', RP)], 3):
    r[f'A{i}'] = l; r[f'B{i}'] = f; r[f'B{i}'].number_format = fmt; r[f'B{i}'].font = Font(bold=True)

p = wb.create_sheet('Petunjuk'); p.column_dimensions['A'].width = 100
for i, t in enumerate(['Cara memakai template stok barang',
    '1. Hapus isi contoh di lembar Barang (kolom A sampai H) dan Masuk-Keluar. Jangan hapus kolom hijau muda, isinya rumus.',
    '2. Isi daftar barang: nama, satuan, harga modal, harga jual, stok awal, dan stok minimum.',
    '3. Setiap barang masuk atau keluar, tulis satu baris di lembar Masuk-Keluar. Nama barang dipilih dari daftar.',
    '4. Stok sekarang, status, dan nilai stok dihitung otomatis.',
    '5. Satu nama hanya boleh muncul sekali di lembar Barang. Bedakan ukuran, misalnya "Gula 1 kg" dan "Gula 500 g".',
    f'6. Rumus tersedia untuk {N_BARANG} barang dan {N_MUTASI} baris masuk-keluar.',
    '7. Pindah ke Sirko: di sirkopos.com/app buka Produk, pilih Impor dari Excel, lalu unggah berkas ini dan pilih lembar Barang.',
    'Template gratis dari sirkopos.com. Boleh dipakai dan dibagikan.'], 1):
    p[f'A{i}'] = t; p[f'A{i}'].alignment = Alignment(wrap_text=True)
p['A1'].font = Font(bold=True, size=14, color='0F7B5F')
wb.save('public/site/unduh/template-stok-barang-sirko.xlsx')
