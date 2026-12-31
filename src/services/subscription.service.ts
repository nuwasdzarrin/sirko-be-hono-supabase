import { randomInt } from 'node:crypto';
import { sql } from '../db/client.js';
import { uuid } from '../lib/uuid.js';
import { nowMs } from '../lib/time.js';
import { AppError, forbidden, notFound, validation } from '../lib/errors.js';
import * as plans from './plan.service.js';
import { notifyAdmin, tgEsc } from '../lib/notify.js';
import * as qa from '../lib/qrisapp.js';
import { mailPlanPaid } from './payment-mail.service.js';
import type { EffectivePlan, PlanPeriod } from './plan.service.js';

/**
 * Langganan Paket Juragan: QRIS statis + biaya admin + konfirmasi admin
 * (JURAGAN.md §3.3, kontrak app §3). Langganan melekat ke AKUN owner (K6);
 * tidak terhubung dengan Poin Sirko (J5).
 */

export const PERIODS = ['monthly', 'yearly'] as const;
const CHECKOUT_TTL_MS = 24 * 60 * 60 * 1000;
const CONFIG_KEY = 'subscription';

export const planUnavailable = () =>
  new AppError('PLAN_UNAVAILABLE', 'Pembayaran langganan belum tersedia. Coba lagi nanti.');

export interface PriceRow {
  plan: string;
  period: PlanPeriod;
  amount: number;
  maxStores: number;
}

export interface PaymentConfig {
  qrisUrl: string | null;
  bankName: string | null;
  accountNo: string | null;
  accountName: string | null;
  note: string | null;
}

export interface Checkout {
  id: string;
  period: PlanPeriod;
  amount: number;
  uniqueCode: number;
  expiresAt: number;
  qrisUrl: string | null;
  status: 'pending' | 'confirmed' | 'rejected' | 'expired';
  note: string | null;
  plan: EffectivePlan | null;
  /** QRISApp: halaman bayar & isi QR (null = mode manual lama). */
  payUrl: string | null;
  qrString: string | null;
  /** true = lunas dideteksi otomatis, paket langsung aktif. */
  autoConfirm: boolean;
}

// ── Notifikasi admin ──────────────────────────────────────────────────────────

const rupiah = (v: number) => 'Rp' + new Intl.NumberFormat('id-ID').format(v);

/** Telegram ke admin saat ada permintaan bayar baru (notifyAdmin tak pernah melempar). */
export async function notifyPaymentPending(info: {
  amount: number;
  uniqueCode: number;
  period: string;
  accountLabel: string | null;
  businessName: string | null;
}) {
  await notifyAdmin({
    text:
      `👑 <b>Langganan Juragan — pembayaran baru</b>
` +
      `Toko: <b>${tgEsc(info.businessName ?? '—')}</b>${info.accountLabel ? ` (${tgEsc(info.accountLabel)})` : ''}
` +
      `Periode: ${info.period === 'yearly' ? 'Tahunan' : 'Bulanan'}
` +
      `Nominal QRIS: <b>${rupiah(info.amount)}</b> (termasuk biaya admin ${rupiah(info.uniqueCode)})
` +
      `Cek mutasi lalu konfirmasi di dashboard.`,
    linkPath: '/dashboard/subscriptions',
    linkLabel: 'Buka antrian langganan',
  });
}

// ── Harga & konfigurasi ──────────────────────────────────────────────────────

export async function prices(): Promise<PriceRow[]> {
  const rows = await sql<{ plan: string; period: PlanPeriod; amount: string; max_stores: number }[]>`
    SELECT plan, period, amount, max_stores FROM plan_prices
    WHERE plan = 'juragan' ORDER BY CASE period WHEN 'monthly' THEN 0 ELSE 1 END`;
  return rows.map((r) => ({ plan: r.plan, period: r.period, amount: Number(r.amount), maxStores: r.max_stores }));
}

