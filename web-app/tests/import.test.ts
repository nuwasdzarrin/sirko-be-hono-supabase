import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { strToU8, zipSync } from 'fflate';
import { beforeEach, describe, expect, it } from 'vitest';
import { deleteStoreDb, storeDb, type Row } from '../src/db/db';
import { bestSheet, buildPlan, detectLayout, existingFrom, parseNumber, type ImportItem } from '../src/import/plan';
import { readCsv, readTable, type Cell } from '../src/import/sheet';
import { createProduct, createVariant, importProducts, saveCategory } from '../src/manage/repo';

const none = existingFrom([], []);
const plan = (rows: Cell[][], ex = none, withCost = true) => buildPlan(rows, detectLayout(rows), ex, { withCost });
const xlsx = (sheet: string, extra: Record<string, string> = {}) => zipSync(Object.fromEntries(Object.entries({
  'xl/workbook.xml': '<workbook><sheets><sheet name="A &amp; B" sheetId="1" r:id="rId1"/><sheet name="Rahasia" state="hidden" sheetId="2" r:id="rId2"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId1" Target="/xl/worksheets/sheet1.xml"/><Relationship Id="rId2" Target="worksheets/sheet2.xml"/></Relationships>',
  'xl/worksheets/sheet1.xml': sheet, 'xl/worksheets/sheet2.xml': '<worksheet/>', ...extra,
}).map(([k, v]) => [k, strToU8(v)])));

