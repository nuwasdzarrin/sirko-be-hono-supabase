import { serve } from '@hono/node-server';
import { app } from './app.js';
import { startPpobJobs } from './services/ppob.service.js';
import { startQrisPaymentJobs } from './services/qris-payment.service.js';
import { newlyLive, pathOf, purgeOldLeads } from './services/site.service.js';
import { submitUrls } from './site/indexnow.js';
import { TOOLS } from './site/tools.js';

/**
 * Server produksi untuk VPS (PM2). Vercel tetap memakai `export default app`.
 * Default bind 127.0.0.1 — akses publik lewat Cloudflare Tunnel, bukan port terbuka.
 * Jalankan: `npm start` → node --env-file=.env --import tsx src/server.ts
 */
const port = Number(process.env.PORT ?? 3000);
const hostname = process.env.HOST ?? '127.0.0.1';

// Tugas berkala PPOB (cek order pending ke Digiflazz). Matikan dengan PPOB_JOBS=0.
startPpobJobs();
// Rekonsiliasi pembayaran QRISApp (cadangan webhook) tiap menit.
startQrisPaymentJobs();

// Retensi formulir situs (12 bulan, kebijakan privasi): bersihkan saat start & tiap 24 jam.
const purgeLeads = () => purgeOldLeads().then((n) => n && console.log(`[site] ${n} kiriman formulir lama dihapus`)).catch((e) => console.error('[site] purge', e.message));
purgeLeads();
setInterval(purgeLeads, 24 * 3_600_000).unref();

// Artikel terjadwal yang baru tayang → kabari IndexNow (cek tiap 10 menit).
let indexNowSince = Date.now();
setInterval(() => {
  const now = Date.now();
  const since = indexNowSince;
  newlyLive(since, now)
    .then((posts) => {
      indexNowSince = now;
      if (posts.length) void submitUrls(posts.flatMap((p) => [pathOf(p), '/', '/blog']));
      // Alat gratis yang baru tayang (/alat/*).
      const tools = TOOLS.filter((t) => t.releaseAt > since && t.releaseAt <= now);
      if (tools.length) void submitUrls(tools.map((t) => t.path));
    })
    .catch((e) => console.error('[indexnow] cek jadwal', e.message));
}, 10 * 60_000).unref();

serve({ fetch: app.fetch, port, hostname }, (info) => {
  console.log(`Sirko backend → http://${hostname}:${info.port}/v1/health`);
});