/** Instruksi bayar untuk app. Mode QRISApp: QR per-invoice di checkout, tanpa rekening/QRIS statis. */
export async function publicPaymentConfig(): Promise<PaymentConfig> {
  if (!qa.qrisAppEnabled()) return paymentConfig();
  return {
    qrisUrl: null,
    bankName: null,
    accountNo: null,
    accountName: null,
    note: 'Bayar dengan scan QRIS (m-banking / e-wallet apa pun). Paket aktif otomatis begitu pembayaran diterima.',
  };
}

export async function paymentConfig(): Promise<PaymentConfig> {
  const rows = await sql<{ value: Record<string, unknown> }[]>`SELECT value FROM app_config WHERE key = ${CONFIG_KEY}`;
  const v = rows[0]?.value ?? {};
  const s = (k: string) => (typeof v[k] === 'string' && (v[k] as string).trim() ? (v[k] as string).trim() : null);
  return { qrisUrl: s('qrisUrl'), bankName: s('bankName'), accountNo: s('accountNo'), accountName: s('accountName'), note: s('note') };
}

export async function setPaymentConfig(cfg: Partial<PaymentConfig>, admin: string): Promise<void> {
  await sql`
    INSERT INTO app_config (key, value, updated_by, updated_at)
    VALUES (${CONFIG_KEY}, ${sql.json(cfg as never)}, ${admin}, ${nowMs()})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by,
      updated_at = EXCLUDED.updated_at`;
}

export async function setPrice(period: PlanPeriod, amount: number, maxStores: number): Promise<void> {
  if (!Number.isSafeInteger(amount) || amount <= 0) throw validation('Harga harus angka positif');
  if (!Number.isSafeInteger(maxStores) || maxStores < 1) throw validation('Maks toko minimal 1');
  await sql`
    INSERT INTO plan_prices (plan, period, amount, max_stores, updated_at)
    VALUES ('juragan', ${period}, ${amount}, ${maxStores}, ${nowMs()})
    ON CONFLICT (plan, period) DO UPDATE SET amount = EXCLUDED.amount,
      max_stores = EXCLUDED.max_stores, updated_at = EXCLUDED.updated_at`;
}

/** GET /v1/plans — harga + instruksi bayar + paket akun saat ini. */
export async function listPlans(auth: { userId: string; businessId: string | null }) {
  const accountId = await plans.accountIdOfUser(auth.userId);
  const [p, payment, plan] = await Promise.all([prices(), publicPaymentConfig(), plans.forBusiness(auth.businessId, accountId)]);
  return { prices: p, payment, plan };
}

// ── Checkout ─────────────────────────────────────────────────────────────────

type PaymentRow = Record<string, unknown>;

async function toCheckout(r: PaymentRow, qrisUrl?: string | null): Promise<Checkout> {
  const status = r.status as Checkout['status'];
  const viaQris = Boolean(r.qrisapp_invoice_id);
  if (viaQris) qrisUrl = (r.qr_image_url as string) ?? null;
  return {
    id: r.id as string,
    period: r.period as PlanPeriod,
    amount: Number(r.amount),
    uniqueCode: Number(r.unique_code),
    expiresAt: Number(r.expires_at),
    qrisUrl: qrisUrl === undefined ? (await paymentConfig()).qrisUrl : qrisUrl,
    status,
    note: (r.note as string) ?? null,
    plan: status === 'confirmed' ? await plans.effective(r.account_id as string) : null,
    payUrl: viaQris ? ((r.pay_url as string) ?? null) : null,
    qrString: viaQris ? ((r.qr_string as string) ?? null) : null,
    autoConfirm: viaQris,
  };
}

/** Tandai pending yang lewat batas waktu sebagai expired (malas, saat dibaca). */
async function expireStale(now: number, accountId?: string) {
  await sql`
    UPDATE subscription_payments SET status = 'expired'
    WHERE status = 'pending' AND expires_at <= ${now}
      ${accountId ? sql`AND account_id = ${accountId}` : sql``}`;
}

