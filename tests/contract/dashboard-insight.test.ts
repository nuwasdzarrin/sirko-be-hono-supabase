import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { app } from '../../src/app.js';
import { sql } from '../../src/db/client.js';
import { runMigrations } from '../../src/db/migrate.js';
import { uuid } from '../../src/lib/uuid.js';
import * as points from '../../src/services/points.service.js';
import { makeJuragan, register, req } from './juragan-helpers.js';

/**
 * Dashboard: tab Produk toko (cari, saring, urutkan) & transaksi pengguna ke Sirko
 * (top-up, upgrade, perpanjangan, invoice, tombol WhatsApp). Butuh Postgres + kredensial dashboard test.
 */

let dbUp = false;
try {
  await sql`SELECT 1`;
  dbUp = true;
} catch (err) {
  console.warn(`[contract] DB tak tersambung — suite di-skip: ${(err as Error).message}`);
}
const authOn = Boolean(process.env.DASHBOARD_USER && process.env.DASHBOARD_PASSWORD);
const suite = dbUp && authOn ? describe : describe.skip;
const DAY = 86_400_000;

suite('Dashboard — produk toko & transaksi pengguna', () => {
  let cookie = '';
  let a: Awaited<ReturnType<typeof register>>;
  const page = async (path: string) => {
    const res = await app.request(path, { headers: { Cookie: cookie }, redirect: 'manual' });
    return { status: res.status, html: await res.text() };
  };

  beforeAll(async () => {
    await runMigrations(sql);
    const body = new URLSearchParams({ user: process.env.DASHBOARD_USER!, password: process.env.DASHBOARD_PASSWORD! }).toString();
    const res = await app.request('/dashboard/login', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    cookie = (res.headers.get('set-cookie') ?? '').split(';')[0]!;
    a = await register('di');
  });
  afterAll(async () => {
    await sql.end({ timeout: 5 });
  });

  describe('tab Produk', () => {
    const cat = uuid();
    /** Nama produk sesuai urutan tampil. */
    const names = async (qs: string) => {
      const r = await page(`/dashboard/businesses/${a.businessId}?tab=products${qs}`);
      expect(r.status).toBe(200);
      return [...r.html.matchAll(/<td class="nm"><b>([^<]*)<\/b>/g)].map((m) => m[1]);
    };

    beforeAll(async () => {
      const now = Date.now();
      const shirt = uuid();
      const p = (name: string, o: Record<string, unknown>, i: number) => ({ id: uuid(), name, isActive: true, hasVariants: false, createdAt: now + i, updatedAt: now + i, ...o });
      const r = await req('POST', '/v1/backup/push', { tables: {
        categories: [{ id: cat, name: 'Minuman', updatedAt: now }],
        products: [
          p('Kopi Susu', { categoryId: cat, barcode: '8991', costPrice: 2000, sellingPrice: 3500, stock: 12, minStock: 5 }, 1),
          p('Teh 100% Asli', { categoryId: cat, barcode: '8992', costPrice: 1000, sellingPrice: 1500, stock: 3, minStock: 5, expiryDate: now + 10 * DAY }, 2),
          p('Beras', { costPrice: 60000, sellingPrice: 58000, stock: 0, minStock: 2, expiryDate: now - DAY }, 3),
          p('Sabun', { costPrice: 3000, sellingPrice: 0, stock: 7, isActive: false }, 4),
          p('Kaos', { id: shirt, hasVariants: true, stock: 0, minStock: 2 }, 5),
          p('Lama', { stock: 1, deletedAt: now }, 6),
        ],
        product_variants: [
          { id: uuid(), productId: shirt, name: 'Merah', barcode: 'KM1', costPrice: 20000, sellingPrice: 30000, stock: 9, updatedAt: now },
          { id: uuid(), productId: shirt, name: 'Biru', barcode: 'KB1', costPrice: 20000, sellingPrice: 45000, stock: 1, updatedAt: now },
        ],
      } }, a.token);
      expect(r.status).toBe(200);
    });

    it('cari: nama, barcode, varian, urutan kata bebas; % dianggap huruf biasa', async () => {
      expect(await names('&q=susu+kopi')).toEqual(['Kopi Susu']);
      expect(await names('&q=8992')).toEqual(['Teh 100% Asli']);
      expect(await names('&q=biru')).toEqual(['Kaos']);
      expect(await names('&q=%25')).toEqual(['Teh 100% Asli']);
      expect(await names('&q=tidakada')).toEqual([]);
    });

    it('saring: kategori, stok (varian dijumlah), dan kondisi lain', async () => {
      expect(await names(`&category=${cat}&sort=nama`)).toEqual(['Kopi Susu', 'Teh 100% Asli']);
      expect(await names('&category=tanpa&sort=nama')).toEqual(['Beras', 'Kaos', 'Sabun']);
      expect(await names('&stock=habis')).toEqual(['Beras']);
      expect(await names('&stock=menipis&sort=nama')).toEqual(['Kaos', 'Teh 100% Asli']); // Kaos: satu varian ≤ minimum
      expect(await names('&flag=kedaluwarsa')).toEqual(['Beras']);
      expect(await names('&flag=segera')).toEqual(['Teh 100% Asli']);
      expect(await names('&flag=rugi')).toEqual(['Beras']);
      expect(await names('&flag=tanpa_harga')).toEqual(['Sabun']);
      expect(await names('&flag=nonaktif')).toEqual(['Sabun']);
      expect(await names(`&category=${cat}&stock=menipis&q=teh`)).toEqual(['Teh 100% Asli']); // gabungan
      expect(await names('&deleted=1')).toEqual(['Lama']);
    });

    it('urutkan; nilai tak dikenal diabaikan', async () => {
      expect(await names('&sort=nama_desc')).toEqual(['Teh 100% Asli', 'Sabun', 'Kopi Susu', 'Kaos', 'Beras']);
      expect(await names('&sort=stok')).toEqual(['Beras', 'Teh 100% Asli', 'Sabun', 'Kaos', 'Kopi Susu']);
      expect((await names('&sort=jual_desc')).slice(0, 2)).toEqual(['Beras', 'Kaos']);
      expect((await names('&sort=laba_desc')).slice(0, 2)).toEqual(['Kaos', 'Kopi Susu']);
      expect((await names('&sort=kedaluwarsa')).slice(0, 2)).toEqual(['Beras', 'Teh 100% Asli']);
      expect(await names("&sort=x'--&stock=constructor&category=abc&flag=zz")).toHaveLength(5);
    });

    it('teks pencarian di-escape', async () => {
      const r = await page(`/dashboard/businesses/${a.businessId}?tab=products&q=${encodeURIComponent('"><script>alert(1)</script>')}`);
      expect(r.html).not.toContain('<script>alert(1)');
    });
  });

  describe('transaksi pengguna', () => {
    const digits = String(Date.now()).slice(-8); // nomor WA akun harus unik
    let topupId = '';
    let firstId = '';
    let renewId = '';
    let openId = '';

    beforeAll(async () => {
      await sql`UPDATE accounts SET phone = ${`0812-${digits.slice(0, 4)}-${digits.slice(4)}`} WHERE id = ${a.accountId}`;
      topupId = (await req('POST', '/v1/points/topups', { amount: 50_000 }, a.token)).json.data.topup.id;
      expect((await points.adminConfirmTopup(topupId, 'admin-test')).ok).toBe(true);
      firstId = (await makeJuragan(a.token)).id;
      renewId = (await makeJuragan(a.token, 'yearly')).id;
      openId = (await req('POST', '/v1/points/topups', { amount: 20_000 }, a.token)).json.data.topup.id;
    });

    it('daftar: jumlah transaksi lunas, masa Juragan, tombol WhatsApp & Detail', async () => {
      const r = await page(`/dashboard/users?status=juragan&q=${encodeURIComponent(a.email)}`);
      expect(r.html).toContain('<b>3×</b>');
      expect(r.html).toContain('Juragan s/d');
      expect(r.html).toContain(`https://wa.me/62812${digits}?text=`);
      expect(r.html).toContain(`href="/dashboard/users/${a.accountId}">Detail`);
    });

    it('detail: ringkasan per jenis & daftar; filter status', async () => {
      const r = await page(`/dashboard/users/${a.accountId}`);
      const kpi = [...r.html.matchAll(/<div class="n">(\d+)×<\/div><div class="l">([^<]+)</g)].map((m) => `${m[2]} ${m[1]}`);
      expect(kpi).toEqual(['Total transaksi lunas 3', 'Top-up Poin 1', 'Upgrade Juragan 1', 'Perpanjangan Juragan 1']);
      expect(r.html).toContain('Upgrade Juragan Bulanan');
      expect(r.html).toContain('Perpanjangan Juragan Tahunan');
      for (const id of [topupId, firstId, renewId, openId]) expect(r.html).toContain(`/${id}"`);
      const paid = await page(`/dashboard/users/${a.accountId}?bill=lunas`);
      expect(paid.html).not.toContain(openId);
    });

    it('detail transaksi: rincian, biaya admin, Poin, dan invoice bisa diunduh', async () => {
      const t = (await points.getTopup(topupId))!;
      const r = await page(`/dashboard/users/${a.accountId}/bills/topup/${topupId}`);
      expect(r.status).toBe(200);
      expect(r.html).toContain('Biaya admin');
      expect(r.html).toContain('+50.000 Poin');
      expect(r.html).toContain(new Intl.NumberFormat('id-ID').format(t.transferAmount));
      const pdf = await app.request(/href="(\/v1\/invoices\/[^"]+)"/.exec(r.html)![1]!);
      expect(pdf.status).toBe(200);
      expect(pdf.headers.get('content-type')).toBe('application/pdf');
      expect((await page(`/dashboard/users/${a.accountId}/bills/juragan/${renewId}`)).html).toContain('Masa aktif');
    });

    it('tagihan batal tanpa invoice; transaksi akun lain & tanpa login ditolak', async () => {
      await sql`UPDATE point_topups SET expires_at = 1 WHERE id = ${openId}`; // lewat batas, belum disapu
      const r = await page(`/dashboard/users/${a.accountId}/bills/topup/${openId}`);
      expect(r.html).toContain('Kedaluwarsa');
      expect(r.html).not.toContain('/v1/invoices/');
      const b = await register('di2');
      expect((await page(`/dashboard/users/${b.accountId}/bills/topup/${topupId}`)).status).toBe(404);
      expect((await page(`/dashboard/users/${a.accountId}/bills/topup/bukan-uuid`)).status).toBe(404);
      expect((await app.request(`/dashboard/users/${a.accountId}/bills/topup/${topupId}`, { redirect: 'manual' })).status).toBe(302);
      expect((await page(`/dashboard/users/${b.accountId}`)).html).toContain('belum pernah top-up');
    });
  });
});
