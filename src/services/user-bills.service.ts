import { sql } from '../db/client.js';
import { nowMs } from '../lib/time.js';
import { invoiceNumber, invoicePath } from './invoice.service.js';

/**
 * Dashboard → Pengguna: transaksi akun ke Sirko (top-up Poin, upgrade & perpanjangan Juragan).
 * Hanya baca dari DB; tidak memanggil QRISApp. "Upgrade" = langganan pertama akun, setelah itu
 * "perpanjangan" (termasuk bila sempat jeda).
 */

type Row = Record<string, unknown>;

export type UserBillType = 'topup' | 'upgrade' | 'renewal';
export type UserBillStatus = 'pending' | 'paid' | 'expired' | 'cancelled' | 'rejected';
export const BILL_FILTERS = ['semua', 'lunas', 'menunggu', 'gagal'] as const;
export type BillFilter = (typeof BILL_FILTERS)[number];

export interface UserBill {
  id: string;
  kind: 'topup' | 'juragan';
  type: UserBillType;
  period: 'monthly' | 'yearly' | null;
  amount: number;
  fee: number;
  total: number;
  status: UserBillStatus;
  createdAt: number;
  expiresAt: number;
  paidAt: number | null;
  viaQris: boolean;
  storeId: string | null;
  storeName: string | null;
  confirmedBy: string | null;
  note: string | null;
  /** Poin yang benar-benar masuk (top-up lunas). */
  points: number | null;
  startsAt: number | null;
  endsAt: number | null;
  invoiceNumber: string;
  invoicePath: string | null;
}

/** Semua tagihan satu akun sebagai CTE `b`. Tagihan menunggu yang lewat batas dianggap kedaluwarsa. */
const bills = (accountId: string, now: number) => sql`
  WITH b AS (
    SELECT t.id, 'topup' AS kind, 'topup' AS type, NULL::text AS period, t.amount, t.unique_code::bigint AS fee, t.transfer_amount AS total,
      CASE WHEN t.status = 'pending' AND t.expires_at <= ${now} THEN 'expired' ELSE t.status END AS status,
      t.created_at, t.expires_at, CASE WHEN t.status = 'paid' THEN t.paid_at END AS paid_at, t.qrisapp_invoice_id IS NOT NULL AS via_qris,
      t.business_id, t.confirmed_by, t.admin_note AS note,
      (SELECT l.amount FROM point_ledger l WHERE l.type = 'topup' AND l.ref_id = t.id LIMIT 1) AS points,
      NULL::bigint AS starts_at, NULL::bigint AS ends_at
    FROM point_topups t WHERE t.account_id = ${accountId}
    UNION ALL
    SELECT p.id, 'juragan', CASE WHEN EXISTS (
        SELECT 1 FROM subscriptions x WHERE x.account_id = p.account_id AND x.id IS DISTINCT FROM s.id
          AND x.created_at < coalesce(s.created_at, p.created_at)) THEN 'renewal' ELSE 'upgrade' END,
      p.period, p.base_amount, p.amount - p.base_amount, p.amount,
      CASE WHEN p.status = 'confirmed' THEN 'paid' WHEN p.status = 'pending' AND p.expires_at <= ${now} THEN 'expired' ELSE p.status END,
      p.created_at, p.expires_at, CASE WHEN p.status = 'confirmed' THEN p.reviewed_at END, p.qrisapp_invoice_id IS NOT NULL,
      p.business_id, p.reviewed_by, p.note, NULL::bigint, s.starts_at, s.ends_at
    FROM subscription_payments p LEFT JOIN subscriptions s ON s.payment_id = p.id WHERE p.account_id = ${accountId}
  )`;

const num = (v: unknown) => (v == null ? null : Number(v));