async function ownerAccount(auth: { userId: string; role: string }): Promise<string> {
  if (auth.role !== 'owner') throw forbidden('Hanya pemilik toko yang bisa berlangganan.');
  const accountId = await plans.accountIdOfUser(auth.userId);
  if (!accountId) throw forbidden('Hanya pemilik toko yang bisa berlangganan.');
  return accountId;
}

/**
 * POST /v1/plan/checkout — buat permintaan bayar `pending` (harga + biaya admin
 * 1–999). Satu pending per akun: yang lama jadi `expired`. Dua pending aktif
 * tak pernah bernominal sama (unique index parsial + coba ulang).
 */
export async function checkout(
  auth: { userId: string; role: string; businessId: string | null },
  period: PlanPeriod,
): Promise<Checkout> {
  const accountId = await ownerAccount(auth);
  const price = (await prices()).find((p) => p.period === period);
  if (!price) throw planUnavailable();
  const payment = await paymentConfig();

  if (qa.qrisAppEnabled()) return checkoutViaQrisApp(auth, accountId, period, price.amount);

  const now = nowMs();
  await expireStale(now);
  let row: PaymentRow | undefined;
  for (let attempt = 0; attempt < 30 && !row; attempt++) {
    const code = randomInt(1, 1000);
    try {
      row = await sql.begin(async (tx) => {
        await tx`UPDATE subscription_payments SET status = 'expired'
                 WHERE account_id = ${accountId} AND status = 'pending'`;
        const [r] = await tx<PaymentRow[]>`
          INSERT INTO subscription_payments
            (id, account_id, business_id, plan, period, base_amount, unique_code, amount,
             status, expires_at, created_at)
          VALUES (${uuid()}, ${accountId}, ${auth.businessId}, 'juragan', ${period}, ${price.amount},
                  ${code}, ${price.amount + code}, 'pending', ${now + CHECKOUT_TTL_MS}, ${now})
          RETURNING *`;
        return r;
      });
    } catch (err) {
      if ((err as { code?: string }).code !== '23505') throw err; // nominal bentrok → kode lain
    }
  }
  if (!row) throw planUnavailable();

  const [[biz], [acc]] = await Promise.all([
    auth.businessId
      ? sql<{ name: string }[]>`SELECT name FROM businesses WHERE id = ${auth.businessId}`
      : Promise.resolve([] as { name: string }[]),
    sql<{ label: string | null }[]>`SELECT coalesce(email::text, phone) AS label FROM accounts WHERE id = ${accountId}`,
  ]);
  await notifyPaymentPending({
    amount: Number(row.amount),
    uniqueCode: Number(row.unique_code),
    period,
    accountLabel: acc?.label ?? null,
    businessName: biz?.name ?? null,
  });
  return toCheckout(row, payment.qrisUrl);
}

async function accountLabels(accountId: string, businessId: string | null) {
  const [[biz], [acc]] = await Promise.all([
    businessId ? sql<{ name: string }[]>`SELECT name FROM businesses WHERE id = ${businessId}` : Promise.resolve([] as { name: string }[]),
    sql<{ label: string | null }[]>`SELECT coalesce(email::text, phone) AS label FROM accounts WHERE id = ${accountId}`,
  ]);
  return { businessName: biz?.name ?? null, accountLabel: acc?.label ?? null };
}

