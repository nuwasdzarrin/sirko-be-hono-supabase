import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { deleteStoreDb, storeDb, type Row } from '../src/db/db';
import { detectCustomers, hasDebtColumn, knownFrom, parseDate, phoneKey, planCustomers, type CustomerItem } from '../src/import/customers';
import { readTable, type Cell } from '../src/import/sheet';
import { deleteCustomer, importCustomers, saveCustomer } from '../src/manage/repo';

const NOW = new Date(2026, 11, 31, 12).getTime();
const day = (y: number, m: number, d: number) => new Date(y, m - 1, d).getTime();
const known = (...c: Array<[string, string | null]>) => knownFrom(c.map(([name, phone], i) => ({ id: `c${i}`, name, phone, deletedAt: null })) as unknown as Row[]);
const plan = (rows: Cell[][], ex = known()) => planCustomers(rows, detectCustomers(rows), ex, NOW);

describe('kenali kolom pelanggan', () => {
  it('template bawaan: semua kolom dikenali, lembar isian kosong, contoh terbaca bersih (tanggal asli Excel)', () => {
    const s = readTable('t.xlsx', new Uint8Array(readFileSync(new URL('../src/import/template-impor-pelanggan.xlsx', import.meta.url))));
    expect(s.map((x) => x.name)).toEqual(['Pelanggan', 'Contoh', 'Petunjuk']);
    expect(Object.values(detectCustomers(s[0]!.rows).mapping)).toEqual([0, 1, 2, 3, 4]);
    expect(plan(s[0]!.rows)).toEqual([]);
    expect(detectCustomers(s[2]!.rows).header).toBe(-1);
    const c = plan(s[1]!.rows);
    expect(c.map((r) => [r.status, r.warnings])).toEqual([['ready', []], ['ready', []], ['ready', []]]);
    expect(c[0]!.item).toEqual({ name: 'Budi Santoso', phone: '081234567890', address: 'Jl. Melati No. 5', birthdate: day(1990, 8, 17), note: 'Langganan galon' });
  });
  it('daftar buatan toko: judul laporan di atas, daftar nama saja, kolom hutang terdeteksi', () => {
    const rows: Cell[][] = [['DATA PELANGGAN'], [], ['No', 'Nama', 'No. WA', 'Sisa Hutang'], [1, 'Budi', 81234567890, 50000]];
    expect(detectCustomers(rows)).toMatchObject({ header: 2, mapping: { name: 1, phone: 2, address: null } });
    expect(hasDebtColumn(rows, 2)).toBe(true);
    expect(plan(rows)[0]!.item).toMatchObject({ name: 'Budi', phone: '081234567890' });
    expect(plan([['Nama'], ['Budi'], ['Siti']]).map((r) => r.item.name)).toEqual(['Budi', 'Siti']);
    expect(plan([['No', 'Nama Pelanggan'], [1, 'Budi']]).map((r) => r.item.name)).toEqual(['Budi']);
    expect(hasDebtColumn([['Nama', 'No HP']], 0)).toBe(false);
  });
});

