import { Hono } from 'hono';
import type { AppEnv } from '../types.js';
import { requireAuth } from '../middleware/auth.js';
import { ok } from '../lib/envelope.js';
import * as billing from '../services/billing.service.js';

/**
 * Tagihan Sirko (pemilik): top-up Poin & langganan Juragan milik akun. Base `/v1/billing`.
 *  - GET /   daftar tagihan (terbaru dulu) + jumlah yang menunggu pembayaran
 */
export const billingRoutes = new Hono<AppEnv>().use('*', requireAuth).get('/', async (c) => {
  const a = c.get('auth');
  return c.json(ok(await billing.listBills({ userId: a.userId, role: a.role })));
});