/** Checkout lewat invoice QRISApp: QR dinamis, paket aktif otomatis saat lunas. */
async function checkoutViaQrisApp(
  auth: { businessId: string | null },
  accountId: string,
  period: PlanPeriod,
  baseAmount: number,
): Promise<Checkout> {
  const id = uuid();
  const labels = await accountLabels(accountId, auth.businessId);
  let inv: qa.QrisInvoice;
  try {
    inv = await qa.createInvoice({
      amount: baseAmount,
      refId: `sirko-juragan-${id}`,
      description: `Sirko Paket Juragan ${period === 'yearly' ? 'Tahunan' : 'Bulanan'} — ${labels.businessName ?? labels.accountLabel ?? 'akun'}`,
      expiryMinutes: CHECKOUT_TTL_MS / 60_000,
      callbackUrl: qa.callbackUrl(),
      metadata: { kind: 'juragan', id, period },
    });
  } catch (e) {
    console.error('[qrisapp] buat invoice langganan', (e as Error).message);
    throw planUnavailable();
  }
  const now = nowMs();
  const expires = Date.parse(inv.expires_at);
  let old: { inv: string | null }[] = [];
  let row: PaymentRow;
  try {
    row = await sql.begin(async (tx) => {
      old = await tx<{ inv: string | null }[]>`
        UPDATE subscription_payments SET status = 'expired'
        WHERE account_id = ${accountId} AND status = 'pending' RETURNING qrisapp_invoice_id AS inv`;
      const [r] = await tx<PaymentRow[]>`
        INSERT INTO subscription_payments
          (id, account_id, business_id, plan, period, base_amount, unique_code, amount, status, expires_at, created_at,
           qrisapp_invoice_id, qr_string, qr_image_url, pay_url)
        VALUES (${id}, ${accountId}, ${auth.businessId}, 'juragan', ${period}, ${baseAmount}, ${Number(inv.unique_code)},
                ${Number(inv.total_amount)}, 'pending', ${Number.isFinite(expires) ? expires : now + CHECKOUT_TTL_MS}, ${now},
                ${inv.id}, ${inv.qr_string}, ${inv.qr_image_url}, ${inv.pay_url})
        RETURNING *`;
      return r!;
    });
  } catch (e) {
    await qa.cancelInvoiceQuietly(inv.id);
    throw e;
  }
  // Permintaan lama digantikan → bebaskan kode bayarnya di QRISApp.
  for (const o of old) await qa.cancelInvoiceQuietly(o.inv);
  return toCheckout(row);
}

/**
 * Terapkan status invoice QRISApp ke pembayaran langganan. `paid` → paket aktif (idempoten) +
 * kabari admin. Mengembalikan true bila ada perubahan.
 */
export async function applyInvoiceToPayment(inv: qa.QrisInvoice): Promise<boolean> {
  const [p] = await sql<PaymentRow[]>`SELECT * FROM subscription_payments WHERE qrisapp_invoice_id = ${inv.id}`;
  if (!p) return false;
  if (inv.status === 'paid') {
    if (p.status !== 'pending' && p.status !== 'expired') return false;
    if (Number(inv.total_amount) !== Number(p.amount)) {
      console.error(`[qrisapp] nominal invoice ${inv.id} (${inv.total_amount}) ≠ langganan ${p.id as string} (${p.amount as string}) — tidak diaktifkan`);
      return false;
    }
    try {
      const r = await confirmPayment(p.id as string, 'qrisapp');
      const labels = await accountLabels(p.account_id as string, (p.business_id as string) ?? null);
      void notifyAdmin({
        text:
          `👑 <b>Langganan Juragan lunas (QRISApp)</b>
` +
          `Toko: <b>${tgEsc(labels.businessName ?? '—')}</b>${labels.accountLabel ? ` (${tgEsc(labels.accountLabel)})` : ''}
` +
          `Periode: ${p.period === 'yearly' ? 'Tahunan' : 'Bulanan'} · diterima <b>${rupiah(Number(p.amount))}</b>
` +
          `Paket aktif otomatis s.d. ${new Date(r.endsAt).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric' })}.`,
        linkPath: '/dashboard/subscriptions',
        linkLabel: 'Buka langganan',
      });
      return true;
    } catch (e) {
      if (e instanceof AppError) return false; // sudah dikonfirmasi/ditolak di jalur lain
      throw e;
    }
  }
  if (inv.status === 'expired' || inv.status === 'cancelled') {
    const r = await sql`UPDATE subscription_payments SET status = 'expired' WHERE id = ${p.id as string} AND status = 'pending' RETURNING id`;
    return r.length > 0;
  }
  return false;
}

