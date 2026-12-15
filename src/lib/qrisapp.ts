import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';

/**
 * Klien API QRISApp (https://qrisapp.tanotif.com/docs) — invoice QRIS dinamis untuk top-up Poin
 * & langganan Juragan. API key hanya di server (.env), tak pernah ke app/browser.
 * Transport & konfigurasi bisa diganti di test (setQrisAppTransport / setQrisAppConfig).
 */

export type InvoiceStatus = 'pending' | 'paid' | 'expired' | 'cancelled';

export interface QrisInvoice {
  id: string;
  ref_id: string | null;
  qris_id: string;
  amount: number;
  unique_code: number;
  total_amount: number;
  status: InvoiceStatus;
  qr_string: string;
  qr_image_url: string;
  pay_url: string;
  expires_at: string;
  paid_at: string | null;
  paid_late?: boolean;
  metadata?: unknown;
}

export class QrisAppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export type QrisAppTransport = (method: string, path: string, body?: unknown) => Promise<{ status: number; json: any }>;

let cfg = {
  apiKey: env.QRISAPP_API_KEY?.trim() || '',
  baseUrl: env.QRISAPP_BASE_URL.replace(/\/$/, ''),
  qrisId: env.QRISAPP_QRIS_ID?.trim() || '',
  webhookSecret: env.QRISAPP_WEBHOOK_SECRET?.trim() || '',
};

const httpTransport: QrisAppTransport = async (method, path, body) => {
  const res = await fetch(cfg.baseUrl + path, {
    method,
    headers: { Authorization: `Bearer ${cfg.apiKey}`, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  return { status: res.status, json: await res.json().catch(() => ({})) };
};

let transport: QrisAppTransport = httpTransport;
let cachedQrisId: string | null = null;

/** Test: ganti transport. Kembalikan fungsi pemulih. */
export function setQrisAppTransport(t: QrisAppTransport): () => void {
  const prev = transport;
  transport = t;
  return () => {
    transport = prev;
  };
}

/** Test: ganti konfigurasi (mis. aktifkan dengan key palsu). Kembalikan fungsi pemulih. */
export function setQrisAppConfig(patch: Partial<typeof cfg>): () => void {
  const prev = cfg;
  cfg = { ...cfg, ...patch };
  cachedQrisId = null;
  return () => {
    cfg = prev;
    cachedQrisId = null;
  };
}

/** QRISApp aktif bila API key diisi. */
export const qrisAppEnabled = () => Boolean(cfg.apiKey);

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const r = await transport(method, path, body);
  if (r.status < 200 || r.status >= 300) {
    const e = r.json?.error ?? {};
    throw new QrisAppError(r.status, String(e.code ?? 'http_error'), String(e.message ?? `QRISApp HTTP ${r.status}`));
  }
  return r.json?.data as T;
}

async function qrisId(): Promise<string> {
  if (cfg.qrisId) return cfg.qrisId;
  if (cachedQrisId) return cachedQrisId;
  const list = await call<{ id: string }[]>('GET', '/qris');
  if (!list?.[0]?.id) throw new QrisAppError(404, 'not_found', 'Belum ada QRIS di akun QRISApp.');
  cachedQrisId = list[0].id;
  return cachedQrisId;
}

export async function createInvoice(input: {
  amount: number;
  refId: string;
  description: string;
  expiryMinutes: number;
  callbackUrl?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<QrisInvoice> {
  return call<QrisInvoice>('POST', '/invoices', {
    qris_id: await qrisId(),
    amount: input.amount,
    ref_id: input.refId,
    description: input.description.slice(0, 200),
    expiry_minutes: Math.min(1440, Math.max(5, Math.round(input.expiryMinutes))),
    ...(input.callbackUrl ? { callback_url: input.callbackUrl } : {}),
    ...(input.metadata ? { metadata: input.metadata } : {}),
  });
}

export const getInvoice = (id: string) => call<QrisInvoice>('GET', `/invoices/${encodeURIComponent(id)}`);

/** Daftar invoice terbaru berstatus tertentu (untuk rekonsiliasi berkala). */
export const listInvoices = (status: InvoiceStatus, limit = 100) =>
  call<QrisInvoice[]>('GET', `/invoices?status=${status}&limit=${Math.min(200, limit)}`);

/** Batalkan invoice pending — best-effort (gagal hanya dicatat). */
export async function cancelInvoiceQuietly(id: string | null | undefined): Promise<void> {
  if (!id || !qrisAppEnabled()) return;
  try {
    await call('POST', `/invoices/${encodeURIComponent(id)}/cancel`, {});
  } catch (e) {
    if (!(e instanceof QrisAppError && e.code === 'invalid_state')) console.error('[qrisapp] batal invoice', id, (e as Error).message);
  }
}

/** Tandai lunas manual di QRISApp (admin Sirko mengonfirmasi dana masuk) — best-effort. */
export async function markPaidQuietly(id: string | null | undefined): Promise<void> {
  if (!id || !qrisAppEnabled()) return;
  try {
    await call('POST', `/invoices/${encodeURIComponent(id)}/paid`, {});
  } catch (e) {
    if (!(e instanceof QrisAppError && e.code === 'invalid_state')) console.error('[qrisapp] tandai lunas', id, (e as Error).message);
  }
}

/**
 * Verifikasi header `X-QRISApp-Signature: t=<detik>,v1=<hex>` = HMAC-SHA256(secret, `${t}.${raw}`).
 * Tanpa secret → `null` (tak bisa diverifikasi; pemanggil wajib cek ulang status ke API).
 */
export function verifyWebhookSignature(raw: string, header: string | undefined, nowSec = Date.now() / 1000): boolean | null {
  if (!cfg.webhookSecret) return null;
  if (!header) return false;
  const parts = Object.fromEntries(header.split(',').map((p) => p.trim().split('=') as [string, string]));
  const t = Number(parts.t);
  if (!parts.v1 || !Number.isFinite(t) || Math.abs(nowSec - t) > 300) return false;
  const expected = createHmac('sha256', cfg.webhookSecret).update(`${parts.t}.${raw}`).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(parts.v1);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** URL webhook per invoice (`callback_url`). */
export function callbackUrl(): string {
  const base = (env.PUBLIC_BASE_URL || env.SITE_URL).replace(/\/$/, '');
  return `${base}/v1/webhooks/qrisapp`;
}
