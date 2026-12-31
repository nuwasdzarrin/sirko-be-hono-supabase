import type { Row, StoreDb } from '../db/db';

/**
 * Piutang per pelanggan (untuk PDF rekap & tagihan). Angka utama = `debtBalance`, sama dengan layar
 * Pelanggan; sisa per nota = rumus `outstandingFor`. Bila keduanya beda (mis. bayar tanpa nota),
 * selisihnya ada di `unlinked` supaya rincian tetap berjumlah sama dengan totalnya.
 */

export interface DebtNote {
  invoiceNo: string;
  datetime: number;
  total: number;
  paid: number;
  outstanding: number;
  /** Jadwal cicilan yang belum lunas; kosong bila jumlahnya tak cocok dengan sisa nota. */
  due: Array<{ dueDate: number; amount: number }>;
}

export interface Debtor {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  debt: number;
  notes: DebtNote[];
  unlinked: number;
}

const live = (r: Row) => r.deletedAt == null;
const n = (v: unknown) => Number(v ?? 0);
const text = (v: unknown) => String(v ?? '').trim() || null;

function groupBy(rows: Row[], key: string): Map<string, Row[]> {
  const m = new Map<string, Row[]>();
  for (const r of rows) {
    const k = String(r[key] ?? '');
    const a = m.get(k);
    if (a) a.push(r);
    else m.set(k, [r]);
  }
  return m;
}

/** Semua pelanggan yang masih berhutang (terbesar dulu), atau satu pelanggan saja. */
export async function loadDebtors(db: StoreDb, customerId?: string): Promise<Debtor[]> {
  const people = customerId ? [await db.t('customers').get(customerId)] : await db.t('customers').toArray();
  const owing = people.filter((c): c is Row => !!c && live(c) && n(c.debtBalance) > 0);
  const ids = owing.map((c) => c.id);
  const txs = (await db.t('transactions').where('customerId').anyOf(ids).toArray()).filter((t) => live(t) && (t.status === 'credit' || t.status === 'partial'));
  const txIds = txs.map((t) => t.id);
  const pays = groupBy(await db.t('credit_payments').where('transactionId').anyOf(txIds).toArray(), 'transactionId');
  const plans = groupBy((await db.t('installments').where('transactionId').anyOf(txIds).toArray()).filter(live), 'transactionId');
  const byCustomer = groupBy(txs, 'customerId');

  return owing
    .map((c) => {
      const notes = (byCustomer.get(c.id) ?? [])
        .map((t): DebtNote => {
          const total = n(t.grandTotal);
          const outstanding = Math.max(0, total - n(t.paidTotal) - (pays.get(t.id) ?? []).reduce((s, p) => s + n(p.amount), 0));
          const due = (plans.get(t.id) ?? [])
            .map((i) => ({ dueDate: n(i.dueDate), amount: n(i.amountDue) - n(i.amountPaid) }))
            .filter((i) => i.amount > 0)
            .sort((a, b) => a.dueDate - b.dueDate);
          const cocok = due.reduce((s, i) => s + i.amount, 0) === outstanding;
          return { invoiceNo: String(t.invoiceNo), datetime: n(t.datetime), total, paid: total - outstanding, outstanding, due: cocok ? due : [] };
        })
        .filter((x) => x.outstanding > 0)
        .sort((a, b) => a.datetime - b.datetime);
      const debt = n(c.debtBalance);
      return { id: c.id, name: String(c.name), phone: text(c.phone), address: text(c.address), debt, notes, unlinked: debt - notes.reduce((s, x) => s + x.outstanding, 0) };
    })
    .sort((a, b) => b.debt - a.debt || a.name.localeCompare(b.name));
}