const lastSync = new Map<string, number>();

/** Polling app: cek status invoice ke QRISApp (maks. sekali per 8 detik per pembayaran). */
async function syncPayment(r: PaymentRow): Promise<void> {
  const invId = r.qrisapp_invoice_id as string | null;
  if (!invId || r.status !== 'pending' || !qa.qrisAppEnabled()) return;
  const id = r.id as string;
  const now = Date.now();
  if (now - (lastSync.get(id) ?? 0) < 8_000) return;
  lastSync.set(id, now);
  if (lastSync.size > 2000) lastSync.clear();
  try {
    await applyInvoiceToPayment(await qa.getInvoice(invId));
  } catch (e) {
    console.error('[qrisapp] cek invoice langganan', id, (e as Error).message);
  }
}

/** Semua pembayaran langganan akun (terbaru dulu), pending disegarkan ke QRISApp — Tagihan Sirko. */
export async function listPaymentsForAccount(accountId: string, limit = 50): Promise<Array<Checkout & { createdAt: number; reviewedAt: number | null }>> {
  const pending = await sql<PaymentRow[]>`SELECT * FROM subscription_payments WHERE account_id = ${accountId} AND status = 'pending'`;
  await Promise.all(pending.map((r) => syncPayment(r)));
  await expireStale(nowMs(), accountId);
  const rows = await sql<PaymentRow[]>`
    SELECT * FROM subscription_payments WHERE account_id = ${accountId} ORDER BY created_at DESC LIMIT ${limit}`;
  const cfg = await paymentConfig();
  return Promise.all(
    rows.map(async (r) => ({
      ...(await toCheckout(r, cfg.qrisUrl)),
      createdAt: Number(r.created_at),
      reviewedAt: r.reviewed_at == null ? null : Number(r.reviewed_at),
    })),
  );
}

/** GET /v1/plan/checkout/:id — status terbaru (hanya milik akun pelaku; selain itu 404). */
export async function getCheckout(auth: { userId: string }, id: string): Promise<Checkout> {
  const accountId = await plans.accountIdOfUser(auth.userId);
  if (!accountId || !/^[0-9a-f-]{36}$/i.test(id)) throw notFound('Pembayaran tidak ditemukan');
  const [cur] = await sql<PaymentRow[]>`SELECT * FROM subscription_payments WHERE id = ${id} AND account_id = ${accountId}`;
  if (cur) await syncPayment(cur);
  await expireStale(nowMs(), accountId);
  const [r] = await sql<PaymentRow[]>`
    SELECT * FROM subscription_payments WHERE id = ${id} AND account_id = ${accountId}`;
  if (!r) throw notFound('Pembayaran tidak ditemukan');
  return toCheckout(r);
}

/** POST /v1/plan/checkout/:id/proof — lampirkan bukti transfer (URL media). */
export async function attachProof(auth: { userId: string; role: string }, id: string, mediaPath: string): Promise<Checkout> {
  const accountId = await ownerAccount(auth);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw notFound('Pembayaran tidak ditemukan');
  const [r] = await sql<PaymentRow[]>`
    UPDATE subscription_payments SET proof_path = ${mediaPath}
    WHERE id = ${id} AND account_id = ${accountId} AND status = 'pending'
    RETURNING *`;
  if (!r) throw notFound('Pembayaran tidak ditemukan atau sudah diproses');
  return toCheckout(r);
}

// ── Admin: konfirmasi / tolak ────────────────────────────────────────────────

/** Tambah periode kalender (UTC); tanggal yang tak ada (31 → Feb) dijepit ke akhir bulan. */
export function addPeriod(ms: number, period: PlanPeriod): number {
  const d = new Date(ms);
  const months = period === 'monthly' ? 1 : 12;
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Date.UTC(y, m, Math.min(d.getUTCDate(), lastDay), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), d.getUTCMilliseconds());
}

