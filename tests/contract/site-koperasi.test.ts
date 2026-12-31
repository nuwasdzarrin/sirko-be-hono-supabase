import { describe, it, expect } from 'vitest';
import { app } from '../../src/app.js';
import { KOPERASI_PATH, KOPERASI_PDF } from '../../src/site/koperasi.js';

describe('Halaman koperasi & brosur PDF', () => {
  it('halaman publik 200: kanonik, tombol unduh, ajakan bertanda, dan semua gambarnya ada', async () => {
    const r = await app.request(KOPERASI_PATH);
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain(`<link rel="canonical" href="https://sirkopos.com${KOPERASI_PATH}"`);
    expect(html).toContain(`href="${KOPERASI_PDF}" download`);
    expect(html).toContain('href="/app/daftar?dari=koperasi"');
    const imgs = new Set(html.match(/\/img\/app\/koperasi-[a-z0-9-]+\.webp/g));
    expect(imgs.size).toBe(6);
    for (const i of imgs) expect((await app.request(i)).status, i).toBe(200);
  });

  it('PDF tersaji sebagai application/pdf, tepat 1 halaman, dan noindex', async () => {
    const r = await app.request(KOPERASI_PDF);
    expect(r.status).toBe(200);
    expect(r.headers.get('content-type')).toContain('application/pdf');
    expect(r.headers.get('x-robots-tag')).toBe('noindex');
    const pdf = Buffer.from(await r.arrayBuffer()).toString('latin1');
    expect(pdf.startsWith('%PDF-')).toBe(true);
    expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  });

  it('berkas unduhan yang tidak ada → 404', async () => {
    expect((await app.request('/unduh/tidak-ada.pdf')).status).toBe(404);
  });
});
