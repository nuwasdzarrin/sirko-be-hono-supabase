import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';
import { sql } from '../db/client.js';
import { notFound } from '../lib/errors.js';
import { renderInvoicePdf, type InvoiceData } from '../lib/invoice-pdf.js';

/**
 * Invoice tagihan Sirko. Tautannya bertanda tangan (HMAC atas jenis + id) sehingga bisa langsung
 * mengunduh dari email tanpa login, tetapi tak bisa ditebak untuk tagihan lain. Tidak kedaluwarsa:
 * email disimpan pemilik sebagai bukti bayar.
 */

export type InvoiceKind = 'topup' | 'juragan';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const KEY = createHash('sha256').update(`invoice:${env.JWT_SECRET}`).digest();

const sign = (kind: InvoiceKind, id: string) => createHmac('sha256', KEY).update(`${kind}:${id}`).digest('base64url');

/** SRK-20261231-9F3A2C: tanggal terbit (WIB) + awalan id. */
export const invoiceNumber = (id: string, createdAt: number) =>
  `SRK-${new Date(createdAt + 7 * 3_600_000).toISOString().slice(0, 10).replaceAll('-', '')}-${id.slice(0, 6).toUpperCase()}`;

export const invoicePath = (kind: InvoiceKind, id: string) => `/v1/invoices/${kind}/${id}/${sign(kind, id)}`;
export const invoiceUrl = (kind: InvoiceKind, id: string) => env.SITE_URL.replace(/\/$/, '') + invoicePath(kind, id);

const nf = (v: number) => new Intl.NumberFormat('id-ID').format(v);
const day = (ms: number) => new Date(ms).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' });
/** 628999104916 → 0899-9104-916 */
const localPhone = (p: string) => `0${p.slice(2)}`.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');

type Row = Record<string, unknown>;

/** PDF invoice; tanda tangan salah, tagihan tak ada, atau batal/kedaluwarsa → 404. */
export async function invoicePdf(kind: string, id: string, sig: string): Promise<{ fileName: string; pdf: Buffer }> {
  const missing = () => notFound('Invoice tidak ditemukan.');
  if ((kind !== 'topup' && kind !== 'juragan') || !UUID_RE.test(id)) throw missing();
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(kind, id));
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw missing();

  const [r] =
    kind === 'topup'
      ? await sql<Row[]>`
          SELECT t.amount, t.unique_code, t.transfer_amount AS total, t.status = 'paid' AS paid, t.status, t.paid_at, t.expires_at, t.created_at,
                 t.qrisapp_invoice_id, t.pay_url, a.name,
                 (SELECT l.amount FROM point_ledger l WHERE l.type = 'topup' AND l.ref_id = t.id LIMIT 1) AS credited, a.email::text AS email, b.name AS store
          FROM point_topups t LEFT JOIN accounts a ON a.id = t.account_id LEFT JOIN businesses b ON b.id = t.business_id WHERE t.id = ${id}`
      : await sql<Row[]>`
          SELECT p.base_amount AS amount, p.unique_code, p.amount AS total, p.status = 'confirmed' AS paid, p.status, p.reviewed_at AS paid_at,
                 p.expires_at, p.created_at, p.qrisapp_invoice_id, p.pay_url, p.period, a.name, a.email::text AS email, b.name AS store,
                 s.starts_at, s.ends_at, (SELECT max_stores FROM plan_prices x WHERE x.plan = 'juragan' AND x.period = p.period) AS max_stores
          FROM subscription_payments p LEFT JOIN accounts a ON a.id = p.account_id LEFT JOIN businesses b ON b.id = p.business_id
          LEFT JOIN subscriptions s ON s.payment_id = p.id WHERE p.id = ${id}`;
  if (!r || !(r.paid === true || (r.status === 'pending' && Number(r.expires_at) > Date.now()))) throw missing();

  const total = Number(r.total);
  const base = Number(r.amount);
  const number = invoiceNumber(id, Number(r.created_at));
  const yearly = r.period === 'yearly';
  const active = r.starts_at != null ? `Masa aktif ${day(Number(r.starts_at))} \u2013 ${day(Number(r.ends_at))}` : `Masa aktif ${yearly ? '1 tahun' : '1 bulan'} sejak pembayaran diterima`;
  const data: InvoiceData = {
    number,
    paid: r.paid === true,
    issuedAt: Number(r.created_at),
    dueAt: Number(r.expires_at),
    paidAt: r.paid_at == null ? null : Number(r.paid_at),
    method: r.qrisapp_invoice_id ? 'QRIS' : 'QRIS / transfer bank',
    customer: { name: r.name as string | null, email: r.email as string | null, store: r.store as string | null },
    issuer: { name: env.SITE_OPERATOR ?? 'Sirko', site: new URL(env.SITE_URL).host, phone: env.SITE_WHATSAPP ? localPhone(env.SITE_WHATSAPP) : null },
    items: [
      kind === 'topup'
        ? { title: 'Top-up Poin Sirko', note: `${nf(base)} Poin`, amount: base }
        : { title: `Paket Juragan ${yearly ? 'Tahunan' : 'Bulanan'}`, note: active, amount: base },
      ...(total !== base
        ? [{ title: 'Biaya admin', amount: total - base }]
        : []),
    ],
    total,
    benefit:
      kind === 'topup'
        ? { title: `${nf(Number(r.credited ?? base))} Poin ${r.paid ? 'sudah masuk ke saldo Anda' : 'masuk ke saldo setelah dibayar'}`, lines: ['Dipakai untuk menjual pulsa, paket data, dan token listrik dari kasir'] }
        : {
            title: 'Termasuk dalam Paket Juragan',
            lines: [
              `Sampai ${Number(r.max_stores ?? 3)} toko dalam satu akun, dengan laporan gabungan dan transfer stok`,
              'Akun karyawan dengan PIN dan hak akses masing-masing',
              'Unduh laporan Excel dan PDF, serta logo toko di struk',
            ],
          },
    payUrl: (r.pay_url as string) || null,
  };
  return { fileName: `Invoice-Sirko-${number}.pdf`, pdf: await renderInvoicePdf(data) };
}