/**
 * Konfirmasi pembayaran: status `confirmed` + baris `subscriptions` dalam satu
 * transaksi. Perpanjangan: `starts_at = max(now, ends_at langganan terakhir)` →
 * bayar sebelum habis tak menghanguskan sisa hari. Pending yang sudah `expired`
 * tetap boleh dikonfirmasi (dana masuk terlambat). Konfirmasi ganda ditolak.
 */
export async function confirmPayment(id: string, admin: string): Promise<{ startsAt: number; endsAt: number }> {
  const { accountId, period, total, fee, paidAt, ...r } = await confirmPaymentTx(id, admin);
  void mailPlanPaid(accountId, id, { period, total, fee, paidAt, endsAt: r.endsAt, renewal: r.startsAt > paidAt });
  if (admin !== 'qrisapp') {
    const [p] = await sql<{ inv: string | null }[]>`SELECT qrisapp_invoice_id AS inv FROM subscription_payments WHERE id = ${id}`;
    await qa.markPaidQuietly(p?.inv); // samakan catatan QRISApp
  }
  return r;
}

async function confirmPaymentTx(
  id: string,
  admin: string,
): Promise<{ startsAt: number; endsAt: number; accountId: string; period: PlanPeriod; total: number; fee: number; paidAt: number }> {
  const now = nowMs();
  return sql.begin(async (tx) => {
    const [p] = await tx<PaymentRow[]>`
      SELECT * FROM subscription_payments WHERE id = ${id} FOR UPDATE`;
    if (!p) throw notFound('Pembayaran tidak ditemukan');
    if (p.status !== 'pending' && p.status !== 'expired') {
      throw validation(`Pembayaran sudah ${p.status === 'confirmed' ? 'dikonfirmasi' : 'ditolak'}`);
    }
    const accountId = p.account_id as string;
    await tx`SELECT id FROM accounts WHERE id = ${accountId} FOR UPDATE`;
    const [last] = await tx<{ ends_at: string | null }[]>`
      SELECT max(ends_at) AS ends_at FROM subscriptions
      WHERE account_id = ${accountId} AND ends_at > ${now} AND cancelled_at IS NULL`;
    const startsAt = Math.max(now, Number(last?.ends_at ?? 0));
    const endsAt = addPeriod(startsAt, p.period as PlanPeriod);
    await tx`UPDATE subscription_payments
             SET status = 'confirmed', reviewed_by = ${admin}, reviewed_at = ${now}
             WHERE id = ${id}`;
    await tx`INSERT INTO subscriptions (id, account_id, plan, period, starts_at, ends_at, payment_id, created_by, created_at)
             VALUES (${uuid()}, ${accountId}, 'juragan', ${p.period as string}, ${startsAt}, ${endsAt}, ${id}, 'payment', ${now})`;
    return { startsAt, endsAt, accountId, period: p.period as PlanPeriod, total: Number(p.amount), fee: Number(p.amount) - Number(p.base_amount), paidAt: now };
  });
}

/** Tolak pembayaran (catatan wajib — tampil ke pengguna). */
export async function rejectPayment(id: string, admin: string, note: string): Promise<void> {
  const reason = note.trim();
  if (!reason) throw validation('Alasan penolakan wajib diisi');
  const rows = await sql<{ inv: string | null }[]>`
    UPDATE subscription_payments
    SET status = 'rejected', note = ${reason}, reviewed_by = ${admin}, reviewed_at = ${nowMs()}
    WHERE id = ${id} AND status IN ('pending', 'expired') RETURNING qrisapp_invoice_id AS inv`;
  if (rows.length === 0) throw notFound('Pembayaran tidak ditemukan atau sudah diproses');
  await qa.cancelInvoiceQuietly(rows[0]!.inv);
}
