import { env } from '../config/env.js';
import { sql } from '../db/client.js';
import * as qa from '../lib/qrisapp.js';
import { applyInvoiceToTopup } from './points.service.js';
import { applyInvoiceToPayment } from './subscription.service.js';

/**
 * Pembayaran QRISApp: webhook + rekonsiliasi berkala untuk top-up Poin & langganan Juragan.
 * Isi webhook TIDAK dipercaya: status invoice selalu diambil ulang dari API QRISApp (pakai API key
 * kita) sebelum memproses → webhook palsu tak bisa mengkredit Poin/mengaktifkan paket.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Proses satu invoice (dari API) ke tabel yang memilikinya. */
export async function applyInvoice(inv: qa.QrisInvoice): Promise<boolean> {
  return (await applyInvoiceToTopup(inv)) || (await applyInvoiceToPayment(inv));
}

/** POST /v1/webhooks/qrisapp. Balas 2xx bila sah (termasuk invoice yang bukan milik Sirko). */
export async function handleWebhook(raw: string, signature: string | undefined): Promise<{ status: number; body: string }> {
  if (!qa.qrisAppEnabled()) return { status: 503, body: 'qrisapp disabled' };
  const sig = qa.verifyWebhookSignature(raw, signature);
  if (sig === false) return { status: 401, body: 'bad signature' };
  let id = '';
  try {
    id = String((JSON.parse(raw) as { data?: { id?: unknown } })?.data?.id ?? '');
  } catch {
    return { status: 400, body: 'bad json' };
  }
  if (!UUID_RE.test(id)) return { status: 400, body: 'bad invoice id' };
  const known = await sql`
    SELECT 1 FROM point_topups WHERE qrisapp_invoice_id = ${id}
    UNION ALL SELECT 1 FROM subscription_payments WHERE qrisapp_invoice_id = ${id} LIMIT 1`;
  if (!known.length) return { status: 200, body: 'ignored' };
  try {
    await applyInvoice(await qa.getInvoice(id));
  } catch (e) {
    console.error('[qrisapp] webhook', id, (e as Error).message);
    return { status: 502, body: 'retry later' }; // QRISApp mengirim ulang bertahap
  }
  return { status: 200, body: 'ok' };
}

/**
 * Cadangan bila webhook tak sampai: tarik invoice `paid` terbaru (satu request) lalu proses yang
 * cocok dengan permintaan Sirko yang belum lunas (termasuk dibayar setelah kedaluwarsa).
 */
export async function reconcilePaid(limit = 100): Promise<number> {
  if (!qa.qrisAppEnabled()) return 0;
  const open = await sql<{ inv: string }[]>`
    SELECT qrisapp_invoice_id AS inv FROM point_topups
      WHERE qrisapp_invoice_id IS NOT NULL AND status IN ('pending', 'expired', 'cancelled')
        AND created_at > ${Date.now() - 14 * 86_400_000}
    UNION ALL
    SELECT qrisapp_invoice_id FROM subscription_payments
      WHERE qrisapp_invoice_id IS NOT NULL AND status IN ('pending', 'expired')
        AND created_at > ${Date.now() - 14 * 86_400_000}`;
  if (!open.length) return 0;
  const want = new Set(open.map((r) => r.inv));
  let done = 0;
  for (const inv of await qa.listInvoices('paid', limit)) {
    if (want.has(inv.id) && (await applyInvoice(inv))) done++;
  }
  return done;
}

let timer: NodeJS.Timeout | null = null;

/** Mulai rekonsiliasi berkala (src/server.ts; tak jalan di test). Matikan dengan PPOB_JOBS=0. */
export function startQrisPaymentJobs(intervalMs = 60_000): void {
  if (timer || env.PPOB_JOBS === '0') return;
  timer = setInterval(() => {
    reconcilePaid()
      .then((n) => n && console.log(`[qrisapp] ${n} pembayaran lunas diproses lewat rekonsiliasi`))
      .catch((e) => console.error('[qrisapp] rekonsiliasi', (e as Error).message));
  }, intervalMs);
  timer.unref();
}
