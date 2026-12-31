import { forbidden } from '../lib/errors.js';
import * as plans from './plan.service.js';
import * as points from './points.service.js';
import * as subscriptions from './subscription.service.js';
import { invoiceNumber, invoicePath } from './invoice.service.js';

/**
 * "Tagihan Sirko" — semua pembayaran AKUN PEMILIK ke Sirko (top-up Poin semua tokonya + langganan
 * Paket Juragan) dalam satu daftar, terpisah dari transaksi penjualan toko. Tagihan yang masih
 * menunggu membawa QR-nya sendiri → bisa dilanjutkan tanpa membuat QR baru.
 */

export type BillKind = 'topup' | 'juragan';
export type BillStatus = 'pending' | 'paid' | 'expired' | 'cancelled' | 'rejected';

export interface Bill {
  id: string;
  kind: BillKind;
  title: string;
  /** Harga dasar (nominal top-up / harga paket). */
  amount: number;
  /** Biaya admin (1–999, dari QRISApp; membuat nominal tiap tagihan berbeda). Tidak menjadi Poin. */
  uniqueCode: number;
  /** Total yang dibayar/harus dibayar (amount + biaya admin). */
  total: number;
  status: BillStatus;
  createdAt: number;
  expiresAt: number;
  paidAt: number | null;
  /** QRIS dinamis (QRISApp) — null untuk tagihan manual lama. */
  qrString: string | null;
  payUrl: string | null;
  autoConfirm: boolean;
  /** Info tambahan: nama toko (top-up) / periode (Juragan). */
  storeName: string | null;
  period: 'monthly' | 'yearly' | null;
  note: string | null;
  invoiceNumber: string;
  /** Unduh invoice PDF (path bertanda tangan). null = batal/kedaluwarsa/ditolak. */
  invoicePath: string | null;
}

const rupiah = (v: number) => 'Rp' + new Intl.NumberFormat('id-ID').format(v);

export async function listBills(auth: { userId: string; role: string }): Promise<{ items: Bill[]; pendingCount: number }> {
  if (auth.role !== 'owner') throw forbidden('Tagihan Sirko hanya untuk pemilik toko.');
  const accountId = await plans.accountIdOfUser(auth.userId);
  if (!accountId) throw forbidden('Tagihan Sirko hanya untuk pemilik toko.');

  await points.refreshPendingTopups(accountId);
  const [topups, pays] = await Promise.all([points.listTopupsForAccount(accountId, 50), subscriptions.listPaymentsForAccount(accountId, 50)]);

  const now = Date.now();
  const invoice = (kind: BillKind, id: string, createdAt: number, live: boolean) => ({
    invoiceNumber: invoiceNumber(id, createdAt),
    invoicePath: live ? invoicePath(kind, id) : null,
  });
  const items: Bill[] = [
    ...topups.map(
      (t): Bill => ({
        id: t.id,
        kind: 'topup',
        title: `Top-up Poin ${rupiah(t.amount)}`,
        amount: t.amount,
        uniqueCode: t.uniqueCode,
        total: t.transferAmount,
        status: t.status,
        createdAt: t.createdAt,
        expiresAt: t.expiresAt,
        paidAt: t.paidAt,
        qrString: t.status === 'pending' ? t.qrString : null,
        payUrl: t.status === 'pending' ? t.payUrl : null,
        autoConfirm: Boolean(t.qrisappInvoiceId),
        storeName: t.businessName,
        period: null,
        note: t.adminNote,
        ...invoice('topup', t.id, t.createdAt, t.status === 'paid' || (t.status === 'pending' && t.expiresAt > now)),
      }),
    ),
    ...pays.map(
      (p): Bill => ({
        id: p.id,
        kind: 'juragan',
        title: `Paket Juragan ${p.period === 'yearly' ? 'Tahunan' : 'Bulanan'}`,
        amount: p.amount - p.uniqueCode,
        uniqueCode: p.uniqueCode,
        total: p.amount,
        status: p.status === 'confirmed' ? 'paid' : p.status,
        createdAt: p.createdAt,
        expiresAt: p.expiresAt,
        paidAt: p.status === 'confirmed' ? p.reviewedAt : null,
        qrString: p.status === 'pending' ? p.qrString : null,
        payUrl: p.status === 'pending' ? p.payUrl : null,
        autoConfirm: p.autoConfirm,
        storeName: null,
        period: p.period,
        note: p.note,
        ...invoice('juragan', p.id, p.createdAt, p.status === 'confirmed' || (p.status === 'pending' && p.expiresAt > now)),
      }),
    ),
  ].sort((a, b) => b.createdAt - a.createdAt);

  return { items, pendingCount: items.filter((b) => b.status === 'pending').length };
}
