import { Hono } from 'hono';
import type { AppEnv } from '../types.js';
import { invoicePdf } from '../services/invoice.service.js';

/** GET /v1/invoices/:kind/:id/:sig — unduh invoice PDF. Tanpa login: aksesnya lewat tanda tangan di URL. */
export const invoiceRoutes = new Hono<AppEnv>().get('/:kind/:id/:sig', async (c) => {
  const { fileName, pdf } = await invoicePdf(c.req.param('kind'), c.req.param('id'), c.req.param('sig'));
  return c.body(new Uint8Array(pdf), 200, {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${fileName}"`,
    'Cache-Control': 'private, no-store',
    'X-Robots-Tag': 'noindex',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
  });
});