describe('baca isi', () => {
  it('nomor HP berbagai tulisan = satu nomor', () => {
    for (const p of ['0812-3456-7890', '+62 812 3456 7890', '6281234567890', '62081234567890', 81234567890, '(0812) 3456.7890']) expect(phoneKey(p), String(p)).toBe('081234567890');
    expect(phoneKey('0217654321')).toBe('0217654321');
    expect(phoneKey(null)).toBe('');
  });
  it('nomor meragukan: diberi tahu, tidak disimpan asal', () => {
    const p = plan([['Nama', 'HP'], ['A', '081234567890 / 085712345678'], ['B', 'tidak ada'], ['C', '-'], ['D', 0], ['E', '6,28E+12']]);
    expect(p.map((r) => [r.status, r.item.phone, r.warnings.length])).toEqual([['ready', '081234567890', 1], ['ready', null, 1], ['ready', null, 0], ['ready', null, 0], ['error', null, 0]]);
  });
  it('tanggal lahir', () => {
    const ok: Array<[Cell, number | null | undefined]> = [
      [33102, day(1990, 8, 17)], ['17/08/1990', day(1990, 8, 17)], ['17-8-90', day(1990, 8, 17)], ['1/2/05', day(2005, 2, 1)], ['1990-08-17', day(1990, 8, 17)], ['1990-08-17T00:00:00', day(1990, 8, 17)],
      ['17 Agustus 1990', day(1990, 8, 17)], ['5 Mei 2001', day(2001, 5, 5)], ['1-Dec-99', day(1999, 12, 1)], [null, null], ['-', null],
      ['31/02/1990', undefined], ['08/17/1990', undefined], ['17/08/2090', undefined], ['Agustus', undefined], ['17 Foo 1990', undefined], [1990, undefined], ['1990', undefined],
    ];
    for (const [a, b] of ok) expect(parseDate(a, NOW), String(a)).toBe(b);
    const r = plan([['Nama', 'Tgl Lahir'], ['A', '08/17/1990']])[0]!;
    expect([r.status, r.item.birthdate, r.warnings[0]]).toEqual(['ready', null, expect.stringContaining('17/08/1990')]);
  });
});

describe('sudah ada & kembar', () => {
  it('nomor sama → dilewati; nama sama dilewati kecuali nomornya berbeda', () => {
    const p = plan([['Nama', 'HP'], ['budi  s', null], ['Lain', '+62812-3456-7890'], ['BUDI S', '085700000001'], ['Siti', '085700000002'], ['Baru', null]], known(['Budi S', '081234567890'], ['Siti', null]));
    expect(p.map((r) => r.status)).toEqual(['exists', 'exists', 'ready', 'exists', 'ready']);
    expect(p[1]!.reason).toContain('Budi S');
    expect(p[2]!.warnings[0]).toContain('Nama sama');
  });
  it('kembar di dalam file → sekali; tanpa nama → bermasalah', () => {
    const p = plan([['Nama', 'HP'], ['Budi', '081234567890'], ['Budi S', '6281234567890'], ['Budi', null], [null, '085700000001']]);
    expect(p.map((r) => r.status)).toEqual(['ready', 'error', 'error', 'error']);
    expect(p[1]!.reason).toContain('No. HP sama dengan baris 2');
    expect(p[3]!.reason).toContain('kosong');
  });
});

describe('simpan', () => {
  const BID = 'toko-impor-pelanggan';
  let db = storeDb(BID);
  beforeEach(async () => { await deleteStoreDb(BID); db = storeDb(BID); });
  const item = (o: Partial<CustomerItem>): CustomerItem => ({ name: 'A', phone: null, address: null, birthdate: null, note: null, ...o });

  it('tersimpan siap sinkron dengan hutang 0; diulang tidak dobel; data lama utuh', async () => {
    const id = await saveCustomer(db, null, { name: 'Budi', phone: '0812-3456-7890' });
    await db.t('customers').update(id, { debtBalance: 50_000 });
    const list = [item({ name: 'Budi Santoso', phone: '081234567890' }), item({ name: 'Siti', phone: '085700000002', address: 'Jl. A', birthdate: day(1990, 8, 17) })];
    expect(await importCustomers(db, list)).toEqual({ created: 1, skipped: 1 });
    expect(await importCustomers(db, list)).toEqual({ created: 0, skipped: 2 });
    expect(await db.t('customers').get(id)).toMatchObject({ name: 'Budi', debtBalance: 50_000 });
    expect((await db.t('customers').toArray()).find((c) => c.name === 'Siti')).toMatchObject({ phone: '085700000002', address: 'Jl. A', birthdate: day(1990, 8, 17), debtBalance: 0, deletedAt: null, _dirty: 1 });
  });
  it('pelanggan yang sudah dihapus boleh diimpor lagi', async () => {
    await deleteCustomer(db, await saveCustomer(db, null, { name: 'Budi' }));
    expect(await importCustomers(db, [item({ name: 'Budi' })])).toEqual({ created: 1, skipped: 0 });
  });
});