function toBill(r: Row): UserBill {
  const id = r.id as string;
  const kind = r.kind as UserBill['kind'];
  const status = r.status as UserBillStatus;
  const createdAt = Number(r.created_at);
  return {
    id,
    kind,
    type: r.type as UserBillType,
    period: (r.period as UserBill['period']) ?? null,
    amount: Number(r.amount),
    fee: Number(r.fee),
    total: Number(r.total),
    status,
    createdAt,
    expiresAt: Number(r.expires_at),
    paidAt: num(r.paid_at),
    viaQris: r.via_qris === true,
    storeId: (r.business_id as string) ?? null,
    storeName: (r.store_name as string) ?? null,
    confirmedBy: (r.confirmed_by as string) ?? null,
    note: (r.note as string) ?? null,
    points: num(r.points),
    startsAt: num(r.starts_at),
    endsAt: num(r.ends_at),
    invoiceNumber: invoiceNumber(id, createdAt),
    invoicePath: status === 'paid' || status === 'pending' ? invoicePath(kind, id) : null,
  };
}

export interface BillSummary {
  /** Hanya yang lunas. */
  topup: { n: number; total: number };
  upgrade: { n: number; total: number };
  renewal: { n: number; total: number };
  all: { n: number; total: number };
  lastPaidAt: number | null;
}

export async function listUserBills(accountId: string, opts: { page: number; limit: number; filter: BillFilter }) {
  const now = nowMs();
  const cond = {
    semua: sql`true`,
    lunas: sql`b.status = 'paid'`,
    menunggu: sql`b.status = 'pending'`,
    gagal: sql`b.status NOT IN ('paid', 'pending')`,
  };
  const [[c], sums] = await Promise.all([
    sql<Row[]>`${bills(accountId, now)} SELECT count(*)::int AS semua, count(*) FILTER (WHERE ${cond.lunas})::int AS lunas,
      count(*) FILTER (WHERE ${cond.menunggu})::int AS menunggu, count(*) FILTER (WHERE ${cond.gagal})::int AS gagal FROM b`,
    sql<Row[]>`${bills(accountId, now)} SELECT type, count(*)::int AS n, sum(total)::bigint AS total, max(paid_at) AS last FROM b WHERE status = 'paid' GROUP BY type`,
  ]);
  const counts = Object.fromEntries(BILL_FILTERS.map((k) => [k, Number(c?.[k] ?? 0)])) as Record<BillFilter, number>;
  const pages = Math.max(1, Math.ceil(counts[opts.filter] / opts.limit));
  const page = Math.min(Math.max(1, opts.page), pages);
  const rows = await sql<Row[]>`${bills(accountId, now)}
    SELECT b.*, z.name AS store_name FROM b LEFT JOIN businesses z ON z.id = b.business_id
    WHERE ${cond[opts.filter]} ORDER BY b.created_at DESC, b.id LIMIT ${opts.limit} OFFSET ${(page - 1) * opts.limit}`;
  const of = (type: UserBillType) => {
    const r = sums.find((x) => x.type === type);
    return { n: Number(r?.n ?? 0), total: Number(r?.total ?? 0) };
  };
  const parts = { topup: of('topup'), upgrade: of('upgrade'), renewal: of('renewal') };
  const list = Object.values(parts);
  const summary: BillSummary = {
    ...parts,
    all: { n: list.reduce((a, x) => a + x.n, 0), total: list.reduce((a, x) => a + x.total, 0) },
    lastPaidAt: sums.length ? Math.max(...sums.map((x) => Number(x.last ?? 0))) || null : null,
  };
  return { items: rows.map(toBill), counts, filter: opts.filter, page, pages, total: counts[opts.filter], summary };
}

export type UserBillsPage = Awaited<ReturnType<typeof listUserBills>>;

/** Satu tagihan milik akun ini; bukan miliknya → null. */
export async function getUserBill(accountId: string, kind: string, id: string): Promise<UserBill | null> {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return null;
  const [r] = await sql<Row[]>`${bills(accountId, nowMs())}
    SELECT b.*, z.name AS store_name FROM b LEFT JOIN businesses z ON z.id = b.business_id WHERE b.id = ${id} AND b.kind = ${kind}`;
  return r ? toBill(r) : null;
}
