import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { deleteStoreDb, storeDb } from '../src/db/db';
import { loadDebtors } from '../src/finance/receivables';
import { billPdf, recapPdf } from '../src/finance/receivables-pdf';
import { fit, plain, textWidth } from '../src/lib/pdf';
import { payDebt } from '../src/manage/repo';

const BID = 'toko-piutang';
const T = new Date(2026, 11, 1, 10).getTime();
const base = { createdAt: T, updatedAt: T, deletedAt: null };
const toko = { name: 'Koperasi (Uji)', address: 'Jl. Melati 5', phone: '0812' };
let db = storeDb(BID);

beforeEach(async () => {
  await deleteStoreDb(BID);
  db = storeDb(BID);
  const cust = (id: string, debtBalance: number, x = {}) => ({ id, name: id, phone: null, address: null, debtBalance, ...base, ...x });
  const tx = (id: string, customerId: string, grandTotal: number, paidTotal: number, status: string, datetime = T, x = {}) => ({ id, customerId, invoiceNo: `INV-${id}`, grandTotal, paidTotal, status, datetime, ...base, ...x });
  await db.t('customers').bulkPut([cust('budi', 90_000), cust('siti', 200_000), cust('lunas', 0), cust('hapus', 50_000, { deletedAt: T })] as never);
  await db.t('transactions').bulkPut([
    tx('b2', 'budi', 60_000, 0, 'credit', T + 5), tx('b1', 'budi', 50_000, 20_000, 'partial'),
    tx('bv', 'budi', 99_000, 0, 'void'), tx('bp', 'budi', 10_000, 10_000, 'paid'), tx('s1', 'siti', 150_000, 0, 'credit'),
  ] as never);
});

const pages = (b: Uint8Array) => Number(/\/Count (\d+)/.exec(new TextDecoder().decode(b))![1]);
const isi = (b: Uint8Array) => [...new TextDecoder().decode(b).matchAll(/\((.*)\) Tj/g)].map((m) => m[1]!.replace(/\\(.)/g, '$1'));

describe('piutang', () => {
  it('hanya yang berhutang & belum dihapus, terbesar dulu; nota batal/lunas tak ikut', async () => {
    const d = await loadDebtors(db);
    expect(d.map((x) => [x.name, x.debt, x.unlinked])).toEqual([['siti', 200_000, 50_000], ['budi', 90_000, 0]]);
    expect(d[1]!.notes.map((n) => [n.invoiceNo, n.paid, n.outstanding])).toEqual([['INV-b1', 20_000, 30_000], ['INV-b2', 0, 60_000]]);
    expect(await loadDebtors(db, 'lunas')).toEqual([]);
  });

  it('cicilan yang sudah dibayar mengurangi nota tertua; total tetap sama dengan layar', async () => {
    await payDebt(db, { customerId: 'budi', amount: 40_000, method: 'qris' });
    const [b] = await loadDebtors(db, 'budi');
    expect(b).toMatchObject({ debt: 50_000, unlinked: 0 });
    expect(b!.notes.map((n) => [n.invoiceNo, n.paid, n.outstanding])).toEqual([['INV-b2', 10_000, 50_000]]);
  });

  it('jadwal cicilan tampil bila jumlahnya cocok dengan sisa nota', async () => {
    const inst = (id: string, amountDue: number, dueDate: number) => ({ id, transactionId: 'b2', amountDue, amountPaid: 0, dueDate, status: 'pending', ...base });
    await db.t('installments').bulkPut([inst('i1', 30_000, T), inst('i2', 30_000, T + 40 * 86_400_000)] as never);
    const [b] = await loadDebtors(db, 'budi');
    const t = isi(billPdf(toko, b!, T + 86_400_000)).join('|');
    expect(t).toContain('Cicilan Rp30.000, jatuh tempo 1 Des 2026 (lewat tempo)');
    await db.t('installments').update('i1', { amountDue: 10_000 });
    expect((await loadDebtors(db, 'budi'))[0]!.notes[1]!.due).toEqual([]);
  });
});

describe('PDF', () => {
  it('rekap: total, halaman bertambah, posisi xref tepat', async () => {
    const [d] = await loadDebtors(db, 'budi');
    const b = recapPdf(toko, Array.from({ length: 120 }, (_, i) => ({ ...d!, name: `Pelanggan ${i + 1}` })), T);
    expect(pages(b)).toBe(4);
    expect(isi(b)).toEqual(expect.arrayContaining(['Koperasi (Uji)', 'Pelanggan 120', 'Rp10.800.000', 'Halaman 4 dari 4']));
    const s = new TextDecoder().decode(b);
    [...s.matchAll(/^(\d{10}) 00000 n /gm)].forEach((m, i) => expect(s.slice(Number(m[1])).startsWith(`${i + 1} 0 obj`)).toBe(true));
    expect(s.slice(Number(/startxref\n(\d+)/.exec(s)![1])).startsWith('xref')).toBe(true);
  });

  it('hutang tanpa nota ditulis terpisah; aksen/emoji aman; teks panjang dipotong', async () => {
    const [s] = await loadDebtors(db, 'siti');
    expect(isi(billPdf(toko, s!, T))).toEqual(expect.arrayContaining(['Hutang lain (tanpa nota)', 'Rp50.000', 'Rp200.000']));
    expect(plain('Café 😀 “Bu Tini” – 1')).toBe('Cafe "Bu Tini" - 1');
    const f = fit('Nama pelanggan yang sangat panjang sekali', 80, 10);
    expect(f.endsWith('...') && textWidth(f, 10) <= 80).toBe(true);
  });
});
