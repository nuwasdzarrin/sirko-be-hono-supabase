import { createSignal } from 'solid-js';
import { authed } from '../session/auth';
import { online, user } from '../state';

/**
 * Tagihan Sirko — pembayaran akun pemilik ke Sirko (top-up Poin & Paket Juragan), bukan transaksi
 * penjualan toko. Satu sumber data untuk halaman /tagihan, ikon lonceng, dan melanjutkan checkout.
 */

export type BillKind = 'topup' | 'juragan';
export type BillStatus = 'pending' | 'paid' | 'expired' | 'cancelled' | 'rejected';

export interface Bill {
  id: string;
  kind: BillKind;
  title: string;
  amount: number;
  uniqueCode: number;
  total: number;
  status: BillStatus;
  createdAt: number;
  expiresAt: number;
  paidAt: number | null;
  qrString: string | null;
  payUrl: string | null;
  autoConfirm: boolean;
  storeName: string | null;
  period: 'monthly' | 'yearly' | null;
  note: string | null;
  invoiceNumber: string;
  /** Unduh invoice PDF; null = batal/kedaluwarsa/ditolak. */
  invoicePath: string | null;
}

const n = (v: unknown) => Number(v ?? 0) || 0;
const STATUSES: BillStatus[] = ['pending', 'paid', 'expired', 'cancelled', 'rejected'];

const billFromJson = (j: Record<string, unknown>): Bill => ({
  id: String(j.id),
  kind: j.kind === 'juragan' ? 'juragan' : 'topup',
  title: String(j.title ?? ''),
  amount: n(j.amount),
  uniqueCode: n(j.uniqueCode),
  total: n(j.total),
  status: (STATUSES.includes(j.status as BillStatus) ? j.status : 'pending') as BillStatus,
  createdAt: n(j.createdAt),
  expiresAt: n(j.expiresAt),
  paidAt: j.paidAt == null ? null : n(j.paidAt),
  qrString: (j.qrString as string) || null,
  payUrl: (j.payUrl as string) || null,
  autoConfirm: j.autoConfirm === true,
  storeName: (j.storeName as string) || null,
  period: j.period === 'yearly' || j.period === 'monthly' ? j.period : null,
  note: (j.note as string) || null,
  invoiceNumber: String(j.invoiceNumber ?? ''),
  invoicePath: (j.invoicePath as string) || null,
});

export async function fetchBills(): Promise<Bill[]> {
  const d = (await authed<{ items?: Array<Record<string, unknown>> }>('GET', '/v1/billing', undefined, { timeoutMs: 10_000 })).data;
  return (d.items ?? []).map(billFromJson);
}

// ── Penyimpan bersama ────────────────────────────────────────────────────────

const [bills, setBills] = createSignal<Bill[] | null>(null);
const [billsError, setBillsError] = createSignal('');
export { bills, billsError };

let inflight: Promise<void> | null = null;

/** Muat ulang tagihan (hanya pemilik & online). Panggilan bersamaan berbagi satu request. */
export function refreshBills(): Promise<void> {
  if (!user()?.isOwner || !online()) return Promise.resolve();
  inflight ??= fetchBills()
    .then((b) => {
      setBills(b);
      setBillsError('');
    })
    .catch((e) => {
      setBillsError((e as Error).message || 'Gagal memuat tagihan');
    })
    .finally(() => {
      inflight = null;
    });
  return inflight ?? Promise.resolve();
}

export const pendingBills = () => (bills() ?? []).filter((b) => b.status === 'pending');

/** Tagihan menunggu yang tampil di lonceng & bisa dilanjutkan (QR masih berlaku). */
export const payableBills = () => pendingBills().filter((b) => b.qrString && b.expiresAt > Date.now());

let timer: ReturnType<typeof setInterval> | null = null;

/**
 * Segarkan berkala: tiap 15 detik selama ada tagihan menunggu (agar "lunas" cepat terlihat),
 * selain itu tiap 2 menit. Dipanggil sekali dari kerangka aplikasi.
 */
export function startBillsPolling() {
  if (timer) return;
  let last = 0;
  void refreshBills().then(() => (last = Date.now()));
  timer = setInterval(() => {
    if (document.hidden) return;
    const every = pendingBills().length ? 15_000 : 120_000;
    if (Date.now() - last < every) return;
    last = Date.now();
    void refreshBills();
  }, 5_000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - last > 10_000) {
      last = Date.now();
      void refreshBills();
    }
  });
}
