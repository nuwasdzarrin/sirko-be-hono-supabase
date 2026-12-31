import { Hono } from 'hono';
import type { AppEnv } from './types.js';
import { requestLogger } from './middleware/logger.js';
import { errorHandler } from './middleware/error.js';
import { fail } from './lib/envelope.js';
import { authRoutes } from './routes/auth.js';
import { meRoutes } from './routes/me.js';
import { healthRoutes } from './routes/health.js';
import { backupRoutes } from './routes/backup.js';
import { catalogRoutes } from './routes/catalog.js';
import { catalogPublicRoutes } from './routes/catalog-public.js';
import { mediaRoutes } from './routes/media.js';
import { dashboardRoutes } from './routes/dashboard.js';
import { feedbackRoutes } from './routes/feedback.js';
import { pointsRoutes } from './routes/points.js';
import { ppobRoutes, webhookRoutes } from './routes/ppob.js';
import { juraganRoutes } from './routes/juragan.js';
import { billingRoutes } from './routes/billing.js';
import { invoiceRoutes } from './routes/invoices.js';
import { siteRoutes } from './routes/site.js';
import { webAppRoutes } from './routes/web-app.js';

/**
 * Aplikasi Hono inti + middleware global. Modul ini melakukan kerja berat saat
 * load (validasi env, buat koneksi DB via import transitif). Sengaja dipisah dari
 * `app.ts` agar `app.ts` bisa membungkusnya & menampilkan error boot sebagai HTTP.
 *
 * Semua rute API di bawah `/v1` (spec 08 §8).
 */
export function createApp() {
  const app = new Hono<AppEnv>();

  app.use('*', requestLogger);
  app.onError(errorHandler);
  app.notFound((c) => c.json(fail('NOT_FOUND', `Rute tidak ditemukan: ${c.req.path}`), 404));

  const v1 = new Hono<AppEnv>();
  v1.route('/', catalogPublicRoutes); // /v1/catalog.json (Basic Auth, browser JSON) — sebelum grup Bearer
  v1.route('/auth', authRoutes);
  v1.route('/backup', backupRoutes);
  v1.route('/catalog', catalogRoutes);
  v1.route('/media', mediaRoutes);
  v1.route('/feedback', feedbackRoutes);
  v1.route('/points', pointsRoutes);
  v1.route('/billing', billingRoutes);
  v1.route('/invoices', invoiceRoutes);
  v1.route('/ppob', ppobRoutes);
  v1.route('/webhooks', webhookRoutes);
  v1.route('/', juraganRoutes); // /v1/businesses, /v1/plans, /v1/plan/*, /v1/juragan/*
  v1.route('/', meRoutes);
  v1.route('/', healthRoutes);

  app.route('/v1', v1);

  // Halaman admin (HTML) — di luar /v1. `/` diarahkan ke dashboard.
  app.route('/dashboard', dashboardRoutes);
  // ── Web app ── SPA kasir untuk komputer (web-app/ → public/app). Sebelum situs (yang punya `*`).
  app.route('/app', webAppRoutes);
  app.route('/', siteRoutes); // website publik sirkopos.com — PALING AKHIR (punya /:slug & *)

  return app;
}

export const app = createApp();
export type App = typeof app;