describe('baca file', () => {
  it('template bawaan: judul kolom dikenali semua, lembar isian masih kosong, contoh terbaca bersih', () => {
    const s = readTable('t.xlsx', new Uint8Array(readFileSync(new URL('../src/import/template-impor-barang.xlsx', import.meta.url))));
    expect(s.map((x) => x.name)).toEqual(['Barang', 'Contoh', 'Petunjuk']);
    expect(bestSheet(s)).toBe(0);
    expect(Object.values(detectLayout(s[0]!.rows).mapping)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(plan(s[0]!.rows)).toEqual([]);
    const c = plan(s[1]!.rows);
    expect(c.map((r) => [r.status, r.warnings.length])).toEqual([['ready', 0], ['ready', 0], ['ready', 0]]);
    expect(c[0]!.item).toEqual({ name: 'Indomie Goreng', barcode: '089686010947', category: 'Makanan', unit: 'pcs', costPrice: 2800, sellingPrice: 3500, stock: 40, minStock: 10 });
  });
  it('xlsx: teks bersama/kaya, inline, rumus, sel & baris yang dilompati, namespace, lembar tersembunyi', () => {
    const s = readTable('a.xlsx', xlsx(
      '<x:worksheet xmlns:x="u"><x:sheetData><x:row r="3"><x:c r="A3" t="s"><x:v>0</x:v></x:c><x:c r="C3" s="1"/><x:c r="D3"><x:f>1+1</x:f><x:v>2</x:v></x:c></x:row><x:row><x:c t="inlineStr"><x:is><x:t>Teh &lt;Kotak&gt;</x:t></x:is></x:c><x:c><x:v>4.5E3</x:v></x:c></x:row></x:sheetData></x:worksheet>',
      { 'xl/sharedStrings.xml': '<sst><si><r><t>Kopi </t></r><r><t>Susu &#233;</t></r><rPh><t>x</t></rPh></si></sst>' },
    ));
    expect(s).toEqual([{ name: 'A & B', rows: [[], [], ['Kopi Susu é', null, null, 2], ['Teh <Kotak>', 4500]] }]);
  });
  it('CSV: pemisah ; , tab, kutip, BOM', () => {
    expect(readCsv('\uFEFFNama;Harga\r\n"Kopi; ""Hitam""";3.500\r\n')).toEqual([['Nama', 'Harga'], ['Kopi; "Hitam"', '3.500']]);
    expect(readCsv('Nama,Harga\nTeh,"3,500"')).toEqual([['Nama', 'Harga'], ['Teh', '3,500']]);
    expect(readCsv('Nama\tHarga\nTeh\t1')).toEqual([['Nama', 'Harga'], ['Teh', '1']]);
  });
  it('file salah → pesan yang bisa ditindaklanjuti', () => {
    expect(() => readTable('a.xls', new Uint8Array([0xd0, 0xcf, 1]))).toThrow('.xlsx');
    expect(() => readTable('a.xlsx', new Uint8Array([0x50, 0x4b, 3, 4, 9]))).toThrow('rusak');
    expect(() => readTable('a.docx', zipSync({ 'word/document.xml': strToU8('<a/>') }))).toThrow('bukan file Excel');
    expect(() => readTable('a.pdf', strToU8('%PDF'))).toThrow('Pilih file');
    expect(() => readTable('a.csv', strToU8(';;\n'))).toThrow('tidak berisi data');
  });
});

describe('kenali kolom & periksa baris', () => {
  it('daftar buatan toko: judul laporan di atas, "Harga"/"jual" + "modal"', () => {
    const rows: Cell[][] = [['KOPERASI'], ['Daily Sales Report'], ['No', 'Nama Barang', 'jual', 'modal'], [1, 'Aqua', 6000, 4000], [2, 'Gula', null, 18000], [3, null, null, null]];
    expect(detectLayout(rows)).toMatchObject({ header: 2, mapping: { name: 1, price: 2, cost: 3, stock: null } });
    const p = plan(rows);
    expect(p.map((r) => [r.line, r.status, r.warnings])).toEqual([[4, 'ready', []], [5, 'ready', ['Harga jual kosong, belum bisa dijual']]]);
  });
  it('angka gaya Indonesia, Inggris, dan Rp', () => {
    const cases: Array<[Cell, number | null | undefined]> = [['Rp 12.500', 12500], ['12,500', 12500], ['12.500,00', 12500], ['1,250,000.50', 1250000.5], ['Rp12.500,-', 12500], ['2,5', 2.5], [7, 7], ['-', null], [null, null], ['dua ribu', undefined], ['1-2', undefined]];
    for (const [a, b] of cases) expect(parseNumber(a), String(a)).toBe(b);
  });
  it('salah ketik ditahan per baris, bukan seluruh file', () => {
    const p = plan([['Nama', 'Harga', 'Stok', 'Barcode', 'Modal'],
      ['A', 'seribu', 1], ['B', 12.5, 1], ['C', 1000, 1_000_000], ['D', 1000, 2.5], [null, 1000, 1], ['E', 1000, 1, '8.99E+12'], ['F', -5, 1],
      ['G', 1000, 1, null, 2000], ['H', 15, 1]]);
    expect(p.slice(0, 7).every((r) => r.status === 'error')).toBe(true);
    expect(p[1]!.reason).toContain('Maksudnya 12.500?');
    expect(p[2]!.reason).toContain('maksimal 999.999');
    expect(p.slice(7).map((r) => [r.status, r.warnings[0]])).toEqual([['ready', 'Modal lebih besar dari harga jual'], ['ready', 'Harga jual hanya Rp15']]);
  });
  it('sudah ada (nama tanpa beda huruf besar/spasi, atau barcode termasuk varian) → dilewati; kembar di file → sekali', () => {
    const d = { deletedAt: null };
    const ex = existingFrom([{ id: 'p', name: 'Beras  5 K', barcode: '111', ...d }, { id: 'x', name: 'Lama', deletedAt: 1 }] as unknown as Row[], [{ id: 'v', productId: 'p', name: 'Pandan', barcode: '222', ...d }] as unknown as Row[]);
    const p = plan([['Nama', 'Harga', 'Barcode'], ['beras 5 k', 1000], ['Lain', 1000, 222], ['Lama', 1000], ['Komix', 1000], ['KOMIX', 1000]], ex);
    expect(p.map((r) => r.status)).toEqual(['exists', 'exists', 'ready', 'ready', 'error']);
    expect(p[4]!.reason).toContain('baris 5');
  });
  it('tanpa izin lihat modal → modal tidak ikut dibaca', () => {
    expect(plan([['Nama', 'Harga', 'Modal'], ['A', 1000, 'abc']], none, false)[0]).toMatchObject({ status: 'ready', item: { costPrice: 0 } });
  });
});

describe('simpan', () => {
  const BID = 'toko-impor';
  let db = storeDb(BID);
  beforeEach(async () => { await deleteStoreDb(BID); db = storeDb(BID); });
  const item = (o: Partial<ImportItem>): ImportItem => ({ name: 'A', barcode: null, category: null, unit: null, costPrice: 500, sellingPrice: 1000, stock: 0, minStock: null, ...o });

  it('produk + ledger stok + kategori/satuan dipakai ulang; semua siap sinkron', async () => {
    const cat = await saveCategory(db, { name: 'Minuman' });
    expect(await importProducts(db, [item({ name: 'Teh', category: 'minuman', unit: 'pcs', stock: 5 }), item({ name: 'Kopi', category: 'Snack', unit: 'PCS' }), item({ name: 'Es', sellingPrice: 0 })])).toEqual({ created: 3, skipped: 0 });
    const by = new Map((await db.t('products').toArray()).map((p) => [p.name, p]));
    expect(by.get('Teh')).toMatchObject({ categoryId: cat, stock: 5, needsPrice: false, isActive: true, hasVariants: false, _dirty: 1 });
    expect(by.get('Es')).toMatchObject({ needsPrice: true, categoryId: null });
    expect(by.get('Teh')!.unitId).toBe(by.get('Kopi')!.unitId);
    expect(await db.t('categories').count()).toBe(2);
    expect(await db.t('stock_logs').toArray()).toMatchObject([{ productId: by.get('Teh')!.id, type: 'initial', qtyChange: 5, stockAfter: 5, _dirty: 1 }]);
  });
  it('diulang → tidak dobel & barang lama tak berubah; barcode varian dihormati', async () => {
    const id = await createProduct(db, { name: 'Teh', costPrice: 1, sellingPrice: 2, stock: 7, hasVariants: false });
    await createVariant(db, id, { name: 'Besar', barcode: '99', costPrice: 1, sellingPrice: 2, stock: 0 });
    const list = [item({ name: 'TEH', stock: 1 }), item({ name: 'Baru', barcode: '99' }), item({ name: 'Kopi' })];
    expect(await importProducts(db, list)).toEqual({ created: 1, skipped: 2 });
    expect(await importProducts(db, list)).toEqual({ created: 0, skipped: 3 });
    expect(await db.t('products').get(id)).toMatchObject({ sellingPrice: 2, stock: 7 });
  });
  it('satu baris melanggar batas stok → tidak ada yang tersimpan', async () => {
    await expect(importProducts(db, [item({ name: 'A', category: 'X' }), item({ name: 'B', stock: 1_000_000 })])).rejects.toThrow('maksimal 999.999');
    expect(await db.t('products').count() + await db.t('categories').count()).toBe(0);
  });
});
